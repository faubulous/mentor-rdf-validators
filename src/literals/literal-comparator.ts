import type * as rdfjs from '@rdfjs/types';
import { Xsd } from '../vocabularies/xsd.js';
import { XsdLexicalSpace } from './xsd-lexical-space.js';

/**
 * The datatypes whose literals compare as numbers.
 */
const NUMERIC_DATATYPES: ReadonlySet<string> = new Set([
    Xsd.decimal, Xsd.float, Xsd.double, Xsd.integer, Xsd.nonPositiveInteger, Xsd.negativeInteger,
    Xsd.long, Xsd.int, Xsd.short, Xsd.byte, Xsd.nonNegativeInteger, Xsd.unsignedLong,
    Xsd.unsignedInt, Xsd.unsignedShort, Xsd.unsignedByte, Xsd.positiveInteger
].map(datatype => datatype.value));

/**
 * The datatypes whose literals compare as points in time.
 */
const TIME_DATATYPES: ReadonlySet<string> = new Set([Xsd.dateTime, Xsd.dateTimeStamp, Xsd.date].map(datatype => datatype.value));

/**
 * The largest time zone offset, in milliseconds: a time without a time zone may be this far
 * from the same time in UTC.
 */
const MAXIMUM_OFFSET = 14 * 60 * 60 * 1000;

/**
 * A point in time in milliseconds since the epoch, and whether it was written with a time zone.
 */
interface TimeValue {
    /**
     * The time in milliseconds, read as UTC when there is no time zone.
     */
    readonly milliseconds: number;

    /**
     * Whether the literal has a time zone.
     */
    readonly hasTimeZone: boolean;
}

/**
 * Compares literals by value, as SPARQL's `<` does: numbers with numbers, strings with strings,
 * booleans with booleans, dates and times with dates and times.
 */
export class LiteralComparator {
    /**
     * Compares two terms.
     * @param left The left term.
     * @param right The right term.
     * @returns A negative number when the left value is smaller, zero when the values are equal,
     * a positive number when it is larger, and `undefined` when they cannot be compared: either
     * is not a literal or is ill-typed, their kinds differ, or a time without a time zone is too
     * close to one with a time zone.
     */
    static compare(left: rdfjs.Term, right: rdfjs.Term): number | undefined {
        if (left.termType !== 'Literal' || right.termType !== 'Literal' || LiteralComparator._isIllTyped(left) || LiteralComparator._isIllTyped(right)) {
            return undefined;
        }

        const leftType = left.datatype.value;
        const rightType = right.datatype.value;

        if (NUMERIC_DATATYPES.has(leftType) && NUMERIC_DATATYPES.has(rightType)) {
            return LiteralComparator._compareNumbers(Number(left.value), Number(right.value));
        }

        if (leftType !== rightType) {
            return undefined;
        }

        if (TIME_DATATYPES.has(leftType)) {
            return LiteralComparator._compareTimes(LiteralComparator._readTime(left.value), LiteralComparator._readTime(right.value));
        }

        if (leftType === Xsd.string.value || leftType === Xsd.boolean.value) {
            return LiteralComparator._compareStrings(LiteralComparator._normalize(left), LiteralComparator._normalize(right));
        }

        return undefined;
    }

    /**
     * Indicates whether a literal is outside the lexical space of its datatype.
     * @param literal The literal.
     * @returns `true` when the literal is ill-typed.
     */
    private static _isIllTyped(literal: rdfjs.Literal): boolean {
        return XsdLexicalSpace.isIllTyped(literal.datatype.value, literal.value);
    }

    /**
     * Compares two numbers; `NaN` compares with nothing.
     * @param left The left number.
     * @param right The right number.
     * @returns The comparison, or `undefined` when either is `NaN`.
     */
    private static _compareNumbers(left: number, right: number): number | undefined {
        if (Number.isNaN(left) || Number.isNaN(right)) {
            return undefined;
        }

        return left === right ? 0 : left < right ? -1 : 1;
    }

    /**
     * Compares two strings by code point.
     * @param left The left string.
     * @param right The right string.
     * @returns The comparison.
     */
    private static _compareStrings(left: string, right: string): number {
        return left === right ? 0 : left < right ? -1 : 1;
    }

    /**
     * Gets the canonical form of a string or boolean literal: `1` and `0` are `true` and `false`.
     * @param literal The literal.
     * @returns The form to compare.
     */
    private static _normalize(literal: rdfjs.Literal): string {
        if (literal.datatype.value !== Xsd.boolean.value) {
            return literal.value;
        }

        return literal.value === '1' || literal.value === 'true' ? 'true' : 'false';
    }

    /**
     * Compares two points in time. A time without a time zone is only known to lie within 14
     * hours of the same time in UTC.
     * @param left The left time.
     * @param right The right time.
     * @returns The comparison, or `undefined` when the order is not certain.
     */
    private static _compareTimes(left: TimeValue, right: TimeValue): number | undefined {
        const difference = left.milliseconds - right.milliseconds;

        if (left.hasTimeZone === right.hasTimeZone) {
            return LiteralComparator._compareNumbers(difference, 0);
        }

        if (Math.abs(difference) > MAXIMUM_OFFSET) {
            return difference;
        }

        return undefined;
    }

    /**
     * Reads a date or a date and time.
     * @param lexicalForm The lexical form, which is in the lexical space of its datatype.
     * @returns The point in time.
     */
    private static _readTime(lexicalForm: string): TimeValue {
        const match = /^(-?\d+)-(\d\d)-(\d\d)(?:T(\d\d):(\d\d):(\d\d(?:\.\d+)?))?(Z|[+-]\d\d:\d\d)?$/.exec(lexicalForm)!;
        const [, year, month, day, hours = '0', minutes = '0', seconds = '0', timeZone] = match;
        const time = new Date(0);

        time.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
        time.setUTCHours(Number(hours), Number(minutes), 0, Math.round(Number(seconds) * 1000));

        return {
            milliseconds: time.getTime() - LiteralComparator._getOffset(timeZone),
            hasTimeZone: timeZone !== undefined
        };
    }

    /**
     * Gets the offset of a time zone.
     * @param timeZone The time zone, `Z` or `±hh:mm`, if any.
     * @returns The offset in milliseconds, zero without a time zone.
     */
    private static _getOffset(timeZone: string | undefined): number {
        if (timeZone === undefined || timeZone === 'Z') {
            return 0;
        }

        const sign = timeZone.startsWith('-') ? -1 : 1;
        const [hours, minutes] = timeZone.slice(1).split(':').map(Number);

        return sign * (hours * 60 + minutes) * 60 * 1000;
    }
}
