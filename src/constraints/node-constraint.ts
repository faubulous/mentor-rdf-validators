import { TermFormatter } from '../term-formatter.js';
import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:node`: each value node conforms to a node shape. A value node that does not gives one
 * result; the results of the node shape are not reported.
 */
export class NodeConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.NodeConstraintComponent;

    /**
     * Creates the constraint.
     * @param _shape The node shape.
     */
    constructor(private readonly _shape: Shape) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!evaluation.conforms(this._shape, valueNode)) {
                evaluation.addResult(this.component, valueNode, `The value does not conform to the shape ${TermFormatter.format(this._shape.term)}.`);
            }
        }
    }
}
