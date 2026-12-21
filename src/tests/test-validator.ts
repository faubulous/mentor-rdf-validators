import type * as rdfjs from '@rdfjs/types';
import { ShaclValidator } from '../validation/shacl-validator.js';
import type { ValidationReport } from '../validation/validation-report.js';
import { TestGraph } from './test-graph.js';

/**
 * The prefixes every test document may use.
 */
export const TEST_PREFIXES = `
@prefix ex: <http://example.org/> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

/**
 * Validates Turtle snippets for tests and summarizes the results.
 */
export class TestValidator {
    /**
     * Reads a Turtle snippet with the test prefixes.
     * @param turtle The snippet.
     * @param baseIri The base IRI, which also names the snippet's blank nodes.
     * @returns The dataset.
     */
    static parse(turtle: string, baseIri = 'http://example.org/test'): rdfjs.DatasetCore {
        return TestGraph.parse(TEST_PREFIXES + turtle, baseIri);
    }

    /**
     * Creates a validator from a shapes snippet.
     * @param shapes The shapes graph as a snippet.
     * @returns The validator.
     */
    static create(shapes: string): ShaclValidator {
        return new ShaclValidator(TestValidator.parse(shapes, 'http://example.org/shapes'));
    }

    /**
     * Validates a data snippet against a shapes snippet.
     * @param shapes The shapes graph as a snippet.
     * @param data The data graph as a snippet.
     * @returns The report.
     */
    static validate(shapes: string, data: string): ValidationReport {
        return TestValidator.create(shapes).validate(TestValidator.parse(data, 'http://example.org/data'));
    }

    /**
     * Summarizes the results of a report as sorted lines of focus node, constraint component
     * (without its namespace and suffix) and value, with `ex:` for the example namespace and `_:`
     * for blank nodes.
     * @param report The report.
     * @returns The lines, such as `ex:a MinCount -`.
     */
    static summarize(report: ValidationReport): string[] {
        return report.results
            .map(result => [
                TestValidator._abbreviate(result.focusNode),
                result.sourceConstraintComponent.value.replace('http://www.w3.org/ns/shacl#', '').replace('ConstraintComponent', ''),
                result.value ? TestValidator._abbreviate(result.value) : '-'
            ].join(' '))
            .sort();
    }

    /**
     * Writes a term briefly.
     * @param term The term.
     * @returns `_:` for a blank node, `ex:` and the local name for an example IRI, the value
     * otherwise.
     */
    private static _abbreviate(term: rdfjs.Term): string {
        return term.termType === 'BlankNode' ? '_:' : term.value.replace('http://example.org/', 'ex:');
    }
}
