/* Batch B5 (qtypes tri-3-2-e, 2-1-e, 1-1-d, 3-10-e): pictures that move with a slider or a finger. Pure, no React; screen: ./b5-kit.jsx.
   A scene is in screen pixels of a 288 × h view (y down): { h, fills [{ pts, ok }], lines [{ a, b, k, ok }], marks [{ d, segs }], texts [{ x, y, t, k }] }.
   k of a line: 'main' | 'rail' (where a point runs) | 'was' (the shape that was checked). Every text has ONE rule for its place, so it glides
   with its point and never jumps over a line (the geometry kit's own placer looks for a new place at every step of the slider). */
import { textBox, arcPath, segBoxDist, SIZE, ARC_R, SQUARE, CLEAR } from '../../../components/geo/geo-core.js';
import { pick } from '../../equations-advanced/more-kit.js';

export const W = 288;
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], mul = (p, k) => [p[0] * k, p[1] * k];
export const unit = (p) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };
const P = (p) => p.map((n) => Math.round(n * 10) / 10).join(' ');
export const text = (x, y, t, k = 'value') => ({ x, y, t: String(t), k });
export const ring = (pts, k = 'main', more) => pts.map((a, i) => ({ a, b: pts[(i + 1) % pts.length], k, ...more }));
/** the arc of the angle a-v-b (under 180°); it stays inside short sides */
export function arc(v, a, b, r = ARC_R) {
  const u = unit(sub(a, v)), w = unit(sub(b, v)), m = unit(add(u, w)), R = Math.min(r, 0.45 * Math.hypot(...sub(a, v)), 0.45 * Math.hypot(...sub(b, v)));
  const p = [u, unit(add(u, m)), m, unit(add(w, m)), w].map((d) => add(v, mul(d, R)));
  return { d: arcPath(v, u, w, R), segs: p.slice(1).map((q, i) => [p[i], q]) };
}
/** the square of a right angle */
export function square(v, a, b, s = SQUARE) {
  const p = add(v, mul(unit(sub(a, v)), s)), q = add(v, mul(unit(sub(b, v)), s)), c = add(p, sub(q, v));
  return { d: `M${P(p)}L${P(c)}L${P(q)}`, segs: [[p, c], [c, q]] };
}
/** one tick in the middle of a side */
export function tick(a, b) {
  const d = unit(sub(b, a)), o = [-d[1] * 6, d[0] * 6], m = mul(add(a, b), 0.5), s = [add(m, o), sub(m, o)];
  return { d: `M${P(s[0])}L${P(s[1])}`, segs: [s] };
}
export const boxOf = (t) => { const b = textBox(t.t, SIZE[t.k]); return [t.x - b.w / 2, t.y - b.h / 2, t.x + b.w / 2, t.y + b.h / 2]; };
/** what is wrong with a scene: a text on a line, a mark or another text, or anything outside the view (the rail may end at its edge) */
export function sceneErrors(s) {
  const out = [], segs = [...s.lines.map((l) => [l.a, l.b, l.k]), ...(s.marks || []).flatMap((m) => m.segs.map(([p, q]) => [p, q, 'mark']))];
  s.texts.forEach((t, i) => {
    const b = boxOf(t);
    if (b[0] < 1 || b[1] < 1 || b[2] > W - 1 || b[3] > s.h - 1) out.push(`"${t.t}" leaves the view`);
    for (const [p, q, k] of segs) if (segBoxDist(p, q, b) < CLEAR) out.push(`"${t.t}" touches a ${k} line`);
    for (const o of s.texts.slice(0, i)) { const c = boxOf(o); if (b[0] - 2 < c[2] && c[0] - 2 < b[2] && b[1] - 1 < c[3] && c[1] - 1 < b[3]) out.push(`"${t.t}" meets "${o.t}"`); }
  });
  for (const [p, q, k] of segs) for (const [x, y] of [p, q]) if (x < 1 || y < 1 || x > W - 1 || y > s.h - 1) out.push(`a ${k} line leaves the view`);
  return out;
}

/** a bag that never gives the same thing twice in a row, also from one round to the next */
export function noRepeat(next) {
  let last, kept = [];
  return () => { let k = kept.length && kept[0] !== last ? kept.shift() : next(); while (k === last) { kept.push(k); k = next(); } last = k; return k; };
}

/* ── where the answer and the start stand on a slider or an axis ── */
export const span = (a, b, step = 1) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step);
/** a stands neither near an end nor in the middle of lo … hi */
export const apart = (lo, hi, a, end = 0.15) => { const f = (a - lo) / (hi - lo); return (f >= end && f <= 0.42) || (f >= 0.58 && f <= 1 - end); };
/** a start at least `gap` from the answer and not at an end; the side is drawn first */
export function startFar(r, lo, hi, a, gap = 6) {
  const low = span(lo + 2, a - gap).filter((v) => v <= a - gap), high = a + gap <= hi - 2 ? span(a + gap, hi - 2) : [];
  return pick(r, (r() < 0.5 && low.length) || !high.length ? low : high);
}
