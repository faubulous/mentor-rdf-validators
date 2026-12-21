import type * as rdfjs from '@rdfjs/types';
import { XsdLexicalSpace } from '../literals/xsd-lexical-space.js';
import { TermFormatter } from '../term-formatter.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:datatype`: each value node is a literal of a datatype, in its lexical space.
 */
export class DatatypeConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.DatatypeConstraintComponent;

    /**
     * Creates the constraint.
     * @param _datatype The datatype.
     */
    constructor(private readonly _datatype: rdfjs.NamedNode) {}

    /**
     * Creates the constraint from the value of `sh:datatype`.
     * @param value The value.
     * @returns The constraint, or `undefined` when the value is not an IRI.
     */
    static create(value: rdfjs.Term): DatatypeConstraint | undefined {
        return value.termType === 'NamedNode' ? new DatatypeConstraint(value) : undefined;
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (!this._isValid(valueNode)) {
                evaluation.addResult(this.component, valueNode, `The value is not a literal of the datatype ${TermFormatter.format(this._datatype)}.`);
            }
        }
    }

    /**
     * Indicates whether a node is a well-formed literal of the datatype.
     * @param node The node.
     * @returns `true` when it is.
     */
    private _isValid(node: rdfjs.Term): boolean {
        return node.termType === 'Literal'
            && node.datatype.equals(this._datatype)
            && !XsdLexicalSpace.isIllTyped(this._datatype.value, node.value);
    }
}
