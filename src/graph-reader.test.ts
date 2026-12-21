import { describe, expect, it } from 'vitest';
import { GraphReader } from './graph-reader.js';
import { RdfDataFactory } from './rdf-data-factory.js';
import { TestValidator } from './tests/test-validator.js';
import { Rdf } from './vocabularies/rdf.js';

const EX = 'http://example.org/';

/**
 * Gets the object of `ex:s ex:p` in a snippet, the head of the list to read.
 * @param turtle The snippet.
 * @returns The members of the list, or `undefined`.
 */
function readList(turtle: string): string[] | undefined {
    const graph = TestValidator.parse(turtle);
    const head = GraphReader.getObject(graph, RdfDataFactory.namedNode(`${EX}s`), RdfDataFactory.namedNode(`${EX}p`))!;

    return GraphReader.getList(graph, head)?.map(member => member.value);
}

describe('GraphReader', () => {
    it('reads the objects of a subject and predicate', () => {
        const graph = TestValidator.parse('ex:s ex:p ex:a, ex:b .');

        expect(GraphReader.getObjects(graph, RdfDataFactory.namedNode(`${EX}s`), RdfDataFactory.namedNode(`${EX}p`)).map(term => term.value)).toEqual([`${EX}a`, `${EX}b`]);
        expect(GraphReader.getObject(graph, RdfDataFactory.namedNode(`${EX}s`), RdfDataFactory.namedNode(`${EX}q`))).toBeUndefined();
    });

    describe('getList', () => {
        it('reads the members of a list', () => {
            expect(readList('ex:s ex:p ( ex:a "b" ) .')).toEqual([`${EX}a`, 'b']);
        });

        it('reads the empty list', () => {
            expect(readList('ex:s ex:p () .')).toEqual([]);
        });

        it.each([
            ['a node without rdf:rest', 'ex:s ex:p [ rdf:first ex:a ] .'],
            ['a node without rdf:first', 'ex:s ex:p [ rdf:rest rdf:nil ] .'],
            ['a literal', 'ex:s ex:p "a" .'],
            ['a cycle', 'ex:s ex:p ex:l . ex:l rdf:first ex:a ; rdf:rest ex:l .']
        ])('refuses %s', (_name, turtle) => {
            expect(readList(turtle)).toBeUndefined();
        });

        it('stops at rdf:nil', () => {
            const graph = TestValidator.parse('');

            expect(GraphReader.getList(graph, Rdf.nil)).toEqual([]);
        });
    });
});
