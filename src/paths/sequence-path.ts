import type { PropertyPath } from './property-path.js';

/**
 * A sequence path: an RDF list of at least two paths, followed one after the other.
 */
export interface SequencePath {
    /**
     * The kind of path.
     */
    readonly kind: 'sequence';

    /**
     * The paths, in order.
     */
    readonly paths: readonly PropertyPath[];
}
