import { describe, expect, it } from 'vitest';
import { TestValidator } from '../tests/test-validator.js';

/**
 * Validates `ex:a` against a property shape on `ex:p` and summarizes the results.
 * @param constraint The constraint parameters of the property shape.
 * @param values The values of `ex:a ex:p`, in Turtle.
 * @returns The summary lines.
 */
function validateValues(constraint: string, values: string): string[] {
    const shapes = `ex:S sh:targetNode ex:a ; sh:property [ sh:path ex:p ; ${constraint} ] .`;

    return TestValidator.summarize(TestValidator.validate(shapes, `ex:a ex:p ${values} .`));
}

describe('constraints', () => {
    describe('sh:pattern', () => {
        it('ignores case with the flag i', () => {
            expect(validateValues('sh:pattern "^abc$" ; sh:flags "i"', '"ABC", "abd"')).toEqual(['ex:a Pattern abd']);
        });

        it('ignores white space in the pattern with the flag x', () => {
            expect(validateValues('sh:pattern "^a b c$" ; sh:flags "x"', '"abc", "a b c"')).toEqual(['ex:a Pattern a b c']);
        });

        it('matches the pattern literally with the flag q', () => {
            expect(validateValues('sh:pattern "a.c" ; sh:flags "q"', '"xa.cx", "abc"')).toEqual(['ex:a Pattern abc']);
        });

        it('ignores flags that are not strings', () => {
            expect(validateValues('sh:pattern "^abc$" ; sh:flags ex:i', '"ABC"')).toEqual(['ex:a Pattern ABC']);
        });

        it('matches the IRI of a node and refuses a blank node', () => {
            expect(validateValues('sh:pattern "^http"', 'ex:b, []')).toEqual(['ex:a Pattern _:']);
        });
    });

    describe('sh:minLength and sh:maxLength', () => {
        it('counts characters, not code units', () => {
            expect(validateValues('sh:maxLength 2', '"😀😀", "abc"')).toEqual(['ex:a MaxLength abc']);
        });

        it('refuses a blank node', () => {
            expect(validateValues('sh:minLength 0', '[]')).toEqual(['ex:a MinLength _:']);
        });
    });

    describe('sh:languageIn', () => {
        it('matches language ranges and the wildcard', () => {
            expect(validateValues('sh:languageIn ( "en" )', '"a"@en-GB, "b"@EN, "c"@de, "d", ex:e')).toEqual([
                'ex:a LanguageIn c',
                'ex:a LanguageIn d',
                'ex:a LanguageIn ex:e'
            ]);
            expect(validateValues('sh:languageIn ( "*" )', '"a"@en, "b"')).toEqual(['ex:a LanguageIn b']);
        });
    });

    describe('sh:uniqueLang', () => {
        it('compares language tags without regard to case', () => {
            expect(validateValues('sh:uniqueLang true', '"a"@en, "b"@EN, "c"@de, "d", "e"')).toEqual(['ex:a UniqueLang -']);
        });
    });

    describe('sh:lessThanOrEquals', () => {
        it('accepts equal values and refuses values it cannot compare', () => {
            const report = TestValidator.validate(
                'ex:S sh:targetNode ex:a ; sh:property [ sh:path ex:p ; sh:lessThanOrEquals ex:q ] .',
                'ex:a ex:p 1, 2, "x" ; ex:q 1 .'
            );

            expect(TestValidator.summarize(report)).toEqual(['ex:a LessThanOrEquals 2', 'ex:a LessThanOrEquals x']);
        });
    });

    describe('sh:qualifiedMaxCount', () => {
        it('refuses more conforming values than allowed', () => {
            expect(validateValues('sh:qualifiedValueShape [ sh:datatype xsd:integer ] ; sh:qualifiedMaxCount 1', '1, 2, "x"')).toEqual(['ex:a QualifiedMaxCount -']);
            expect(validateValues('sh:qualifiedValueShape [ sh:datatype xsd:integer ] ; sh:qualifiedMaxCount 1', '1, "x"')).toEqual([]);
        });
    });

    describe('sh:closed', () => {
        it('allows the predicates of the property shapes and refuses the others', () => {
            const report = TestValidator.validate(
                'ex:S sh:targetNode ex:a ; sh:closed true ; sh:property [ sh:path ex:p ], [ sh:path [ sh:inversePath ex:q ] ] .',
                'ex:a ex:p 1 ; ex:q 2 .'
            );

            expect(TestValidator.summarize(report)).toEqual(['ex:a Closed 2']);
            expect(report.results[0].resultPath).toEqual({ kind: 'predicate', predicate: expect.objectContaining({ value: 'http://example.org/q' }) });
        });
    });

    describe('sh:nodeKind', () => {
        it.each([
            ['sh:BlankNode', '[]'],
            ['sh:Literal', '"x"'],
            ['sh:BlankNodeOrLiteral', '[], "x"'],
            ['sh:IRIOrLiteral', 'ex:b, "x"'],
            ['sh:BlankNodeOrIRI', 'ex:b, []']
        ])('accepts the node kind %s', (nodeKind, values) => {
            expect(validateValues(`sh:nodeKind ${nodeKind}`, values)).toEqual([]);
        });
    });
});
