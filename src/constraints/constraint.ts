import type * as rdfjs from '@rdfjs/types';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * A constraint of a shape: one use of a SHACL Core constraint component with its parameters.
 */
export interface Constraint {
    /**
     * The constraint component, such as `sh:MinCountConstraintComponent`.
     */
    readonly component: rdfjs.NamedNode;

    /**
     * Checks the value nodes of a focus node and adds a result for each violation.
     * @param evaluation The focus node, its value nodes and where results go.
     */
    evaluate(evaluation: ConstraintEvaluation): void;
}
