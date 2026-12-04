/* Proofs v3 · checking rules for grade 9 chapter 9 "ריבוע" (content/g9/square.js). Helpers: ./rectangle.js, ./rhombus.js.
   Each rule proves its claim from `known` (the given + the lines so far). A square is "known" when its shape line is
   (ABCD ריבוע).

   sq-def               הגדרה (L1): all four sides known equal AND all four corner angles known 90° → ריבוע;
                        and back: a known square → any two of its sides are equal, or any corner angle is 90°
   sq-rect-rhom         (no official wording) a known square → ABCD מלבן, or ABCD מעוין (then their properties apply)
   sq-by-rhom-diags     L2 (משפט הפוך): ABCD מעוין (known) + the diagonals known equal (AC = BD, or a half of one known
                        equal to a half of the other — a rhombus's diagonals cut each other in half) → ריבוע
   sq-by-rect-adjacent  L3 (משפט הפוך): ABCD מלבן (known) + two adjacent sides known equal → ריבוע */
import { quadClaim, quads, shapeKnown, corners, rightKnown, rightClaim, isCorner, diagsEqKnown } from './rectangle.js';
import { allSidesKnown, adjacentKnown, sidesClaim } from './rhombus.js';

export default {
  'sq-def': (c, known, fig) => {
    const p = quadClaim(c, 'square', fig);
    if (p) return allSidesKnown(known, p) && corners(p).every((a) => rightKnown(known, fig, a));
    const right = rightClaim(c, fig);
    if (right) return right.every((a) => quads(known, fig, 'square').some((q) => isCorner(fig, q, a)));
    return quads(known, fig, 'square').some((q) => sidesClaim(c, known, q));
  },
  'sq-rect-rhom': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rectangle', fig) || quadClaim(c, 'rhombus', fig);
    return !!p && shapeKnown(known, fig, 'square', p, h);
  },
  'sq-by-rhom-diags': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'square', fig);
    return !!p && shapeKnown(known, fig, 'rhombus', p, h) && diagsEqKnown(known, fig, p, h, true);
  },
  'sq-by-rect-adjacent': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'square', fig);
    return !!p && shapeKnown(known, fig, 'rectangle', p, h) && adjacentKnown(known, p);
  },
};
