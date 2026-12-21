import type * as rdfjs from '@rdfjs/types';
import type { DataGraph } from '../data-graph.js';
import { ShapeCompiler } from '../shapes/shape-compiler.js';
import type { Shape } from '../shapes/shape.js';
import type { UnsupportedShapeFeature } from '../shapes/unsupported-shape-feature.js';
import { TargetResolver } from '../targets/target-resolver.js';
import type { TargetedFocusNode } from '../targets/targeted-focus-node.js';
import { ShapeEvaluator } from './shape-evaluator.js';
import { ValidationContext } from './validation-context.js';
import { ValidationReport } from './validation-report.js';
import type { ValidationResult } from './validation-result.js';

/**
 * A SHACL Core validator for one shapes graph. It reads the data graph only by statement
 * patterns, so that a caller can validate all of a data graph at once ({@link validate}) or one
 * focus node at a time ({@link resolveTargets}, {@link validateFocusNode}).
 */
export class ShaclValidator {
    /**
     * The compiled shapes: those the shapes graph declares and those their constraints refer to.
     */
    readonly shapes: readonly Shape[];

    /**
     * The features beyond SHACL Core the shapes use, which are ignored.
     */
    readonly unsupportedFeatures: readonly UnsupportedShapeFeature[];

    /**
     * Finds the focus nodes of the shapes.
     */
    private readonly _targetResolver: TargetResolver;

    /**
     * Validates focus nodes against shapes.
     */
    private readonly _evaluator = new ShapeEvaluator();

    /**
     * Compiles the shapes of a shapes graph.
     * @param shapesGraph The shapes graph.
     */
    constructor(shapesGraph: DataGraph) {
        const compiler = new ShapeCompiler(shapesGraph);

        this.shapes = compiler.shapes;
        this.unsupportedFeatures = compiler.unsupportedFeatures;
        this._targetResolver = new TargetResolver(this.shapes);
    }

    /**
     * Validates a data graph against the shapes.
     * @param dataGraph The data graph.
     * @returns The validation report.
     */
    validate(dataGraph: DataGraph): ValidationReport {
        const context = new ValidationContext(dataGraph);
        const results: ValidationResult[] = [];

        for (const target of this.resolveTargets(context)) {
            this._evaluator.validate(context, target.shape, target.focusNode, results);
        }

        return new ValidationReport(results);
    }

    /**
     * Finds the focus nodes of every shape in a data graph.
     * @param context The data graph and its class hierarchy.
     * @returns The focus nodes with their targeting statements, each (shape, focus node) pair once.
     */
    resolveTargets(context: ValidationContext): TargetedFocusNode[] {
        return this._targetResolver.resolveTargets(context);
    }

    /**
     * Validates one focus node against one shape.
     * @param context The data graph and its class hierarchy.
     * @param shape The shape.
     * @param focusNode The focus node.
     * @returns The results.
     */
    validateFocusNode(context: ValidationContext, shape: Shape, focusNode: rdfjs.Term): ValidationResult[] {
        const results: ValidationResult[] = [];

        this._evaluator.validate(context, shape, focusNode, results);

        return results;
    }
}
