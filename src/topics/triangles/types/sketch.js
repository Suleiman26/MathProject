/* The sketch pad (board #235): what a finger drew → a clean triangle with straight sides, then the segment from one of its corners, straight too.
   Pure, no React. Everything is in the pad's px (y down). Nothing here is right or wrong: it only straightens. Used by SketchPad.jsx, and sketch-pair.js (two triangles, no segment) */
/** the size of the pad, the smallest angle and side of a triangle. Another pad (sketch-pair.js) gives its own to add() */
export const PAD = { W: 288, H: 208, angle: 14, side: 44 };
export const TEXT = {
  open: 'משרטטים את המשולש', close: 'סגירת השרטוט', undo: 'ביטול', clear: 'ניקוי',
  start: 'שרטטו משולש, בקו אחד או בשלושה קווים. אפשר גם להקיש על שלושת הקודקודים', more: 'המשיכו עד שהמשולש נסגר', dots: 'הקישו על הקודקוד הבא',
  done: 'השרטוט מוכן. הוא רק עוזר לכם, ולא נבדק',
  not: 'לא יצא משולש. שרטטו שוב שלוש צלעות שנפגשות', small: 'המשולש קטן או צר מדי. שרטטו אותו גדול יותר', seg: 'הקטע יוצא מקודקוד ומגיע לצלע שמולו',
  pad: 'לוח שרטוט. החצים מזיזים את הסמן, ומקש האישור מסמן נקודה',
};
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), mid = (P) => [0, 1].map((k) => P.reduce((t, p) => t + p[k], 0) / P.length);
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** the nearest place on the segment ab → { d, t, q } */
export function onSide(p, a, b) {
  const u = [b[0] - a[0], b[1] - a[1]], n = u[0] ** 2 + u[1] ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / n)), q = [a[0] + t * u[0], a[1] + t * u[1]];
  return { d: far(p, q), t, q };
}
/** the same line with a point every `step` px, so that a slow hand weighs as much as a quick one */
export function even(pts, step = 4) {
  const out = [pts[0]]; let left = step;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1]; const b = pts[i];
    for (let d = far(a, b); d >= left; d = far(a, b)) { a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; out.push(a); left = step; }
    left -= far(a, b);
  }
  if (far(out[out.length - 1], pts[pts.length - 1]) > 0.5) out.push(pts[pts.length - 1]);
  return out;
}
export const length = (pts) => pts.slice(1).reduce((t, p, i) => t + far(p, pts[i]), 0);
const rms = (D) => Math.sqrt(D.reduce((t, d) => t + d * d, 0) / (D.length || 1));
/** one side by itself, a little crooked → its two ends, or null */
export function asLine(pts) { const a = pts[0], b = pts[pts.length - 1], w = far(a, b); return w > 24 && length(pts) < 1.35 * w && rms(pts.map((p) => onSide(p, a, b).d)) < 0.08 * w ? [a, b] : null; }

