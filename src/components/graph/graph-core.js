/* The logic of the shared graph step (./GraphStep.jsx, drawing ./GraphPad.jsx; qtypes graph plan 2026-12-21, plan-graph.md +
   fable-plan-graph.md). Pure, no React. A point is [x, y], whole numbers. Tests: node --test src/components/graph/graph-core.test.mjs
     1 the student's hands   value = the student's points in the order they were put. In `order` mode the place in the list is the
                             number of the point: a deleted one leaves a hole (null), and the next tap fills it.
     2 the checks            checkSet (points without a name) and checkOrder (the k-th point against the k-th of the list)
     3 the picture           288 wide = 1:1 on a 320 phone. House rule: no number and no letter on a line or under a point: an
                             axis number that something drawn would touch steps aside (beside the line, or over the axis). It
                             looks only at what is already drawn, so a number that moved tells nothing about the answer. */
import { segBoxDist, textBox } from '../geo/geo-core.js';

const nz = (v) => v + 0 || 0;                                    // no −0
export const same = (p, q) => !!p && !!q && p[0] === q[0] && p[1] === q[1];
const at = (list, p) => list.findIndex((q) => same(p, q));
/** (-3, 2) as text inside [[…]] */
export const xy = (p) => `(${p[0]}, ${p[1]})`;

/* ── 1. the hands. blocked = the given points: nothing can be put on them ── */
export const placed = (val) => val.filter(Boolean);
export const full = (val, n) => placed(val).length >= n;
const trim = (val) => { const v = val.slice(); while (v.length && !v[v.length - 1]) v.pop(); return v; };
const swap = (val, i, p) => val.map((q, k) => (k === i ? p : q));
export function drop(val, i, order) { return order ? trim(swap(val, i, null)) : val.filter((_, k) => k !== i); }
/** a tap on the crossing p → { val, did: 'put' | 'move' | 'drop' | 'full' | 'given', i } ('full' and 'given' change nothing) */
export function tap(val, p, { n, order, blocked = [] }) {
  if (at(blocked, p) >= 0) return { val, did: 'given', i: -1 };
  const on = at(val, p);
  if (on >= 0) return { val: drop(val, on, order), did: 'drop', i: on };
  if (full(val, n)) return n === 1 ? { val: [p], did: 'move', i: 0 } : { val, did: 'full', i: -1 };   // never moves a point by itself
  const hole = val.indexOf(null), i = hole >= 0 ? hole : val.length;
  return { val: hole >= 0 ? swap(val, hole, p) : [...val, p], did: 'put', i };
}
/** the point i dragged to p: an occupied or a given crossing keeps it where it was (one crossing = one point) */
export const drag = (val, i, p, { blocked = [] }) => (at(blocked, p) >= 0 || at(val, p) >= 0 ? val : swap(val, i, p));

/* ── 2. the checks: → { ok } or { msg, bad: { p: the crossing of the ✕, i: its place in the list }, more: how many others are wrong } ── */
const verdict = (wrong, say) => (wrong.length ? { msg: say(wrong[0].p, wrong[0].i), bad: wrong[0], more: wrong.length - 1 } : { ok: true });
export const checkSet = (val, right, say) => verdict(val.map((p, i) => ({ p, i })).filter((w) => at(right, w.p) < 0), say);
export const checkOrder = (val, list, say) => verdict(val.map((p, i) => ({ p, i })).filter((w) => !same(w.p, list[w.i])), say);

export const NOTE = {
  start: 'לחצו על הרשת כדי לסמן נקודה', count: (k, n) => `${k} מתוך ${n}`, tools: 'גרירה מזיזה, לחיצה מוחקת',
  full: 'כל הנקודות מסומנות. גררו נקודה או מחקו אחת', given: 'הנקודה הזאת כבר מסומנת', seen: 'כבר בדקתם את הסימון הזה',
  first: (n) => (n === 1 ? 'סמנו קודם נקודה על הגרף' : `סמנו קודם ${n === 2 ? 'שתי' : n} נקודות על הגרף`), some: (k, n) => `סימנתם ${k} מתוך ${n}. סמנו את כל הנקודות`,
  more: (k) => (k === 1 ? 'ויש עוד נקודה שלא במקום' : `ויש עוד ${k} נקודות שלא במקום`),
};
export const missing = (val, n) => { const k = placed(val).length; return k >= n ? null : k ? NOTE.some(k, n) : NOTE.first(n); };

