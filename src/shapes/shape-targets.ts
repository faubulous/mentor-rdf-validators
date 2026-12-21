import type * as rdfjs from '@rdfjs/types';

/**
 * The targets a shape declares.
 */
export interface ShapeTargets {
    /**
     * The classes whose instances are focus nodes: the values of `sh:targetClass`, and the shape
     * itself when it is a class too (an implicit class target).
     */
    readonly classes: readonly rdfjs.Term[];

    /**
     * The `sh:targetNode` statements of the shapes graph; their objects are focus nodes.
     */
    readonly nodeStatements: readonly rdfjs.Quad[];

    /**
     * The predicates of `sh:targetSubjectsOf`: the subjects of their statements are focus nodes.
     */
    readonly subjectsOf: readonly rdfjs.Term[];

    /**
     * The predicates of `sh:targetObjectsOf`: the objects of their statements are focus nodes.
     */
    readonly objectsOf: readonly rdfjs.Term[];
}
