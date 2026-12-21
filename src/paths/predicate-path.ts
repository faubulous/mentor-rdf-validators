import type * as rdfjs from '@rdfjs/types';

/**
 * A predicate path: the IRI of a predicate.
 */
export interface PredicatePath {
    /**
     * The kind of path.
     */
    readonly kind: 'predicate';

    /**
     * The predicate.
     */
    readonly predicate: rdfjs.NamedNode;
}
