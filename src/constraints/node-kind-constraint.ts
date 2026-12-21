import type * as rdfjs from '@rdfjs/types';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * The term types each node kind allows, by the IRI of the node kind.
 */
const TERM_TYPES_BY_NODE_KIND: ReadonlyMap<string, readonly string[]> = new Map([
    [Shacl.BlankNode.value, ['BlankNode']],
    [Shacl.IRI.value, ['NamedNode']],
    [Shacl.Literal.value, ['Literal']],
    [Shacl.BlankNodeOrIRI.value, ['BlankNode', 'NamedNode']],
    [Shacl.BlankNodeOrLiteral.value, ['BlankNode', 'Literal']],
    [Shacl.IRIOrLiteral.value, ['NamedNode', 'Literal']]
]);

/**
 * `sh:nodeKind`: each value node is of a node kind, such as `sh:IRI`.
 */
export class NodeKindConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.NodeKindConstraintComponent;

    /**
     * Creates the constraint.
     * @param _nodeKind The node kind.
     * @param _termTypes The term types it allows.
     */
    constructor(private readonly _nodeKind: rdfjs.Term, private readonly _termTypes: readonly string[]) {}

    /**
     * Creates the constraint from the value of `sh:nodeKind`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not a node kind.
     */
    static create(value: rdfjs.Term): NodeKindConstraint | undefined {
        const termTypes = value.termType === 'NamedNode' ? TERM_TYPES_BY_NODE_KIND.get(value.value) : undefined;

        return termTypes ? new NodeKindConstraint(value, termTypes) : undefined;
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!this._termTypes.includes(valueNode.termType)) {
                evaluation.addResult(this.component, valueNode, `The value is not of the node kind ${TermFormatter.format(this._nodeKind)}.`);
            }
        }
    }
}
