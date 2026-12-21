import type { PropertyPath } from './property-path.js';

/**
 * An alternative path (`sh:alternativePath`): the values of any of its paths.
 */
export interface AlternativePath {
    /**
     * The kind of path.
     */
    readonly kind: 'alternative';

    /**
     * The alternatives.
     */
    readonly paths: readonly PropertyPath[];
}
