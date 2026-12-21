import type * as rdfjs from '@rdfjs/types';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { PropertyPath } from './property-path.js';

/**
 * The SHACL predicates of the path kinds that take one path, by kind.
 */
const UNARY_PATH_PREDICATES = {
    inverse: Shacl.inversePath,
    zeroOrMore: Shacl.zeroOrMorePath,
    oneOrMore: Shacl.oneOrMorePath,
    zeroOrOne: Shacl.zeroOrOnePath
} as const;

/**
 * Writes SHACL property paths as RDF, for validation reports.
 */
export class PropertyPathWriter {
    /**
     * Writes a path.
     * @param path The path.
     * @param quads The statements to add the path's statements to; a predicate path adds none.
     * @returns The node that stands for the path: the predicate, or a new blank node.
     */
    static write(path: PropertyPath, quads: rdfjs.Quad[]): rdfjs.NamedNode | rdfjs.BlankNode {
        switch (path.kind) {
            case 'predicate': {
                return path.predicate;
            }
            case 'sequence': {
                return PropertyPathWriter._writeList(path.paths, quads);
            }
            case 'alternative': {
                const node = RdfDataFactory.blankNode();

                quads.push(RdfDataFactory.quad(node, Shacl.alternativePath, PropertyPathWriter._writeList(path.paths, quads)));

                return node;
            }
            default: {
                const node = RdfDataFactory.blankNode();

                quads.push(RdfDataFactory.quad(node, UNARY_PATH_PREDICATES[path.kind], PropertyPathWriter.write(path.path, quads)));

                return node;
            }
        }
    }

    /**
     * Writes paths as an RDF list.
     * @param paths The paths.
     * @param quads The statements to add to.
     * @returns The first node of the list.
     */
    private static _writeList(paths: readonly PropertyPath[], quads: rdfjs.Quad[]): rdfjs.NamedNode | rdfjs.BlankNode {
        let rest: rdfjs.NamedNode | rdfjs.BlankNode = Rdf.nil;

        for (let index = paths.length - 1; index >= 0; index--) {
            const node = RdfDataFactory.blankNode();

            quads.push(RdfDataFactory.quad(node, Rdf.first, PropertyPathWriter.write(paths[index], quads)));
            quads.push(RdfDataFactory.quad(node, Rdf.rest, rest));
            rest = node;
        }

        return rest;
    }
}
