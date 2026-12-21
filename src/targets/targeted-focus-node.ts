import type * as rdfjs from '@rdfjs/types';
import type { Shape } from '../shapes/shape.js';

/**
 * A focus node of a shape, with the statements that make it one.
 */
export interface TargetedFocusNode {
    /**
     * The shape.
     */
    readonly shape: Shape;

    /**
     * The focus node.
     */
    readonly focusNode: rdfjs.Term;

    /**
     * The targeting statements: the `rdf:type` statements of the data graph for class targets,
     * the statements with the predicate for `sh:targetSubjectsOf` and `sh:targetObjectsOf`, and the
     * `sh:targetNode` statements of the shapes graph.
     */
    readonly targetingStatements: readonly rdfjs.Quad[];
}
