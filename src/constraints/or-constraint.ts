import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:or`: each value node conforms to at least one shape of a list.
 */
export class OrConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.OrConstraintComponent;

    /**
     * Creates the constraint.
     * @param _shapes The shapes.
     */
    constructor(private readonly _shapes: readonly Shape[]) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!this._shapes.some(shape => evaluation.conforms(shape, valueNode))) {
                evaluation.addResult(this.component, valueNode, 'The value does not conform to any of the shapes.');
            }
        }
    }
}
