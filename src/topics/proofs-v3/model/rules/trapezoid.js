/* Proofs v3 · checking rules for grade 9 chapter 5 "ישרים מקבילים וטרפז" (content/g9/trapezoid.js).
   Each rule proves its claim from `known` (the given + the lines written so far). The drawing only says where a point
   lies and which angles are which (alternate / corresponding, the corners of a quadrilateral); it never supplies an
   equality, a value or a parallel by itself.

   par-by-alternate       משפט הפוך: two alternate angles between the lines x, y known equal (an equality, or the same
                          known value) → x ∥ y. Only the inside pair ("Z"), the transversal = the line through the vertices.
   par-by-corresponding   משפט הפוך: two corresponding angles ("F") known equal → x ∥ y
   trap-def               הגדרה: one pair of opposite sides known parallel, and the other pair NOT parallel because the
                          two legs lie on two lines that meet at a point E (known: D על EA, C על EB) → ABCD טרפז
   iso-trap-def           הגדרה: ABCD טרפז (known) + its bases known parallel + its legs known equal → טרפז שווה שוקיים;
                          and back: a known isosceles trapezoid → its legs are equal
   iso-trap-angles        טרפז שווה שוקיים → the two base angles at either base are equal
   iso-trap-diags         טרפז שווה שוקיים → AC = BD
   iso-trap-by-angles     משפט הפוך: ABCD טרפז + bases known parallel + the base angles at one base known equal → שווה שוקיים
   iso-trap-by-diags      משפט הפוך: ABCD טרפז + bases known parallel + the diagonals known equal → שווה שוקיים

   "Known isosceles trapezoid" = the shape line (ABCD טרפז שווה שוקיים) AND the parallel bases (AB ∥ DC): the bases say
   which angles are base angles. The helpers below are shared with model/rules/parallelogram.js. */
import { eq, seg, ang, shape, angPart } from '../claims.js';
import { angKey, segKey } from '../../../proofs/core.js';

/* ── drawing helpers (where points lie; never a value) ───────────────────── */
export const P = (fig, q) => fig.points[q];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cr = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
/** q lies on the straight line through the two points of s. */
export function onLine(fig, q, s) {
  const a = P(fig, s[0]), b = P(fig, s[1]), p = P(fig, q);
  if (!a || !b || !p) return false;
  const d = sub(b, a), l = Math.hypot(...d);
  return Math.abs(cr(d, sub(p, a))) <= 1e-6 * l * Math.max(1, Math.hypot(...sub(p, a)));
}
/** q lies strictly inside the segment s. */
export function inside(fig, q, s) {
  if (q === s[0] || q === s[1] || !onLine(fig, q, s)) return false;
  const a = P(fig, s[0]), d = sub(P(fig, s[1]), a), t = dot(sub(P(fig, q), a), d) / dot(d, d);
  return t > 1e-6 && t < 1 - 1e-6;
}
/** The segment u lies along the line of the segment s (both its points on that line). */
export const along = (fig, u, s) => onLine(fig, u[0], s) && onLine(fig, u[1], s);
/** A convex quadrilateral whose corners go around in this order. */
export function convex(fig, p) {
  const Q = [...p].map((q) => P(fig, q));
  if (Q.length !== 4 || Q.some((x) => !x)) return false;
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const c = cr(sub(Q[(i + 1) % 4], Q[i]), sub(Q[(i + 2) % 4], Q[(i + 1) % 4]));
    if (Math.abs(c) < 1e-9) return false;
    if (!sign) sign = Math.sign(c); else if (Math.sign(c) !== sign) return false;
  }
  return true;
}
/** The quadrilateral p started at corner i: [q0, q1, q2, q3]. Sides q0q1, q1q2, q2q3, q3q0. */
export const rot = (p, i) => [0, 1, 2, 3].map((k) => p[(i + k) % 4]);

