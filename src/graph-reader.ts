import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from './data-graph.js';
import { Rdf } from './vocabularies/rdf.js';

/**
 * Reads terms from a graph: objects, subjects and RDF lists.
 */
export class GraphReader {
    /**
     * Gets the objects of the statements with a subject and a predicate.
     * @param graph The graph.
     * @param subject The subject.
     * @param predicate The predicate.
     * @returns The objects, in the order the graph returns them.
     */
    static getObjects(graph: DataGraph, subject: rdfjs.Term, predicate: rdfjs.Term): rdfjs.Term[] {
        const objects: rdfjs.Term[] = [];

        for (const quad of graph.match(subject, predicate, null, null)) {
            objects.push(quad.object);
        }

        return objects;
    }

    /**
     * Gets the first object of the statements with a subject and a predicate.
     * @param graph The graph.
     * @param subject The subject.
     * @param predicate The predicate.
     * @returns The object, or `undefined` when there is none.
     */
    static getObject(graph: DataGraph, subject: rdfjs.Term, predicate: rdfjs.Term): rdfjs.Term | undefined {
        for (const quad of graph.match(subject, predicate, null, null)) {
            return quad.object;
        }

        return undefined;
    }

    /**
     * Gets the members of an RDF list.
     * @param graph The graph.
     * @param head The first node of the list.
     * @returns The members, or `undefined` when the node does not start a well-formed list.
     */
    static getList(graph: DataGraph, head: rdfjs.Term): rdfjs.Term[] | undefined {
        const members: rdfjs.Term[] = [];
        const visited = new Set<string>();
        let node = head;

        while (!node.equals(Rdf.nil)) {
            const first = GraphReader.getObject(graph, node, Rdf.first);
            const rest = GraphReader.getObject(graph, node, Rdf.rest);

            if (node.termType === 'Literal' || !first || !rest || visited.has(node.value)) {
                return undefined;
            }

            visited.add(node.value);
            members.push(first);
            node = rest;
        }

        return members;
    }
}
