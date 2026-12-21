import type * as rdfjs from '@rdfjs/types';
import type { Constraint } from '../constraints/constraint.js';
import { ConstraintReader } from '../constraints/constraint-reader.js';
import { ParameterReader } from '../constraints/parameter-reader.js';
import type { DataGraph } from '../data-graph.js';
import { GraphReader } from '../graph-reader.js';
import { PropertyPathReader } from '../paths/property-path-reader.js';
import { TermKey } from '../term-key.js';
import { ClassHierarchy } from '../validation/class-hierarchy.js';
import { Rdf } from '../vocabularies/rdf.js';
import { Rdfs } from '../vocabularies/rdfs.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Shape } from './shape.js';
import type { ShapeTargets } from './shape-targets.js';
import type { UnsupportedShapeFeature } from './unsupported-shape-feature.js';

/**
 * The predicates whose subjects are shapes.
 */
const SHAPE_PREDICATES = [Shacl.targetClass, Shacl.targetNode, Shacl.targetSubjectsOf, Shacl.targetObjectsOf, Shacl.path];

/**
 * The predicates of features beyond SHACL Core.
 */
const UNSUPPORTED_PREDICATES = [Shacl.sparql, Shacl.target];

/**
 * Compiles the shapes of a shapes graph: the shapes it declares, by type, by a target or by a
 * path, and every shape their constraints refer to.
 */
export class ShapeCompiler {
    /**
     * The compiled shapes by the key of their node.
     */
    private readonly _shapesByKey = new Map<string, Shape>();

    /**
     * The features beyond SHACL Core the shapes use.
     */
    private readonly _unsupportedFeatures: UnsupportedShapeFeature[] = [];

    /**
     * `rdfs:Class` and its subclasses in the shapes graph, by key.
     */
    private readonly _classTypes: ReadonlyMap<string, rdfjs.Term>;

    /**
     * Compiles the shapes of a shapes graph.
     * @param graph The shapes graph.
     */
    constructor(readonly graph: DataGraph) {
        this._classTypes = new ClassHierarchy(graph).getSubclasses(Rdfs.Class);

        for (const term of this._collectShapeTerms()) {
            this.getShape(term);
        }
    }

    /**
     * The compiled shapes, in the order they were compiled.
     */
    get shapes(): Shape[] {
        return [...this._shapesByKey.values()];
    }

    /**
     * The features beyond SHACL Core the shapes use.
     */
    get unsupportedFeatures(): readonly UnsupportedShapeFeature[] {
        return this._unsupportedFeatures;
    }

    /**
     * Gets the compiled shape of a node, compiling it on first use. A shape is registered before
     * its constraints are read, so that shapes can refer to each other.
     * @param term The node of the shape.
     * @returns The shape.
     */
    getShape(term: rdfjs.Term): Shape {
        const key = TermKey.get(term);
        const existing = this._shapesByKey.get(key);

        if (existing) {
            return existing;
        }

        const constraints: Constraint[] = [];
        const shape = this._createShape(term, constraints);

        this._shapesByKey.set(key, shape);
        this._collectUnsupportedFeatures(term);

        constraints.push(...ConstraintReader.read(this, term));

        return shape;
    }

    /**
     * Creates a shape without reading its constraints.
     * @param term The node of the shape.
     * @param constraints The array its constraints are added to.
     * @returns The shape.
     */
    private _createShape(term: rdfjs.Term, constraints: Constraint[]): Shape {
        const pathNode = GraphReader.getObject(this.graph, term, Shacl.path);
        const deactivated = GraphReader.getObject(this.graph, term, Shacl.deactivated);

        return {
            term,
            path: pathNode ? PropertyPathReader.read(this.graph, pathNode) : undefined,
            targets: this._readTargets(term),
            severity: GraphReader.getObject(this.graph, term, Shacl.severity) ?? Shacl.Violation,
            messages: GraphReader.getObjects(this.graph, term, Shacl.message),
            isDeactivated: deactivated !== undefined && ParameterReader.isTrue(deactivated),
            constraints
        };
    }

    /**
     * Reads the targets of a shape.
     * @param term The node of the shape.
     * @returns The targets.
     */
    private _readTargets(term: rdfjs.Term): ShapeTargets {
        const classes = GraphReader.getObjects(this.graph, term, Shacl.targetClass);

        if (this._isClass(term)) {
            classes.push(term);
        }

        return {
            classes,
            nodeStatements: [...this.graph.match(term, Shacl.targetNode, null, null)],
            subjectsOf: GraphReader.getObjects(this.graph, term, Shacl.targetSubjectsOf),
            objectsOf: GraphReader.getObjects(this.graph, term, Shacl.targetObjectsOf)
        };
    }

    /**
     * Indicates whether a node is a class in the shapes graph, which makes it an implicit class
     * target of itself when it is a shape.
     * @param term The node.
     * @returns `true` when one of its types is `rdfs:Class` or a subclass of it.
     */
    private _isClass(term: rdfjs.Term): boolean {
        for (const quad of this.graph.match(term, Rdf.type, null, null)) {
            if (this._classTypes.has(TermKey.get(quad.object))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Collects the nodes the shapes graph declares as shapes: the instances of `sh:NodeShape`
     * and `sh:PropertyShape` and the subjects of target and path statements.
     * @returns The nodes, each once.
     */
    private _collectShapeTerms(): rdfjs.Term[] {
        const terms = new Map<string, rdfjs.Term>();

        for (const shapeType of [Shacl.NodeShape, Shacl.PropertyShape]) {
            for (const quad of this.graph.match(null, Rdf.type, shapeType, null)) {
                terms.set(TermKey.get(quad.subject), quad.subject);
            }
        }

        for (const predicate of SHAPE_PREDICATES) {
            for (const quad of this.graph.match(null, predicate, null, null)) {
                terms.set(TermKey.get(quad.subject), quad.subject);
            }
        }

        return [...terms.values()];
    }

    /**
     * Notes the features beyond SHACL Core a shape uses.
     * @param term The node of the shape.
     */
    private _collectUnsupportedFeatures(term: rdfjs.Term): void {
        for (const predicate of UNSUPPORTED_PREDICATES) {
            if (GraphReader.getObject(this.graph, term, predicate)) {
                this._unsupportedFeatures.push({ shape: term, predicate });
            }
        }
    }
}
