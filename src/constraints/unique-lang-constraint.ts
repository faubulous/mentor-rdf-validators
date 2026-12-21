import type * as rdfjs from '@rdfjs/types';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';
import { ParameterReader } from './parameter-reader.js';

/**
 * `sh:uniqueLang true`: no two value nodes have the same language tag. Each language used more
 * than once gives one result.
 */
export class UniqueLangConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.UniqueLangConstraintComponent;

    /**
     * Creates the constraint from the value of `sh:uniqueLang`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not `true`.
     */
    static create(value: rdfjs.Term): UniqueLangConstraint | undefined {
        return ParameterReader.isTrue(value) ? new UniqueLangConstraint() : undefined;
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const counts = new Map<string, number>();

        for (const valueNode of evaluation.valueNodes) {
            if (valueNode.termType === 'Literal' && valueNode.language !== '') {
                const language = valueNode.language.toLowerCase();

                counts.set(language, (counts.get(language) ?? 0) + 1);
            }
        }

        for (const [language, count] of counts) {
            if (count > 1) {
                evaluation.addResult(this.component, undefined, `The language "${language}" is used by more than one value.`);
            }
        }
    }
}
