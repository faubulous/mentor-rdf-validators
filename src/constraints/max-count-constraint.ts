import type * as rdfjs from '@rdfjs/types';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';
import { ParameterReader } from './parameter-reader.js';

/**
 * `sh:maxCount`: there are at most so many value nodes.
 */
export class MaxCountConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.MaxCountConstraintComponent;

    /**
     * Creates the constraint.
     * @param _maxCount The greatest number of value nodes.
     */
    constructor(private readonly _maxCount: number) {}

    /**
     * Creates the constraint from the value of `sh:maxCount`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not a non-negative integer.
     */
    static create(value: rdfjs.Term): MaxCountConstraint | undefined {
        const count = ParameterReader.getCount(value);

        return count === undefined ? undefined : new MaxCountConstraint(count);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        if (evaluation.valueNodes.length > this._maxCount) {
            evaluation.addResult(this.component, undefined, `There are more than ${this._maxCount} values.`);
        }
    }
}
