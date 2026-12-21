import type * as rdfjs from '@rdfjs/types';
import type { Constraint } from '../constraints/constraint.js';
import type { PropertyPath } from '../paths/property-path.js';
import type { ShapeTargets } from './shape-targets.js';

/**
 * A shape compiled from a shapes graph: a node shape, or a property shape when it has a path.
 */
export interface Shape {
    /**
     * The node of the shape in the shapes graph.
     */
    readonly term: rdfjs.Term;

    /**
     * The value of `sh:path`, for a property shape.
     */
    readonly path: PropertyPath | undefined;

    /**
     * The targets the shape declares.
     */
    readonly targets: ShapeTargets;

    /**
     * The severity of its results: the value of `sh:severity`, `sh:Violation` by default.
     */
    readonly severity: rdfjs.Term;

    /**
     * The values of `sh:message`, copied into its results.
     */
    readonly messages: readonly rdfjs.Term[];

    /**
     * Whether the shape is deactivated (`sh:deactivated true`): every node conforms to it.
     */
    readonly isDeactivated: boolean;

    /**
     * The constraints of the shape, in the order the shapes graph returns their parameters.
     */
    readonly constraints: readonly Constraint[];
}
