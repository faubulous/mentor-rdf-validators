import type * as rdfjs from '@rdfjs/types';

/**
 * A feature beyond SHACL Core that a shape uses, such as SHACL-SPARQL constraints (`sh:sparql`)
 * or SPARQL-based targets (`sh:target`). The validator ignores it.
 */
export interface UnsupportedShapeFeature {
    /**
     * The shape.
     */
    readonly shape: rdfjs.Term;

    /**
     * The predicate of the feature.
     */
    readonly predicate: rdfjs.NamedNode;
}
