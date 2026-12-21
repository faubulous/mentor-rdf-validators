import type * as rdfjs from '@rdfjs/types';
import { GraphReader } from '../graph-reader.js';
import type { PropertyPath } from '../paths/property-path.js';
import { RdfDataFactory } from '../rdf-data-factory.js';
import type { Shape } from '../shapes/shape.js';
import type { ShapeEvaluator } from '../validation/shape-evaluator.js';
import type { ValidationContext } from '../validation/validation-context.js';
import type { ValidationResult } from '../validation/validation-result.js';

/**
 * The check of one focus node against the constraints of one shape: what a constraint reads, and
 * where it adds its results.
 */
export class ConstraintEvaluation {
    /**
     * Creates an evaluation.
     * @param context The data graph and its class hierarchy.
     * @param shape The shape.
     * @param focusNode The focus node.
     * @param valueNodes The value nodes: the focus node for a node shape, the values of the path
     * for a property shape.
     * @param _evaluator The evaluator of nested shapes.
     * @param _results The results to add to.
     */
    constructor(
        readonly context: ValidationContext,
        readonly shape: Shape,
        readonly focusNode: rdfjs.Term,
        readonly valueNodes: readonly rdfjs.Term[],
        private readonly _evaluator: ShapeEvaluator,
        private readonly _results: ValidationResult[]
    ) {}

    /**
     * Adds a result of the shape.
     * @param component The constraint component.
     * @param value The value node the result is about, if any.
     * @param message The message in English, used when the shape has no `sh:message`.
     * @param resultPath The path of the result, the shape's path by default.
     */
    addResult(component: rdfjs.NamedNode, value: rdfjs.Term | undefined, message: string, resultPath: PropertyPath | undefined = this.shape.path): void {
        this._results.push({
            focusNode: this.focusNode,
            resultPath,
            value,
            sourceShape: this.shape.term,
            sourceConstraintComponent: component,
            resultSeverity: this.shape.severity,
            resultMessages: this.shape.messages.length > 0 ? this.shape.messages : [RdfDataFactory.literal(message)]
        });
    }

    /**
     * Indicates whether a node conforms to a shape.
     * @param shape The shape.
     * @param node The node.
     * @returns `true` when validating the node against the shape gives no result.
     */
    conforms(shape: Shape, node: rdfjs.Term): boolean {
        return this._evaluator.conforms(this.context, shape, node);
    }

    /**
     * Validates a node against a shape and adds its results to the results of this evaluation.
     * @param shape The shape.
     * @param focusNode The node.
     */
    validate(shape: Shape, focusNode: rdfjs.Term): void {
        this._evaluator.validate(this.context, shape, focusNode, this._results);
    }

    /**
     * Gets the objects of the statements of the data graph with a subject and a predicate.
     * @param subject The subject.
     * @param predicate The predicate.
     * @returns The objects.
     */
    getObjects(subject: rdfjs.Term, predicate: rdfjs.Term): rdfjs.Term[] {
        return GraphReader.getObjects(this.context.dataGraph, subject, predicate);
    }
}
