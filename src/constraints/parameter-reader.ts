import type * as rdfjs from '@rdfjs/types';
import { Xsd } from '../vocabularies/xsd.js';

/**
 * Reads the values of constraint parameters: integers, booleans and strings.
 */
export class ParameterReader {
    /**
     * Reads a non-negative integer, such as the value of `sh:minCount`.
     * @param term The value.
     * @returns The integer, or `undefined` when the value is not a literal with a non-negative
     * integer as its lexical form.
     */
    static getCount(term: rdfjs.Term): number | undefined {
        if (term.termType !== 'Literal' || !/^\+?[0-9]+$/.test(term.value)) {
            return undefined;
        }

        return Number(term.value);
    }

    /**
     * Reads a boolean, such as the value of `sh:closed`. SHACL activates such parameters only
     * with the literal `true`: `"1"^^xsd:boolean`, though it has the same value, does not.
     * @param term The value.
     * @returns `true` for the literal `true` of `xsd:boolean`.
     */
    static isTrue(term: rdfjs.Term): boolean {
        return term.termType === 'Literal' && term.value === 'true' && term.datatype.equals(Xsd.boolean);
    }

    /**
     * Reads a string, such as the value of `sh:pattern`.
     * @param term The value.
     * @returns The lexical form of a literal, or `undefined` for another term.
     */
    static getString(term: rdfjs.Term): string | undefined {
        return term.termType === 'Literal' ? term.value : undefined;
    }
}
