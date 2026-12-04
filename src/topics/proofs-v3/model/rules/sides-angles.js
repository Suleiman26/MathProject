/* Proofs v3 · checking rules for grade 9 chapter 3 "יחסי צלעות וזוויות במשולש" (content/g9/sides-angles.js).
   Wording (docs/proofs/ministry-theorems.md, [ת]):

   side-angle   C7  אם במשולש שתי צלעות שונות זו מזו, אז מול הצלע הגדולה מבניהן ממוקמת הזווית הגדולה.
                    claim ∢P > ∢Q (two angles of one triangle PQR)  ←  known: QR > PR (the sides opposite them)
   angle-side   C8  אם במשולש שתי זוויות שונות זו מזו, אז מול הזווית הגדולה מבינהן ממוקמת הצלע הגדולה.
                    claim SX > SY (two sides of one triangle SXY)    ←  known: ∢SYX > ∢SXY (the angles opposite them)

   "Known bigger" (from the given + the lines so far), the way a school proof writes it:
   · a known comparison u > w, where u, w are the two parts — or parts known equal to them (one step: "AB > BC = AD");
   · or both parts have known values and the first is bigger ("∢ADB = 70° > ∢B = 50°"). A value is known from
     `val`, from an equality with a value (∢B = ∢C = 40°), or one step through a known equality (AD = AC, AC = 5).
   The drawing only says which three points form the triangle and which angle is which (∢ABD is ∢ABC when D lies on
   BC); it never supplies a comparison or a value. */
import { seg, ang, angPart } from '../claims.js';
import { angKey, segKey } from '../../../proofs/core.js';

const EPS = 1e-6;
/* a term's key on the figure (the same part under another name has the same key), or null */
function tKey(fig, x) {
  try {
    if (x.t === 'seg') return `s${segKey(x.p)}`;
    if (x.t === 'ang') return `a${angKey(fig, angPart(fig, x.p))}`;
  } catch { /* not on the drawing */ }
  return null;
}
const sameT = (fig, a, b) => { const k = tKey(fig, a); return !!k && k === tKey(fig, b); };

/* the value written for x directly: val(x, v) or an equality with a value that names x */
function directVal(known, fig, x) {
  for (const c of known) {
    if (c.k === 'val' && c.x.t === x.t && sameT(fig, c.x, x)) return c.v;
    if (c.k === 'eq' && c.v != null && c.x.t === x.t && (sameT(fig, c.x, x) || sameT(fig, c.y, x))) return c.v;
  }
  return null;
}
/* the parts known equal to x (x itself first), one step */
function equals(known, fig, x) {
  const out = [x];
  for (const c of known) {
    if (c.k !== 'eq' || c.x.t !== x.t || c.y.t !== x.t) continue;
    if (sameT(fig, c.x, x)) out.push(c.y);
    else if (sameT(fig, c.y, x)) out.push(c.x);
  }
  return out;
}
function valOf(known, fig, x) {
  for (const y of equals(known, fig, x)) { const v = directVal(known, fig, y); if (v != null) return v; }
  return null;
}
/** Is x > y known? */
export function knownGreater(known, fig, x, y) {
  const vx = valOf(known, fig, x), vy = valOf(known, fig, y);
  if (vx != null && vy != null && vx > vy + EPS) return true;
  const ex = equals(known, fig, x), ey = equals(known, fig, y);
  return known.some((c) => c.k === 'gt' && c.x.t === x.t && ex.some((u) => sameT(fig, u, c.x)) && ey.some((w) => sameT(fig, w, c.y)));
}

function triOk(fig, a, b, c) {
  const P = fig.points;
  if (!P[a] || !P[b] || !P[c] || new Set([a, b, c]).size !== 3) return false;
  const u = [P[b][0] - P[a][0], P[b][1] - P[a][1]], w = [P[c][0] - P[a][0], P[c][1] - P[a][1]];
  return Math.abs(u[0] * w[1] - u[1] * w[0]) > 1e-6 * Math.max(1, u[0] ** 2 + u[1] ** 2, w[0] ** 2 + w[1] ** 2);
}
const aKey = (fig, v, p, q) => { try { return angKey(fig, { v, r: [p, q] }); } catch { return null; } };

/** Two angles of one triangle: ∢P (claim's x) and ∢Q (claim's y) → { P, Q, R } (R the third corner), or null. */
function angleTri(c, fig) {
  if (c.k !== 'gt' || c.x.t !== 'ang' || c.y.t !== 'ang') return null;
  let a, b;
  try { a = angPart(fig, c.x.p); b = angPart(fig, c.y.p); } catch { return null; }
  const P = a.v, Q = b.v;
  if (P === Q) return null;
  const ka = aKey(fig, a.v, a.r[0], a.r[1]), kb = aKey(fig, b.v, b.r[0], b.r[1]);
  for (const R of Object.keys(fig.points)) {
    if (R === P || R === Q || !triOk(fig, P, Q, R)) continue;
    if (aKey(fig, P, Q, R) === ka && aKey(fig, Q, P, R) === kb) return { P, Q, R };
  }
  return null;
}
/** Two sides of one triangle: SX (claim's x) and SY (claim's y) → { S, X, Y }, or null. */
function sideTri(c) {
  if (c.k !== 'gt' || c.x.t !== 'seg' || c.y.t !== 'seg') return null;
  const S = [...c.x.p].find((q) => c.y.p.includes(q));
  if (!S || segKey(c.x.p) === segKey(c.y.p)) return null;
  const X = [...c.x.p].find((q) => q !== S), Y = [...c.y.p].find((q) => q !== S);
  return X && Y && X !== Y ? { S, X, Y } : null;
}

export default {
  'side-angle': (c, known, fig) => {
    const t = angleTri(c, fig);
    // ∢P is opposite QR, ∢Q is opposite PR
    return !!t && knownGreater(known, fig, seg(t.Q + t.R), seg(t.P + t.R));
  },
  'angle-side': (c, known, fig) => {
    const t = sideTri(c);
    if (!t || !triOk(fig, t.S, t.X, t.Y)) return false;
    // SX is opposite the angle at Y, SY is opposite the angle at X
    return knownGreater(known, fig, ang(t.S + t.Y + t.X), ang(t.S + t.X + t.Y));
  },
};
