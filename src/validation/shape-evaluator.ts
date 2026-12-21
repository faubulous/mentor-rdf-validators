import type * as rdfjs from '@rdfjs/types';
import { ConstraintEvaluation } from '../constraints/constraint-evaluation.js';
import { PropertyPathEvaluator } from '../paths/property-path-evaluator.js';
import type { Shape } from '../shapes/shape.js';
import { TermKey } from '../term-key.js';
import type { ValidationContext } from './validation-context.js';
import type { ValidationResult } from './validation-result.js';

/**
 * Validates focus nodes against shapes. A shape that refers back to itself through
 * `sh:node`, `sh:property` or the logical constraints is recursive, which SHACL leaves undefined:
 * a node checked against a shape while it is already being checked against it conforms.
 */
export class ShapeEvaluator {
    /**
     * The (shape, node) pairs being checked for conformance, by key.
     */
    private readonly _activeChecks = new Set<string>();

    /**
     * Validates a focus node against a shape.
     * @param context The data graph and its class hierarchy.
     * @param shape The shape.
     * @param focusNode The focus node.
     * @param results The results to add to.
     */
    validate(context: ValidationContext, shape: Shape, focusNode: rdfjs.Term, results: ValidationResult[]): void {
        if (shape.isDeactivated) {
            return;
        }

        const valueNodes = shape.path ? PropertyPathEvaluator.getValues(context.dataGraph, shape.path, focusNode) : [focusNode];
        const evaluation = new ConstraintEvaluation(context, shape, focusNode, valueNodes, this, results);

        for (const constraint of shape.constraints) {
            constraint.evaluate(evaluation);
        }
    }

    /**
     * Indicates whether a node conforms to a shape.
     * @param context The data graph and its class hierarchy.
     * @param shape The shape.
     * @param node The node.
     * @returns `true` when validating the node gives no result, of any severity.
     */
    conforms(context: ValidationContext, shape: Shape, node: rdfjs.Term): boolean {
        const checkKey = `${TermKey.get(shape.term)}\u0001${TermKey.get(node)}`;

        if (this._activeChecks.has(checkKey)) {
            return true;
        }

        const results: ValidationResult[] = [];

        this._activeChecks.add(checkKey);

        try {
            this.validate(context, shape, node, results);
        } finally {
            this._activeChecks.delete(checkKey);
        }

        return results.length === 0;
    }
}
