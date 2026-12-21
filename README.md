# Mentor RDF Validators

[![License: LGPL-2.1](https://img.shields.io/badge/License-LGPL--2.1-blue.svg)](https://opensource.org/licenses/LGPL-2.1)
[![SHACL Core](https://img.shields.io/badge/SHACL%20Core-98%2F98-brightgreen.svg)](https://w3c.github.io/data-shapes/data-shapes-test-suite/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)](https://www.typescriptlang.org/)

**A SHACL Core validator for the Mentor toolkit, written in TypeScript.**

It compiles the shapes of a shapes graph once and validates data graphs against them. It reads
both graphs only through RDF/JS `match`, so it works on any `DatasetCore`, and it can validate a
whole data graph at once or one focus node at a time. It passes all 98 tests of the W3C SHACL 1.0
Core test suite.

## Installation

```bash
npm install @faubulous/mentor-rdf-validators
```

## Usage

### Validating a data graph

```typescript
import { ShaclValidator } from '@faubulous/mentor-rdf-validators';

const validator = new ShaclValidator(shapesGraph);
const report = validator.validate(dataGraph);

if (!report.conforms) {
    for (const result of report.results) {
        console.log(result.focusNode.value, result.sourceConstraintComponent.value, result.resultMessages[0]?.value);
    }
}
```

`report.results` holds the results with the terms of the data and shapes graphs, and no report
graph. `report.getQuads()` writes the SHACL validation report as RDF.

### Validating one focus node at a time

A caller that keeps a data graph up to date, such as an editor, resolves the targets once and
validates the focus nodes it needs:

```typescript
import { ShaclValidator, ValidationContext } from '@faubulous/mentor-rdf-validators';

const validator = new ShaclValidator(shapesGraph);
const context = new ValidationContext(dataGraph);

for (const { shape, focusNode, targetingStatements } of validator.resolveTargets(context)) {
    const results = validator.validateFocusNode(context, shape, focusNode);
}
```

Each focus node comes with its targeting statements: the `rdf:type` statements of class targets,
the statements of `sh:targetSubjectsOf` and `sh:targetObjectsOf`, and the `sh:targetNode`
statements of the shapes graph.

The context caches the class hierarchy of the data graph. After adding or removing an
`rdfs:subClassOf` statement, call `context.classHierarchy.invalidate(superclass)`.

## Semantics

- **SHACL Core only.** Shapes that use SHACL-SPARQL (`sh:sparql`, `sh:target`) are listed in
  `validator.unsupportedFeatures`; those features are ignored.
- **Class hierarchy.** `sh:targetClass` and `sh:class` follow the `rdfs:subClassOf` statements of
  the data graph, as SHACL defines a SHACL instance. Cycles end.
- **Recursive shapes**, which SHACL leaves undefined: a node checked against a shape while it is
  already being checked against it conforms.
- **Messages.** Results carry the shape's `sh:message` values, or one message in English.
- **Literals.** `sh:datatype` checks the lexical space of the XSD datatypes RDF 1.1 supports
  (`XsdLexicalSpace`); the value range constraints compare numbers, strings, booleans, dates and
  date-times as SPARQL does.

## Building

```bash
npm run build
```

## Testing

```bash
npm test
npm run test:coverage
```

The W3C SHACL 1.0 Core test suite is in [test/w3c](test/w3c); see its README for its source and
license.

## License

[LGPL-2.1-or-later](LICENSE). The W3C test suite in `test/w3c` is licensed under the
[W3C Software and Document License](test/w3c/LICENSE.md).
