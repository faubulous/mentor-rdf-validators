import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TestValidator } from '../tests/test-validator.js';
import type { PropertyPath } from './property-path.js';
import { PropertyPathEvaluator } from './property-path-evaluator.js';

const EX = 'http://example.org/';
const P = { kind: 'predicate', predicate: RdfDataFactory.namedNode(`${EX}p`) } as const;
const Q = { kind: 'predicate', predicate: RdfDataFactory.namedNode(`${EX}q`) } as const;

/**
 * The data: a chain a → b → c by ex:p with a cycle back to a, and ex:q from b and c.
 */
const DATA = TestValidator.parse(`
    ex:a ex:p ex:b .
    ex:b ex:p ex:c ; ex:q ex:x .
    ex:c ex:p ex:a ; ex:q ex:y .
    ex:d ex:p ex:b .
`);

/**
 * Gets the local names of the values of a path from a node, sorted.
 * @param path The path.
 * @param node The local name of the node.
 * @returns The local names of the values.
 */
function getValues(path: PropertyPath, node: string): string[] {
    return PropertyPathEvaluator.getValues(DATA, path, RdfDataFactory.namedNode(EX + node))
        .map(term => term.value.replace(EX, ''))
        .sort();
}

describe('PropertyPathEvaluator', () => {
    it.each<[string, PropertyPath, string, string[]]>([
        ['a predicate path', P, 'a', ['b']],
        ['an inverse path', { kind: 'inverse', path: P }, 'b', ['a', 'd']],
        ['a sequence path', { kind: 'sequence', paths: [P, Q] }, 'a', ['x']],
        ['an inverse sequence path', { kind: 'inverse', path: { kind: 'sequence', paths: [P, Q] } }, 'x', ['a', 'd']],
        ['an alternative path', { kind: 'alternative', paths: [P, Q] }, 'b', ['c', 'x']],
        ['an inverse alternative path', { kind: 'inverse', path: { kind: 'alternative', paths: [P, Q] } }, 'c', ['b']],
        ['a double inverse path', { kind: 'inverse', path: { kind: 'inverse', path: P } }, 'a', ['b']],
        ['a zero or one path', { kind: 'zeroOrOne', path: P }, 'a', ['a', 'b']],
        ['a zero or more path, through a cycle', { kind: 'zeroOrMore', path: P }, 'd', ['a', 'b', 'c', 'd']],
        ['a one or more path, through a cycle', { kind: 'oneOrMore', path: P }, 'a', ['a', 'b', 'c']],
        ['a one or more path without a cycle', { kind: 'oneOrMore', path: P }, 'd', ['a', 'b', 'c']],
        ['an inverse zero or more path', { kind: 'inverse', path: { kind: 'zeroOrMore', path: Q } }, 'y', ['c', 'y']]
    ])('follows %s', (_name, path, node, expected) => {
        expect(getValues(path, node)).toEqual(expected);
    });

    it('returns each value once', () => {
        expect(getValues({ kind: 'alternative', paths: [P, P] }, 'a')).toEqual(['b']);
    });
});
