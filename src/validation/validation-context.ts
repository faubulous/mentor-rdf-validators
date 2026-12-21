import type { DataGraph } from '../data-graph.js';
import { ClassHierarchy } from './class-hierarchy.js';

/**
 * The data graph a validation reads, with the class hierarchy computed from it. Keep a context
 * for as long as the data graph is unchanged, or tell its class hierarchy what changed.
 */
export class ValidationContext {
    /**
     * The class hierarchy of the data graph.
     */
    readonly classHierarchy: ClassHierarchy;

    /**
     * Creates a context.
     * @param dataGraph The data graph.
     */
    constructor(readonly dataGraph: DataGraph) {
        this.classHierarchy = new ClassHierarchy(dataGraph);
    }
}
