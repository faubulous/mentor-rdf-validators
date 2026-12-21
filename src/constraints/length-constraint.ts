import type * as rdfjs from '@rdfjs/types';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';
import { ParameterReader } from './parameter-reader.js';

/**
 * `sh:minLength` and `sh:maxLength`: the string of each value node has at least, or at most, so
 * many characters. A blank node violates the constraint.
 */
export class LengthConstraint implements Constraint {
    /**
     * Creates the constraint.
     * @param component The constraint component.
     * @param _length The least or greatest number of characters.
     */
    constructor(readonly component: rdfjs.NamedNode, private readonly _length: number) {}

    /**
     * Creates the constraint from the value of one of its parameters.
     * @param parameter The parameter, `sh:minLength` or `sh:maxLength`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not a non-negative integer.
     */
    static create(parameter: rdfjs.Term, value: rdfjs.Term): LengthConstraint | undefined {
        const length = ParameterReader.getCount(value);
        const component = parameter.equals(Shacl.minLength) ? Shacl.MinLengthConstraintComponent : Shacl.MaxLengthConstraintComponent;

        return length === undefined ? undefined : new LengthConstraint(component, length);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const isMinimum = this.component.equals(Shacl.MinLengthConstraintComponent);

        for (const valueNode of evaluation.valueNodes) {
            if (valueNode.termType === 'BlankNode') {
                evaluation.addResult(this.component, valueNode, 'The value is a blank node, which has no length.');

                continue;
            }

            const length = [...valueNode.value].length;

            if (isMinimum ? length < this._length : length > this._length) {
                evaluation.addResult(this.component, valueNode, `The value has ${isMinimum ? 'fewer' : 'more'} than ${this._length} characters.`);
            }
        }
    }
}
