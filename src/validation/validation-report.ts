import type * as rdfjs from '@rdfjs/types';
import { PropertyPathWriter } from '../paths/property-path-writer.js';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Shacl } from '../vocabularies/shacl.js';
import { Xsd } from '../vocabularies/xsd.js';
import type { ValidationResult } from './validation-result.js';

/**
 * A SHACL validation report: whether the data graph conforms, and the results.
 */
export class ValidationReport {
    /**
     * Creates a report.
     * @param results The results.
     */
    constructor(readonly results: readonly ValidationResult[]) {}

    /**
     * Whether the data graph conforms: there is no result, of any severity.
     */
    get conforms(): boolean {
        return this.results.length === 0;
    }

    /**
     * Writes the report as RDF, the validation report graph of the SHACL specification.
     * @returns The statements of the report.
     */
    getQuads(): rdfjs.Quad[] {
        const report = RdfDataFactory.blankNode();
        const quads: rdfjs.Quad[] = [
            RdfDataFactory.quad(report, Rdf.type, Shacl.ValidationReport),
            RdfDataFactory.quad(report, Shacl.conforms, RdfDataFactory.literal(String(this.conforms), Xsd.boolean))
        ];

        for (const result of this.results) {
            const node = RdfDataFactory.blankNode();

            quads.push(RdfDataFactory.quad(report, Shacl.result, node));
            ValidationReport._writeResult(node, result, quads);
        }

        return quads;
    }

    /**
     * Writes the statements of one result.
     * @param node The node of the result.
     * @param result The result.
     * @param quads The statements to add to.
     */
    private static _writeResult(node: rdfjs.BlankNode, result: ValidationResult, quads: rdfjs.Quad[]): void {
        const objects: [rdfjs.NamedNode, rdfjs.Term | undefined][] = [
            [Rdf.type, Shacl.ValidationResult],
            [Shacl.focusNode, result.focusNode],
            [Shacl.resultPath, result.resultPath ? PropertyPathWriter.write(result.resultPath, quads) : undefined],
            [Shacl.value, result.value],
            [Shacl.sourceShape, result.sourceShape],
            [Shacl.sourceConstraintComponent, result.sourceConstraintComponent],
            [Shacl.resultSeverity, result.resultSeverity],
            ...result.resultMessages.map(message => [Shacl.resultMessage, message] as [rdfjs.NamedNode, rdfjs.Term])
        ];

        for (const [predicate, object] of objects) {
            if (object) {
                quads.push(RdfDataFactory.quad(node, predicate, object as rdfjs.Quad_Object));
            }
        }
    }
}