/* ── 3. the picture ── */
export const W = 288, EDGE = 14, DOT = 6.5, RING = 1.6;
const NUM = 11, NAME = 15, CLEAR = 2;                            // font sizes, the least gap between a text and a line
/** the window [[x0, x1], [y0, y1]] in px: u = one unit */
export function frame(win) {
  const [[x0, x1], [y0, y1]] = win, u = Math.min((W - 2 * EDGE) / (x1 - x0), (W - 2 * EDGE) / (y1 - y0));
  const left = (W - u * (x1 - x0)) / 2, H = u * (y1 - y0) + 2 * EDGE;
  const lim = (v, a, b) => nz(Math.min(b, Math.max(a, Math.round(v))));
  return {
    win, u, H, X: (x) => left + (x - x0) * u, Y: (y) => EDGE + (y1 - y) * u,
    snap: ([px, py]) => [lim(x0 + (px - left) / u, x0, x1), lim(y1 - (py - EDGE) / u, y0, y1)],   // a tap in the edge strip goes to the edge
    clamp: ([x, y]) => [lim(x, x0, x1), lim(y, y0, y1)],
  };
}
export const inside = ([[x0, x1], [y0, y1]], [x, y], by = 0) => x >= x0 + by && x <= x1 - by && y >= y0 + by && y <= y1 - by;

/** a shape → its pieces, each a list of maths points, cut cleanly at the window (the plane never rescales):
      { kind: 'poly', pts, close } · { kind: 'line', m, b } · { kind: 'up', x } (an upright line) · { kind: 'curve', f } */
export function pieces(s, win) {
  const [[x0, x1], [y0, y1]] = win;
  if (s.kind === 'poly') return s.pts.length < 2 ? [] : [s.close ? [...s.pts, s.pts[0]] : s.pts];
  if (s.kind === 'up') return [[[s.x, y0], [s.x, y1]]];
  if (s.kind === 'line') {                                       // straight: its two ends in the window are enough
    const at = (y) => (y - s.b) / s.m, [p, q] = s.m ? [at(y0), at(y1)].sort((a, b) => a - b) : inside(win, [x0, s.b]) ? [x0, x1] : [1, 0];
    const a = Math.max(x0, p), b = Math.min(x1, q), y = (x) => Math.min(y1, Math.max(y0, s.m * x + s.b));
    return a < b ? [[[a, y(a)], [b, y(b)]]] : [];
  }
  const f = s.f, N = 400, out = [];
  let run = [], last = null;
  const edge = (p, q) => { const y = q[1] > y1 || p[1] > y1 ? y1 : y0, t = (y - p[1]) / (q[1] - p[1]); return [p[0] + t * (q[0] - p[0]), y]; };
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N, p = [x, f(x)], on = p[1] >= y0 && p[1] <= y1;
    if (on && last && !last.on) run.push(edge(last.p, p));
    if (on) run.push(p);
    if (!on && last && last.on) { run.push(edge(last.p, p)); out.push(run); run = []; }
    last = { p, on };
  }
  if (run.length > 1) out.push(run);
  return out.filter((r) => r.length > 1);
}
const segsOf = (f, shapes) => shapes.flatMap((s) => pieces(s, f.win).flatMap((r) => r.slice(1).map((q, i) => [[f.X(r[i][0]), f.Y(r[i][1])], [f.X(q[0]), f.Y(q[1])]])));
const box = (cx, cy, w, h) => [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
const meet = (a, b, e) => a[0] - e < b[2] && b[0] - e < a[2] && a[1] - e < b[3] && b[1] - e < a[3];
const gap = ([l, t, r, b], [px, py]) => Math.hypot(Math.max(l - px, 0, px - r), Math.max(t - py, 0, py - b));
const digits = (v) => String(v).replace('-', '').length * 6.3 + (v < 0 ? 6.3 : 0);

/* [other side of the axis, sideways, up or down]: small steps around the usual place, the nearest first */
const AROUND = [0, 1].flatMap((k) => [0, 4, 7, 10, -4, -7, -10].flatMap((a) => [0, 3, 6, 9, -3, -6, -9].map((b) => [k, a, b])))
  .sort((p, q) => p[0] * 9 + Math.hypot(p[1], p[2]) - q[0] * 9 - Math.hypot(q[1], q[2]));
/* a crowded picture (a student's own lines): as far as 20px away from the axis, still less than half a unit along it */
const step = (n, d) => Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) * d);
const WIDER = [0, 1].flatMap((k) => step(12, 2).flatMap((a) => step(12, 2).map((b) => [k, a, b]))).sort((p, q) => Math.hypot(p[1], p[2]) + p[0] * 5 - Math.hypot(q[1], q[2]) - q[0] * 5);

