import type * as rdfjs from '@rdfjs/types';
import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { Xsd } from '../vocabularies/xsd.js';
import { LiteralComparator } from './literal-comparator.js';

/**
 * Creates a typed literal.
 * @param value The lexical form.
 * @param datatype The datatype.
 * @returns The literal.
 */
function literal(value: string, datatype: rdfjs.NamedNode = Xsd.string): rdfjs.Literal {
    return RdfDataFactory.literal(value, datatype);
}

/**
 * Compares two literals and reduces the result to its sign.
 * @param left The left term.
 * @param right The right term.
 * @returns -1, 0, 1 or `undefined`.
 */
function compare(left: rdfjs.Term, right: rdfjs.Term): number | undefined {
    const comparison = LiteralComparator.compare(left, right);

    return comparison === undefined ? undefined : Math.sign(comparison);
}

describe('LiteralComparator', () => {
    it.each<[string, rdfjs.Term, rdfjs.Term, number | undefined]>([
        ['integers', literal('2', Xsd.integer), literal('10', Xsd.integer), -1],
        ['an integer and a decimal', literal('2.5', Xsd.decimal), literal('2', Xsd.int), 1],
        ['equal numbers of different datatypes', literal('1.0', Xsd.double), literal('1', Xsd.integer), 0],
        ['NaN', literal('NaN', Xsd.double), literal('1', Xsd.double), undefined],
        ['strings', literal('a'), literal('b'), -1],
        ['equal strings', literal('a'), literal('a'), 0],
        ['booleans', literal('1', Xsd.boolean), literal('false', Xsd.boolean), 1],
        ['dates', literal('2002-10-10', Xsd.date), literal('2002-10-09', Xsd.date), 1],
        ['times in different time zones', literal('2002-10-10T12:00:00-05:00', Xsd.dateTime), literal('2002-10-10T17:00:00Z', Xsd.dateTime), 0],
        ['times without time zones', literal('2002-10-10T12:00:00.5', Xsd.dateTime), literal('2002-10-10T12:00:00', Xsd.dateTime), 1],
        ['a time without a time zone close to one with', literal('2002-10-10T12:00:00', Xsd.dateTime), literal('2002-10-10T12:00:00Z', Xsd.dateTime), undefined],
        ['a time without a time zone far from one with', literal('2002-10-12T12:00:00', Xsd.dateTime), literal('2002-10-10T12:00:00+01:00', Xsd.dateTime), 1],
        ['a number and a string', literal('1', Xsd.integer), literal('1'), undefined],
        ['a date and a time', literal('2002-10-10', Xsd.date), literal('2002-10-10T00:00:00', Xsd.dateTime), undefined],
        ['an ill-typed number', literal('one', Xsd.integer), literal('1', Xsd.integer), undefined],
        ['literals with a language', RdfDataFactory.literal('a', 'en'), RdfDataFactory.literal('b', 'en'), undefined],
        ['literals of another datatype', literal('P1D', Xsd.duration), literal('P2D', Xsd.duration), undefined],
        ['an IRI', RdfDataFactory.namedNode('http://example.org/a'), literal('a'), undefined],
        ['a blank node', literal('a'), RdfDataFactory.blankNode(), undefined]
    ])('compares %s', (_name, left, right, expected) => {
        expect(compare(left, right)).toBe(expected);
    });
});
