import type * as rdfjs from '@rdfjs/types';
import { LiteralComparator } from '../literals/literal-comparator.js';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * A value range component: which comparisons of a value with the bound it accepts, and how a
 * violation is described.
 */
interface ValueRange {
    /**
     * The constraint component.
     */
    readonly component: rdfjs.NamedNode;

    /**
     * Indicates whether a comparison of a value with the bound is accepted.
     */
    readonly accepts: (comparison: number) => boolean;

    /**
     * How the value relates to the bound when it is accepted, for the message.
     */
    readonly relation: string;
}

/**
 * The value range components, by the IRI of their parameter.
 */
const VALUE_RANGES: ReadonlyMap<string, ValueRange> = new Map([
    [Shacl.minExclusive.value, { component: Shacl.MinExclusiveConstraintComponent, accepts: comparison => comparison > 0, relation: 'greater than' }],
    [Shacl.minInclusive.value, { component: Shacl.MinInclusiveConstraintComponent, accepts: comparison => comparison >= 0, relation: 'at least' }],
    [Shacl.maxExclusive.value, { component: Shacl.MaxExclusiveConstraintComponent, accepts: comparison => comparison < 0, relation: 'less than' }],
    [Shacl.maxInclusive.value, { component: Shacl.MaxInclusiveConstraintComponent, accepts: comparison => comparison <= 0, relation: 'at most' }]
]);

/**
 * `sh:minExclusive`, `sh:minInclusive`, `sh:maxExclusive` and `sh:maxInclusive`: each value node
 * compares with a bound as the parameter requires. A value that cannot be compared with the bound
 * violates the constraint.
 */
export class ValueRangeConstraint implements Constraint {
    /**
     * Creates the constraint.
     * @param _range The component and the comparisons it accepts.
     * @param _bound The bound.
     */
    constructor(private readonly _range: ValueRange, private readonly _bound: rdfjs.Term) {}

    /**
     * The constraint component.
     */
    get component(): rdfjs.NamedNode {
        return this._range.component;
    }

    /**
     * Creates the constraint from the value of one of its parameters.
     * @param parameter The parameter, such as `sh:minInclusive`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(parameter: rdfjs.Term, value: rdfjs.Term): ValueRangeConstraint {
        return new ValueRangeConstraint(VALUE_RANGES.get(parameter.value)!, value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            const comparison = LiteralComparator.compare(valueNode, this._bound);

            if (comparison === undefined || !this._range.accepts(comparison)) {
                evaluation.addResult(this.component, valueNode, `The value is not ${this._range.relation} ${TermFormatter.format(this._bound)}.`);
            }
        }
    }
}
