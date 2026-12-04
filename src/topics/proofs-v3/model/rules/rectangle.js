/* Proofs v3 · checking rules for grade 9 chapter 7 "מלבן" (content/g9/rectangle.js). The next chapters (מעוין, ריבוע,
   התיכון ליתר) build on these ids, and model/rules/rhombus.js + square.js reuse the helpers exported below.
   Each rule proves its claim from `known` (the given + the lines so far); the drawing only says which corners / sides
   are opposite or adjacent and where the diagonals meet.

   A rectangle is "known" when its shape line is known (ABCD מלבן): its name gives the order of the corners.

   rect-def        הגדרה (J1): a known rectangle → any of its corner angles is 90° (∢A = 90°, or ∢A = ∢B = 90°);
                   and back: all four corner angles known 90° → ABCD מלבן
   rect-pgram      (no official wording) a known rectangle → ABCD מקבילית (then every parallelogram property applies)
   rect-diags      J2: a known rectangle → AC = BD; or a diagonal's length from the other's; and, since the diagonals
                   also cut each other in half (O = where they meet), any half of one = any half of the other
                   (AO = BO, AO = OD …) — "האלכסונים במלבן שווים וחוצים זה את זה"
   rect-by-right   J3 (משפט הפוך): ABCD מקבילית (known) + one corner angle known 90° → ABCD מלבן
   rect-by-diags   J4 (משפט הפוך): ABCD מקבילית (known) + AC = BD known (or both lengths known equal, or a half of one
                   known equal to a half of the other — the parallelogram's diagonals cut each other in half) → מלבן
   rect-by-3right  J5 (grade 7): three corner angles known 90° → ABCD מלבן */
import { eq, seg, shape } from '../claims.js';
import { inside, convex, rot, angOf, aKey, corner, valOf, near, segKey, onLine } from './trapezoid.js';

export const segEq = (a, b) => eq(seg(a), seg(b));
/** The claim says "p is a <kind>" (a convex quadrilateral on the drawing) → its corners, else null. */
export const quadClaim = (c, kind, fig) => (c.k === 'shape' && c.kind === kind && c.p.length === 4 && convex(fig, c.p) ? [...c.p] : null);
/** The quadrilaterals of this kind known so far: their corners [q0, q1, q2, q3]. */
export const quads = (known, fig, kind) => known.filter((k) => k.k === 'shape' && k.kind === kind && k.p.length === 4 && convex(fig, k.p)).map((k) => [...k.p]);
/** p is known to be a <kind> (any spelling of its name). */
export const shapeKnown = (known, fig, kind, p, h) => h.isKnown(known, shape(kind, p.join('')), fig);
/** The four corner angles of p, in order: corner i is at p[i]. */
export const corners = (p) => [0, 1, 2, 3].map((i) => corner(p[(i + 3) % 4], p[i], p[(i + 1) % 4]));
/** The four sides of p: p0p1, p1p2, p2p3, p3p0. */
export const sides = (p) => [0, 1, 2, 3].map((i) => p[i] + p[(i + 1) % 4]);
/** Where the diagonals of p meet: a figure point inside both diagonals, or null. */
export const meetOf = (fig, p) => Object.keys(fig.points).find((O) => !p.includes(O) && inside(fig, O, p[0] + p[2]) && inside(fig, O, p[1] + p[3])) || null;
/** The angle a is a right angle as known (∢A = 90°, ∢A = ∢B = 90°). */
export const rightKnown = (known, fig, a) => { const v = valOf(known, fig, a); return v != null && near(v, 90); };
/** The angles a claim says are right: val(∢x, 90°) or eq(∢x, ∢y, 90) → [angles], else null. */
export function rightClaim(c, fig) {
  if (c.k === 'val' && c.x.t === 'ang' && near(c.v, 90)) { const a = angOf(fig, c.x); return a ? [a] : null; }
  if (c.k === 'eq' && c.v != null && near(c.v, 90) && c.x.t === 'ang' && c.y.t === 'ang') { const a = angOf(fig, c.x), b = angOf(fig, c.y); return a && b ? [a, b] : null; }
  return null;
}
/** The angle a is one of the corner angles of p (any name of it: ∢ABE = ∢ABC when E lies on BC). */
export const isCorner = (fig, p, a) => { const k = aKey(fig, a); return !!k && corners(p).some((x) => aKey(fig, x) === k); };
/** A known length of the segment s (val(AB) = 7), or null. */
export const lenKnown = (known, s) => { const k = known.find((x) => x.k === 'val' && x.x.t === 'seg' && segKey(x.x.p) === segKey(s)); return k ? k.v : null; };
/** The two segments of an equality claim, as keys, or null. */
export const segPair = (c) => (c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg' && segKey(c.x.p) !== segKey(c.y.p) ? [segKey(c.x.p), segKey(c.y.p)] : null);
/** The four halves of the diagonals of p (O = where they meet): [[q0O, Oq2], [q1O, Oq3]] as keys, or null. */
export function halves(fig, p) {
  const O = meetOf(fig, p);
  return O ? [[segKey(p[0] + O), segKey(O + p[2])], [segKey(p[1] + O), segKey(O + p[3])]] : null;
}
/** The pair (u, w) of segment keys is a half of one diagonal and a half of the other. */
export function crossHalves(fig, p, u, w) {
  const H = halves(fig, p);
  return !!H && ((H[0].includes(u) && H[1].includes(w)) || (H[0].includes(w) && H[1].includes(u)));
}
/** The two diagonals of p are known equal: AC = BD, or both lengths known and equal, or (when `halvesOk`, p known a
    parallelogram) a half of one known equal to a half of the other. */
export function diagsEqKnown(known, fig, p, h, halvesOk) {
  const d1 = p[0] + p[2], d2 = p[1] + p[3];
  if (h.isKnown(known, segEq(d1, d2), fig)) return true;
  const a = lenKnown(known, d1), b = lenKnown(known, d2);
  if (a != null && b != null && near(a, b)) return true;
  return !!halvesOk && known.some((k) => { const s = segPair(k); return s && crossHalves(fig, p, s[0], s[1]); });
}
/** Equal-length classes of segments from the known lines: a function same(s, t) for two segment names
    (AB = BC and BC = CD make AB, BC, CD one class; equal known lengths are one class too). */
export function segClasses(known) {
  const parent = {};
  const find = (x) => { parent[x] ??= x; return parent[x] === x ? x : (parent[x] = find(parent[x])); };
  const union = (a, b) => { parent[find(a)] = find(b); };
  const vals = [];
  for (const k of known) {
    const s = segPair(k);
    if (s) union(s[0], s[1]);
    if (k.k === 'val' && k.x.t === 'seg') vals.push([segKey(k.x.p), k.v]);
  }
  for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) if (near(vals[i][1], vals[j][1])) union(vals[i][0], vals[j][0]);
  return (s, t) => find(segKey(s)) === find(segKey(t));
}
/** The segment u lies along the line of the segment s. */
export const alongLine = (fig, u, s) => onLine(fig, u[0], s) && onLine(fig, u[1], s);

