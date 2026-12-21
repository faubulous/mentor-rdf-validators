import * as fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type * as rdfjs from '@rdfjs/types';
import { TurtleLexer, TurtleQuadReader, createFileBlankNodeIdGenerator } from '@faubulous/mentor-rdf-parsers';
import { RdfStore } from 'rdf-stores';

/**
 * Builds graphs for tests from Turtle.
 */
export class TestGraph {
    /**
     * Reads Turtle into a dataset.
     * @param turtle The Turtle document.
     * @param baseIri The IRI relative IRIs are resolved against; it also names the document's
     * blank nodes, so that two documents never share one.
     * @returns The dataset.
     */
    static parse(turtle: string, baseIri = 'http://example.org/test'): rdfjs.DatasetCore {
        const tokens = new TurtleLexer(createFileBlankNodeIdGenerator(baseIri)).tokenize(turtle).tokens;
        const reader = new TurtleQuadReader();

        reader.baseIri = baseIri;

        return TestGraph.create(reader.read(tokens));
    }

    /**
     * Reads a Turtle file into a dataset.
     * @param url The file URL, which is also the base IRI.
     * @returns The dataset.
     */
    static read(url: string): rdfjs.DatasetCore {
        return TestGraph.parse(fs.readFileSync(fileURLToPath(url), 'utf8'), url);
    }

    /**
     * Creates a dataset with statements.
     * @param quads The statements.
     * @returns The dataset.
     */
    static create(quads: Iterable<rdfjs.Quad>): rdfjs.DatasetCore {
        const store = RdfStore.createDefault();

        for (const quad of quads) {
            store.addQuad(quad);
        }

        return store.asDataset();
    }
}
