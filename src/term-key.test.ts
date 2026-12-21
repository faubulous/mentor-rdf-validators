import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from './rdf-data-factory.js';
import { TermKey } from './term-key.js';

describe('TermKey', () => {
    it.each([
        ['an IRI', RdfDataFactory.namedNode('http://example.org/a'), 'http://example.org/a'],
        ['a blank node', RdfDataFactory.blankNode('b1'), '_:b1'],
        ['a literal', RdfDataFactory.literal('a', 'en'), '"a"@en^^http://www.w3.org/1999/02/22-rdf-syntax-ns#langString'],
        ['a variable', RdfDataFactory.variable('x'), 'Variable:x']
    ])('gets the key of %s', (_name, term, expected) => {
        expect(TermKey.get(term)).toBe(expected);
    });

    it('distinguishes a blank node from an IRI with the same value', () => {
        expect(TermKey.get(RdfDataFactory.blankNode('a'))).not.toBe(TermKey.get(RdfDataFactory.namedNode('a')));
    });
});
