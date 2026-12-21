import type * as rdfjs from '@rdfjs/types';
import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TestGraph } from '../tests/test-graph.js';
import type { PropertyPath } from './property-path.js';
import { PropertyPathReader } from './property-path-reader.js';
import { PropertyPathWriter } from './property-path-writer.js';

const P = { kind: 'predicate', predicate: RdfDataFactory.namedNode('http://example.org/p') } as const;
const Q = { kind: 'predicate', predicate: RdfDataFactory.namedNode('http://example.org/q') } as const;

describe('PropertyPathWriter', () => {
    it('writes a predicate path as the predicate, without statements', () => {
        const quads: rdfjs.Quad[] = [];

        expect(PropertyPathWriter.write(P, quads)).toBe(P.predicate);
        expect(quads).toEqual([]);
    });

    it.each<[string, PropertyPath]>([
        ['an inverse path', { kind: 'inverse', path: P }],
        ['a sequence path', { kind: 'sequence', paths: [P, Q] }],
        ['an alternative path', { kind: 'alternative', paths: [P, { kind: 'inverse', path: Q }] }],
        ['a zero or more path', { kind: 'zeroOrMore', path: P }],
        ['a one or more path', { kind: 'oneOrMore', path: P }],
        ['a zero or one path', { kind: 'zeroOrOne', path: { kind: 'sequence', paths: [P, Q] } }]
    ])('writes %s that reads back the same', (_name, path) => {
        const quads: rdfjs.Quad[] = [];
        const node = PropertyPathWriter.write(path, quads);

        expect(PropertyPathReader.read(TestGraph.create(quads), node)).toEqual(path);
    });
});
