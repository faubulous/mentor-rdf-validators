import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ShaclValidator } from '../validation/shacl-validator.js';
import { TestGraph } from './test-graph.js';
import { W3cCoreSuite } from './w3c-core-suite.js';

const MANIFEST_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../test/w3c/core/manifest.ttl');

const TESTS = W3cCoreSuite.load(MANIFEST_PATH);

describe('W3C SHACL 1.0 Core test suite', () => {
    it('has 98 tests', () => {
        expect(TESTS).toHaveLength(98);
    });

    it.each(TESTS.map(test => [test.id.replace(/^.*\/tests\/core\//, ''), test] as const))('%s', (_id, test) => {
        const report = new ShaclValidator(test.shapesGraph).validate(test.dataGraph);

        expect(W3cCoreSuite.getResultTuples(report.results)).toEqual(test.resultTuples);
        expect(report.conforms).toBe(test.conforms);
    });

    it.each(TESTS.map(test => [test.id.replace(/^.*\/tests\/core\//, ''), test] as const))('%s, written as a report graph', (_id, test) => {
        const reportGraph = TestGraph.create(new ShaclValidator(test.shapesGraph).validate(test.dataGraph).getQuads());
        const { report, conforms } = W3cCoreSuite.readReport(reportGraph);

        expect(W3cCoreSuite.readResultTuples(reportGraph, report)).toEqual(test.resultTuples);
        expect(conforms).toBe(test.conforms);
    });
});
