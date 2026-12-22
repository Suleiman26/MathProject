/* "השלימו את החצי השני" (qtypes pp-3-1-e), chapter "3. ציר סימטריה" (plan-graph.md G2 + Fable). The axis and half of a parabola with three points on it;
   the student marks the three twins (shared graph step), then the other half is drawn.
   Axis x = h: ±1, ±2 (points 1, 2, 3 units from it) or a half ±0.5, ±1.5 (points 0.5, 1.5, 2.5 units from it: whole x again), about 30% of the cards and
   never among the first two. a = ±1. No point on the axis, h never 0 (else the mirror image over the y axis would be right).
   Chapter 3 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./other-half.test.mjs */
import { withFixed } from '../../equations-advanced/more-kit.js';
import { checkSet } from '../../../components/graph/graph-core.js';
import { num } from '../../new/core.js';
import { deckOf, pick } from './pp-kit.js';
import { axisLine, curve, dot, half, para, roomy, side as sideOf, twinMsg } from './graph-kit.js';

export const TEXT = {
  title: 'השלימו את החצי השני', label: 'הנקודות התאומות',
  ask: 'סמנו את התאומה של כל אחת משלוש הנקודות',
  solved: 'הנקודות התאומות משלימות את הפרבולה',
  lesson: 'כל תאומה באותו גובה ובאותו מרחק מהציר. המרחק נמדד מהציר, ולא מציר [[y]]',
};
export const HALF = 0.3;
/** side 1: the given half is on the right of the axis; k = the height ON the axis; low = the end of the window behind it */
export function card(a, h, side, k, low, key) {
  const f = para({ a, h, k }), far = Number.isInteger(h) ? [1, 2, 3] : [0.5, 1.5, 2.5], pts = far.map((e) => [h + side * e, f(h + e)]);
  const x0 = h > 0 ? Math.ceil(h) - 6 : Math.floor(h) - 4, y = a > 0 ? [low, low + 10] : [low - 10, low];
  const win = [[x0, x0 + 10], y], answer = pts.map(([x, v]) => [2 * h - x, v]);
  return { key, a, h, side, k, pts, answer, win, still: sideOf(win, [curve({ a, h, k }, win)], [...pts, ...answer], h), half: !Number.isInteger(h), sig: `${a}|${h}|${side}|${k}|${low}` };
}
export const given = (it) => [axisLine(it.h), half(it, it.win, it.side, 'given'), ...it.pts.map(dot)];
export const after = (it) => [half(it, it.win, -it.side, 'ok')];
export function make(r = Math.random, key = 'h1', mid = r() < HALF) {
  for (;;) {
    const a = pick(r, [1, -1]), h = pick(r, mid ? [0.5, 1.5] : [1, 2]) * pick(r, [1, -1]), side = pick(r, [1, -1]);
    const e = 1 + Math.floor(r() * 8), back = mid ? pick(r, [1, 2]) : 0;            // half axis: the curve is 6 units high, so there is room behind it
    const low = -a * e, it = card(a, h, side, mid ? low + a * back - a * 0.25 : low, low, key);
    if (roomy(it.win, [...it.pts, ...it.answer], it.still)) return it;
  }
}
export const FIXED = [(key) => card(1, 1, 1, -4, -4, key)];
/** the first two cards have a whole axis */
export function makeDeck(r = Math.random) { let n = 0; return withFixed(r, deckOf((q, key) => { n += 1; return n <= 3 ? make(q, key, false) : make(q, key); }, r, 'h'), FIXED); }

export const head = (it) => `ציר הסימטריה של הפרבולה הוא [[x = ${num(it.h)}]], ומצויר רק חצי אחד שלה`;
export const step = (it) => ({
  label: TEXT.label, ask: TEXT.ask, look: 'mini', still: it.still, win: it.win, n: 3, given: given(it), answer: it.answer,
  check: (pts) => checkSet(pts, it.answer, (p) => twinMsg(it.pts, it.h, p)), after: () => after(it), solved: TEXT.solved,
});
