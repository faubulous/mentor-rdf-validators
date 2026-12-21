import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { GraphReader } from '../graph-reader.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';
import { ParameterReader } from './parameter-reader.js';

/**
 * `sh:pattern` with `sh:flags`: the string of each value node matches a regular expression. A
 * blank node violates the constraint.
 */
export class PatternConstraint implements Constraint {
    /**
     * @inheritdoc
     */
    readonly component = Shacl.PatternConstraintComponent;

    /**
     * Creates the constraint.
     * @param _pattern The pattern as written in the shapes graph.
     * @param _expression The regular expression.
     */
    constructor(private readonly _pattern: string, private readonly _expression: RegExp) {}

    /**
     * Creates the constraint from the value of `sh:pattern` and the shape's `sh:flags`.
     * @param value The value.
     * @param graph The shapes graph.
     * @param shape The node of the shape.
     * @returns The constraint, or `undefined` when the pattern is not a string or not a valid
     * regular expression.
     */
    static create(value: rdfjs.Term, graph: DataGraph, shape: rdfjs.Term): PatternConstraint | undefined {
        const pattern = ParameterReader.getString(value);
        const flagsNode = GraphReader.getObject(graph, shape, Shacl.flags);
        const flags = flagsNode ? ParameterReader.getString(flagsNode) ?? '' : '';

        if (pattern === undefined) {
            return undefined;
        }

        try {
            return new PatternConstraint(pattern, PatternConstraint._createExpression(pattern, flags));
        } catch {
            return undefined;
        }
    }

    /**
     * Creates a JavaScript regular expression from an XPath pattern and its flags: `i`, `m` and
     * `s` mean the same, `x` removes white space from the pattern and `q` matches it literally.
     * @param pattern The pattern.
     * @param flags The flags.
     * @returns The regular expression.
     */
    private static _createExpression(pattern: string, flags: string): RegExp {
        let source = pattern;

        if (flags.includes('x')) {
            source = source.replace(/\s+/g, '');
        }

        if (flags.includes('q')) {
            source = source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }

        return new RegExp(source, [...flags].filter(flag => 'ims'.includes(flag)).join(''));
    }

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        for (const valueNode of evaluation.valueNodes) {
            if (valueNode.termType === 'BlankNode' || !this._expression.test(valueNode.value)) {
                evaluation.addResult(this.component, valueNode, `The value does not match the pattern ${JSON.stringify(this._pattern)}.`);
            }
        }
    }
}
