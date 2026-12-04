/* Proofs v3 · checking rules for grade 8 chapter 4 "משולש שווה שוקיים" (content/g8/isosceles.js).
   Each rule proves its claim from `known` (the given + the lines written so far); the drawing only names which
   angle is which (∢ABD is ∢B when D lies on BC) and where the foot of a segment from the apex lies.

   iso-def           הגדרה: △XBC שווה שוקיים (ראש X)  ⇄  XB = XC
   iso-base-angles   △XBC שווה שוקיים (or XB = XC)  →  ∢XBC = ∢XCB
   iso-apex          △XBC שווה שוקיים (or XB = XC) + XD is one of {חוצה ∢X, גובה ל־BC, תיכון ל־BC}  →  either other one
   iso-conv-angles   ∢XBC = ∢XCB  →  △XBC שווה שוקיים (ראש X), or XB = XC
   iso-conv-bis-alt  XD חוצה את ∢X וגם XD גובה ל־BC  →  △XBC שווה שוקיים, or XB = XC
   iso-conv-med-alt  XD תיכון ל־BC וגם XD גובה ל־BC  →  △XBC שווה שוקיים, or XB = XC */
import { eq, seg, ang, shape, bis, median, alt, angPart } from '../claims.js';
import { angKey } from '../../../proofs/core.js';

const letters = (fig) => Object.keys(fig.points);
/* the triangle X,B,C with apex X is a real triangle on the drawing */
function triOk(fig, X, B, C) {
  const P = fig.points, a = P[X], b = P[B], c = P[C];
  if (!a || !b || !c || new Set([X, B, C]).size !== 3) return false;
  return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-9;
}
/* known: △XBC is isosceles with apex X — written as the shape, or as its two equal legs */
const isoKnown = (known, fig, X, B, C, h) => h.isKnown(known, shape('isosceles', X + B + C, X), fig) || h.isKnown(known, eq(seg(X + B), seg(X + C)), fig);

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

/* the two angles of an equality, as drawing angles ({ v, r }), or null */
function anglesOf(c, fig) {
  if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return null;
  try { return [angPart(fig, c.x.p), angPart(fig, c.y.p)]; } catch { return null; }
}
const sameAng = (fig, a, v, p, q) => { try { return angKey(fig, a) === angKey(fig, { v, r: [p, q] }); } catch { return false; } };
/* is the equality ∢…B… = ∢…C… exactly the two base angles of △XBC (apex X)? → X, else null */
function baseApex(c, fig) {
  const A = anglesOf(c, fig);
  if (!A) return null;
  const [a, b] = A, B = a.v, C = b.v;
  if (B === C) return null;
  for (const X of letters(fig)) {
    if (X === B || X === C || !triOk(fig, X, B, C)) continue;
    if (sameAng(fig, a, B, X, C) && sameAng(fig, b, C, X, B)) return { X, B, C };
  }
  return null;
}

/* the segment XD from the apex of △XBC to the base: D strictly between B and C on the drawing */
function footOnBase(fig, D, B, C) {
  const P = fig.points, d = P[D], b = P[B], c = P[C];
  if (!d || !b || !c) return false;
  const vx = c[0] - b[0], vy = c[1] - b[1], l2 = vx * vx + vy * vy;
  if (Math.abs(vx * (d[1] - b[1]) - vy * (d[0] - b[0])) > 1e-6 * l2) return false;
  const t = ((d[0] - b[0]) * vx + (d[1] - b[1]) * vy) / l2;
  return t > 1e-6 && t < 1 - 1e-6;
}
/* the three lines from the apex X of △XBC through D: bisector of ∢BXC, altitude to BC, median to BC */
const threeOf = (X, B, C, D) => ({ bis: bis(X + D, B + X + C), alt: alt(X + D, X + B + C), median: median(X + D, X + B + C) });
/* which of the three a claim is (bis / alt / median from a vertex of a triangle) → { X, B, C, D, kind } */
function lineOf(c, fig) {
  if (c.k === 'bis') {
    let a; try { a = angPart(fig, c.a); } catch { return null; }
    const X = a.v, D = c.s[0] === X ? c.s[1] : c.s[1] === X ? c.s[0] : null;
    return D ? { X, B: a.r[0], C: a.r[1], D, kind: 'bis' } : null;
  }
  if (c.k === 'alt' || c.k === 'median') {
    const X = c.s[0], D = c.s[1], rest = [...c.t].filter((q) => q !== X);
    return c.t.includes(X) && rest.length === 2 ? { X, B: rest[0], C: rest[1], D, kind: c.k } : null;
  }
  return null;
}

/* The converse theorems: the claim says △XBC is isosceles (shape or legs); `cond` says the condition holds. */
function converse(c, known, fig, h, cond) {
  const t = apexOf(c);
  if (!t || !triOk(fig, t.X, t.B, t.C)) return false;
  return cond(t);
}
const someFoot = (fig, t, f) => letters(fig).some((D) => ![t.X, t.B, t.C].includes(D) && footOnBase(fig, D, t.B, t.C) && f(threeOf(t.X, t.B, t.C, D)));

export default {
  'iso-def': (c, known, fig, facts, h) => {
    const t = apexOf(c);
    if (!t || !triOk(fig, t.X, t.B, t.C)) return false;
    if (c.k === 'shape') return h.isKnown(known, eq(seg(t.X + t.B), seg(t.X + t.C)), fig);
    return h.isKnown(known, shape('isosceles', t.X + t.B + t.C, t.X), fig);
  },
  'iso-base-angles': (c, known, fig, facts, h) => {
    const t = baseApex(c, fig);
    return !!t && isoKnown(known, fig, t.X, t.B, t.C, h);
  },
  'iso-apex': (c, known, fig, facts, h) => {
    const l = lineOf(c, fig);
    if (!l || !triOk(fig, l.X, l.B, l.C) || !footOnBase(fig, l.D, l.B, l.C)) return false;
    if (!isoKnown(known, fig, l.X, l.B, l.C, h)) return false;
    const three = threeOf(l.X, l.B, l.C, l.D);
    return Object.entries(three).some(([k, x]) => k !== l.kind && h.isKnown(known, x, fig));
  },
  'iso-conv-angles': (c, known, fig, facts, h) => converse(c, known, fig, h, (t) => h.isKnown(known, eq(ang(t.X + t.B + t.C), ang(t.X + t.C + t.B)), fig)),
  'iso-conv-bis-alt': (c, known, fig, facts, h) => converse(c, known, fig, h, (t) => someFoot(fig, t, (x) => h.isKnown(known, x.bis, fig) && h.isKnown(known, x.alt, fig))),
  'iso-conv-med-alt': (c, known, fig, facts, h) => converse(c, known, fig, h, (t) => someFoot(fig, t, (x) => h.isKnown(known, x.median, fig) && h.isKnown(known, x.alt, fig))),
};
