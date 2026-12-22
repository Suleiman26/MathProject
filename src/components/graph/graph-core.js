/* The logic of the shared graph step (./GraphStep.jsx, drawing ./GraphPad.jsx; qtypes graph plan 2026-12-21, plan-graph.md +
   fable-plan-graph.md). Pure, no React. A point is [x, y], whole numbers. Tests: node --test src/components/graph/graph-core.test.mjs
     1 the student's hands   value = the student's points in the order they were put. In `order` mode the place in the list is the
                             number of the point: a deleted one leaves a hole (null), and the next tap fills it.
     2 the checks            checkSet (points without a name) and checkOrder (the k-th point against the k-th of the list);
                             `line` mode: lineOf two points, lineAt, sameLine; a check of the whole line answers with badLine(msg)
                             `parabola` mode: paraOf the turning point and one more, paraAt, samePara; badLine as well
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

/* a line through two points: a shape for pieces() that keeps its whole numbers (dy, dx, one point), so nothing is ever compared as a raw fraction */
export function lineOf(p, q) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  return dx ? { kind: 'line', m: nz(dy / dx), b: nz((p[1] * dx - dy * p[0]) / dx), dy: dx < 0 ? nz(-dy) : dy, dx: Math.abs(dx), p } : { kind: 'up', x: p[0], dx: 0, dy: 1, p };
}
/** the height of the line at x as a whole pair [n, d], d > 0 (null: upright) */
export const lineAt = (l, x) => (l.dx ? [nz(l.p[1] * l.dx + l.dy * (x - l.p[0])), l.dx] : null);
export const onLine = (l, [x, y]) => l.dy * (x - l.p[0]) === l.dx * (y - l.p[1]);
export const sameLine = (a, b) => !!a && !!b && a.dy * b.dx === b.dy * a.dx && onLine(a, b.p);
/** the student's line in `line` mode: through the given point and the one that was put, or through the two that were put */
export const lineFrom = (val, pin) => { const v = pin ? [pin, ...placed(val)] : placed(val); return v.length === 2 ? lineOf(v[0], v[1]) : null; };
/* a parabola from its turning point and one more point: whole numbers too, a = dy / dx² (null: the second point is on the axis or at the same height) */
export function paraOf([h, k], [x, y]) {
  const dy = y - k, dd = (x - h) ** 2;
  return dy && dd ? { kind: 'para', h, k, a: dy / dd, dy, dd } : null;
}
export const paraFrom = (val) => (val[0] && val[1] ? paraOf(val[0], val[1]) : null);
/** the height of the parabola at x as a whole pair [n, d], d > 0 */
export const paraAt = (s, x) => [nz(s.k * s.dd + s.dy * (x - s.h) ** 2), s.dd];
export const samePara = (s, t) => !!s && !!t && s.h === t.h && s.k === t.k && s.dy * t.dd === t.dy * s.dd;
/** how many points a step asks for, and what the student's own points draw (p = the props of graphStep; up = the pressed ∪ / ∩ of `toggle`) */
export const need = (p) => p.n || ((p.line && !p.pin) || p.parabola ? 2 : 1);
export const ownOf = (p, pts, up) => { const l = p.line ? lineFrom(pts, p.pin) : p.parabola ? paraFrom(pts) : null; return [...(l ? [{ ...l, tone: 'own' }] : []), ...(p.own ? p.own(pts, up) : [])]; };
/** the whole line is judged, not one of its points: it turns red with one ✕ on it (at its emptiest place, markOn) */
export const badLine = (msg) => ({ msg, bad: { line: true } });