/** `still` ('left' | 'right': the side of the y axis its numbers stand on): every axis number has ONE place, whatever is drawn. It stands on a soft
    halo of the background (GraphPad), so a curve passes behind it. The place is clear of a point on the axis and of one a unit beside it; where
    a point would still cover a number (a narrow unit), the number is left out: `hidden`. No letters in this mode */
export const NUM_STILL = 10.5;
export function stillTexts(f, dots, side) {
  const [[x0, x1], [y0, y1]] = f.win, ox = f.X(0), oy = f.Y(0), e = side === 'right' ? 1 : -1, nums = [], hidden = [];
  const row = Math.min(13, f.u / 2), h = 8, px = dots.map((p) => [f.X(p[0]), f.Y(p[1])]);
  const put = (axis, v, cx, cy, w) => {
    const b = box(cx, cy, w, h);
    if (px.some((d) => gap(b, d) < DOT + 0.9)) hidden.push(`${axis}=${v}`); else nums.push({ axis, v, x: cx, y: cy + h / 2, box: b });
  };
  const wide = (v) => (digits(v) * NUM_STILL) / NUM - 1;         // the ink: without the air at both ends
  for (let v = x0; v <= x1; v++) if (v) put('x', v, f.X(v), oy + row, wide(v));
  for (let v = y0; v <= y1; v++) if (v) put('y', v, ox + e * Math.max(row, DOT + 1 + wide(v) / 2), f.Y(v), wide(v));
  return { nums, letters: [], lost: [], hidden };
}

/** where every number and letter stands → { nums: [{ axis, v, x, y, box, over }], letters: [{ name, x, y, box }], lost: [what had no free place] }
    shapes = everything drawn, dots = every point drawn ([x, y]), named = [{ at: [x, y], name }] */
