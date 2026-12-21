import type * as rdfjs from '@rdfjs/types';

/**
 * Formats terms for messages, as in Turtle: `<iri>`, `_:label` and quoted literals.
 */
export class TermFormatter {
    /**
     * Formats a term.
     * @param term The term.
     * @returns The term as it is written in a message.
     */
    static format(term: rdfjs.Term): string {
        switch (term.termType) {
            case 'NamedNode': {
                return `<${term.value}>`;
            }
            case 'BlankNode': {
                return `_:${term.value}`;
            }
            case 'Literal': {
                return TermFormatter._formatLiteral(term);
            }
            default: {
                return term.value;
            }
        }
    }

    /**
     * Formats a literal with its language or, unless it is a plain string, its datatype.
     * @param literal The literal.
     * @returns The literal as it is written in a message.
     */
    private static _formatLiteral(literal: rdfjs.Literal): string {
        const lexicalForm = JSON.stringify(literal.value);

        if (literal.language) {
            return `${lexicalForm}@${literal.language}`;
        }

        if (literal.datatype.value === 'http://www.w3.org/2001/XMLSchema#string') {
            return lexicalForm;
        }

        return `${lexicalForm}^^<${literal.datatype.value}>`;
    }
}
