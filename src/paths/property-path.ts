import type { PredicatePath } from './predicate-path.js';
import type { InversePath } from './inverse-path.js';
import type { SequencePath } from './sequence-path.js';
import type { AlternativePath } from './alternative-path.js';
import type { RepeatedPath } from './repeated-path.js';

/**
 * A SHACL property path, as read from the value of `sh:path`.
 */
export type PropertyPath =
    | PredicatePath
    | InversePath
    | SequencePath
    | AlternativePath
    | RepeatedPath;