export default {
  'rect-def': (c, known, fig) => {
    const p = quadClaim(c, 'rectangle', fig);
    if (p) return corners(p).every((a) => rightKnown(known, fig, a));
    const right = rightClaim(c, fig);
    return !!right && right.every((a) => quads(known, fig, 'rectangle').some((q) => isCorner(fig, q, a)));
  },
  'rect-pgram': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'parallelogram', fig);
    return !!p && shapeKnown(known, fig, 'rectangle', p, h);
  },
  'rect-diags': (c, known, fig, facts, h) => quads(known, fig, 'rectangle').some((q) => {
    const d1 = q[0] + q[2], d2 = q[1] + q[3];
    if (c.k === 'val' && c.x.t === 'seg') {            // BD = 12 because AC = 12
      const other = segKey(c.x.p) === segKey(d1) ? d2 : segKey(c.x.p) === segKey(d2) ? d1 : null;
      const v = other && lenKnown(known, other);
      return v != null && near(v, c.v);
    }
    const s = segPair(c);
    if (!s) return false;
    return h.same(c, segEq(d1, d2), fig) || crossHalves(fig, q, s[0], s[1]);
  }),
  'rect-by-right': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rectangle', fig);
    return !!p && shapeKnown(known, fig, 'parallelogram', p, h) && corners(p).some((a) => rightKnown(known, fig, a));
  },
  'rect-by-diags': (c, known, fig, facts, h) => {
    const p = quadClaim(c, 'rectangle', fig);
    return !!p && shapeKnown(known, fig, 'parallelogram', p, h) && diagsEqKnown(known, fig, p, h, true);
  },
  'rect-by-3right': (c, known, fig) => {
    const p = quadClaim(c, 'rectangle', fig);
    return !!p && corners(p).filter((a) => rightKnown(known, fig, a)).length >= 3;
  },
};
export { rot };
