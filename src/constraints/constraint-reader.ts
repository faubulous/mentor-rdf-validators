import type * as rdfjs from '@rdfjs/types';
import { GraphReader } from '../graph-reader.js';
import type { ShapeCompiler } from '../shapes/shape-compiler.js';
import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import { AndConstraint } from './and-constraint.js';
import { ClassConstraint } from './class-constraint.js';
import { ClosedConstraint } from './closed-constraint.js';
import type { Constraint } from './constraint.js';
import type { ConstraintSource } from './constraint-source.js';
import { DatatypeConstraint } from './datatype-constraint.js';
import { DisjointConstraint } from './disjoint-constraint.js';
import { EqualsConstraint } from './equals-constraint.js';
import { HasValueConstraint } from './has-value-constraint.js';
import { InConstraint } from './in-constraint.js';
import { LanguageInConstraint } from './language-in-constraint.js';
import { LengthConstraint } from './length-constraint.js';
import { LessThanConstraint } from './less-than-constraint.js';
import { MaxCountConstraint } from './max-count-constraint.js';
import { MinCountConstraint } from './min-count-constraint.js';
import { NodeConstraint } from './node-constraint.js';
import { NodeKindConstraint } from './node-kind-constraint.js';
import { NotConstraint } from './not-constraint.js';
import { OrConstraint } from './or-constraint.js';
import { ParameterReader } from './parameter-reader.js';
import { PatternConstraint } from './pattern-constraint.js';
import { PropertyConstraint } from './property-constraint.js';
import { QualifiedValueShapeConstraint } from './qualified-value-shape-constraint.js';
import { UniqueLangConstraint } from './unique-lang-constraint.js';
import { ValueRangeConstraint } from './value-range-constraint.js';
import { XoneConstraint } from './xone-constraint.js';

/**
 * Creates the constraints of one parameter statement.
 */
type ConstraintFactory = (source: ConstraintSource) => Constraint | Constraint[] | undefined;

/**
 * Reads the constraints of a shape from its parameters in the shapes graph.
 */
export class ConstraintReader {
    /**
     * The factory of each parameter that creates constraints, by the IRI of the parameter. Parameters
     * that only modify another one, such as `sh:flags` or `sh:qualifiedMinCount`, are read by the
     * factory of the main parameter.
     */
    private static readonly _factories: ReadonlyMap<string, ConstraintFactory> = new Map<string, ConstraintFactory>([
        [Shacl.class.value, source => ClassConstraint.create(source.value)],
        [Shacl.datatype.value, source => DatatypeConstraint.create(source.value)],
        [Shacl.nodeKind.value, source => NodeKindConstraint.create(source.value)],
        [Shacl.minCount.value, source => MinCountConstraint.create(source.value)],
        [Shacl.maxCount.value, source => MaxCountConstraint.create(source.value)],
        [Shacl.minExclusive.value, source => ValueRangeConstraint.create(source.parameter, source.value)],
        [Shacl.minInclusive.value, source => ValueRangeConstraint.create(source.parameter, source.value)],
        [Shacl.maxExclusive.value, source => ValueRangeConstraint.create(source.parameter, source.value)],
        [Shacl.maxInclusive.value, source => ValueRangeConstraint.create(source.parameter, source.value)],
        [Shacl.minLength.value, source => LengthConstraint.create(source.parameter, source.value)],
        [Shacl.maxLength.value, source => LengthConstraint.create(source.parameter, source.value)],
        [Shacl.pattern.value, source => PatternConstraint.create(source.value, source.compiler.graph, source.shape)],
        [Shacl.languageIn.value, source => LanguageInConstraint.create(source.value, source.compiler.graph)],
        [Shacl.uniqueLang.value, source => UniqueLangConstraint.create(source.value)],
        [Shacl.equals.value, source => EqualsConstraint.create(source.value)],
        [Shacl.disjoint.value, source => DisjointConstraint.create(source.value)],
        [Shacl.lessThan.value, source => LessThanConstraint.create(source.parameter, source.value)],
        [Shacl.lessThanOrEquals.value, source => LessThanConstraint.create(source.parameter, source.value)],
        [Shacl.not.value, source => new NotConstraint(source.compiler.getShape(source.value))],
        [Shacl.and.value, source => ConstraintReader._createShapeListConstraint(source, AndConstraint)],
        [Shacl.or.value, source => ConstraintReader._createShapeListConstraint(source, OrConstraint)],
        [Shacl.xone.value, source => ConstraintReader._createShapeListConstraint(source, XoneConstraint)],
        [Shacl.node.value, source => new NodeConstraint(source.compiler.getShape(source.value))],
        [Shacl.property.value, source => new PropertyConstraint(source.compiler.getShape(source.value))],
        [Shacl.qualifiedValueShape.value, source => ConstraintReader._createQualifiedValueShapeConstraints(source)],
        [Shacl.closed.value, source => ConstraintReader._createClosedConstraint(source)],
        [Shacl.hasValue.value, source => HasValueConstraint.create(source.value)],
        [Shacl.in.value, source => InConstraint.create(source.value, source.compiler.graph)]
    ]);

