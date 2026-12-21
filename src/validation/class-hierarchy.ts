import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { TermKey } from '../term-key.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Rdfs } from '../vocabularies/rdfs.js';

/**
 * The class hierarchy of a data graph: the `rdfs:subClassOf` statements it asserts, walked with a
 * visited set, so that cycles end. A node is a SHACL instance of a class when one of its
 * `rdf:type` values is the class or one of its subclasses. The subclasses of each class asked
 * for are cached until {@link invalidate} is called.
 */
export class ClassHierarchy {
    /**
     * The subclasses of each class asked for, the class included, by the key of the class.
     */
    private readonly _subclassesByClass = new Map<string, ReadonlyMap<string, rdfjs.Term>>();

    /**
     * Creates the hierarchy of a data graph.
     * @param _dataGraph The data graph.
     */
    constructor(private readonly _dataGraph: DataGraph) {}

    /**
     * Gets a class and its subclasses, direct and indirect.
     * @param classTerm The class.
     * @returns The classes by key, the class itself included.
     */
    getSubclasses(classTerm: rdfjs.Term): ReadonlyMap<string, rdfjs.Term> {
        const classKey = TermKey.get(classTerm);
        let subclasses = this._subclassesByClass.get(classKey);

        if (!subclasses) {
            subclasses = this._collectSubclasses(classTerm);
            this._subclassesByClass.set(classKey, subclasses);
        }

        return subclasses;
    }

    /**
     * Indicates whether a node is a SHACL instance of a class.
     * @param node The node.
     * @param classTerm The class.
     * @returns `true` when a type of the node is the class or one of its subclasses.
     */
    isInstanceOf(node: rdfjs.Term, classTerm: rdfjs.Term): boolean {
        if (node.termType === 'Literal') {
            return false;
        }

        const subclasses = this.getSubclasses(classTerm);

        for (const quad of this._dataGraph.match(node, Rdf.type, null, null)) {
            if (subclasses.has(TermKey.get(quad.object))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Forgets cached subclasses after an `rdfs:subClassOf` statement was added or removed.
     * @param superclass The object of the statement; without it, everything is forgotten.
     */
    invalidate(superclass?: rdfjs.Term): void {
        if (!superclass) {
            this._subclassesByClass.clear();

            return;
        }

        const superclassKey = TermKey.get(superclass);

        for (const [classKey, subclasses] of this._subclassesByClass) {
            if (subclasses.has(superclassKey)) {
                this._subclassesByClass.delete(classKey);
            }
        }
    }

    /**
     * Collects a class and its subclasses.
     * @param classTerm The class.
     * @returns The classes by key.
     */
    private _collectSubclasses(classTerm: rdfjs.Term): Map<string, rdfjs.Term> {
        const found = new Map<string, rdfjs.Term>();
        const pending = [classTerm];

        while (pending.length > 0) {
            const current = pending.pop()!;
            const key = TermKey.get(current);

            if (found.has(key)) {
                continue;
            }

            found.set(key, current);

            for (const quad of this._dataGraph.match(null, Rdfs.subClassOf, current, null)) {
                pending.push(quad.subject);
            }
        }

        return found;
    }
}
