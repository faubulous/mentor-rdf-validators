import type { PropertyPath } from './property-path.js';

/**
 * A path followed zero or more times (`sh:zeroOrMorePath`), one or more times
 * (`sh:oneOrMorePath`) or at most once (`sh:zeroOrOnePath`).
 */
export interface RepeatedPath {
    /**
     * The kind of path.
     */
    readonly kind: 'zeroOrMore' | 'oneOrMore' | 'zeroOrOne';

    /**
     * The path that is repeated.
     */
    readonly path: PropertyPath;
}
