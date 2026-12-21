import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { TermKey } from '../term-key.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:disjoint`: no value node is also a value of a predicate on the focus node.
 */
export class DisjointConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.DisjointConstraintComponent;

    /**
     * Creates the constraint.
     * @param _predicate The predicate.
     */
    constructor(private readonly _predicate: rdfjs.Term) {}

    /**
     * Creates the constraint from the value of `sh:disjoint`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(value: rdfjs.Term): DisjointConstraint {
        return new DisjointConstraint(value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const otherKeys = new Set(evaluation.getObjects(evaluation.focusNode, this._predicate).map(TermKey.get));

        for (const valueNode of evaluation.valueNodes) {
            if (otherKeys.has(TermKey.get(valueNode))) {
                evaluation.addResult(this.component, valueNode, `The value is also a value of ${TermFormatter.format(this._predicate)}.`);
            }
        }
    }
}
