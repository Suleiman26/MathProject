/* Proofs v3 · checking rules for grade 9 chapter 6 "מקבילית" (content/g9/parallelogram.js). The next chapters
   (מלבן, מעוין, ריבוע) build on these ids. Each rule proves its claim from `known` (the given + the lines so far); the
   drawing only says which corners / sides are opposite and where the diagonals meet.

   A parallelogram is "known" when its shape line is known (ABCD מקבילית): its name gives the order of the corners.

   pgram-def          הגדרה: both pairs of opposite sides known parallel → ABCD מקבילית;
                      and back: a known parallelogram → AB ∥ DC (or AD ∥ BC)
   pgram-sides        מקבילית → a pair of opposite sides equal (AB = DC), or a side's length from its opposite side
   pgram-angles       מקבילית → a pair of opposite angles equal (∢A = ∢C), or an angle's value from its opposite angle
   pgram-adjacent     מקבילית → ∢x = v° when the angle next to it (same side) is known: v = 180° − that angle
   pgram-diags        מקבילית, the diagonals meet at O → AO = OC, BO = OD (or O אמצע AC / BD); and AC = BD once a half
                      of one is known equal to a half of the other (AO = DO → AC = 2·AO = 2·DO = BD)
   pgram-by-sides     משפט הפוך: both pairs of opposite sides known equal → מקבילית
   pgram-by-pair      משפט הפוך: one pair of opposite sides known equal AND known parallel → מקבילית
   pgram-by-diags     משפט הפוך: the diagonals meet at O, and O is known to be the middle of both → מקבילית
   pgram-by-angles    (no official wording) both pairs of opposite angles known equal → מקבילית
   pgram-by-adjacent  משפט הפוך: the four angles known, every two adjacent ones add up to 180° → מקבילית */
import { eq, seg, mid } from '../claims.js';
import { inside, along, convex, rot, angOf, aKey, corner, valOf, angEq, parKnown, isPair, near, segKey } from './trapezoid.js';

const segEq = (a, b) => eq(seg(a), seg(b));
/** The parallelograms known so far: their corners [q0, q1, q2, q3]. */
const pgrams = (known, fig) => known.filter((k) => k.k === 'shape' && k.kind === 'parallelogram' && k.p.length === 4 && convex(fig, k.p)).map((k) => [...k.p]);
/** The claim says "p is a parallelogram" → p's corners (a convex quadrilateral on the drawing), else null. */
const pgClaim = (c, fig) => (c.k === 'shape' && c.kind === 'parallelogram' && c.p.length === 4 && convex(fig, c.p) ? [...c.p] : null);
/** The four corner angles of p, in order: corner i is at p[i]. */
const corners = (p) => [0, 1, 2, 3].map((i) => corner(p[(i + 3) % 4], p[i], p[(i + 1) % 4]));
const sameAngle = (fig, a, b) => { const x = aKey(fig, a); return !!x && x === aKey(fig, b); };
/** The angle of a value claim (∢x = 40°), or null. */
const valAngle = (c, fig) => (c.k === 'val' && c.x.t === 'ang' ? angOf(fig, c.x) : null);
/** Where the diagonals of p meet: a figure point inside both diagonals. */
const meetOf = (fig, p) => Object.keys(fig.points).find((O) => !p.includes(O) && inside(fig, O, p[0] + p[2]) && inside(fig, O, p[1] + p[3])) || null;
/** O is known to be the middle of the segment s: "O אמצע s", or the two halves known equal. */
const midKnown = (known, fig, O, s, h) => h.isKnown(known, mid(O, s), fig) || h.isKnown(known, segEq(s[0] + O, O + s[1]), fig);
/** The claim is a halves-equality or a midpoint of the diagonal s through O. */
const halvesClaim = (c, fig, O, s, h) => h.same(c, mid(O, s), fig) || h.same(c, segEq(s[0] + O, O + s[1]), fig);

