import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TestValidator } from '../tests/test-validator.js';
import { Rdfs } from '../vocabularies/rdfs.js';
import { ClassHierarchy } from './class-hierarchy.js';

const EX = 'http://example.org/';

/**
 * Creates a named node in the example namespace.
 * @param localName The local name.
 * @returns The named node.
 */
function ex(localName: string) {
    return RdfDataFactory.namedNode(EX + localName);
}

/**
 * Gets the local names of a class and its subclasses, sorted.
 * @param hierarchy The hierarchy.
 * @param localName The local name of the class.
 * @returns The local names.
 */
function getSubclasses(hierarchy: ClassHierarchy, localName: string): string[] {
    return [...hierarchy.getSubclasses(ex(localName)).values()].map(term => term.value.replace(EX, '')).sort();
}

describe('ClassHierarchy', () => {
    it('collects subclasses, direct and indirect, through cycles', () => {
        const graph = TestValidator.parse('ex:B rdfs:subClassOf ex:A . ex:C rdfs:subClassOf ex:B . ex:A rdfs:subClassOf ex:C .');

        expect(getSubclasses(new ClassHierarchy(graph), 'A')).toEqual(['A', 'B', 'C']);
    });

    it('finds instances of subclasses, but not literals', () => {
        const graph = TestValidator.parse('ex:B rdfs:subClassOf ex:A . ex:b a ex:B . ex:c a ex:C .');
        const hierarchy = new ClassHierarchy(graph);

        expect(hierarchy.isInstanceOf(ex('b'), ex('A'))).toBe(true);
        expect(hierarchy.isInstanceOf(ex('c'), ex('A'))).toBe(false);
        expect(hierarchy.isInstanceOf(RdfDataFactory.literal('b'), ex('A'))).toBe(false);
    });

    it('forgets the subclasses that contain the superclass of a changed statement', () => {
        const graph = TestValidator.parse('ex:B rdfs:subClassOf ex:A . ex:Y rdfs:subClassOf ex:X .');
        const hierarchy = new ClassHierarchy(graph);

        expect(getSubclasses(hierarchy, 'A')).toEqual(['A', 'B']);
        expect(getSubclasses(hierarchy, 'X')).toEqual(['X', 'Y']);

        graph.add(RdfDataFactory.quad(ex('C'), Rdfs.subClassOf, ex('B')));
        graph.add(RdfDataFactory.quad(ex('Z'), Rdfs.subClassOf, ex('Y')));

        expect(getSubclasses(hierarchy, 'A')).toEqual(['A', 'B']);

        hierarchy.invalidate(ex('B'));

        expect(getSubclasses(hierarchy, 'A')).toEqual(['A', 'B', 'C']);
        expect(getSubclasses(hierarchy, 'X')).toEqual(['X', 'Y']);

        hierarchy.invalidate();

        expect(getSubclasses(hierarchy, 'X')).toEqual(['X', 'Y', 'Z']);
    });
});
