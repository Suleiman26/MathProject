/* Proofs v3 · checking rules for grade 8 chapter 3 "זווית חיצונית למשולש" (content/g8/exterior.js), and the two
   grade 7 facts it leans on. Shared reason ids (other chapters reuse them; nobody else defines them):

   adjacent    זוויות צמודות (סכום זוויות צמודות הוא 180°)
               · ∢x = v°              when the angle next to it on the straight line is known: 180° − v
               · ∢x = ∢y              when the angles next to them are known equal (צמודות לזוויות שוות)
               · ∢x = ∢y = 90° (or ∢x = 90°)  when x, y are next to each other on a line and known equal
   angle-sum   סכום זוויות במשולש הוא 180°
               · ∢x = v°              when the other two angles of a triangle of x are known, adding up to 180° − v
               · ∢x = ∢y              x, y in two triangles whose other two angles are known equal in pairs
   exterior    זווית חיצונית למשולש שווה לסכום הזוויות הפנימיות שאינן צמודות לה
               · ∢ext = v°            the two remote angles are known and add up to v
               · ∢remote = v°         the exterior angle and the other remote angle are known: the difference
               · ∢ext1 = ∢ext2        two exterior angles whose remote angles are known equal in pairs

   "Known" = the given + the lines written so far (a value, an equality, or the very same angle under another name).
   The drawing only says which angles are which: where a triangle is (its three sides drawn), which rays are one
   straight line, which angle is next to which. It never supplies a value or an equality by itself. */
import { eq, ang, angPart } from '../claims.js';
import { angKey, segKey } from '../../../proofs/core.js';

const EPS = 1e-9;
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const len = (a) => Math.hypot(a[0], a[1]);

/* q on the ray from v through p (q ≠ v): sign +1 · q on the opposite ray: sign −1 */
function onRay(fig, v, p, q, sign = 1) {
  const P = fig.points;
  if (q === v || !P[v] || !P[p] || !P[q]) return false;
  const a = sub(P[p], P[v]), b = sub(P[q], P[v]);
  return Math.abs(cross(a, b)) <= EPS * len(a) * len(b) * 1e3 && sign * dot(a, b) > 0;
}
/* the segment xy is drawn: a drawn piece, or both points on one drawn straight path */
const drawn = (fig, x, y) => x !== y && (fig.segs.some((s) => segKey(s) === segKey(x + y)) || (fig.lines || []).some((l) => l.includes(x) && l.includes(y)));
function triOk(fig, a, b, c) {
  const P = fig.points;
  const u = sub(P[b], P[a]), w = sub(P[c], P[a]);
  return Math.abs(cross(u, w)) > 1e-6 * Math.max(1, dot(u, u), dot(w, w));
}

const A = (v, p, q) => ({ v, r: [p, q] });
const nameOf = (a) => `${a.r[0]}${a.v}${a.r[1]}`;
const keyOf = (fig, a) => { try { return angKey(fig, a); } catch { return null; } };
const angleOf = (fig, x) => { try { return x && x.t === 'ang' ? angPart(fig, x.p) : null; } catch { return null; } };

/* ── what is known about an angle ─────────────────────────────────────── */
/** Its value, from a known `∢x = 40°` or `∢x = ∢y = 90°`, else null. */
function valOf(known, fig, a) {
  const k = keyOf(fig, a);
  if (!k) return null;
  for (const c of known) {
    if (c.k === 'val' && c.x.t === 'ang') { const b = angleOf(fig, c.x); if (b && keyOf(fig, b) === k) return c.v; }
    if (c.k === 'eq' && c.v != null && c.x.t === 'ang') for (const t of [c.x, c.y]) { const b = angleOf(fig, t); if (b && keyOf(fig, b) === k) return c.v; }
  }
  return null;
}
/** Two angles known equal: the same angle (another name), a known equality, or the same known value. */
function eqKnown(known, fig, a, b, h, { allowSame = true } = {}) {
  const ka = keyOf(fig, a), kb = keyOf(fig, b);
  if (!ka || !kb) return false;
  if (ka === kb) return allowSame;
  if (h.isKnown(known, eq(ang(nameOf(a)), ang(nameOf(b))), fig)) return true;
  const va = valOf(known, fig, a), vb = valOf(known, fig, b);
  return va != null && vb != null && near(va, vb);
}
/** Two pairs known equal, in either matching: [x1, x2] with [y1, y2]. */
const pairsEqual = (known, fig, [x1, x2], [y1, y2], h) =>
  (eqKnown(known, fig, x1, y1, h) && eqKnown(known, fig, x2, y2, h)) || (eqKnown(known, fig, x1, y2, h) && eqKnown(known, fig, x2, y1, h));

