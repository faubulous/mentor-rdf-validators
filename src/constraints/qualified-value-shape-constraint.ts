import type * as rdfjs from '@rdfjs/types';
import type { Shape } from '../shapes/shape.js';
import { Shacl } from '../vocabularies/shacl.js';
import type { Constraint } from './constraint.js';
import type { ConstraintEvaluation } from './constraint-evaluation.js';

/**
 * `sh:qualifiedValueShape` with `sh:qualifiedMinCount` or `sh:qualifiedMaxCount`: at least, or at
 * most, so many value nodes conform to a shape. With `sh:qualifiedValueShapesDisjoint true`, a
 * value node counts only if it conforms to none of the sibling shapes: the qualified value shapes
 * of the other property shapes of the same parent shapes.
 */
export class QualifiedValueShapeConstraint implements Constraint {
    /**
     * Creates the constraint.
     * @param component `sh:QualifiedMinCountConstraintComponent` or
     * `sh:QualifiedMaxCountConstraintComponent`.
     * @param _shape The qualified value shape.
     * @param _count The least or greatest number of conforming value nodes.
     * @param _siblingShapes The sibling shapes, empty unless the shapes are disjoint.
     */
    constructor(
        readonly component: rdfjs.NamedNode,
        private readonly _shape: Shape,
        private readonly _count: number,
        private readonly _siblingShapes: readonly Shape[]
    ) {}

    /**
     * @inheritdoc
     */
    evaluate(evaluation: ConstraintEvaluation): void {
        const isMinimum = this.component.equals(Shacl.QualifiedMinCountConstraintComponent);
        const count = evaluation.valueNodes.filter(valueNode => this._counts(evaluation, valueNode)).length;

        if (isMinimum ? count < this._count : count > this._count) {
            evaluation.addResult(this.component, undefined, `${isMinimum ? 'Fewer' : 'More'} than ${this._count} values conform to the qualified value shape.`);
        }
    }

    /**
     * Indicates whether a value node counts: it conforms to the shape and to none of the siblings.
     * @param evaluation The evaluation.
     * @param valueNode The value node.
     * @returns `true` when it counts.
     */
    private _counts(evaluation: ConstraintEvaluation, valueNode: rdfjs.Term): boolean {
        return evaluation.conforms(this._shape, valueNode)
            && !this._siblingShapes.some(sibling => evaluation.conforms(sibling, valueNode));
    }
}
