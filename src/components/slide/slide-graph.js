/* The geometry of ./SlideGraph.jsx: where the axis numbers stand, and which of them give way. House rule: a number or a letter
   is never on a line. A number that a DRAWN curve or a given point would touch is left out; nothing else moves.
   It looks only at what is already drawn, never at the slider: before a check that is the given curve and the given point, so
   the same numbers stand at every place of the slider and a missing one is no hint. The slider's own dot is always clear of
   them (NUM_GAP). Pure, no React. Tests: ./slide-graph.test.mjs, ../../topics/parabola-practice/types/lift-to-point.test.mjs */
export const U = 13.5, PAD = 13;            // px of one unit, px around the grid (1:1 on a 320px phone)
export const DOT = 5.2, LINE = 2.6;         // radius of a point / the slider's dot, width of a curve
const HALO = 1, CLEAR = 1.2;                // the white ring of a dot; the least gap between a number and a line
const CHAR = 6, TALL = 7;                   // a digit or a minus at 9.5px: a little more than it really takes
export const NUM_GAP = DOT + HALO + CLEAR;  // from the y axis to the right end of its numbers

export const frame = (x, y) => {
  const X = (v) => PAD + (v - x[0]) * U, Y = (v) => PAD + (y[1] - v) * U;
  return { X, Y, W: X(x[1]) + PAD, H: Y(y[0]) + PAD };
};
const evens = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((v) => v !== 0 && v % 2 === 0);
/** every axis number: { axis, v, at: [x, y] = its text anchor (x: middle, y: end), box: [left, top, right, bottom] } */
export function numbers(x, y) {
  const { X, Y } = frame(x, y), wide = (v) => String(Math.abs(v)).length * CHAR + (v < 0 ? CHAR : 0);
  return [
    ...evens(x).map((v) => { const w = wide(v), cx = X(v), b = Y(0) + 13; return { axis: 'x', v, at: [cx, b], box: [cx - w / 2, b - TALL, cx + w / 2, b] }; }),
    ...evens(y).map((v) => { const r = X(0) - NUM_GAP, b = Y(v) + 3.5; return { axis: 'y', v, at: [r, b], box: [r - wide(v), b - TALL, r, b] }; }),
  ];
}
/** the letters x and y at the ends of the axes */
export function names(x, y) {
  const { X, Y } = frame(x, y);
  return { x: [X(x[1]) + 5, Y(0) - 7], y: [X(0) + 8, Y(y[1]) - 5] };
}
export const away = ([l, t, r, b], px, py) => Math.hypot(Math.max(l - px, 0, px - r), Math.max(t - py, 0, py - b));
/** a curve as points [px, py] inside the window, null where it leaves it */
export function trace(f, x, y, n = 1600) {
  const { X, Y } = frame(x, y);
  return Array.from({ length: n + 1 }, (_, i) => { const t = x[0] + ((x[1] - x[0]) * i) / n, v = f(t); return v < y[0] || v > y[1] ? null : [X(t), Y(v)]; });
}
/** the numbers that stay: clear of every drawn curve and every given point */
export function standing({ x, y, curves = [], points = [] }) {
  const { X, Y } = frame(x, y), lines = curves.map((c) => trace(c.f, x, y));
  return numbers(x, y).filter((n) => points.every((p) => away(n.box, X(p.x), Y(p.y)) >= DOT + HALO + CLEAR)
    && lines.every((l) => l.every((q) => !q || away(n.box, q[0], q[1]) >= LINE / 2 + CLEAR)));
}
