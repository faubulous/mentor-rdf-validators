import type * as rdfjs from '@rdfjs/types';

/**
 * One test of the W3C SHACL Core suite.
 */
export interface W3cCoreTest {
    /**
     * The URL of the test entry.
     */
    readonly id: string;

    /**
     * The data graph.
     */
    readonly dataGraph: rdfjs.DatasetCore;

    /**
     * The shapes graph; the same dataset as the data graph when both are one file.
     */
    readonly shapesGraph: rdfjs.DatasetCore;

    /**
     * Whether the data is expected to conform.
     */
    readonly conforms: boolean;

    /**
     * The expected results as sorted tuples (see {@link W3cCoreSuite.getResultTuples}).
     */
    readonly resultTuples: readonly string[];
}
