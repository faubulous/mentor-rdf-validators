import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:and`: each value node conforms to every shape of a list.
 */
export class AndConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.AndConstraintComponent;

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
            if (!this._shapes.every(shape => evaluation.conforms(shape, valueNode))) {
                evaluation.addResult(this.component, valueNode, 'The value does not conform to all of the shapes.');
            }
        }
    }
}
