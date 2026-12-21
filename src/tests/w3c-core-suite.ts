import { pathToFileURL } from 'node:url';
import type * as rdfjs from '@rdfjs/types';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TermKey } from '../term-key.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { ValidationResult } from '../validation/validation-result.js';
import { TestGraph } from './test-graph.js';
import type { W3cCoreTest } from './w3c-core-test.js';

const MF = 'http://www.w3.org/2001/sw/DataAccess/tests/test-manifest#';
const SHT = 'http://www.w3.org/ns/shacl-test#';

/**
 * Reads the W3C SHACL 1.0 Core test suite from its manifests and compares results as tuples of
 * focus node, path, value, source shape, constraint component and severity. Blank nodes and
 * complex paths are written as `_:`, as their labels differ between graphs.
 */
export class W3cCoreSuite {
    /**
     * Reads every test reachable from a manifest.
     * @param manifestPath The path of the root manifest.
     * @returns The tests.
     */
    static load(manifestPath: string): W3cCoreTest[] {
        const tests: W3cCoreTest[] = [];

        W3cCoreSuite._collect(pathToFileURL(manifestPath).href, tests);

        return tests;
    }

    /**
     * Converts results into sorted tuples.
     * @param results The results.
     * @returns The tuples.
     */
    static getResultTuples(results: readonly ValidationResult[]): string[] {
        return results
            .map(result => [
                W3cCoreSuite._getKey(result.focusNode),
                result.resultPath?.kind === 'predicate' ? result.resultPath.predicate.value : result.resultPath ? '_:' : '-',
                W3cCoreSuite._getKey(result.value),
                W3cCoreSuite._getKey(result.sourceShape),
                result.sourceConstraintComponent.value,
                result.resultSeverity.value
            ].join(' | '))
            .sort();
    }

    /**
     * Collects the tests of a manifest and the manifests it includes.
     * @param manifestUrl The URL of the manifest.
     * @param tests The tests to add to.
     */
    private static _collect(manifestUrl: string, tests: W3cCoreTest[]): void {
        const manifest = TestGraph.read(manifestUrl);
        const manifestNode = RdfDataFactory.namedNode(manifestUrl);

        for (const quad of manifest.match(manifestNode, W3cCoreSuite._term(MF, 'include'))) {
            W3cCoreSuite._collect(quad.object.value, tests);
        }

        for (const quad of manifest.match(manifestNode, W3cCoreSuite._term(MF, 'entries'))) {
            let list: rdfjs.Term = quad.object;

            while (!list.equals(Rdf.nil)) {
                tests.push(W3cCoreSuite._readTest(manifest, W3cCoreSuite._getObject(manifest, list, Rdf.first)));
                list = W3cCoreSuite._getObject(manifest, list, Rdf.rest);
            }
        }
    }

    /**
     * Reads one test entry.
     * @param manifest The manifest.
     * @param entry The node of the entry.
     * @returns The test.
     */
    private static _readTest(manifest: rdfjs.DatasetCore, entry: rdfjs.Term): W3cCoreTest {
        const action = W3cCoreSuite._getObject(manifest, entry, W3cCoreSuite._term(MF, 'action'));
        const report = W3cCoreSuite._getObject(manifest, entry, W3cCoreSuite._term(MF, 'result'));
        const dataUrl = W3cCoreSuite._getObject(manifest, action, W3cCoreSuite._term(SHT, 'dataGraph')).value;
        const shapesUrl = W3cCoreSuite._getObject(manifest, action, W3cCoreSuite._term(SHT, 'shapesGraph')).value;
        const dataGraph = TestGraph.read(dataUrl);

        return {
            id: entry.value,
            dataGraph,
            shapesGraph: shapesUrl === dataUrl ? dataGraph : TestGraph.read(shapesUrl),
            conforms: W3cCoreSuite._getObject(manifest, report, Shacl.conforms).value === 'true',
            resultTuples: W3cCoreSuite.readResultTuples(manifest, report)
        };
    }

    /**
     * Reads the results of a validation report graph as sorted tuples.
     * @param graph The graph that holds the report.
     * @param report The node of the report.
     * @returns The tuples.
     */
    static readResultTuples(graph: rdfjs.DatasetCore, report: rdfjs.Term): string[] {
        const fields = [Shacl.focusNode, Shacl.resultPath, Shacl.value, Shacl.sourceShape, Shacl.sourceConstraintComponent, Shacl.resultSeverity];

        return [...graph.match(report, Shacl.result)]
            .map(quad => fields.map(field => W3cCoreSuite._getKey(W3cCoreSuite._findObject(graph, quad.object, field))).join(' | '))
            .sort();
    }

    /**
     * Reads whether a validation report graph says the data conforms.
     * @param graph The graph that holds the report.
     * @returns The report node and the value of its `sh:conforms`.
     */
    static readReport(graph: rdfjs.DatasetCore): { report: rdfjs.Term; conforms: boolean } {
        const [typeQuad] = [...graph.match(null, Rdf.type, Shacl.ValidationReport)];

        return {
            report: typeQuad.subject,
            conforms: W3cCoreSuite._getObject(graph, typeQuad.subject, Shacl.conforms).value === 'true'
        };
    }

    /**
     * Gets the key of a term for a tuple.
     * @param term The term, if any.
     * @returns `-` for none, `_:` for a blank node, the term's key otherwise.
     */
    private static _getKey(term: rdfjs.Term | undefined): string {
        if (!term) {
            return '-';
        }

        return term.termType === 'BlankNode' ? '_:' : TermKey.get(term);
    }

    /**
     * Gets the first object of a subject and predicate, which must exist.
     * @param dataset The dataset.
     * @param subject The subject.
     * @param predicate The predicate.
     * @returns The object.
     */
    private static _getObject(dataset: rdfjs.DatasetCore, subject: rdfjs.Term, predicate: rdfjs.Term): rdfjs.Term {
        const object = W3cCoreSuite._findObject(dataset, subject, predicate);

        if (!object) {
            throw new Error(`No ${predicate.value} on ${subject.value}.`);
        }

        return object;
    }

    /**
     * Finds the first object of a subject and predicate.
     * @param dataset The dataset.
     * @param subject The subject.
     * @param predicate The predicate.
     * @returns The object, if any.
     */
    private static _findObject(dataset: rdfjs.DatasetCore, subject: rdfjs.Term, predicate: rdfjs.Term): rdfjs.Term | undefined {
        for (const quad of dataset.match(subject, predicate)) {
            return quad.object;
        }

        return undefined;
    }

    /**
     * Creates a named node in a namespace.
     * @param namespace The namespace.
     * @param localName The local name.
     * @returns The named node.
     */
    private static _term(namespace: string, localName: string): rdfjs.NamedNode {
        return RdfDataFactory.namedNode(namespace + localName);
    }
}
