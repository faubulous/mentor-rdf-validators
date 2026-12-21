import type { PropertyPath } from './property-path.js';

/**
 * An inverse path (`sh:inversePath`).
 */
export interface InversePath {
    /**
     * The kind of path.
     */
    readonly kind: 'inverse';

    /**
     * The path that is followed backwards.
     */
    readonly path: PropertyPath;
}
