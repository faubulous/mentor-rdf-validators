import { describe, expect, it } from 'vitest';
import { RdfDataFactory } from '../rdf-data-factory.js';
import { TestValidator } from '../tests/test-validator.js';
import { Shacl } from '../vocabularies/shacl.js';
import { ValidationContext } from './validation-context.js';

const EX = 'http://example.org/';

describe('ShaclValidator', () => {
    describe('resolveTargets', () => {
        it('returns each focus node once, with every statement that targets it', () => {
            const validator = TestValidator.create(`
                ex:S a sh:NodeShape ;
                    sh:targetClass ex:A ;
                    sh:targetSubjectsOf ex:p ;
                    sh:targetObjectsOf ex:q ;
                    sh:targetNode ex:n, ex:a .
            `);
            const data = TestValidator.parse(`
                ex:B rdfs:subClassOf ex:A .
                ex:a a ex:B ; ex:p ex:o .
                ex:x ex:q ex:a, "v" .
            `);
            const targets = validator.resolveTargets(new ValidationContext(data));
            const summary = targets
                .map(target => `${target.focusNode.value.replace(EX, 'ex:')} ${target.targetingStatements.map(statement => statement.predicate.value.replace(/.*[#/]/, '')).sort().join(',')}`)
                .sort();

            expect(summary).toEqual([
                'ex:a p,q,targetNode,type',
                'ex:n targetNode',
                'v q'
            ]);
        });

        it('targets the instances of a shape that is a class', () => {
            const validator = TestValidator.create('ex:S a sh:NodeShape, rdfs:Class . ex:T a sh:NodeShape, ex:MyClass . ex:MyClass rdfs:subClassOf rdfs:Class .');
            const targets = validator.resolveTargets(new ValidationContext(TestValidator.parse('ex:a a ex:S . ex:b a ex:T .')));

            expect(targets.map(target => target.focusNode.value).sort()).toEqual([`${EX}a`, `${EX}b`]);
        });

        it('finds classes below rdfs:Class through a subclass cycle in the shapes graph', () => {
            const validator = TestValidator.create('ex:S a sh:NodeShape, ex:K . ex:K rdfs:subClassOf ex:L . ex:L rdfs:subClassOf ex:K, rdfs:Class .');
            const targets = validator.resolveTargets(new ValidationContext(TestValidator.parse('ex:a a ex:S .')));

            expect(targets.map(target => target.focusNode.value)).toEqual([`${EX}a`]);
        });
    });

    it('validates one focus node against one shape', () => {
        const validator = TestValidator.create('ex:S a sh:NodeShape ; sh:property [ sh:path ex:p ; sh:minCount 1 ] .');
        const shape = validator.shapes.find(candidate => candidate.term.value === `${EX}S`)!;
        const results = validator.validateFocusNode(new ValidationContext(TestValidator.parse('')), shape, RdfDataFactory.namedNode(`${EX}a`));

        expect(results.map(result => result.sourceConstraintComponent)).toEqual([Shacl.MinCountConstraintComponent]);
    });

    it('lists the features beyond SHACL Core the shapes use', () => {
        const validator = TestValidator.create('ex:S a sh:NodeShape ; sh:sparql [ sh:select "" ] ; sh:target [ a ex:T ] .');

        expect(validator.unsupportedFeatures.map(feature => feature.predicate)).toEqual([Shacl.sparql, Shacl.target]);
    });

    it('copies the severity and the messages of the shape', () => {
        const report = TestValidator.validate('ex:S sh:targetNode ex:a ; sh:severity sh:Warning ; sh:message "One"@en, "Eins"@de ; sh:class ex:A .', '');
        const [result] = report.results;

        expect(result.resultSeverity).toEqual(Shacl.Warning);
        expect(result.resultMessages.map(message => message.value).sort()).toEqual(['Eins', 'One']);
    });

    it('writes a message in English when the shape has none', () => {
        const report = TestValidator.validate('ex:S sh:targetNode ex:a ; sh:class ex:A .', '');

        expect(report.results[0].resultMessages.map(message => message.value)).toEqual([`The value is not an instance of <${EX}A>.`]);
    });

    it('treats every node as conforming to a deactivated shape', () => {
        const report = TestValidator.validate(`
            ex:S sh:targetNode ex:a ; sh:node ex:D ; sh:not ex:D .
            ex:D sh:deactivated true ; sh:class ex:A .
        `, '');

        expect(TestValidator.summarize(report)).toEqual(['ex:a Not ex:a']);
    });

    it('ends recursive shapes', () => {
        const report = TestValidator.validate(`
            ex:S sh:targetNode ex:a ; sh:property [ sh:path ex:p ; sh:node ex:S ] ; sh:class ex:A .
        `, 'ex:a ex:p ex:a .');

        expect(TestValidator.summarize(report)).toEqual(['ex:a Class ex:a', 'ex:a Node ex:a']);
    });
});
