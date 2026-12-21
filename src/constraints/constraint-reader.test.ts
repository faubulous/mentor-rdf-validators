import { describe, expect, it } from 'vitest';
import { TestValidator } from '../tests/test-validator.js';

const EX = 'http://example.org/';

/**
 * Compiles a shape `ex:S` and gets the IRIs of its constraint components.
 * @param shape The statements about `ex:S`, without the subject.
 * @returns The local names of the components, sorted.
 */
function getComponents(shape: string): string[] {
    const validator = TestValidator.create(`ex:S a sh:NodeShape ; ${shape} .`);

    return validator.shapes
        .find(candidate => candidate.term.value === `${EX}S`)!
        .constraints.map(constraint => constraint.component.value.replace('http://www.w3.org/ns/shacl#', ''))
        .sort();
}

describe('ConstraintReader', () => {
    it.each([
        ['sh:minCount', 'sh:minCount "one"'],
        ['sh:maxCount', 'sh:maxCount -1'],
        ['sh:minLength', 'sh:minLength 1.5'],
        ['sh:datatype', 'sh:datatype "xsd:string"'],
        ['sh:nodeKind', 'sh:nodeKind ex:Kind'],
        ['sh:nodeKind', 'sh:nodeKind "sh:IRI"'],
        ['sh:pattern', 'sh:pattern ex:p'],
        ['sh:pattern', 'sh:pattern "("'],
        ['sh:languageIn', 'sh:languageIn "en"'],
        ['sh:in', 'sh:in ex:list'],
        ['sh:and', 'sh:and ex:list'],
        ['sh:uniqueLang', 'sh:uniqueLang false'],
        ['sh:closed', 'sh:closed "true"'],
        ['sh:qualifiedValueShape', 'sh:qualifiedValueShape [ sh:class ex:A ]']
    ])('skips a value of %s that is not well-formed: %s', (_parameter, shape) => {
        expect(getComponents(shape)).toEqual([]);
    });

    it('creates one constraint per value of a parameter', () => {
        expect(getComponents('sh:class ex:A, ex:B ; sh:minCount 1')).toEqual(['ClassConstraintComponent', 'ClassConstraintComponent', 'MinCountConstraintComponent']);
    });

    it('creates the constraints of sh:qualifiedValueShape for its minimum and maximum', () => {
        expect(getComponents('sh:qualifiedValueShape [ sh:class ex:A ] ; sh:qualifiedMinCount 1 ; sh:qualifiedMaxCount 2')).toEqual([
            'QualifiedMaxCountConstraintComponent',
            'QualifiedMinCountConstraintComponent'
        ]);
    });
});
