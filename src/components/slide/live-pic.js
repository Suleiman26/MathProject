/* Pictures that move with a slider (qtypes geometry batch L1: qd-2-1-d, 6-1-d, 4-2-e, 5-1-e, py-2-1-f). Pure: no React.
   Screen: ./LivePic.jsx (it draws a scene with the geometry kit's own lines and letters). Test helpers: ./live-pic-testkit.mjs

   Why not GeoFig: its placer looks for the best place of every text again at each step of the slider, so a letter could jump. Here every
   text has ONE rule for its place, so it glides with its point, and the stage has one scale for the whole range of the slider.

   A SCENE, all in screen pixels of a 288 × h view (y down):
     h       the height of the view, one number for the whole range
     fills   [{ pts, ok }]              the light body of a shape (ok = green)
     lines   [{ a, b, k, ok }]          k: 'main' | 'helper' | 'ext' (dashed) | 'was' (the shape that was checked, dashed grey) | 'ask'
     marks   [{ d, segs, k }]           arcs, right-angle squares, ticks, chevrons (see the makers below); k: 'thin' for a quiet one
     under   [{ d, cls, segs }]         a story's parts (classes of qt-geo-ctx.css)
     texts   [{ x, y, t, k, ok }]       k: 'letter' | 'value' | 'ask'; x, y = the middle */
import { textBox, arcPath, segBoxDist, SIZE, ARC_R, SQUARE, CLEAR } from '../geo/geo-core.js';

export const W = 288;
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], mul = (p, k) => [p[0] * k, p[1] * k];
const unit = (p) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };
const r1 = (n) => Math.round(n * 10) / 10;
const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
export const ring = (pts, k = 'main', more) => pts.map((a, i) => ({ a, b: pts[(i + 1) % pts.length], k, ...more }));

export const text = (x, y, t, k = 'value', more) => ({ x, y, t: String(t), k, ...more });
export const boxOf = (t) => { const b = textBox(t.t, SIZE[t.k]); return [t.x - b.w / 2, t.y - b.h / 2, t.x + b.w / 2, t.y + b.h / 2]; };

const bis = (v, a, b) => { const u = unit(sub(a, v)), w = unit(sub(b, v)), m = add(u, w); return { u, w, m: Math.hypot(m[0], m[1]) < 1e-6 ? [u[1], -u[0]] : unit(m) }; };
/** the arc of the angle a-v-b (under 180°) */
export function arc(v, a, b, r = ARC_R) {
  const { u, w, m } = bis(v, a, b), p = [u, unit(add(u, m)), m, unit(add(w, m)), w].map((d) => add(v, mul(d, r)));
  return { d: arcPath(v, u, w, r), segs: p.slice(1).map((q, i) => [p[i], q]) };
}
/** the square of a right angle */
export function square(v, a, b, s = SQUARE) {
  const { u, w } = bis(v, a, b), p = add(v, mul(u, s)), q = add(v, mul(w, s)), c = add(p, mul(w, s));
  return { d: `M${P(p)}L${P(c)}L${P(q)}`, segs: [[p, c], [c, q]] };
}
/** n equal-side ticks in the middle of a side */
export function ticks(a, b, n = 1) {
  const d = unit(sub(b, a)), o = [-d[1], d[0]], m = mul(add(a, b), 0.5);
  const segs = Array.from({ length: n }, (_, i) => { const c = add(m, mul(d, (i - (n - 1) / 2) * 4.6)); return [add(c, mul(o, 6)), add(c, mul(o, -6))]; });
  return { d: segs.map(([p, q]) => `M${P(p)}L${P(q)}`).join(''), segs };
}
/** the text of an angle: on the line that halves it, as near to the corner as its box stays clear of both sides and of the arc */
export function wedgeText(v, a, b, t, k = 'value', { from = ARC_R + 4, more } = {}) {
  const { m } = bis(v, a, b), at = (d) => text(v[0] + m[0] * d, v[1] + m[1] * d, t, k, more);
  const far = (q) => add(v, mul(unit(sub(q, v)), 400));
  const ends = [[v, far(a)], [v, far(b)]], own = arc(v, a, b).segs;
  for (let d = from; d < 120; d += 0.5) { const x = at(d), box = boxOf(x); if ([...ends].every(([p, q]) => segBoxDist(p, q, box) >= CLEAR + 0.6) && own.every(([p, q]) => segBoxDist(p, q, box) >= CLEAR + 0.2)) return x; }
  return at(from);
}
/** what is wrong with a scene: a text nearer than geo-core's 2.5 px to a line, a mark, a story part or another text, or anything outside the view */
export const segsOf = (s) => [...(s.lines || []).map((l) => [l.a, l.b, l.k]), ...(s.marks || []).flatMap((m) => m.segs.map(([p, q]) => [p, q, 'mark'])), ...(s.under || []).flatMap((m) => m.segs.map(([p, q]) => [p, q, 'story']))];
export function sceneErrors(s, gap = 2) {
  const out = [], segs = segsOf(s);
  s.texts.forEach((t, i) => {
    const b = boxOf(t);
    if (b[0] < 1 || b[1] < 1 || b[2] > W - 1 || b[3] > s.h - 1) out.push(`"${t.t}" leaves the view`);
    for (const [p, q, k] of segs) { const d = segBoxDist(p, q, b); if (d < CLEAR) out.push(`"${t.t}" is ${d.toFixed(1)} from a ${k} line`); }
    for (const o of s.texts.slice(0, i)) { const c = boxOf(o); if (b[0] - gap < c[2] && c[0] - gap < b[2] && b[1] - gap / 2 < c[3] && c[1] - gap / 2 < b[3]) out.push(`"${t.t}" meets "${o.t}"`); }
  });
  for (const [p, q, k] of segs) for (const [x, y] of [p, q]) if (x < 1 || y < 1 || x > W - 1 || y > s.h - 1) out.push(`a ${k} line leaves the view`);
  return out;
}
