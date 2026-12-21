import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { GraphReader } from '../graph-reader.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:languageIn`: each value node is a literal whose language tag matches one of a list of
 * language ranges, as SPARQL's `langMatches` matches them.
 */
export class LanguageInConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.LanguageInConstraintComponent;

    /**
     * Creates the constraint.
     * @param _ranges The language ranges, in lower case.
     */
    constructor(private readonly _ranges: readonly string[]) {}

    /**
     * Creates the constraint from the value of `sh:languageIn`.
     * @param value The value, an RDF list of strings.
     * @param graph The shapes graph.
     * @returns The constraint, or `undefined` when the value is not a list.
     */
    static create(value: rdfjs.Term, graph: DataGraph): LanguageInConstraint | undefined {
        const members = GraphReader.getList(graph, value);

        return members ? new LanguageInConstraint(members.map(member => member.value.toLowerCase())) : undefined;
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (valueNode.termType !== 'Literal' || !this._matches(valueNode.language.toLowerCase())) {
                evaluation.addResult(this.component, valueNode, `The value is not in one of the languages ${this._ranges.join(', ')}.`);
            }
        }
    }

    /**
     * Indicates whether a language tag matches one of the ranges.
     * @param language The language tag in lower case, empty for none.
     * @returns `true` when it does.
     */
    private _matches(language: string): boolean {
        if (language === '') {
            return false;
        }

        return this._ranges.some(range => range === '*' || language === range || language.startsWith(`${range}-`));
    }
}
