import { describe, expect, it } from 'vitest';
import { GraphReader } from '../graph-reader.js';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TestValidator } from '../tests/test-validator.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { PropertyPath } from './property-path.js';
import { PropertyPathReader } from './property-path-reader.js';

const P = { kind: 'predicate', predicate: RdfDataFactory.namedNode('http://example.org/p') } as const;
const Q = { kind: 'predicate', predicate: RdfDataFactory.namedNode('http://example.org/q') } as const;

/**
 * Reads the path of `ex:s sh:path …`.
 * @param path The path in Turtle.
 * @param more More statements.
 * @returns The path, or `undefined`.
 */
function readPath(path: string, more = ''): PropertyPath | undefined {
    const graph = TestValidator.parse(`ex:s sh:path ${path} . ${more}`);
    const node = GraphReader.getObject(graph, RdfDataFactory.namedNode('http://example.org/s'), Shacl.path)!;

    return PropertyPathReader.read(graph, node);
}

describe('PropertyPathReader', () => {
    it.each([
        ['a predicate path', 'ex:p', P],
        ['an inverse path', '[ sh:inversePath ex:p ]', { kind: 'inverse', path: P }],
        ['a sequence path', '( ex:p ex:q )', { kind: 'sequence', paths: [P, Q] }],
        ['an alternative path', '[ sh:alternativePath ( ex:p ex:q ) ]', { kind: 'alternative', paths: [P, Q] }],
        ['a zero or more path', '[ sh:zeroOrMorePath ex:p ]', { kind: 'zeroOrMore', path: P }],
        ['a one or more path', '[ sh:oneOrMorePath ex:p ]', { kind: 'oneOrMore', path: P }],
        ['a zero or one path', '[ sh:zeroOrOnePath ex:p ]', { kind: 'zeroOrOne', path: P }],
        ['a nested path', '( [ sh:inversePath ex:p ] [ sh:zeroOrMorePath ex:q ] )', { kind: 'sequence', paths: [{ kind: 'inverse', path: P }, { kind: 'zeroOrMore', path: Q }] }],
        ['a list that also has sh:inversePath, as a sequence', '[ rdf:first ex:p ; rdf:rest ( ex:q ) ; sh:inversePath ex:p ]', { kind: 'sequence', paths: [P, Q] }]
    ])('reads %s', (_name, turtle, expected) => {
        expect(readPath(turtle)).toEqual(expected);
    });

    it.each<[string, string, string?]>([
        ['a literal', '"p"'],
        ['a blank node without a path predicate', '[ ex:p ex:q ]'],
        ['an alternative path without a list', '[ sh:alternativePath ex:p ]'],
        ['an alternative path with an empty list', '[ sh:alternativePath () ]'],
        ['a sequence with a member that is not a path', '( ex:p "q" )'],
        ['an inverse path of something that is not a path', '[ sh:inversePath "p" ]'],
        ['a path that contains itself', '_:a', '_:a sh:inversePath _:a .']
    ])('refuses %s', (_name, turtle, more) => {
        expect(readPath(turtle, more)).toBeUndefined();
    });
});
