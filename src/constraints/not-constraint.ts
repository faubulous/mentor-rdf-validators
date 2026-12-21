import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:not`: no value node conforms to a shape.
 */
export class NotConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.NotConstraintComponent;

    /**
     * Creates the constraint.
     * @param _shape The shape the value nodes must not conform to.
     */
    constructor(private readonly _shape: Shape) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (evaluation.conforms(this._shape, valueNode)) {
                evaluation.addResult(this.component, valueNode, 'The value conforms to a shape it must not conform to.');
            }
        }
    }
}
