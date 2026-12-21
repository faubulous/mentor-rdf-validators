import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from './rdf-data-factory.js';
import { TermFormatter } from './term-formatter.js';
import { Xsd } from './vocabularies/xsd.js';

describe('TermFormatter', () => {
    it.each([
        ['an IRI', RdfDataFactory.namedNode('http://example.org/a'), '<http://example.org/a>'],
        ['a blank node', RdfDataFactory.blankNode('b1'), '_:b1'],
        ['a string', RdfDataFactory.literal('a "b"'), '"a \\"b\\""'],
        ['a literal with a language', RdfDataFactory.literal('a', 'en'), '"a"@en'],
        ['a typed literal', RdfDataFactory.literal('1', Xsd.integer), `"1"^^<${Xsd.integer.value}>`],
        ['a variable', RdfDataFactory.variable('x'), 'x']
    ])('formats %s', (_name, term, expected) => {
        expect(TermFormatter.format(term)).toBe(expected);
    });
});
