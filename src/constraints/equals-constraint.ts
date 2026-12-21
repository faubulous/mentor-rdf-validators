import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { TermKey } from '../term-key.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:equals`: the value nodes are the values of a predicate on the focus node. Each node in one
 * set and not in the other gives a result.
 */
export class EqualsConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.EqualsConstraintComponent;

    /**
     * Creates the constraint.
     * @param _predicate The predicate.
     */
    constructor(private readonly _predicate: rdfjs.Term) {}

    /**
     * Creates the constraint from the value of `sh:equals`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(value: rdfjs.Term): EqualsConstraint {
        return new EqualsConstraint(value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const valueKeys = new Set(evaluation.valueNodes.map(TermKey.get));
        const others = evaluation.getObjects(evaluation.focusNode, this._predicate);
        const otherKeys = new Set(others.map(TermKey.get));
        const message = `The value is not also a value of ${TermFormatter.format(this._predicate)}.`;

        for (const valueNode of evaluation.valueNodes) {
            if (!otherKeys.has(TermKey.get(valueNode))) {
                evaluation.addResult(this.component, valueNode, message);
            }
        }

        for (const other of others) {
            if (!valueKeys.has(TermKey.get(other))) {
                evaluation.addResult(this.component, other, message);
            }
        }
    }
}
