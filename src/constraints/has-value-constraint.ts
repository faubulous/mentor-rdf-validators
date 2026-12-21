import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:hasValue`: one of the value nodes is a given term.
 */
export class HasValueConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.HasValueConstraintComponent;

    /**
     * Creates the constraint.
     * @param _value The term.
     */
    constructor(private readonly _value: rdfjs.Term) {}

    /**
     * Creates the constraint from the value of `sh:hasValue`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(value: rdfjs.Term): HasValueConstraint {
        return new HasValueConstraint(value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        if (!evaluation.valueNodes.some(valueNode => valueNode.equals(this._value))) {
            evaluation.addResult(this.component, undefined, `The value ${TermFormatter.format(this._value)} is missing.`);
        }
    }
}
