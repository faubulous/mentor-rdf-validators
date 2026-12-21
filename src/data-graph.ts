import type * as rdfjs from '@rdfjs/types';

/**
 * The statements the validator reads, a data graph or a shapes graph: anything that finds
 * statements by pattern, such as an RDF/JS `DatasetCore`. A pattern without a graph matches
 * the statements of every graph.
 */
export interface DataGraph {
    /**
     * Finds the statements that match a pattern.
     * @param subject The subject, or `null` for any.
     * @param predicate The predicate, or `null` for any.
     * @param object The object, or `null` for any.
     * @param graph The graph, or `null` for any.
     * @returns The statements.
     */
    match(subject?: rdfjs.Term | null, predicate?: rdfjs.Term | null, object?: rdfjs.Term | null, graph?: rdfjs.Term | null): Iterable<rdfjs.Quad>;
}
