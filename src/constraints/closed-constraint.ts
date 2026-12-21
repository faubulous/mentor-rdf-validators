import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:closed true` with `sh:ignoredProperties`: each value node has statements only with the
 * predicates of the shape's property shapes and the ignored properties. Each other statement
 * gives a result with its predicate as the path and its object as the value.
 */
export class ClosedConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.ClosedConstraintComponent;

    /**
     * Creates the constraint.
     * @param _allowedPredicates The IRIs of the predicates allowed.
     */
    constructor(private readonly _allowedPredicates: ReadonlySet<string>) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            for (const quad of evaluation.context.dataGraph.match(valueNode, null, null, null)) {
                if (!this._allowedPredicates.has(quad.predicate.value)) {
                    this._addResult(evaluation, quad);
                }
            }
        }
    }

    /**
     * Adds the result of a statement whose predicate is not allowed.
     * @param evaluation The evaluation.
     * @param quad The statement.
     */
    private _addResult(evaluation: ConstraintEvaluation, quad: rdfjs.Quad): void {
        const predicate = quad.predicate as rdfjs.NamedNode;
        const message = `The shape is closed: ${TermFormatter.format(predicate)} is not one of its properties.`;

        evaluation.addResult(this.component, quad.object, message, { kind: 'predicate', predicate });
    }
}
