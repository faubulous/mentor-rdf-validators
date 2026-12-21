import { RdfDataFactory } from '../rdf-data-factory.js';

const NAMESPACE = 'http://www.w3.org/2001/XMLSchema#';

/**
 * The XML Schema datatypes that RDF 1.1 supports.
 */
export const Xsd = {
    anyURI: RdfDataFactory.namedNode(`${NAMESPACE}anyURI`),
    base64Binary: RdfDataFactory.namedNode(`${NAMESPACE}base64Binary`),
    boolean: RdfDataFactory.namedNode(`${NAMESPACE}boolean`),
    byte: RdfDataFactory.namedNode(`${NAMESPACE}byte`),
    date: RdfDataFactory.namedNode(`${NAMESPACE}date`),
    dateTime: RdfDataFactory.namedNode(`${NAMESPACE}dateTime`),
    dateTimeStamp: RdfDataFactory.namedNode(`${NAMESPACE}dateTimeStamp`),
    dayTimeDuration: RdfDataFactory.namedNode(`${NAMESPACE}dayTimeDuration`),
    decimal: RdfDataFactory.namedNode(`${NAMESPACE}decimal`),
    double: RdfDataFactory.namedNode(`${NAMESPACE}double`),
    duration: RdfDataFactory.namedNode(`${NAMESPACE}duration`),
    float: RdfDataFactory.namedNode(`${NAMESPACE}float`),
    gDay: RdfDataFactory.namedNode(`${NAMESPACE}gDay`),
    gMonth: RdfDataFactory.namedNode(`${NAMESPACE}gMonth`),
    gMonthDay: RdfDataFactory.namedNode(`${NAMESPACE}gMonthDay`),
    gYear: RdfDataFactory.namedNode(`${NAMESPACE}gYear`),
    gYearMonth: RdfDataFactory.namedNode(`${NAMESPACE}gYearMonth`),
    hexBinary: RdfDataFactory.namedNode(`${NAMESPACE}hexBinary`),
    int: RdfDataFactory.namedNode(`${NAMESPACE}int`),
    integer: RdfDataFactory.namedNode(`${NAMESPACE}integer`),
    language: RdfDataFactory.namedNode(`${NAMESPACE}language`),
    long: RdfDataFactory.namedNode(`${NAMESPACE}long`),
    Name: RdfDataFactory.namedNode(`${NAMESPACE}Name`),
    NCName: RdfDataFactory.namedNode(`${NAMESPACE}NCName`),
    negativeInteger: RdfDataFactory.namedNode(`${NAMESPACE}negativeInteger`),
    NMTOKEN: RdfDataFactory.namedNode(`${NAMESPACE}NMTOKEN`),
    nonNegativeInteger: RdfDataFactory.namedNode(`${NAMESPACE}nonNegativeInteger`),
    nonPositiveInteger: RdfDataFactory.namedNode(`${NAMESPACE}nonPositiveInteger`),
    normalizedString: RdfDataFactory.namedNode(`${NAMESPACE}normalizedString`),
    positiveInteger: RdfDataFactory.namedNode(`${NAMESPACE}positiveInteger`),
    short: RdfDataFactory.namedNode(`${NAMESPACE}short`),
    string: RdfDataFactory.namedNode(`${NAMESPACE}string`),
    time: RdfDataFactory.namedNode(`${NAMESPACE}time`),
    token: RdfDataFactory.namedNode(`${NAMESPACE}token`),
    unsignedByte: RdfDataFactory.namedNode(`${NAMESPACE}unsignedByte`),
    unsignedInt: RdfDataFactory.namedNode(`${NAMESPACE}unsignedInt`),
    unsignedLong: RdfDataFactory.namedNode(`${NAMESPACE}unsignedLong`),
    unsignedShort: RdfDataFactory.namedNode(`${NAMESPACE}unsignedShort`),
    yearMonthDuration: RdfDataFactory.namedNode(`${NAMESPACE}yearMonthDuration`)
} as const;
