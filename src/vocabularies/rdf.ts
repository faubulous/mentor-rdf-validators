import { RdfDataFactory } from '../rdf-data-factory.js';

const NAMESPACE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';

/**
 * The terms of the RDF vocabulary the validator reads and writes.
 */
export const Rdf = {
    first: RdfDataFactory.namedNode(`${NAMESPACE}first`),
    langString: RdfDataFactory.namedNode(`${NAMESPACE}langString`),
    nil: RdfDataFactory.namedNode(`${NAMESPACE}nil`),
    rest: RdfDataFactory.namedNode(`${NAMESPACE}rest`),
    type: RdfDataFactory.namedNode(`${NAMESPACE}type`)
} as const;
