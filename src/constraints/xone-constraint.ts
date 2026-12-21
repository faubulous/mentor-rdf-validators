import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:xone`: each value node conforms to exactly one shape of a list.
 */
export class XoneConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.XoneConstraintComponent;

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
            const count = this._shapes.filter(shape => evaluation.conforms(shape, valueNode)).length;

            if (count !== 1) {
                evaluation.addResult(this.component, valueNode, `The value conforms to ${count} of the shapes instead of exactly one.`);
            }
        }
    }
}
