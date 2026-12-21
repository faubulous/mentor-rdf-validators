import type * as rdfjs from '@rdfjs/types';
import type { PropertyPath } from '../paths/property-path.js';

/**
 * A SHACL validation result, without a report graph: the terms are those of the data and shapes
 * graphs.
 */
export interface ValidationResult {
    /**
     * The focus node that was validated.
     */
    readonly focusNode: rdfjs.Term;

    /**
     * The path of the property shape, or the predicate of a `sh:closed` result.
     */
    readonly resultPath: PropertyPath | undefined;

    /**
     * The value node the result is about, if any.
     */
    readonly value: rdfjs.Term | undefined;

    /**
     * The shape whose constraint was violated.
     */
    readonly sourceShape: rdfjs.Term;

    /**
     * The constraint component, such as `sh:MinCountConstraintComponent`.
     */
    readonly sourceConstraintComponent: rdfjs.NamedNode;

    /**
     * The severity, such as `sh:Violation`.
     */
    readonly resultSeverity: rdfjs.Term;

    /**
     * The messages: the shape's `sh:message` values, or one message in English.
     */
    readonly resultMessages: readonly rdfjs.Term[];
}
