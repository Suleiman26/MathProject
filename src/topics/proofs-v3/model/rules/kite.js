/* Proofs v3 · checking rules for grade 9 chapter 1 "דלתון" (content/g9/kite.js).
   Each rule proves its claim from `known` (the given + the lines written so far). A kite is "known" only when the
   shape line is known (ABCD דלתון) AND its two pairs of equal sides are known (AB = AD, CB = CD): the pairs say which
   corners are the heads (קדקודים ראשיים). The drawing only says where a point lies (O on both diagonals, E on AB).

   kite-def          הגדרה: AB = AD וגם CB = CD (two disjoint pairs of adjacent sides) → ABCD דלתון;
                     and back: a known kite → each of its two pairs
   kite-side-angles  ABCD דלתון (heads A, C) → ∢ABC = ∢ADC (any name of the two side angles)
   kite-main-diag    ABCD דלתון (heads A, C), the diagonals meet at O →
                     AC חוצה את ∢BAD / ∢BCD (or the two halves equal) · O אמצע BD (or BO = OD) ·
                     AC ⊥ BD (or the angles at O are right: ∢AOB = ∢AOD = 90°)
   kite-cong         ABCD דלתון (heads A, C) → △ABC ≅ △ADC (the main diagonal splits it into two congruent triangles)
   perp-def          הגדרה (ניצב): AC ⊥ BD, they meet at O → ∢AOB = ∢AOD = 90° (one arm on each line) */
import { eq, seg, angPart } from '../claims.js';
import { angKey, segKey } from '../../../proofs/core.js';

const P = (fig, q) => fig.points[q];
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** q lies on the straight line through the two points of s (the drawing). */
function onLine(fig, q, s) {
  const a = P(fig, s[0]), b = P(fig, s[1]), p = P(fig, q);
  if (!a || !b || !p) return false;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return Math.abs(cross(a, b, p)) <= 1e-6 * l * Math.max(1, Math.hypot(p[0] - a[0], p[1] - a[1]));
}
/** q lies strictly inside the segment s. */
function inside(fig, q, s) {
  if (!onLine(fig, q, s) || q === s[0] || q === s[1]) return false;
  const a = P(fig, s[0]), b = P(fig, s[1]), p = P(fig, q), d = [b[0] - a[0], b[1] - a[1]];
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
  return t > 1e-6 && t < 1 - 1e-6;
}
/** B and D on two sides of the line XY: X B Y D is a real quadrilateral with XY inside it. */
const across = (fig, X, B, Y, D) => { const s = cross(P(fig, X), P(fig, Y), P(fig, B)) * cross(P(fig, X), P(fig, Y), P(fig, D)); return s < -1e-9; };

const segEq = (a, b) => eq(seg(a), seg(b));
/** The kites known so far, each with its heads: { X, B, Y, D } = heads X and Y, side corners B and D. */
function kites(known, fig, h) {
  const out = [];
  for (const k of known) {
    if (k.k !== 'shape' || k.kind !== 'kite' || k.p.length !== 4) continue;
    const q = [...k.p];
    for (let i = 0; i < 4; i++) {
      const X = q[i], B = q[(i + 1) % 4], Y = q[(i + 2) % 4], D = q[(i + 3) % 4];
      if (!q.every((x) => P(fig, x)) || !across(fig, X, B, Y, D)) continue;
      if (h.isKnown(known, segEq(X + B, X + D), fig) && h.isKnown(known, segEq(Y + B, Y + D), fig)) out.push({ X, B, Y, D });
    }
  }
  return out;
}
const angOf = (fig, x) => { try { return angPart(fig, x.p); } catch { return null; } };
const aKey = (fig, a) => { try { return angKey(fig, a); } catch { return null; } };
/** The two angles of an equality are exactly the two angles u and w (either order). */
function twoAngles(c, fig, u, w) {
  if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return false;
  const a = angOf(fig, c.x), b = angOf(fig, c.y);
  if (!a || !b) return false;
  const ka = aKey(fig, a), kb = aKey(fig, b), ku = aKey(fig, u), kw = aKey(fig, w);
  return !!ka && ka !== kb && ((ka === ku && kb === kw) || (ka === kw && kb === ku));
}
/** The angles a claim says are right: eq(∢1, ∢2, 90) or val(∢, 90°) → [angles], else null. */
function rightAngles(c, fig) {
  if (c.k === 'eq' && c.x.t === 'ang' && c.y.t === 'ang' && c.v === 90) { const a = angOf(fig, c.x), b = angOf(fig, c.y); return a && b ? [a, b] : null; }
  if (c.k === 'val' && c.x.t === 'ang' && c.v === 90 && c.u === '°') { const a = angOf(fig, c.x); return a ? [a] : null; }
  return null;
}
/** An angle with its vertex where the lines x and y meet, one arm along each line. */
const armsOn = (fig, a, x, y) => onLine(fig, a.v, x) && onLine(fig, a.v, y) && a.r.every((q) => q !== a.v)
  && ((onLine(fig, a.r[0], x) && onLine(fig, a.r[1], y)) || (onLine(fig, a.r[0], y) && onLine(fig, a.r[1], x)));