export default {
  'pgram-def': (c, known, fig, facts, h) => {
    const p = pgClaim(c, fig);
    if (p) return parKnown(known, fig, p[0] + p[1], p[2] + p[3]) && parKnown(known, fig, p[1] + p[2], p[3] + p[0]);
    if (c.k === 'par') return pgrams(known, fig).some((q) => [0, 1].some((i) => { const r = rot(q, i); return (along(fig, c.x, r[0] + r[1]) && along(fig, c.y, r[2] + r[3])) || (along(fig, c.y, r[0] + r[1]) && along(fig, c.x, r[2] + r[3])); }));
    return false;
  },
  'pgram-sides': (c, known, fig, facts, h) => pgrams(known, fig).some((q) => [0, 1].some((i) => {
    const r = rot(q, i), s = r[0] + r[1], t = r[2] + r[3];
    if (c.k === 'eq' && c.x.t === 'seg') return h.same(c, segEq(s, t), fig);
    if (c.k === 'val' && c.x.t === 'seg') {           // a length from the opposite side: CD = 7 because AB = 7
      const other = segKey(c.x.p) === segKey(s) ? t : segKey(c.x.p) === segKey(t) ? s : null;
      return !!other && known.some((k) => k.k === 'val' && k.x.t === 'seg' && segKey(k.x.p) === segKey(other) && near(k.v, c.v));
    }
    return false;
  })),
  'pgram-angles': (c, known, fig, facts, h) => pgrams(known, fig).some((q) => {
    const A = corners(q);
    return [0, 1].some((i) => {
      const a = A[i], b = A[i + 2];
      if (isPair(c, fig, a, b)) return true;
      const x = valAngle(c, fig);                       // ∢C = 70° because ∢A = 70°
      if (!x) return false;
      const other = sameAngle(fig, x, a) ? b : sameAngle(fig, x, b) ? a : null;
      const v = other && valOf(known, fig, other);
      return v != null && near(v, c.v);
    });
  }),
  'pgram-adjacent': (c, known, fig) => {
    const x = valAngle(c, fig);
    if (!x) return false;
    return pgrams(known, fig).some((q) => {
      const A = corners(q), i = A.findIndex((a) => sameAngle(fig, a, x));
      if (i < 0) return false;
      return [A[(i + 1) % 4], A[(i + 3) % 4]].some((n) => { const v = valOf(known, fig, n); return v != null && near(v + c.v, 180); });
    });
  },
  'pgram-diags': (c, known, fig, facts, h) => pgrams(known, fig).some((q) => {
    const O = meetOf(fig, q);
    if (!O) return false;
    if ([q[0] + q[2], q[1] + q[3]].some((s) => halvesClaim(c, fig, O, s, h))) return true;
    // the diagonals cut each other in half, so a half of one known equal to a half of the other gives AC = BD
    // (AO = DO → AC = 2·AO = 2·DO = BD; check 3 g9d #8 — the line a teacher wants before "מקבילית … היא מלבן")
    if (!h.same(c, segEq(q[0] + q[2], q[1] + q[3]), fig)) return false;
    const H1 = [segKey(q[0] + O), segKey(O + q[2])], H2 = [segKey(q[1] + O), segKey(O + q[3])];
    return known.some((k) => k.k === 'eq' && k.x.t === 'seg' && k.y.t === 'seg'
      && ((H1.includes(segKey(k.x.p)) && H2.includes(segKey(k.y.p))) || (H2.includes(segKey(k.x.p)) && H1.includes(segKey(k.y.p)))));
  }),

  'pgram-by-sides': (c, known, fig, facts, h) => {
    const p = pgClaim(c, fig);
    return !!p && h.isKnown(known, segEq(p[0] + p[1], p[2] + p[3]), fig) && h.isKnown(known, segEq(p[1] + p[2], p[3] + p[0]), fig);
  },
  'pgram-by-pair': (c, known, fig, facts, h) => {
    const p = pgClaim(c, fig);
    return !!p && [0, 1].some((i) => { const r = rot(p, i); return h.isKnown(known, segEq(r[0] + r[1], r[2] + r[3]), fig) && parKnown(known, fig, r[0] + r[1], r[2] + r[3]); });
  },
  'pgram-by-diags': (c, known, fig, facts, h) => {
    const p = pgClaim(c, fig);
    const O = p && meetOf(fig, p);
    return !!O && midKnown(known, fig, O, p[0] + p[2], h) && midKnown(known, fig, O, p[1] + p[3], h);
  },
  'pgram-by-angles': (c, known, fig, facts, h) => {
    const p = pgClaim(c, fig);
    if (!p) return false;
    const A = corners(p);
    return angEq(known, fig, A[0], A[2], h) && angEq(known, fig, A[1], A[3], h);
  },
  'pgram-by-adjacent': (c, known, fig) => {
    const p = pgClaim(c, fig);
    if (!p) return false;
    const v = corners(p).map((a) => valOf(known, fig, a));
    return v.every((x) => x != null) && [0, 1, 2, 3].every((i) => near(v[i] + v[(i + 1) % 4], 180));
  },
};
