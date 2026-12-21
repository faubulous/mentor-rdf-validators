import { RdfDataFactory } from '../rdf-data-factory.js';

const NAMESPACE = 'http://www.w3.org/2000/01/rdf-schema#';

/**
 * The terms of the RDF Schema vocabulary the validator reads.
 */
export const Rdfs = {
    Class: RdfDataFactory.namedNode(`${NAMESPACE}Class`),
    subClassOf: RdfDataFactory.namedNode(`${NAMESPACE}subClassOf`)
} as const;
