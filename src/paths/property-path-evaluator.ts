import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { TermKey } from '../term-key.js';
import type { PropertyPath } from './property-path.js';

/**
 * Terms by their keys, so that each term occurs once.
 */
type TermSet = Map<string, rdfjs.Term>;

/**
 * Finds the value nodes of a property path in a data graph.
 */
export class PropertyPathEvaluator {
    /**
     * Gets the nodes a path reaches from a node.
     * @param graph The data graph.
     * @param path The path.
     * @param node The node the path starts at.
     * @returns The nodes reached, each once.
     */
    static getValues(graph: DataGraph, path: PropertyPath, node: rdfjs.Term): rdfjs.Term[] {
        if (path.kind === 'predicate') {
            return PropertyPathEvaluator._getObjects(graph, path.predicate, node);
        }

        const start: TermSet = new Map([[TermKey.get(node), node]]);

        return [...PropertyPathEvaluator._step(graph, path, start, false).values()];
    }

    /**
     * Gets the objects of a subject and a predicate, each once.
     * @param graph The data graph.
     * @param predicate The predicate.
     * @param subject The subject.
     * @returns The objects.
     */
    private static _getObjects(graph: DataGraph, predicate: rdfjs.Term, subject: rdfjs.Term): rdfjs.Term[] {
        const objects: TermSet = new Map();

        for (const quad of graph.match(subject, predicate, null, null)) {
            objects.set(TermKey.get(quad.object), quad.object);
        }

        return [...objects.values()];
    }

    /**
     * Follows a path from a set of nodes.
     * @param graph The data graph.
     * @param path The path.
     * @param nodes The nodes to start at.
     * @param isInverse Whether the path is followed backwards.
     * @returns The nodes reached.
     */
    private static _step(graph: DataGraph, path: PropertyPath, nodes: TermSet, isInverse: boolean): TermSet {
        switch (path.kind) {
            case 'predicate': {
                return PropertyPathEvaluator._stepPredicate(graph, path.predicate, nodes, isInverse);
            }
            case 'inverse': {
                return PropertyPathEvaluator._step(graph, path.path, nodes, !isInverse);
            }
            case 'sequence': {
                const paths = isInverse ? [...path.paths].reverse() : path.paths;

                return paths.reduce((current, member) => PropertyPathEvaluator._step(graph, member, current, isInverse), nodes);
            }
            case 'alternative': {
                return PropertyPathEvaluator._stepAlternatives(graph, path.paths, nodes, isInverse);
            }
            case 'zeroOrOne': {
                return new Map([...nodes, ...PropertyPathEvaluator._step(graph, path.path, nodes, isInverse)]);
            }
            default: {
                return PropertyPathEvaluator._stepRepeated(graph, path.path, nodes, isInverse, path.kind === 'zeroOrMore');
            }
        }
    }

    /**
     * Follows a predicate from a set of nodes, forwards or backwards.
     * @param graph The data graph.
     * @param predicate The predicate.
     * @param nodes The nodes to start at.
     * @param isInverse Whether the predicate is followed backwards.
     * @returns The nodes reached.
     */
    private static _stepPredicate(graph: DataGraph, predicate: rdfjs.Term, nodes: TermSet, isInverse: boolean): TermSet {
        const reached: TermSet = new Map();

        for (const node of nodes.values()) {
            const quads = isInverse ? graph.match(null, predicate, node, null) : graph.match(node, predicate, null, null);

            for (const quad of quads) {
                const term = isInverse ? quad.subject : quad.object;

                reached.set(TermKey.get(term), term);
            }
        }

        return reached;
    }

    /**
     * Follows each of a set of alternative paths and joins what they reach.
     * @param graph The data graph.
     * @param paths The alternatives.
     * @param nodes The nodes to start at.
     * @param isInverse Whether the paths are followed backwards.
     * @returns The nodes reached.
     */
    private static _stepAlternatives(graph: DataGraph, paths: readonly PropertyPath[], nodes: TermSet, isInverse: boolean): TermSet {
        const reached: TermSet = new Map();

        for (const path of paths) {
            for (const [key, term] of PropertyPathEvaluator._step(graph, path, nodes, isInverse)) {
                reached.set(key, term);
            }
        }

        return reached;
    }

    /**
     * Follows a path repeatedly until no new node is reached.
     * @param graph The data graph.
     * @param path The path.
     * @param nodes The nodes to start at.
     * @param isInverse Whether the path is followed backwards.
     * @param includesStart Whether the nodes to start at are reached too (zero repetitions).
     * @returns The nodes reached.
     */
    private static _stepRepeated(graph: DataGraph, path: PropertyPath, nodes: TermSet, isInverse: boolean, includesStart: boolean): TermSet {
        const reached: TermSet = includesStart ? new Map(nodes) : new Map();
        let frontier = nodes;

        while (frontier.size > 0) {
            const next: TermSet = new Map();

            for (const [key, term] of PropertyPathEvaluator._step(graph, path, frontier, isInverse)) {
                if (!reached.has(key)) {
                    reached.set(key, term);
                    next.set(key, term);
                }
            }

            frontier = next;
        }

        return reached;
    }
}