/* ── the drawing's triangles, exterior angles and neighbours (cached per figure) ── */
const CACHE = new WeakMap();
function shapes(fig) {
  if (CACHE.has(fig)) return CACHE.get(fig);
  const pts = Object.keys(fig.points), tris = [], seen = new Set();
  for (const a of pts) for (const b of pts) for (const c of pts) {
    if (a >= b || b >= c) continue;
    if (!drawn(fig, a, b) || !drawn(fig, b, c) || !drawn(fig, a, c) || !triOk(fig, a, b, c)) continue;
    const k = [a, b, c].join('');
    if (!seen.has(k)) { seen.add(k); tris.push([a, b, c]); }
  }
  // each corner of each triangle: the interior angle, the other two angles, and its exterior angles
  const corners = [], exts = [];
  for (const t of tris) for (let i = 0; i < 3; i++) {
    const V = t[i], P = t[(i + 1) % 3], R = t[(i + 2) % 3];
    corners.push({ tri: t, angle: A(V, P, R), others: [A(P, V, R), A(R, V, P)] });
    // extend RV beyond V (to Q): ∢PVQ is exterior; extend PV beyond V: ∢RVQ is exterior. Remote: the angles at P and R
    for (const [keep, away] of [[P, R], [R, P]]) for (const Q of pts) {
      if (onRay(fig, V, away, Q, -1) && drawn(fig, V, Q)) exts.push({ tri: t, angle: A(V, keep, Q), remote: [A(P, V, R), A(R, V, P)] });
    }
  }
  const out = { tris, corners, exts };
  CACHE.set(fig, out);
  return out;
}
const isAngle = (fig, a, b) => { const k = keyOf(fig, a); return !!k && k === keyOf(fig, b); };
/** The angles next to a (same vertex, one ray shared, the other two rays one straight line). */
function neighbours(fig, a) {
  const out = [], [p, q] = a.r;
  for (const R of Object.keys(fig.points)) {
    if (onRay(fig, a.v, q, R, -1) && drawn(fig, a.v, R)) out.push(A(a.v, p, R));
    if (onRay(fig, a.v, p, R, -1) && drawn(fig, a.v, R)) out.push(A(a.v, R, q));
  }
  return out;
}
/* the two angles of an equality claim (as drawing angles), or null */
function twoAngles(c, fig) {
  if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return null;
  const a = angleOf(fig, c.x), b = angleOf(fig, c.y);
  return a && b ? [a, b] : null;
}
/* the angle of a value claim (∢x = 40°), or null */
const valAngle = (c, fig) => (c.k === 'val' && c.x.t === 'ang' ? angleOf(fig, c.x) : null);

export default {
  adjacent: (c, known, fig, facts, h) => {
    const x = valAngle(c, fig);
    if (x) {
      if (neighbours(fig, x).some((y) => { const v = valOf(known, fig, y); return v != null && near(v + c.v, 180); })) return true;
      return near(c.v, 90) && neighbours(fig, x).some((y) => eqKnown(known, fig, x, y, h, { allowSame: false }));
    }
    const two = twoAngles(c, fig);
    if (!two) return false;
    const [a, b] = two;
    if (isAngle(fig, a, b)) return false;
    if (c.v != null) {   // ∢x = ∢y = 90°: next to each other on a line, and known equal
      return near(c.v, 90) && neighbours(fig, a).some((y) => isAngle(fig, y, b)) && eqKnown(known, fig, a, b, h, { allowSame: false });
    }
    // angles next to equal angles are equal
    return neighbours(fig, a).some((y) => neighbours(fig, b).some((z) => eqKnown(known, fig, y, z, h)));
  },

  'angle-sum': (c, known, fig, facts, h) => {
    const { corners } = shapes(fig);
    const x = valAngle(c, fig);
    if (x) {
      return corners.some((k) => isAngle(fig, k.angle, x) && (() => { const [u, w] = k.others.map((o) => valOf(known, fig, o)); return u != null && w != null && near(u + w + c.v, 180); })());
    }
    const two = twoAngles(c, fig);
    if (!two || c.v != null) return false;
    const [a, b] = two;
    if (isAngle(fig, a, b)) return false;
    const ka = corners.filter((k) => isAngle(fig, k.angle, a)), kb = corners.filter((k) => isAngle(fig, k.angle, b));
    // the third angles of two triangles: the other two angles equal in pairs
    return ka.some((p) => kb.some((q) => p.tri.join('') !== q.tri.join('') && pairsEqual(known, fig, p.others, q.others, h)));
  },

  exterior: (c, known, fig, facts, h) => {
    const { exts } = shapes(fig);
    const x = valAngle(c, fig);
    if (x) {
      for (const e of exts) {
        const [u, w] = e.remote.map((r) => valOf(known, fig, r));
        if (isAngle(fig, e.angle, x) && u != null && w != null && near(u + w, c.v)) return true;     // ext = r1 + r2
        const ve = valOf(known, fig, e.angle);
        if (ve == null) continue;
        if (isAngle(fig, e.remote[0], x) && w != null && near(ve - w, c.v)) return true;              // r1 = ext − r2
        if (isAngle(fig, e.remote[1], x) && u != null && near(ve - u, c.v)) return true;
      }
      return false;
    }
    const two = twoAngles(c, fig);
    if (!two || c.v != null) return false;
    const [a, b] = two;
    if (isAngle(fig, a, b)) return false;
    const ea = exts.filter((e) => isAngle(fig, e.angle, a)), eb = exts.filter((e) => isAngle(fig, e.angle, b));
    return ea.some((p) => eb.some((q) => pairsEqual(known, fig, p.remote, q.remote, h)));
  },
};