/* ── angles ─────────────────────────────────────────────────────────────── */
export const angOf = (fig, x) => { try { return x && x.t === 'ang' ? angPart(fig, x.p) : null; } catch { return null; } };
export const aKey = (fig, a) => { try { return angKey(fig, a); } catch { return null; } };
const nameOf = (a) => `${a.r[0]}${a.v}${a.r[1]}`;
/** The angle at corner q1 of the quadrilateral (between q0 and q2). */
export const corner = (q0, q1, q2) => ({ v: q1, r: [q0, q2] });
/** Every angle whose value is known: [{ a, v }] (from ∢x = 40° or ∢x = ∢y = 90°). */
export function knownValues(known, fig) {
  const out = [];
  for (const c of known) {
    if (c.k === 'val' && c.x.t === 'ang') { const a = angOf(fig, c.x); if (a) out.push({ a, v: c.v }); }
    if (c.k === 'eq' && c.v != null && c.x.t === 'ang') for (const t of [c.x, c.y]) { const a = angOf(fig, t); if (a) out.push({ a, v: c.v }); }
  }
  return out;
}
/** The value of one angle, when known. */
export function valOf(known, fig, a) {
  const k = aKey(fig, a);
  const hit = k && knownValues(known, fig).find((x) => aKey(fig, x.a) === k);
  return hit ? hit.v : null;
}
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
/** Two different angles known equal: a known equality, or the same known value. */
export function angEq(known, fig, a, b, h) {
  const ka = aKey(fig, a), kb = aKey(fig, b);
  if (!ka || !kb || ka === kb) return false;
  if (h.isKnown(known, eq(ang(nameOf(a)), ang(nameOf(b))), fig)) return true;
  const va = valOf(known, fig, a), vb = valOf(known, fig, b);
  return va != null && vb != null && near(va, vb);
}
/** Every pair of different angles known equal: [[a, b]…] (from equalities and from equal known values). */
function equalPairs(known, fig) {
  const out = [];
  for (const c of known) {
    if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') continue;
    const a = angOf(fig, c.x), b = angOf(fig, c.y);
    if (a && b) out.push([a, b]);
  }
  const vs = knownValues(known, fig);
  for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) if (near(vs[i].v, vs[j].v)) out.push([vs[i].a, vs[j].a]);
  return out.filter(([a, b]) => { const ka = aKey(fig, a), kb = aKey(fig, b); return ka && kb && ka !== kb; });
}

/* ── angles between two lines and a transversal ─────────────────────────── */
/** The arms of angle a: which one runs along the line t, which along the line l → { t, l } (points), or null. */
function arms(fig, a, t, l) {
  const [p, q] = a.r;
  if (p === a.v || q === a.v) return null;
  if (onLine(fig, p, t) && onLine(fig, q, l) && !onLine(fig, q, t)) return { t: p, l: q };
  if (onLine(fig, q, t) && onLine(fig, p, l) && !onLine(fig, p, t)) return { t: q, l: p };
  return null;
}
/** What the two angles a, b are between the lines x and y: 'alternate' (inside, "Z"), 'corresponding' ("F"), or null.
    a's vertex lies on one line and b's on the other; the transversal is the line through the two vertices. */
export function pairKind(fig, a, b, x, y) {
  const V1 = a.v, V2 = b.v;
  if (V1 === V2) return null;
  for (const [la, lb] of [[x, y], [y, x]]) {
    if (!onLine(fig, V1, la) || !onLine(fig, V2, lb) || onLine(fig, V1, lb) || onLine(fig, V2, la)) continue;
    const t = V1 + V2, A = arms(fig, a, t, la), B = arms(fig, b, t, lb);
    if (!A || !B) continue;
    const T = sub(P(fig, V2), P(fig, V1));
    const tA = Math.sign(dot(sub(P(fig, A.t), P(fig, V1)), T)), tB = Math.sign(dot(sub(P(fig, B.t), P(fig, V2)), T));
    const sA = Math.sign(cr(T, sub(P(fig, A.l), P(fig, V1)))), sB = Math.sign(cr(T, sub(P(fig, B.l), P(fig, V1))));
    if (tA > 0 && tB < 0 && sA !== sB) return 'alternate';
    if (tA === tB && sA === sB) return 'corresponding';
  }
  return null;
}
/** The claim x ∥ y is proven by two known-equal angles of this kind between x and y. */
function parByAngles(kind) {
  return (c, known, fig) => {
    if (c.k !== 'par' || along(fig, c.x, c.y)) return false;
    return equalPairs(known, fig).some(([a, b]) => pairKind(fig, a, b, c.x, c.y) === kind || pairKind(fig, b, a, c.x, c.y) === kind);
  };
}

/* ── sides of a quadrilateral ───────────────────────────────────────────── */
/** A known parallel along the lines of the two sides s and t (AB ∥ DC, or EB ∥ DC when E lies on AB). */
export const parKnown = (known, fig, s, t) => known.some((k) => k.k === 'par' && ((along(fig, k.x, s) && along(fig, k.y, t)) || (along(fig, k.x, t) && along(fig, k.y, s))));
const segEq = (a, b) => eq(seg(a), seg(b));
/** The two sides s = XY and t = ZW lie on two lines that meet at a point E, as the given / lines say:
    a known "Y על EX"-type fact for each side (E, X, Y on one line). */
