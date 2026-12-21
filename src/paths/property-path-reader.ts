import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { GraphReader } from '../graph-reader.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { PropertyPath } from './property-path.js';

/**
 * The SHACL predicates of the path kinds that take one path, by the kind they make.
 */
const UNARY_PATH_PREDICATES = [
    ['inverse', Shacl.inversePath],
    ['zeroOrMore', Shacl.zeroOrMorePath],
    ['oneOrMore', Shacl.oneOrMorePath],
    ['zeroOrOne', Shacl.zeroOrOnePath]
] as const;

/**
 * Reads SHACL property paths from a shapes graph.
 */
export class PropertyPathReader {
    /**
     * Reads the property path that starts at a node, such as a value of `sh:path`. A node that
     * starts an RDF list is a sequence path, even when it has a path predicate too.
     * @param graph The shapes graph.
     * @param node The node.
     * @returns The path, or `undefined` when the node is not a well-formed path.
     */
    static read(graph: DataGraph, node: rdfjs.Term): PropertyPath | undefined {
        return PropertyPathReader._read(graph, node, new Set());
    }

    /**
     * Reads a path, refusing a path that contains itself.
     * @param graph The shapes graph.
     * @param node The node.
     * @param ancestors The keys of the blank nodes being read around this one.
     * @returns The path, or `undefined` when the node is not a well-formed path.
     */
    private static _read(graph: DataGraph, node: rdfjs.Term, ancestors: Set<string>): PropertyPath | undefined {
        if (node.termType === 'NamedNode') {
            return { kind: 'predicate', predicate: node };
        }

        if (node.termType !== 'BlankNode' || ancestors.has(node.value)) {
            return undefined;
        }

        ancestors.add(node.value);

        const path = PropertyPathReader._readComplexPath(graph, node, ancestors);

        ancestors.delete(node.value);

        return path;
    }

    /**
     * Reads the path a blank node stands for.
     * @param graph The shapes graph.
     * @param node The blank node.
     * @param ancestors The keys of the blank nodes being read, this one included.
     * @returns The path, or `undefined` when the node is not a well-formed path.
     */
    private static _readComplexPath(graph: DataGraph, node: rdfjs.Term, ancestors: Set<string>): PropertyPath | undefined {
        if (GraphReader.getObject(graph, node, Rdf.first)) {
            const paths = PropertyPathReader._readList(graph, node, ancestors);

            return paths ? { kind: 'sequence', paths } : undefined;
        }

        const alternatives = GraphReader.getObject(graph, node, Shacl.alternativePath);

        if (alternatives) {
            const paths = PropertyPathReader._readList(graph, alternatives, ancestors);

            return paths ? { kind: 'alternative', paths } : undefined;
        }

        for (const [kind, predicate] of UNARY_PATH_PREDICATES) {
            const value = GraphReader.getObject(graph, node, predicate);

            if (value) {
                const path = PropertyPathReader._read(graph, value, ancestors);

                return path ? { kind, path } : undefined;
            }
        }

        return undefined;
    }

    /**
     * Reads the paths of an RDF list.
     * @param graph The shapes graph.
     * @param head The first node of the list.
     * @param ancestors The keys of the blank nodes being read.
     * @returns The paths, or `undefined` when the list or one of its members is not well-formed.
     */
    private static _readList(graph: DataGraph, head: rdfjs.Term, ancestors: Set<string>): PropertyPath[] | undefined {
        const members = GraphReader.getList(graph, head);
        const paths: PropertyPath[] = [];

        if (!members || members.length === 0) {
            return undefined;
        }

        for (const member of members) {
            const path = PropertyPathReader._read(graph, member, ancestors);

            if (!path) {
                return undefined;
            }

            paths.push(path);
        }

        return paths;
    }
}