export const NOTE = {
  peg: 'סמנו קודם נקודה על הרשת',
  start: 'לחצו על הרשת כדי לסמן נקודה', count: (k, n) => `${k} מתוך ${n}`, tools: 'גרירה מזיזה, לחיצה מוחקת',
  full: 'כל הנקודות מסומנות. גררו נקודה או מחקו אחת', given: 'הנקודה הזאת כבר מסומנת', seen: 'כבר בדקתם את הסימון הזה', seenLine: 'כבר בדקתם את הישר הזה',
  first: (n) => (n === 1 ? 'סמנו קודם נקודה על הגרף' : `סמנו קודם ${n === 2 ? 'שתי' : n} נקודות על הגרף`), some: (k, n) => `סימנתם ${k} מתוך ${n}. סמנו את כל הנקודות`,
  more: (k) => (k === 1 ? 'ויש עוד נקודה שלא במקום' : `ויש עוד ${k} נקודות שלא במקום`),
  way: (t) => `בחרו גם: ${t.join(' או ')}`, rail: 'לחצו על ציר ה-⁦x⁩ כדי לסמן נקודה', turn: 'לחצו על הרשת כדי לסמן את הקודקוד', other: 'עכשיו סמנו עוד נקודה על הפרבולה', turnName: 'קודקוד',
  noTurn: 'סמנו קודם את הקודקוד', noOther: 'סמנו גם עוד נקודה על הפרבולה', seenPara: 'כבר בדקתם את הפרבולה הזאת', seenAll: 'כבר בדקתם את השרטוט הזה',
  level: 'הנקודה הנוספת באותו גובה כמו הקודקוד, ואין פרבולה כזאת. הזיזו אותה', above: 'הנקודה הנוספת בדיוק מעל הקודקוד או מתחתיו, ואין פרבולה כזאת. הזיזו אותה',
  moreThen: (k) => (k === 1 ? 'בבדיקה הייתה עוד נקודה שלא במקום' : `בבדיקה היו עוד ${k} נקודות שלא במקום`),   // stays true after a point has moved (`clearNote` steps)
};
export const missing = (val, n) => { const k = placed(val).length; return k >= n ? null : k ? NOTE.some(k, n) : NOTE.first(n); };
/** `parabola` mode: what is still missing before there is a parabola to check */
export const noPara = (val) => (!val[0] ? NOTE.noTurn : !val[1] ? NOTE.noOther : val[0][1] === val[1][1] ? NOTE.level : val[0][0] === val[1][0] ? NOTE.above : null);

/* ── 3. the picture ── */
export const W = 288, EDGE = 14, DOT = 6.5, RING = 1.6;
const NUM = 11, NAME = 15, CLEAR = 2;                            // font sizes, the least gap between a text and a line
/** the window [[x0, x1], [y0, y1]] in px: u = one unit. A third number in the window = the least unit: a high picture grows downwards instead of shrinking */
export function frame(win) {
  const [[x0, x1], [y0, y1], least = 0] = win, u = Math.max(least, Math.min((W - 2 * EDGE) / (x1 - x0), (W - 2 * EDGE) / (y1 - y0)));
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
      { kind: 'poly', pts, close } · { kind: 'line', m, b } · { kind: 'up', x } (an upright line) · { kind: 'curve', f }
      { kind: 'para', h, k, a, from?, to? } a parabola with its true tip (or its part over from..to) */
export function pieces(s, win) {
  const [[x0, x1], [y0, y1]] = win;
  if (s.kind === 'poly') return s.pts.length < 2 ? [] : [s.close ? [...s.pts, s.pts[0]] : s.pts];
  if (s.kind === 'up') return [[[s.x, y0], [s.x, y1]]];
  if (s.kind === 'line') {                                       // straight: its two ends in the window are enough
    const at = (y) => (y - s.b) / s.m, [p, q] = s.m ? [at(y0), at(y1)].sort((a, b) => a - b) : inside(win, [x0, s.b]) ? [x0, x1] : [1, 0];
    const a = Math.max(x0, p), b = Math.min(x1, q), y = (x) => Math.min(y1, Math.max(y0, s.m * x + s.b));
    return a < b ? [[[a, y(a)], [b, y(b)]]] : [];
  }
  if (s.kind === 'para' && s.k >= y0 && s.k <= y1) {             // the tip is a point of the path, and both arms end exactly at the frame
    const { h, k, a } = s, t = Math.sqrt(((a > 0 ? y1 : y0) - k) / a), y = (x) => Math.min(y1, Math.max(y0, a * (x - h) ** 2 + k));
    const p = Math.max(x0, h - t, s.from ?? x0), q = Math.min(x1, h + t, s.to ?? x1), mid = Math.min(q, Math.max(p, h));
    const arm = (u, v) => (v - u < 1e-9 ? [] : Array.from({ length: 40 }, (_, i) => u + ((v - u) * (i + 1)) / 40));
    return p < q ? [[p, ...arm(p, mid), ...arm(mid, q)].map((x) => [x, y(x)])] : [];
  }
  const f = s.f || ((x) => s.a * (x - s.h) ** 2 + s.k), N = 120, out = [];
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
/* a quick yes for most pieces of a curve: the piece lies wholly on one side of the box */
const aside = (p, q, [l, t, r, b], c) => Math.max(p[0], q[0]) <= l - c || Math.min(p[0], q[0]) >= r + c || Math.max(p[1], q[1]) <= t - c || Math.min(p[1], q[1]) >= b + c;
const digits = (v) => String(v).replace('-', '').length * 6.3 + (v < 0 ? 6.3 : 0);

/* [other side of the axis, sideways, up or down]: small steps around the usual place, the nearest first */
const AROUND = [0, 1].flatMap((k) => [0, 4, 7, 10, -4, -7, -10].flatMap((a) => [0, 3, 6, 9, -3, -6, -9].map((b) => [k, a, b])))
  .sort((p, q) => p[0] * 9 + Math.hypot(p[1], p[2]) - q[0] * 9 - Math.hypot(q[1], q[2]));
/* a crowded picture (a student's own lines): as far as 20px away from the axis, still less than half a unit along it */
const step = (n, d) => Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) * d);
const WIDER = [0, 1].flatMap((k) => step(12, 2).flatMap((a) => step(12, 2).map((b) => [k, a, b]))).sort((p, q) => Math.hypot(p[1], p[2]) + p[0] * 5 - Math.hypot(q[1], q[2]) - q[0] * 5);

