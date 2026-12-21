/* "הרימו עד הנקודה" (qtypes pp-2-1-d), chapter "2. הזזות של פרבולה", group "הזזה אנכית" (slider plan 2026-12-21 + Fable review).
   Step 1 (slider = the answer): a point is marked; set k so that y = ax^2 + k passes through it. While the slider moves only the
   formula and a tick at height k on the y axis follow it; a parabola is drawn only after a check (the student's own one).
   Step 2: the same with a point far outside the picture, typed: trial and error on the graph does not solve it.
   Cards: a ∈ ±1, ±2; x ∈ ±1..±3, both heights −6..6, k ∈ −6..6 without 0 (152 cards). k = −6..6 and a window of ±8 (not ±8 in
   ±8, Fable MUST 5): every parabola the slider can give shows at least 2 units of itself. First: his two examples.
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./lift-to-point.test.mjs */
import { fq, pt, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const WIN = { x: [-8, 8], y: [-8, 8] };
export const KMAX = 6;
export const TEXT = {
  title: 'הרימו עד הנקודה',
  label1: '1. עד הנקודה',
  label2: '2. נקודה רחוקה',
  slider: `ההזזה ${ltr('k')}`,
};
export const SLIDERS = [{ label: TEXT.slider, min: -KMAX, max: KMAX, start: 0 }];

/** a, the point (x, y) of step 1, the far point (X, Y) of step 2; k, K = the two answers */
export function card(key, a, x, k, X, K) {
  return { key, a, x, k, y: a * x * x + k, X, K, Y: a * X * X + K, sig: `${a}|${x}|${k}` };
}
const BASE = [];
for (const a of [1, -1, 2, -2]) for (const x of [-3, -2, -1, 1, 2, 3]) for (let k = -KMAX; k <= KMAX; k++) if (k && Math.abs(a * x * x + k) <= 6) BASE.push([a, x, k]);
export const CARDS = BASE.length;
export function make(r = Math.random, key = 'l1') {
  const [a, x, k] = pick(r, BASE);
  const X = pick(r, [-1, 1]) * (5 + Math.floor(r() * (Math.abs(a) === 2 ? 4 : 6)));
  for (;;) {
    const K = pick(r, [-1, 1]) * (3 + Math.floor(r() * 17));
    if (K !== k && Math.abs(a * X * X + K) > 8) return card(key, a, x, k, X, K);     // outside the window
  }
}
export const FIRST = [card('first1', 1, -2, 2, 7, -9), card('first2', 1, 1, -4, -6, 5)];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'l'));

const base = (it) => fq(it.a, 0, 0);
export const formula = (it) => `y = ${base(it)} + k`;
/** what ax^2 gives at x */
const at = (it, x) => it.a * x * x;

/* step 1 */
export const ask1 = (it) => `איזה [[k]] מעביר את הפרבולה [[${formula(it)}]] דרך הנקודה [[${pt(it.x, it.y)}]]? חשבו, ואז הזיזו את המחוון`;
export const line = (it) => (k) => ({ a: `y = ${base(it)}`, hot: signed(k) });
export function check1(it, k) {
  if (same(k, it.k)) return { ok: true };
  return { msg: `עם [[k = ${num(k)}]] הגובה ב-[[x = ${num(it.x)}]] הוא [[${num(at(it, it.x) + k)}]], והנקודה בגובה [[${num(it.y)}]]` };
}
export const solved1 = (it) => `[[${num(at(it, it.x))} ${signed(it.k)} = ${num(it.y)}]], ולכן [[k = ${num(it.k)}]]`;
/** the picture: plain data (./LiftToPoint.jsx draws it). Open: nothing here depends on k of the card */
export function pic(it, { v, tested, over }) {
  const curves = [{ tone: 'base', c: 0 }], keys = [{ tone: 'base', math: `y = ${base(it)}` }];
  if (tested !== null) { curves.push({ tone: 'tested', c: tested }); keys.push({ tone: 'tested', math: `k = ${num(tested)}` }); }
  if (over) { const tone = same(v, it.k) ? 'ok' : 'live'; curves.push({ tone, c: v }); keys.push({ tone, math: `k = ${num(v)}` }); }
  return {
    a: it.a, curves, keys, mark: over ? null : v, point: { x: it.x, y: it.y, ok: over && same(v, it.k) },
    alt: `מערכת צירים: הפרבולה ${base(it).replace('^2', '²').replace('-', '−')} מקווקוות, ונקודה מסומנת ב-${pt(it.x, it.y).replace(/-/g, '−')}`,
  };
}
export const spec = (it) => ({ sliders: SLIDERS, line: line(it), check: (v) => check1(it, v), answer: it.k, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
export const ask2 = (it) => `ונקודה שכבר לא נכנסת לשרטוט, [[${pt(it.X, it.Y)}]]: איזה [[k]] מעביר דרכה את [[${formula(it)}]]?`;
export const rows2 = [{ name: ltr('k =') }];
const sq = (X) => (X < 0 ? `(${X})^2` : `${X}^2`);
export function msg2(it, v) {
  if (same(v, it.Y)) return `[[${num(it.Y)}]] הוא הגובה של הנקודה. חשבו קודם כמה נותן [[${base(it)}]] ב-[[x = ${num(it.X)}]]`;
  if (same(v, it.Y - it.a * 2 * it.X)) return `[[${sq(it.X)}]] הוא [[${it.X * it.X}]], לא [[${num(2 * it.X)}]]`;
  if (it.X < 0 && same(v, it.Y + at(it, it.X))) return `[[${sq(it.X)}]] הוא [[${it.X * it.X}]], לא [[-${it.X * it.X}]]`;
  return `עם [[k = ${num(v)}]] הגובה ב-[[x = ${num(it.X)}]] הוא [[${num(at(it, it.X) + v)}]], ולא [[${num(it.Y)}]]`;
}
export function check2(it, vals) {
  const r = readRows(vals, [ltr('k')]);
  if (!r.nums) return r;
  return same(r.nums[0], it.K) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg2(it, r.nums[0])] };
}
export const solved2 = (it) => `[[${num(at(it, it.X))} ${signed(it.K)} = ${num(it.Y)}]], ולכן [[k = ${num(it.K)}]]`;
export const lesson = (it) => `ההזזה היא ה-[[y]] של הנקודה פחות מה ש-[[${base(it)}]] נותן באותו [[x]]`;
