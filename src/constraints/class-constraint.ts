import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:class`: each value node is a SHACL instance of a class in the data graph.
 */
export class ClassConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.ClassConstraintComponent;

    /**
     * Creates the constraint.
     * @param _classTerm The class.
     */
    constructor(private readonly _classTerm: rdfjs.Term) {}

    /**
     * Creates the constraint from the value of `sh:class`.
     * @param value The value.
     * @returns The constraint.
     */
    static create(value: rdfjs.Term): ClassConstraint {
        return new ClassConstraint(value);
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!evaluation.context.classHierarchy.isInstanceOf(valueNode, this._classTerm)) {
                evaluation.addResult(this.component, valueNode, `The value is not an instance of ${TermFormatter.format(this._classTerm)}.`);
            }
        }
    }
}
