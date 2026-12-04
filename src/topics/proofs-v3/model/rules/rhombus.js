/* Proofs v3 · checking rules for grade 9 chapter 8 "מעוין" (content/g9/rhombus.js). Helpers: ./rectangle.js.
   Each rule proves its claim from `known` (the given + the lines so far); the drawing only says which corners / sides
   are opposite or adjacent and where the diagonals meet. A rhombus is "known" when its shape line is (ABCD מעוין).

   rhom-def           הגדרה (K1): all four sides known equal (a chain of equalities, or equal known lengths) → מעוין;
                      and back: a known rhombus → any two of its sides are equal (or a side's length from another's)
   rhom-pgram         (no official wording) a known rhombus → ABCD מקבילית
   rhom-diags-perp    K2: a known rhombus → AC ⊥ BD (any segments along the two diagonals), or the angles where the
                      diagonals meet are right (∢AOB = 90°, ∢AOB = ∢AOD = 90°)
   rhom-diags-bisect  K3: a known rhombus → a diagonal bisects the corner angles it starts from: AC חוצה את ∢BAD, or the
                      two halves equal (∢BAC = ∢DAC, any names along the sides), or a half's value from the other half
   rhom-by-adjacent   K4 (משפט הפוך): ABCD מקבילית (known) + two adjacent sides known equal → מעוין
   rhom-by-perp       K5 (משפט הפוך): ABCD מקבילית (known) + the diagonals known perpendicular (AC ⊥ BD along them,
                      or a known right angle where they meet) → מעוין
   rhom-by-bisect     K6 (משפט הפוך): ABCD מקבילית (known) + a diagonal known to bisect a corner angle (חוצה, or the two
                      halves known equal) → מעוין */
import { angOf, aKey, valOf, near, angEq, isPair } from './trapezoid.js';
import {
  segEq, quadClaim, quads, shapeKnown, corners, sides, meetOf, rightKnown, rightClaim, lenKnown, segPair, segClasses, alongLine,
} from './rectangle.js';
import { segKey } from '../../../proofs/core.js';

/** The two halves of corner i of p, cut by the diagonal from p[i]: [{ v, r }, { v, r }]. */
export const halvesAt = (p, i) => { const v = p[i], o = p[(i + 2) % 4]; return [{ v, r: [p[(i + 3) % 4], o] }, { v, r: [o, p[(i + 1) % 4]] }]; };
/** The claim c says a diagonal of p bisects the corner angle at p[i]. */
function bisClaim(c, fig, p, i) {
  const [u, w] = halvesAt(p, i), d = p[i] + p[(i + 2) % 4];
  if (c.k === 'bis') {
    const a = angOf(fig, { t: 'ang', p: c.a });
    return !!a && a.v === p[i] && c.s.includes(p[i]) && alongLine(fig, c.s, d) && aKey(fig, a) === aKey(fig, corners(p)[i]);
  }
  return isPair(c, fig, u, w);
}
/** A diagonal of p is known to bisect the corner angle at p[i] (חוצה, or the two halves known equal). */
const bisKnown = (known, fig, p, i, h) => known.some((k) => k.k === 'bis' && bisClaim(k, fig, p, i)) || angEq(known, fig, ...halvesAt(p, i), h);
/** The angle a has its vertex where the diagonals of p meet, one arm along each diagonal. */
function atMeet(fig, p, a) {
  const O = meetOf(fig, p);
  if (!O || a.v !== O || a.r.includes(O)) return false;
  const d1 = p[0] + p[2], d2 = p[1] + p[3], on = (q, s) => alongLine(fig, O + q, s);
  return (on(a.r[0], d1) && on(a.r[1], d2)) || (on(a.r[0], d2) && on(a.r[1], d1));
}
/** The claim x ⊥ y lies along the two diagonals of p. */
const perpDiags = (c, fig, p) => c.k === 'perp' && [[p[0] + p[2], p[1] + p[3]], [p[1] + p[3], p[0] + p[2]]].some(([s, t]) => alongLine(fig, c.x, s) && alongLine(fig, c.y, t));
/** The diagonals of p are known perpendicular: a known x ⊥ y along them, or a known right angle where they meet. */
export function perpKnown(known, fig, p) {
  if (known.some((k) => perpDiags(k, fig, p))) return true;
  const O = meetOf(fig, p);
  if (!O) return false;
  const ends = [p[0], p[1], p[2], p[3]];
  return ends.some((x, i) => rightKnown(known, fig, { v: O, r: [x, ends[(i + 1) % 4]] }));
}
/** All four sides of p known equal. */
export const allSidesKnown = (known, p) => { const same = segClasses(known), s = sides(p); return s.every((x) => same(x, s[0])); };
/** Two adjacent sides of p known equal. */
export const adjacentKnown = (known, p) => { const same = segClasses(known), s = sides(p); return [0, 1, 2, 3].some((i) => same(s[i], s[(i + 1) % 4])); };
/** The claim is two sides of q equal (any two), or a side's length from another side's known length. */
export function sidesClaim(c, known, q) {
  const S = sides(q).map(segKey);
  const s = segPair(c);
  if (s) return S.includes(s[0]) && S.includes(s[1]);
  if (c.k === 'val' && c.x.t === 'seg' && S.includes(segKey(c.x.p))) return S.some((t) => t !== segKey(c.x.p) && (() => { const v = lenKnown(known, t); return v != null && near(v, c.v); })());
  return false;
}

export default {
  'rhom-def': (c, known, fig) => {
    const p = quadClaim(c, 'rhombus', fig);
    if (p) return allSidesKnown(known, p);
    return quads(known, fig, 'rhombus').some((q) => sidesClaim(c, known, q));
  },
  'rhom-pgram': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'parallelogram', fig);
    return !!p && shapeKnown(known, fig, 'rhombus', p, h);
  },
  'rhom-diags-perp': (c, known, fig) => quads(known, fig, 'rhombus').some((q) => {
    if (c.k === 'perp') return perpDiags(c, fig, q);
    const right = rightClaim(c, fig);
    return !!right && right.every((a) => atMeet(fig, q, a));
  }),
  'rhom-diags-bisect': (c, known, fig) => quads(known, fig, 'rhombus').some((q) => [0, 1, 2, 3].some((i) => {
    if (bisClaim(c, fig, q, i)) return true;
    if (c.k !== 'val' || c.x.t !== 'ang') return false;     // ∢BAC = 35° because ∢DAC = 35°
    const a = angOf(fig, c.x), [u, w] = halvesAt(q, i);
    const other = a && (aKey(fig, a) === aKey(fig, u) ? w : aKey(fig, a) === aKey(fig, w) ? u : null);
    const v = other && valOf(known, fig, other);
    return v != null && near(v, c.v);
  })),
  'rhom-by-adjacent': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rhombus', fig);
    return !!p && shapeKnown(known, fig, 'parallelogram', p, h) && adjacentKnown(known, p);
  },
  'rhom-by-perp': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rhombus', fig);
    return !!p && shapeKnown(known, fig, 'parallelogram', p, h) && perpKnown(known, fig, p);
  },
  'rhom-by-bisect': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rhombus', fig);
    return !!p && shapeKnown(known, fig, 'parallelogram', p, h) && [0, 1, 2, 3].some((i) => bisKnown(known, fig, p, i, h));
  },
};
export { segEq };
