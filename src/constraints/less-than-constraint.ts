import type * as rdfjs from '@rdfjs/types';
import { LiteralComparator } from '../literals/literal-comparator.js';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:lessThan` and `sh:lessThanOrEquals`: each value node is less than (or equal to) every value
 * of a predicate on the focus node. Each pair that fails, or cannot be compared, gives a result.
 */
export class LessThanConstraint implements Constraint {
    /**
     * Creates the constraint.
     * @param component The constraint component.
     * @param _predicate The predicate.
     */
    constructor(readonly component: rdfjs.NamedNode, private readonly _predicate: rdfjs.Term) {}

    /**
     * Creates the constraint from the value of one of its parameters.
     * @param parameter The parameter, `sh:lessThan` or `sh:lessThanOrEquals`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(parameter: rdfjs.Term, value: rdfjs.Term): LessThanConstraint {
        const component = parameter.equals(Shacl.lessThan) ? Shacl.LessThanConstraintComponent : Shacl.LessThanOrEqualsConstraintComponent;

        return new LessThanConstraint(component, value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const allowsEqual = this.component.equals(Shacl.LessThanOrEqualsConstraintComponent);
        const relation = allowsEqual ? 'less than or equal to' : 'less than';

        for (const other of evaluation.getObjects(evaluation.focusNode, this._predicate)) {
            for (const valueNode of evaluation.valueNodes) {
                const comparison = LiteralComparator.compare(valueNode, other);

                if (comparison === undefined || comparison > 0 || (comparison === 0 && !allowsEqual)) {
                    evaluation.addResult(this.component, valueNode, `The value is not ${relation} the value ${TermFormatter.format(other)} of ${TermFormatter.format(this._predicate)}.`);
                }
            }
        }
    }
}