function hull(P) {
  const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (Q) => { const o = []; for (const p of Q) { while (o.length > 1 && cross(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...half(S), ...half([...S].reverse())];
}
/** the line through a cloud of points: { p, u } */
function through(P) { const m = mid(P); let xx = 0, yy = 0, xy = 0; for (const [x, y] of P) { xx += (x - m[0]) ** 2; yy += (y - m[1]) ** 2; xy += (x - m[0]) * (y - m[1]); } const a = Math.atan2(2 * xy, xx - yy) / 2; return { p: m, u: [Math.cos(a), Math.sin(a)] }; }
function meet(l, m) { const d = l.u[0] * m.u[1] - l.u[1] * m.u[0]; if (Math.abs(d) < 0.12) return null; const t = ((m.p[0] - l.p[0]) * m.u[1] - (m.p[1] - l.p[1]) * m.u[0]) / d; return [l.p[0] + t * l.u[0], l.p[1] + t * l.u[1]]; }
const sidesOf = (T) => [0, 1, 2].map((i) => [T[i], T[(i + 1) % 3]]);
/** ink → { T, cover: the part of the least drawn side that is drawn, off: how far the ink is from the straight sides, as a part of a side } or null */
export function fit(ink) {
  let H = hull(ink); if (H.length < 3) return null;
  if (H.length > 54) { const k = H.length / 54; H = Array.from({ length: 54 }, (_, i) => H[Math.floor(i * k)]); }
  // the largest triangle with its corners on the ink, and then each side goes through the middle of its own ink
  let T = null, best = 0;
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) for (let k = j + 1; k < H.length; k++) { const a = Math.abs(cross(H[i], H[j], H[k])); if (a > best) { best = a; T = [H[i], H[j], H[k]]; } }
  if (!T || best < 60) return null;
  for (let n = 0; n < 4; n++) {
    const own = [[], [], []], S = sidesOf(T);
    for (const p of ink) { const on = S.map(([a, b]) => onSide(p, a, b)), i = [0, 1, 2].reduce((x, y) => (on[y].d < on[x].d ? y : x), 0); if (on[i].t > 0.1 && on[i].t < 0.9) own[i].push(p); }
    const L = S.map(([a, b], i) => (own[i].length > 5 && far(own[i][0], own[i][own[i].length - 1]) > 0.3 * far(a, b) ? through(own[i]) : { p: a, u: [(b[0] - a[0]) / far(a, b), (b[1] - a[1]) / far(a, b)] }));
    const N = [meet(L[2], L[0]), meet(L[0], L[1]), meet(L[1], L[2])]; if (N.some((p, i) => !p || far(p, T[i]) > 34)) break;
    T = N;
  }
  const S = sidesOf(T), size = length([...T, T[0]]) / 3, D = ink.map((p) => Math.min(...S.map(([a, b]) => onSide(p, a, b).d))).sort((a, b) => a - b);
  const cover = Math.min(...S.map(([a, b]) => { const tol = Math.max(11, 0.15 * far(a, b)); let n = 0; for (let k = 1; k < 20; k++) { const q = [a[0] + ((b[0] - a[0]) * k) / 20, a[1] + ((b[1] - a[1]) * k) / 20]; if (ink.some((p) => far(p, q) <= tol)) n++; } return n / 19; }));
  return { T, cover, off: rms(D.slice(0, Math.ceil(D.length * 0.92))) / size };
}
export const angles = (T) => T.map((v, i) => { const [a, b] = [T[(i + 1) % 3], T[(i + 2) % 3]]; return Math.abs(Math.atan2(cross(v, a, b), (a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1]))) * 180 / Math.PI; });
const ok = (T, pad) => Math.min(...angles(T)) >= pad.angle && Math.min(...sidesOf(T).map(([a, b]) => far(a, b))) >= pad.side;
const inside = (T, pad) => T.map(([x, y]) => [Math.min(pad.W - 20, Math.max(20, x)), Math.min(pad.H - 20, Math.max(20, y))]);
/** the corners in the order of the letters: the top one, then the other two from left to right */
const order = (T) => { const [a, ...r] = [...T].sort((p, q) => p[1] - q[1]); return [a, ...r.sort((p, q) => p[0] - q[0])]; };
/** letters: V stands at the corner the segment comes from */
const from = (T, i) => [T[i], ...T.filter((_, j) => j !== i).sort((p, q) => p[0] - q[0])];

/** the pad: ink = [{ pts, line? }] and dots = [[x, y]] of a triangle that is not there yet; tri = [V, B, C]; f = the foot of the segment on BC;
    note = a key of TEXT; over = the ink says no, the next line starts a new triangle; raw = the ink that has just become straight */
export const EMPTY = { ink: [], dots: [], tri: null, f: null, note: null, over: false, raw: null };
export const isEmpty = (s) => !s.ink.length && !s.dots.length && !s.tri;
const triangle = (T, raw, pad) => (ok(T, pad) ? { ...EMPTY, tri: order(inside(T, pad)), raw } : { ...EMPTY, note: 'small', over: true, ink: raw.map((pts) => ({ pts })) });
/** the foot on the side opposite corner i, on the way through p → { f, d } or null when it would be at a corner */
function foot(T, i, p) {
  const [a, b] = [T[(i + 1) % 3], T[(i + 2) % 3]], v = T[i], n = far(p, v); if (n < 1) return null;
  const f = meet({ p: v, u: [(p[0] - v[0]) / n, (p[1] - v[1]) / n] }, { p: a, u: [(b[0] - a[0]) / far(a, b), (b[1] - a[1]) / far(a, b)] }); if (!f) return null;
  const s = onSide(f, a, b); return s.d > 0.5 || s.t < 0.08 || s.t > 0.92 || (f[0] - v[0]) * (p[0] - v[0]) + (f[1] - v[1]) * (p[1] - v[1]) <= 0 ? null : { f, d: far(f, p) };
}
/** one line of the hand (or a tap: a line that goes nowhere) → the next state */
export function add(s0, pts, pad = PAD) {
  const s = s0.over ? EMPTY : s0, tap = Math.max(...pts.map((p) => far(p, pts[0]))) < 9;
  if (s.tri) {
    if (tap) {
      // a tap on a side: the segment from the corner opposite it
      const c = [0, 1, 2].map((i) => ({ i, ...onSide(pts[0], s.tri[(i + 1) % 3], s.tri[(i + 2) % 3]) })).sort((a, b) => a.d - b.d)[0];
      return c.d > 30 || c.t < 0.08 || c.t > 0.92 ? { ...s, note: 'seg', raw: null } : { ...s, tri: from(s.tri, c.i), f: c.q, note: null, raw: null };
    }
    const ends = [pts[0], pts[pts.length - 1]], c = [0, 1, 2].flatMap((i) => ends.map((e, k) => { const g = foot(s.tri, i, ends[1 - k]), n = far(e, s.tri[i]); return g && n <= 32 && g.d <= 0.4 * far(g.f, s.tri[i]) ? { i, f: g.f, w: n + g.d } : null; })).filter(Boolean).sort((a, b) => a.w - b.w)[0];
    return c ? { ...s, tri: from(s.tri, c.i), f: c.f, note: null, raw: [pts] } : { ...s, note: 'seg', raw: null };
  }
  if (tap) {
    if (s.ink.length) return { ...s, note: null };
    const dots = [...s.dots, pts[0]]; if (dots.length < 3) return far(dots[0], pts[0]) < 9 && s.dots.length ? s : { ...EMPTY, dots };
    return ok(dots, pad) ? { ...EMPTY, tri: order(inside(dots, pad)) } : { ...s, note: 'small' };
  }
  // one or two straight sides are never a triangle yet
  const p = even(pts), ink = [...s.ink, { pts: p, line: asLine(p) }], g = ink.length < 3 && ink.every((x) => x.line) ? null : fit(ink.flatMap((x) => x.pts)), closed = far(p[0], p[p.length - 1]) < 0.22 * length(p);
  if (g && g.cover >= 0.8 && g.off <= 0.068) return triangle(g.T, ink.map((x) => x.pts), pad);
  if ((closed && ink.length === 1) || ink.length > 5) return { ...EMPTY, ink, note: 'not', over: true };
  return { ...EMPTY, ink };
}
/** the quiet line, with the letters of the question [V, B, C, F] */
export function lineOf(s, [v, b, c, f]) { return s.f ? TEXT.done : s.tri ? `עכשיו הקטע [[${v}${f}]]: שרטטו אותו מ-[[${v}]] אל הצלע [[${b}${c}]]` : s.over ? TEXT.start : s.dots.length ? TEXT.dots : s.ink.length ? TEXT.more : TEXT.start; }
/** where the letters stand: away from the middle of the triangle; F on the outer side of BC */
export function lettersAt({ tri, f }) {
  const m = mid(tri), out = (p, u, k) => { const n = Math.hypot(...u) || 1; return [p[0] + (u[0] / n) * k, p[1] + (u[1] / n) * k]; };
  const at = tri.map((p) => out(p, [p[0] - m[0], p[1] - m[1]], 14)); if (!f) return at;
  const [, b, c] = tri, n = [-(c[1] - b[1]), c[0] - b[0]], s = (f[0] - m[0]) * n[0] + (f[1] - m[1]) * n[1] > 0 ? 1 : -1; return [...at, out(f, [n[0] * s, n[1] * s], 14)];
}
/** the way of the ink to the straight lines, k = 0 … 1 */
export function toward(s, k) {
  if (!s.raw) return [];
  const [v, b, c] = s.tri, S = s.f ? [[v, s.f]] : [[v, b], [b, c], [c, v]];
  return s.raw.map((pts) => pts.map((p) => { const { q } = S.map(([x, y]) => onSide(p, x, y)).sort((x, y) => x.d - y.d)[0]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }));
}
