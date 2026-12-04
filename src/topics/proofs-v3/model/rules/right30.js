/* Proofs v3 · checking rules for grade 9 chapter 4 "משולש ישר זווית 30°-60°-90°" (content/g9/right30.js).
   Wording: docs/proofs/ministry-theorems.md F2 / F3 (grade 9 plan [פ9]). Each rule proves its claim from `known`
   (the given + the lines written so far); the drawing only says which angle is which (∢CBD is ∢CBA when D lies on BA).

   r30       In a right triangle with a 30° angle, the leg opposite that angle is half the hypotenuse:
             right angle known at R, 30° known at O, in the triangle S R O  →  RS = ½SO   (half(seg('RS'), seg('SO')))
   r30-conv  In a right triangle where a leg is half the hypotenuse, the angle opposite that leg is 30°:
             right angle known at R, RS = ½SO known  →  ∢ROS = 30°   (val(ang('ROS'), 30, '°'))

   "Right angle known" = a known value 90° (∢C = 90°, or ∢CDB = ∢CDA = 90°), or a known ⊥ / altitude whose two lines are
   the two arms of the angle. "30° known" = a known value 30° of that angle (under any of its names). */
import { angPart } from '../claims.js';
import { angKey } from '../../../proofs/core.js';

const P = (fig, q) => fig.points[q];
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const keyOf = (fig, a) => { try { return angKey(fig, a); } catch { return null; } };
const angleOf = (fig, x) => { try { return x && x.t === 'ang' ? angPart(fig, x.p) : null; } catch { return null; } };

/** q lies on the straight line through the two points of s. */
function onLine(fig, q, s) {
  const a = P(fig, s[0]), b = P(fig, s[1]), p = P(fig, q);
  if (!a || !b || !p) return false;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return Math.abs(cross(a, b, p)) <= 1e-6 * l * Math.max(1, Math.hypot(p[0] - a[0], p[1] - a[1]));
}
/** Three points that make a real triangle. */
function triOk(fig, a, b, c) {
  const A = P(fig, a), B = P(fig, b), C = P(fig, c);
  if (!A || !B || !C || new Set([a, b, c]).size !== 3) return false;
  return Math.abs(cross(A, B, C)) > 1e-6 * Math.max(1, Math.hypot(B[0] - A[0], B[1] - A[1]) ** 2);
}

/** The value known for an angle: from `∢x = 30°` or from `∢x = ∢y = 90°` (either name), else null. */
function valOf(known, fig, a) {
  const k = keyOf(fig, a);
  if (!k) return null;
  for (const c of known) {
    if (c.k === 'val' && c.x.t === 'ang') { const b = angleOf(fig, c.x); if (b && keyOf(fig, b) === k) return c.v; }
    if (c.k === 'eq' && c.v != null && c.x.t === 'ang') for (const t of [c.x, c.y]) { const b = angleOf(fig, t); if (b && keyOf(fig, b) === k) return c.v; }
  }
  return null;
}
/** An angle whose vertex is where the lines x and y meet, one arm along each. */
const armsOn = (fig, a, x, y) => onLine(fig, a.v, x) && onLine(fig, a.v, y) && a.r.every((q) => q !== a.v)
  && ((onLine(fig, a.r[0], x) && onLine(fig, a.r[1], y)) || (onLine(fig, a.r[0], y) && onLine(fig, a.r[1], x)));
/** The angle a is known to be right: a value of 90°, or a known ⊥ / altitude along its two arms. */
function rightKnown(known, fig, a) {
  const v = valOf(known, fig, a);
  if (v != null) return near(v, 90);
  return known.some((k) => {
    if (k.k === 'perp') return armsOn(fig, a, k.x, k.y);
    if (k.k === 'alt') { const o = [...k.t].filter((q) => q !== k.s[0]).join(''); return o.length === 2 && a.v === k.s[1] && armsOn(fig, a, k.s, o); }
    return false;
  });
}
const A = (v, p, q) => ({ v, r: [p, q] });
const half = (x, y) => ({ k: 'half', x: { t: 'seg', p: x }, y: { t: 'seg', p: y } });

export default {
  // RS = ½SO: S is the corner the leg and the hypotenuse share, R the right angle, O the 30° angle
  r30: (c, known, fig) => {
    if (c.k !== 'half' || c.x.t !== 'seg' || c.y.t !== 'seg') return false;
    const leg = c.x.p, hyp = c.y.p;
    const S = [...leg].find((q) => hyp.includes(q));
    if (!S || leg === hyp || [...leg].every((q) => hyp.includes(q))) return false;
    const R = [...leg].find((q) => q !== S), O = [...hyp].find((q) => q !== S);
    if (!triOk(fig, S, R, O)) return false;
    const thirty = valOf(known, fig, A(O, R, S));
    return rightKnown(known, fig, A(R, S, O)) && thirty != null && near(thirty, 30);
  },
  // ∢ROS = 30°: in the triangle O P Q (∢POQ is the claimed angle), the right angle at P or Q and the leg PQ = ½ hypotenuse
  'r30-conv': (c, known, fig, facts, h) => {
    if (c.k !== 'val' || c.x.t !== 'ang' || !near(c.v, 30) || c.u !== '°') return false;
    const a = angleOf(fig, c.x), ka = a && keyOf(fig, a);
    if (!ka) return false;
    const pts = Object.keys(fig.points).filter((q) => q !== a.v);
    for (const p of pts) for (const q of pts) {
      if (p === q || !triOk(fig, a.v, p, q) || keyOf(fig, A(a.v, p, q)) !== ka) continue;
      // right angle at p: the leg pq is opposite the angle, the hypotenuse is q–O
      if (rightKnown(known, fig, A(p, a.v, q)) && h.isKnown(known, half(p + q, q + a.v), fig)) return true;
    }
    return false;
  },
};