const ROUND = [13, 15, 17, 19, 21, 23, 25].flatMap((r) => Array.from({ length: 24 }, (_, i) => [r, (i * Math.PI) / 12]));

/** `still` ('left' | 'right': the side of the y axis its numbers stand on): every axis number has ONE place, whatever is drawn. It stands on a soft
    halo of the background (GraphPad), so a curve passes behind it. The place is clear of a point on the axis and of one a unit beside it; where
    a point would still cover a number (a narrow unit), the number is left out: `hidden` (a window with a least unit of 26, see frame(), never needs that). A letter still steps aside for a line */
export const NUM_STILL = 10.5;
export function stillTexts(f, dots, side, rail) {
  if (side === 'off') return { nums: [], hidden: [] };           // the dot grid (look 'dots'): no axes, no numbers
  const [[x0, x1], [y0, y1]] = f.win, ox = f.X(0), oy = f.Y(0), e = side === 'right' ? 1 : -1, nums = [], hidden = [];
  const row = Math.min(13, f.u / 2), h = 8, px = dots.map((p) => [f.X(p[0]), f.Y(p[1])]);
  const put = (axis, v, cx, cy, w) => {
    const b = box(cx, cy, w, h);
    if (px.some((d) => gap(b, d) < DOT + 0.9)) hidden.push(`${axis}=${v}`); else nums.push({ axis, v, x: cx, y: cy + h / 2, box: b });
  };
  const wide = (v) => (digits(v) * NUM_STILL) / NUM - 1;         // the ink: without the air at both ends
  for (let v = x0; v <= x1; v++) if (v) put('x', v, f.X(v), oy + row, wide(v));
  if (!rail) for (let v = y0; v <= y1; v++) if (v) put('y', v, ox + e * Math.max(row, DOT + 1 + wide(v) / 2), f.Y(v), wide(v));
  return { nums, hidden };
}

/** where every number and letter stands → { nums: [{ axis, v, x, y, box, over }], letters: [{ name, x, y, box }], lost: [what had no free place] }
    shapes = everything drawn, dots = every point drawn ([x, y]), named = [{ at: [x, y], name }], marks = other round things, in px */
