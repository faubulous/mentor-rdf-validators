import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:property`: each value node is validated against a property shape, whose results are
 * reported as they are.
 */
export class PropertyConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.PropertyConstraintComponent;

    /**
     * Creates the constraint.
     * @param _shape The property shape.
     */
    constructor(private readonly _shape: Shape) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            evaluation.validate(this._shape, valueNode);
        }
    }
}
