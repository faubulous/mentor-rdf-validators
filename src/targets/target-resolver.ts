import type * as rdfjs from '@rdfjs/types';
import type { Shape } from '../shapes/shape.js';
import { TermKey } from '../term-key.js';
import { Rdf } from '../vocabularies/rdf.js';
import type { ValidationContext } from '../validation/validation-context.js';
import type { TargetedFocusNode } from './targeted-focus-node.js';

/**
 * A focus node being collected, with its targeting statements so far.
 */
interface FocusNodeEntry {
    /**
     * The shape.
     */
    readonly shape: Shape;

    /**
     * The focus node.
     */
    readonly focusNode: rdfjs.Term;

    /**
     * The targeting statements found so far.
     */
    readonly targetingStatements: rdfjs.Quad[];
}

/**
 * Finds the focus nodes of shapes in a data graph, with the statements that make them focus
 * nodes. Class targets use the class hierarchy of the data graph.
 */
export class TargetResolver {
    /**
     * Creates a resolver.
     * @param _shapes The shapes whose targets are resolved.
     */
    constructor(private readonly _shapes: readonly Shape[]) {}

    /**
     * Finds the focus nodes of every shape.
     * @param context The data graph and its class hierarchy.
     * @returns The focus nodes, each (shape, focus node) pair once.
     */
    resolveTargets(context: ValidationContext): TargetedFocusNode[] {
        const entries = new Map<string, FocusNodeEntry>();

        for (const shape of this._shapes) {
            this._addClassTargets(context, shape, entries);
            this._addStatementTargets(context, shape, entries);

            for (const statement of shape.targets.nodeStatements) {
                this._add(entries, shape, statement.object, statement);
            }
        }

        return [...entries.values()];
    }

    /**
     * Adds the instances of the shape's target classes.
     * @param context The data graph and its class hierarchy.
     * @param shape The shape.
     * @param entries The focus nodes to add to.
     */
    private _addClassTargets(context: ValidationContext, shape: Shape, entries: Map<string, FocusNodeEntry>): void {
        for (const targetClass of shape.targets.classes) {
            for (const subclass of context.classHierarchy.getSubclasses(targetClass).values()) {
                for (const quad of context.dataGraph.match(null, Rdf.type, subclass, null)) {
                    this._add(entries, shape, quad.subject, quad);
                }
            }
        }
    }

    /**
     * Adds the subjects and objects of the shape's target predicates.
     * @param context The data graph.
     * @param shape The shape.
     * @param entries The focus nodes to add to.
     */
    private _addStatementTargets(context: ValidationContext, shape: Shape, entries: Map<string, FocusNodeEntry>): void {
        for (const predicate of shape.targets.subjectsOf) {
            for (const quad of context.dataGraph.match(null, predicate, null, null)) {
                this._add(entries, shape, quad.subject, quad);
            }
        }

        for (const predicate of shape.targets.objectsOf) {
            for (const quad of context.dataGraph.match(null, predicate, null, null)) {
                this._add(entries, shape, quad.object, quad);
            }
        }
    }

    /**
     * Adds a targeting statement to the entry of a (shape, focus node) pair.
     * @param entries The focus nodes.
     * @param shape The shape.
     * @param focusNode The focus node.
     * @param statement The targeting statement.
     */
    private _add(entries: Map<string, FocusNodeEntry>, shape: Shape, focusNode: rdfjs.Term, statement: rdfjs.Quad): void {
        const key = `${TermKey.get(shape.term)}\u0001${TermKey.get(focusNode)}`;
        let entry = entries.get(key);

        if (!entry) {
            entry = { shape, focusNode, targetingStatements: [] };
            entries.set(key, entry);
        }

        entry.targetingStatements.push(statement);
    }
}
