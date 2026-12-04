/* Proofs v3 · checking rules for grade 9 chapter 2 "משולש שווה שוקיים — משפטים הפוכים" (content/g9/isosceles9.js).
   The grade 8 rules (model/rules/isosceles.js) already check iso-def, iso-base-angles, iso-apex and the converses E2,
   E4, E5. Grade 9 adds one converse (docs/proofs/ministry-theorems.md, E6 [ת]):

   iso-conv-med-bis  XD תיכון ל־BC וגם XD חוצה את ∢BXC  →  △XBC שווה שוקיים (ראש X), or XB = XC

   Like the other converses, the rule proves the claim from `known` (the given + the lines so far): the median and the
   bisector must be ONE segment from the same corner X. The drawing only says where the foot D lies (between B and C). */
import { bis, median } from '../claims.js';

/* the triangle X, B, C is a real triangle on the drawing */
function triOk(fig, X, B, C) {
  const P = fig.points, a = P[X], b = P[B], c = P[C];
  if (!a || !b || !c || new Set([X, B, C]).size !== 3) return false;
  return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-9;
}
/* The triangle a claim says is isosceles: shape('isosceles', 'XBC', 'X') or the legs XB = XC → { X, B, C } */
function apexOf(c) {
  if (c.k === 'shape' && c.kind === 'isosceles' && c.apex && c.p.length === 3) { const [B, C] = [...c.p].filter((q) => q !== c.apex); return { X: c.apex, B, C }; }
  if (c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg') {
    const X = [...c.x.p].find((q) => c.y.p.includes(q));
    if (!X || c.x.p === c.y.p) return null;
    const B = [...c.x.p].find((q) => q !== X), C = [...c.y.p].find((q) => q !== X);
    if (!B || !C || B === C) return null;
    return { X, B, C };
  }
  return null;
}
/* D strictly between B and C on the drawing */
function footOnBase(fig, D, B, C) {
  const P = fig.points, d = P[D], b = P[B], c = P[C];
  if (!d || !b || !c) return false;
  const vx = c[0] - b[0], vy = c[1] - b[1], l2 = vx * vx + vy * vy;
  if (Math.abs(vx * (d[1] - b[1]) - vy * (d[0] - b[0])) > 1e-6 * l2) return false;
  const t = ((d[0] - b[0]) * vx + (d[1] - b[1]) * vy) / l2;
  return t > 1e-6 && t < 1 - 1e-6;
}

export default {
  'iso-conv-med-bis': (c, known, fig, facts, h) => {
    const t = apexOf(c);
    if (!t || !triOk(fig, t.X, t.B, t.C)) return false;
    return Object.keys(fig.points).some((D) => ![t.X, t.B, t.C].includes(D) && footOnBase(fig, D, t.B, t.C)
      && h.isKnown(known, median(t.X + D, t.X + t.B + t.C), fig) && h.isKnown(known, bis(t.X + D, t.B + t.X + t.C), fig));
  },
};