export function texts(f, { shapes = [], dots = [], named = [], still }) {
  if (still) return stillTexts(f, dots, still);
  const [[x0, x1], [y0, y1]] = f.win, segs = segsOf(f, shapes), O = [f.X(0), f.Y(0)];
  const axes = [[[f.X(x0), O[1]], [f.X(x1) + 12, O[1]]], [[O[0], f.Y(y0)], [O[0], f.Y(y1) - 12]]];
  const px = dots.map((p) => [f.X(p[0]), f.Y(p[1])]);
  const nums = [], letters = [], lost = [];
  const names = [box(f.X(x1) + 5, O[1] - 11, 8, 9), box(O[0] + 12, f.Y(y1) - 5, 8, 11)];
  const free = (b, lines, taken, air, clear = CLEAR + 1.3) => lines.every(([p, q]) => segBoxDist(p, q, b) >= clear) && px.every((d) => gap(b, d) >= DOT + RING) && taken.every((t) => !meet(b, t, air));
  const h = 8, range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(Boolean);
  /* the usual place first; when it is taken, the nearest free one around it (never more than 10px, less than half a unit, aside), the other side of the axis last;
     with no such place, once all the others stand: WIDER, with a little less air; the very last (`over`): across a line, on the
     white outline of the text, clear of every point and text. A number never just vanishes */
  const late = [];
  const put = (axis, v, home, wide, over) => {
    const w = digits(v), out = Math.sign(v) || 1, [hx, hy, ox, oy] = home(w);
    for (const [k, dx, dy] of wide ? WIDER : AROUND) {
      if (wide && Math.abs(axis === 'x' ? dx : dy) > Math.min(10, f.u * 0.45)) continue;
      const [cx, cy] = [(k ? ox : hx) + dx * (axis === 'x' ? out : k ? 1 : -1), (k ? oy : hy) + dy * (axis === 'y' ? -out : k ? -1 : 1)], b = box(cx, cy, w, h);
      if (!(b[0] > 1 && b[2] < W - 1 && b[1] > 1 && b[3] < f.H - 1)) continue;
      if (!free(b, over ? axes : [...segs, ...axes], [...nums.map((n) => n.box), ...names], wide ? 2 : axis === 'x' ? 5 : 2.5, wide ? 2.6 : undefined)) continue;
      nums.push({ axis, v, x: cx, y: cy + h / 2, box: b, over }); return;
    }
    if (over) lost.push(`${axis}=${v}`); else if (wide) put(axis, v, home, true, true); else late.push([axis, v, home]);
  };
  for (const v of range(x0, x1)) put('x', v, () => [f.X(v), O[1] + 12, f.X(v), O[1] - 12]);
  for (const v of range(y0, y1)) put('y', v, (w) => [O[0] - 5 - w / 2, f.Y(v), O[0] + 5 + w / 2, f.Y(v)]);
  late.forEach(([axis, v, home]) => put(axis, v, home, true));
  /* a letter keeps out of the two rows of axis numbers when another corner is free ("1 C 2" reads as one row) */
  const inRow = (b) => +(b[1] < O[1] + 18 && b[3] > O[1] + 6) + +(b[0] < O[0] - 4 && b[2] > O[0] - 16);
  for (const { at: p, name } of named) {
    const { w } = textBox(name, NAME), cx = f.X(p[0]), cy = f.Y(p[1]), d = [w / 2 + 6.4, 12.4];
    const s = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: cx + a * d[0], y: cy + b * d[1] })).map((q) => ({ ...q, b: box(q.x, q.y, w, 11) })).sort((q, r) => inRow(q.b) - inRow(r.b))
      .find((q) => q.b[0] > 1 && q.b[2] < W - 1 && q.b[1] > 1 && q.b[3] < f.H - 1 && free(q.b, [...segs, ...axes], [...nums.map((n) => n.box), ...names, ...letters.map((l) => l.box)], 1));
    if (s) letters.push({ name, x: s.x, y: s.y + 5.3, box: s.b }); else lost.push(name);
  }
  return { nums, letters, lost };
}
/** the dashed guides from a point to the two axes: each stops before the axis number it points at */
export function guides(f, p, nums) {
  const [px, py] = [f.X(p[0]), f.Y(p[1])], ox = f.X(0), oy = f.Y(0), r = DOT + 2, out = [];
  const cut = (axis, v) => nums.find((n) => n.axis === axis && n.v === v);
  if (p[0] && p[1]) {
    const nx = cut('x', p[0]), ny = cut('y', p[1]), s = Math.sign(py - oy), t = Math.sign(px - ox);
    const yEnd = nx && nx.box[0] - 2 < px && nx.box[2] + 2 > px && Math.sign((nx.box[1] + nx.box[3]) / 2 - oy) === s ? (s > 0 ? nx.box[3] + 2.5 : nx.box[1] - 2.5) : oy;
    const xEnd = ny && ny.box[1] - 2 < py && ny.box[3] + 2 > py && Math.sign((ny.box[0] + ny.box[2]) / 2 - ox) === t ? (t > 0 ? ny.box[2] + 2.5 : ny.box[0] - 2.5) : ox;
    if ((py - s * r - yEnd) * s > 2) out.push([[px, py - s * r], [px, yEnd]]);
    if ((px - t * r - xEnd) * t > 2) out.push([[px - t * r, py], [xEnd, py]]);
  }
  return out;
}
