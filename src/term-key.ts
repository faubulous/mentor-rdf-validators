import type * as rdfjs from '@rdfjs/types';

/**
 * Builds string keys of terms, so that terms can be kept in sets and maps by value.
 */
export class TermKey {
    /**
     * Gets the key of a term: the IRI of a named node, `_:` and the label of a blank node, and
     * the lexical form, language and datatype of a literal.
     * @param term The term.
     * @returns The key.
     */
    static get(term: rdfjs.Term): string {
        switch (term.termType) {
            case 'NamedNode': {
                return term.value;
            }
            case 'BlankNode': {
                return `_:${term.value}`;
            }
            case 'Literal': {
                return `"${term.value}"@${term.language}^^${term.datatype.value}`;
            }
            default: {
                return `${term.termType}:${term.value}`;
            }
        }
    }
}