export function texts(f, { shapes = [], dots = [], named = [], marks = [], still, rail }) {
  const [[x0, x1], [y0, y1]] = f.win, segs = segsOf(f, shapes), O = [f.X(0), f.Y(0)];
  const axes = [[[f.X(x0), O[1]], [f.X(x1) + 12, O[1]]], [[O[0], f.Y(y0)], [O[0], f.Y(y1) - 12]]];
  const px = [...dots.map((p) => [f.X(p[0]), f.Y(p[1])]), ...marks];
  const { nums, hidden } = still ? stillTexts(f, dots, still, rail) : { nums: [] }, letters = [], lost = [];
  const names = [box(f.X(x1) + 5, O[1] - 11, 8, 9), box(O[0] + (still === 'right' ? -12 : 12), f.Y(y1) - 5, 8, 11)];
  const free = (b, lines, taken, air, clear = CLEAR + 1.3) => lines.every(([p, q]) => aside(p, q, b, clear) || segBoxDist(p, q, b) >= clear) && px.every((d) => gap(b, d) >= DOT + RING) && taken.every((t) => !meet(b, t, air));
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
  if (!still) for (const v of range(x0, x1)) put('x', v, () => [f.X(v), O[1] + 12, f.X(v), O[1] - 12]);
  if (!still) for (const v of range(y0, y1)) put('y', v, (w) => [O[0] - 5 - w / 2, f.Y(v), O[0] + 5 + w / 2, f.Y(v)]);
  late.forEach(([axis, v, home]) => put(axis, v, home, true));
  /* a letter keeps out of the two rows of axis numbers when another corner is free ("1 C 2" reads as one row) */
  const inRow = (b) => +(b[1] < O[1] + 18 && b[3] > O[1] + 6) + +(b[0] < O[0] - 4 && b[2] > O[0] - 16);
  for (const { at: p, name } of named) {
    const { w } = textBox(name, NAME), cx = f.X(p[0]), cy = f.Y(p[1]), d = [w / 2 + 6.4, 12.4];
    const can = (q, clear) => q.b[0] > 1 && q.b[2] < W - 1 && q.b[1] > 1 && q.b[3] < f.H - 1 && free(q.b, [...segs, ...axes], [...nums.map((n) => n.box), ...names, ...letters.map((l) => l.box)], 1, clear);
    const s = [[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: cx + a * d[0], y: cy + b * d[1] })).map((q) => ({ ...q, b: box(q.x, q.y, w, 11) })).sort((q, r) => inRow(q.b) - inRow(r.b)).find((q) => can(q))
      || ROUND.map(([r, t]) => ({ x: cx + (r + w / 2 - 5) * Math.cos(t), y: cy + r * Math.sin(t) })).map((q) => ({ ...q, b: box(q.x, q.y, w, 11) })).find((q) => can(q, 2.6));   // all four corners taken (a student's line): the nearest free place around the point
    if (s) letters.push({ name, x: s.x, y: s.y + 5.3, box: s.b }); else lost.push(name);
  }
  return { nums, letters, lost, hidden };
}
/** a card's own drawing is fit to show: every number and letter in its place, none across a line */
export function tidy(win, items, pts = [], still) {
  const dots = items.filter((s) => s.kind === 'point');
  const T = texts(frame(win), { shapes: items.filter((s) => s.kind !== 'point'), dots: [...dots.map((d) => d.at), ...pts], named: dots.filter((d) => d.name), still });
  return !T.lost.length && !T.nums.some((k) => k.over);
}
/** the ✕ of a wrong line or parabola: the place on it that is farthest from the points, the axes and the frame (px); with `still` clear of the numbers too */
export function markOn(f, line, dots, still, rail) {
  const [run] = pieces(line, f.win); if (!run) return null;
  const path = run.map((p) => [f.X(p[0]), f.Y(p[1])]), [a, b] = path, ox = f.X(0), oy = f.Y(0), px = dots.map((d) => [f.X(d[0]), f.Y(d[1])]);
  const nums = still ? stillTexts(f, [], still, rail).nums.map((n) => n.box) : [], bent = path.length > 2;
  let best = null, top = -1e9;
  for (let i = 1; i < (bent ? path.length - 1 : 60); i++) {
    const t = i / 60, q = bent ? path[i] : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const near = Math.min(9.5, ...nums.map((n) => gap(n, q))), room = (near - 9.5) * 1e3 + Math.min(...px.map((d) => Math.hypot(d[0] - q[0], d[1] - q[1])), Math.abs(q[0] - ox) * 0.8, Math.abs(q[1] - oy) * 0.8, q[0], W - q[0], q[1], f.H - q[1]);
    if (room > top + 0.01) { top = room; best = q; }
  }
  return best;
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
