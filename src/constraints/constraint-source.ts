import type * as rdfjs from '@rdfjs/types';
import type { ShapeCompiler } from '../shapes/shape-compiler.js';

/**
 * One parameter statement of a shape, from which constraints are created.
 */
export interface ConstraintSource {
    /**
     * The compiler, which gives the shapes graph and the compiled shapes a constraint refers to.
     */
    readonly compiler: ShapeCompiler;

    /**
     * The node of the shape.
     */
    readonly shape: rdfjs.Term;

    /**
     * The parameter, such as `sh:minCount`.
     */
    readonly parameter: rdfjs.Term;

    /**
     * The value of the parameter.
     */
    readonly value: rdfjs.Term;
}
