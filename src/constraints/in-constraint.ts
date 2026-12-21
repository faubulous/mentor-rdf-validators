import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { GraphReader } from '../graph-reader.js';
import { TermKey } from '../term-key.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:in`: each value node is one of the terms of a list.
 */
export class InConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.InConstraintComponent;

    /**
     * Creates the constraint.
     * @param _allowedKeys The keys of the terms.
     */
    constructor(private readonly _allowedKeys: ReadonlySet<string>) {}

    /**
     * Creates the constraint from the value of `sh:in`.
     * @param value The value, an RDF list.
     * @param graph The shapes graph.
     * @returns The constraint, or `undefined` when the value is not a list.
     */
    static create(value: rdfjs.Term, graph: DataGraph): InConstraint | undefined {
        const members = GraphReader.getList(graph, value);

        return members ? new InConstraint(new Set(members.map(TermKey.get))) : undefined;
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!this._allowedKeys.has(TermKey.get(valueNode))) {
                evaluation.addResult(this.component, valueNode, 'The value is not one of the allowed values.');
            }
        }
    }
}
