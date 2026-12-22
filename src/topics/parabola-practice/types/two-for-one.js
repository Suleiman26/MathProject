/* "נקודה אחת נותנת שתיים" (qtypes pp-7-1-f), chapter "7. חיתוך ציר y" (plan-graph.md G2 + Fable MUST 5, SHOULD: a third step).
   The equation and the dashed axis x = h on an empty grid:  1 the cut with the y axis (0, c)   2 its twin (2h, c)   3 one more point of the parabola, on the
   x axis, is given: its twin. The curve comes only after step 3 (before that it would show the answer).
   y = a(x − h)² − a·d²: a ±1, ±2, cuts the x axis at h ± d (whole, never 0), everything incl. the turning point inside a window 10 high, the twin 1–3 squares from the side frame.
   Pure logic, no React. Tests: ./two-for-one.test.mjs */
import { withFixed } from '../../equations-advanced/more-kit.js';
import { inside, xy } from '../../../components/graph/graph-core.js';
import { deckOf, fq, pick } from './pp-kit.js';
import { around, axisLine, curve, cutStep, dot, roomy, side, twinMsg, xWindow } from './graph-kit.js';

export const TEXT = {
  title: 'נקודה אחת נותנת שתיים', label2: 'הנקודה התאומה', label3: 'עוד זוג תאומות',
  lesson: 'לכל נקודה שלא על הציר יש תאומה באותו גובה. כך כל נקודה שמוצאים נותנת עוד אחת בלי חישוב',
};
/* [size of a, |h|, d]: the turning point is at most 9 from the farthest of (0, c) and the x axis */
export const SHAPES = [[1, 1, 2], [1, 1, 3], [1, 2, 1], [1, 2, 3], [1, 3, 1], [1, 3, 2], [2, 1, 2], [2, 2, 1]];
/** left: the given cut with the x axis is the left one of the two; sx: 0–2 more squares past the twin */
export function card(a, h, d, left, key, sx = 0) {
  const k = -a * d * d, b = -2 * a * h, c = a * h * h + k, twin = [2 * h, c], root = [left ? h - d : h + d, 0], other = [2 * h - root[0], 0];
  const ys = [Math.min(0, c) - 1, Math.max(0, c) + 1], lo = Math.min(ys[0], k), hi = Math.max(ys[1], k), xs = xWindow(h, [2 * h, h - d, h + d]).map((v) => v + Math.sign(h) * sx), answers = [[0, c], twin, other];
  const grow = (size) => { const more = Math.max(0, size - (hi - lo)); return a > 0 ? [lo, hi + more] : [lo - more, hi]; };
  const ok = (y) => !answers.some((q) => 2 * q[0] === xs[0] + xs[1] && 2 * q[1] === y[0] + y[1]), y = [8, 9, 10].map(grow).find(ok) || grow(8);   // no answer in the middle of the picture
  return { key, a, b, c, h, d, k, twin, root, other, win: [xs, y], still: side([xs, y], [curve({ a, h, k }, [xs, y])], [...answers, root], h), sig: `${a}|${h}|${d}|${left}|${sx}` };
}
export const given = (it, n) => [axisLine(it.h), n > 1 && dot([0, it.c]), n > 2 && dot(it.twin), n > 2 && dot(it.root)].filter(Boolean);
export const after = (it) => [curve(it, it.win, 'ok')];
export const okCard = (it) => [it.root, it.other, it.twin, [0, it.c]].every((q) => inside(it.win, q, 1)) && roomy(it.win, [[0, it.c], it.twin, it.root, it.other], it.still);
export function make(r = Math.random, key = 't1') {
  for (;;) {
    const [s, m, d] = pick(r, SHAPES), it = card(s * pick(r, [1, -1]), m * pick(r, [1, -1]), d, r() < 0.5, key, pick(r, [0, 1, 2]));
    if (okCard(it)) return it;
  }
}
export const FIXED = [(key) => card(1, 2, 1, true, key)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 't'), FIXED);

export const eq = (it) => `y = ${fq(it.a, it.b, it.c)}`;
export const head = (it) => `הקו המקווקו הוא ציר הסימטריה, [[x = ${it.h}]]`;
const twinStep = (it, n, base, right, ask) => ({
  label: n === 2 ? TEXT.label2 : TEXT.label3, ask, look: 'mini', still: it.still, win: it.win, n: 1, given: given(it, n), answer: [right],
  check: ([p]) => (p[0] === right[0] && p[1] === right[1] ? { ok: true } : { msg: twinMsg([base], it.h, p), bad: { p, i: 0 } }),
});
export const step1 = (it) => cutStep(it, it.win, given(it, 1));
export const step2 = (it) => ({ ...twinStep(it, 2, [0, it.c], it.twin, `סמנו את התאומה של [[${xy([0, it.c])}]] בצד השני של הציר`), solved: `[[${xy([0, it.c])}]] ו-[[${xy(it.twin)}]] באותו גובה ובאותו מרחק מהציר` });
export const step3 = (it) => ({ ...twinStep(it, 3, it.root, it.other, `גם [[${xy(it.root)}]] נמצאת על הפרבולה. סמנו את התאומה שלה`), after: () => after(it), solved: 'שני זוגות של תאומות, והפרבולה עוברת דרך כולן' });