function legsMeet(known, fig, s, t) {
  const onFacts = known.filter((k) => k.k === 'on');
  const through = (E, side) => onFacts.some((k) => { const set = [k.p, ...k.s]; return set.includes(E) && set.includes(side[0]) && set.includes(side[1]) && new Set(set).size === 3; });
  return Object.keys(fig.points).some((E) => ![...s, ...t].includes(E) && through(E, s) && through(E, t));
}
/** A trapezoid p with its bases: the corners [q0, q1, q2, q3] with q0q1 ∥ q2q3 known, or null. */
function basesOf(known, fig, p) {
  if (!convex(fig, p)) return null;
  for (const i of [0, 1]) { const q = rot(p, i); if (parKnown(known, fig, q[0] + q[1], q[2] + q[3])) return q; }
  return null;
}
/** The quadrilaterals known as `kind` (with their bases known parallel). */
function known4(known, fig, h, kind) {
  return known.filter((k) => k.k === 'shape' && k.kind === kind && k.p.length === 4).map((k) => basesOf(known, fig, [...k.p])).filter(Boolean);
}
/** The claim says "p is an isosceles trapezoid" → p's corners, else null. */
const isoClaim = (c) => (c.k === 'shape' && c.kind === 'iso-trapezoid' && c.p.length === 4 ? [...c.p] : null);
/** For a claimed isosceles trapezoid: the trapezoid is known and its bases known parallel → the corners q, else null. */
function trapFor(c, known, fig, h) {
  const p = isoClaim(c);
  if (!p || !h.isKnown(known, shape('trapezoid', c.p), fig)) return null;
  return basesOf(known, fig, p);
}
/** Two angles a, b are exactly the claimed equality c's two angles. */
export function isPair(c, fig, a, b) {
  if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return false;
  const x = aKey(fig, angOf(fig, c.x)), y = aKey(fig, angOf(fig, c.y)), ka = aKey(fig, a), kb = aKey(fig, b);
  return !!x && x !== y && ((x === ka && y === kb) || (x === kb && y === ka));
}
/** The base-angle pairs of a trapezoid with bases q0q1 ∥ q2q3. */
const baseAngles = (q) => [[corner(q[3], q[0], q[1]), corner(q[0], q[1], q[2])], [corner(q[1], q[2], q[3]), corner(q[2], q[3], q[0])]];

export default {
  'par-by-alternate': parByAngles('alternate'),
  'par-by-corresponding': parByAngles('corresponding'),

  'trap-def': (c, known, fig, facts, h) => {
    if (c.k !== 'shape' || c.kind !== 'trapezoid' || c.p.length !== 4) return false;
    const p = [...c.p];
    if (!convex(fig, p)) return false;
    return [0, 1].some((i) => {
      const q = rot(p, i);
      return parKnown(known, fig, q[0] + q[1], q[2] + q[3]) && legsMeet(known, fig, q[1] + q[2], q[3] + q[0]);
    });
  },

  'iso-trap-def': (c, known, fig, facts, h) => {
    if (isoClaim(c)) {
      const q = trapFor(c, known, fig, h);
      return !!q && h.isKnown(known, segEq(q[1] + q[2], q[3] + q[0]), fig);
    }
    if (c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg') return known4(known, fig, h, 'iso-trapezoid').some((q) => h.same(c, segEq(q[1] + q[2], q[3] + q[0]), fig));
    return false;
  },
  'iso-trap-angles': (c, known, fig) => known4(known, fig, null, 'iso-trapezoid').some((q) => baseAngles(q).some(([a, b]) => isPair(c, fig, a, b))),
  'iso-trap-diags': (c, known, fig, facts, h) => c.k === 'eq' && c.x.t === 'seg' && known4(known, fig, h, 'iso-trapezoid').some((q) => h.same(c, segEq(q[0] + q[2], q[1] + q[3]), fig)),
  'iso-trap-by-angles': (c, known, fig, facts, h) => {
    const q = trapFor(c, known, fig, h);
    return !!q && baseAngles(q).some(([a, b]) => angEq(known, fig, a, b, h));
  },
  'iso-trap-by-diags': (c, known, fig, facts, h) => {
    const q = trapFor(c, known, fig, h);
    return !!q && h.isKnown(known, segEq(q[0] + q[2], q[1] + q[3]), fig);
  },
};
export { segEq, sub, cr, dot, near, nameOf, segKey };