    /**
     * Reads the constraints of a shape. A parameter value that is not well-formed is skipped.
     * @param compiler The compiler.
     * @param shape The node of the shape.
     * @returns The constraints.
     */
    static read(compiler: ShapeCompiler, shape: rdfjs.Term): Constraint[] {
        const constraints: Constraint[] = [];

        for (const quad of compiler.graph.match(shape, null, null, null)) {
            const factory = ConstraintReader._factories.get(quad.predicate.value);
            const created = factory?.({ compiler, shape, parameter: quad.predicate, value: quad.object });

            if (Array.isArray(created)) {
                constraints.push(...created);
            } else if (created) {
                constraints.push(created);
            }
        }

        return constraints;
    }

    /**
     * Creates a constraint over an RDF list of shapes: `sh:and`, `sh:or` or `sh:xone`.
     * @param source The parameter statement.
     * @param type The constraint class.
     * @returns The constraint, or `undefined` when the value is not a list.
     */
    private static _createShapeListConstraint(source: ConstraintSource, type: new (shapes: readonly Shape[]) => Constraint): Constraint | undefined {
        const members = GraphReader.getList(source.compiler.graph, source.value);

        return members ? new type(members.map(member => source.compiler.getShape(member))) : undefined;
    }

    /**
     * Creates the constraints of `sh:qualifiedValueShape`: one for `sh:qualifiedMinCount` and one
     * for `sh:qualifiedMaxCount`, as the shape has them.
     * @param source The parameter statement.
     * @returns The constraints.
     */
    private static _createQualifiedValueShapeConstraints(source: ConstraintSource): Constraint[] {
        const { compiler, shape } = source;
        const qualifiedShape = compiler.getShape(source.value);
        const disjoint = GraphReader.getObject(compiler.graph, shape, Shacl.qualifiedValueShapesDisjoint);
        const siblings = disjoint && ParameterReader.isTrue(disjoint) ? ConstraintReader._getSiblingShapes(compiler, shape, source.value) : [];
        const counts = [
            [Shacl.qualifiedMinCount, Shacl.QualifiedMinCountConstraintComponent],
            [Shacl.qualifiedMaxCount, Shacl.QualifiedMaxCountConstraintComponent]
        ] as const;
        const constraints: Constraint[] = [];

        for (const [parameter, component] of counts) {
            const countNode = GraphReader.getObject(compiler.graph, shape, parameter);
            const count = countNode ? ParameterReader.getCount(countNode) : undefined;

            if (count !== undefined) {
                constraints.push(new QualifiedValueShapeConstraint(component, qualifiedShape, count, siblings));
            }
        }

        return constraints;
    }

    /**
     * Creates the constraint of `sh:closed true`, allowing the predicates of the shape's property
     * shapes and the values of `sh:ignoredProperties`.
     * @param source The parameter statement.
     * @returns The constraint, or `undefined` when the value is not `true`.
     */
    private static _createClosedConstraint(source: ConstraintSource): Constraint | undefined {
        if (!ParameterReader.isTrue(source.value)) {
            return undefined;
        }

        const { compiler, shape } = source;
        const allowed = new Set<string>();
        const ignored = GraphReader.getObject(compiler.graph, shape, Shacl.ignoredProperties);

        for (const propertyShape of GraphReader.getObjects(compiler.graph, shape, Shacl.property)) {
            const path = compiler.getShape(propertyShape).path;

            if (path?.kind === 'predicate') {
                allowed.add(path.predicate.value);
            }
        }

        for (const predicate of (ignored ? GraphReader.getList(compiler.graph, ignored) : undefined) ?? []) {
            allowed.add(predicate.value);
        }

        return new ClosedConstraint(allowed);
    }

    /**
     * Gets the sibling shapes of a qualified value shape: the qualified value shapes of the other
     * property shapes of every shape that has this property shape.
     * @param compiler The compiler.
     * @param shape The node of the property shape.
     * @param qualifiedShape The node of its qualified value shape.
     * @returns The sibling shapes.
     */
    private static _getSiblingShapes(compiler: ShapeCompiler, shape: rdfjs.Term, qualifiedShape: rdfjs.Term): Shape[] {
        const siblings: Shape[] = [];

        for (const parentQuad of compiler.graph.match(null, Shacl.property, shape, null)) {
            for (const otherShape of GraphReader.getObjects(compiler.graph, parentQuad.subject, Shacl.property)) {
                for (const sibling of GraphReader.getObjects(compiler.graph, otherShape, Shacl.qualifiedValueShape)) {
                    if (!otherShape.equals(shape) && !sibling.equals(qualifiedShape)) {
                        siblings.push(compiler.getShape(sibling));
                    }
                }
            }
        }

        return siblings;
    }
}
