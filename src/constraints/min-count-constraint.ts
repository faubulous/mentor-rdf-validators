import type * as rdfjs from '@rdfjs/types';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';
import { ParameterReader } from './parameter-reader.js';

/**
 * `sh:minCount`: there are at least so many value nodes.
 */
export class MinCountConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.MinCountConstraintComponent;

    /**
     * Creates the constraint.
     * @param _minCount The least number of value nodes.
     */
    constructor(private readonly _minCount: number) {}

    /**
     * Creates the constraint from the value of `sh:minCount`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not a non-negative integer.
     */
    static create(value: rdfjs.Term): MinCountConstraint | undefined {
        const count = ParameterReader.getCount(value);

        return count === undefined ? undefined : new MinCountConstraint(count);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        if (evaluation.valueNodes.length < this._minCount) {
            evaluation.addResult(this.component, undefined, `There are fewer than ${this._minCount} values.`);
        }
    }
}