/** q lies on the ray from v through w (beyond v, any distance). */
const onRay = (fig, q, v, w) => { if (q === v || !onLine(fig, q, v + w)) return false; const a = P(fig, v), b = P(fig, w), p = P(fig, q); return (b[0] - a[0]) * (p[0] - a[0]) + (b[1] - a[1]) * (p[1] - a[1]) > 0; };

/** The main diagonal X–Y of a known kite gives the claim c. */
function mainDiag(c, fig, { X, B, Y, D }) {
  const heads = [[X, Y], [Y, X]];
  // AC חוצה את ∢BAD (the segment from a head along the main diagonal)
  if (c.k === 'bis') {
    const a = angOf(fig, { p: c.a });
    if (!a) return false;
    return heads.some(([v, w]) => {
      const other = c.s[0] === v ? c.s[1] : c.s[1] === v ? c.s[0] : null;
      return other && onRay(fig, other, v, w) && aKey(fig, a) === aKey(fig, { v, r: [B, D] });
    });
  }
  // the two halves of a head angle: ∢BAE = ∢DAE (E on the main diagonal, beyond A towards C)
  if (c.k === 'eq' && c.x.t === 'ang' && c.v == null) {
    const a = angOf(fig, c.x);
    if (!a) return false;
    return heads.some(([v, w]) => a.v === v && a.r.some((q) => q !== B && q !== D && onRay(fig, q, v, w) && twoAngles(c, fig, { v, r: [B, q] }, { v, r: [D, q] })));
  }
  // the meeting point O of the diagonals (on the main diagonal, inside BD)
  const meets = (O) => inside(fig, O, B + D) && onLine(fig, O, X + Y);
  if (c.k === 'mid') return segKey(c.s) === segKey(B + D) && meets(c.p);
  if (c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg') {
    const O = [...c.x.p].find((q) => c.y.p.includes(q));
    return !!O && meets(O) && [segKey(c.x.p), segKey(c.y.p)].sort().join('|') === [segKey(B + O), segKey(O + D)].sort().join('|');
  }
  // AC ⊥ BD (any two segments along the two diagonals)
  const alongMain = (s) => onLine(fig, s[0], X + Y) && onLine(fig, s[1], X + Y);
  const alongSec = (s) => onLine(fig, s[0], B + D) && onLine(fig, s[1], B + D);
  if (c.k === 'perp') return (alongMain(c.x) && alongSec(c.y)) || (alongMain(c.y) && alongSec(c.x));
  const right = rightAngles(c, fig);
  if (right) return right.every((a) => armsOn(fig, a, X + Y, B + D));
  return false;
}

export default {
  'kite-def': (c, known, fig, facts, h) => {
    if (c.k === 'shape' && c.kind === 'kite' && c.p.length === 4) {
      const q = [...c.p];
      if (!q.every((x) => P(fig, x))) return false;
      return [0, 1].some((i) => {
        const X = q[i], B = q[i + 1], Y = q[i + 2], D = q[(i + 3) % 4];
        return across(fig, X, B, Y, D) && h.isKnown(known, segEq(X + B, X + D), fig) && h.isKnown(known, segEq(Y + B, Y + D), fig);
      });
    }
    if (c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg') {
      return kites(known, fig, h).some(({ X, B, Y, D }) => h.same(c, segEq(X + B, X + D), fig) || h.same(c, segEq(Y + B, Y + D), fig));
    }
    return false;
  },
  'kite-side-angles': (c, known, fig, facts, h) => kites(known, fig, h).some(({ X, B, Y, D }) => twoAngles(c, fig, { v: B, r: [X, Y] }, { v: D, r: [X, Y] })),
  'kite-main-diag': (c, known, fig, facts, h) => kites(known, fig, h).some((k) => mainDiag(c, fig, k)),
  'kite-cong': (c, known, fig, facts, h) => c.k === 'cong' && kites(known, fig, h).some(({ X, B, Y, D }) => h.same(c, { k: 'cong', a: X + B + Y, b: X + D + Y }, fig)),
  'perp-def': (c, known, fig) => {
    const right = rightAngles(c, fig);
    if (!right) return false;
    const perps = known.filter((k) => k.k === 'perp');
    return right.every((a) => perps.some((k) => armsOn(fig, a, k.x, k.y)));
  },
};
