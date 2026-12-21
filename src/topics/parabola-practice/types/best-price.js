/* "עד איזה מחיר?" (qtypes pp-9-1-b), chapter "9. עלייה/ירידה" (plan-parabola-practice-5.md + Fable review 1221-b).
   Two stories: 'price' (∩, 55%): profit P = ax^2 + bx, a ∈ {−1, −2}, best price h 5…15, b = −2ah, c = 0;
   'night' (∪, 45%): desert temperature T = x^2 − 2hx + c, x hours after midnight, h 3…5, lowest value 2…8, never h
   itself (so "the value typed" is never the answer), T(0) = c ≤ 30.
   Step 1: h. A wrong h gets a line that is true for every x ≠ h and never names h (Fable MUST: no "mirror" line, its
   average is the answer). Step 2: the rising / falling ranges in his chapter-9 rows (./RangeStep.jsx).
   Fixed card (Sulaiman's example): P = −x^2 + 20x. Pure logic, no React. Tests: ./best-price.test.mjs */
import { fq, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { rangeMsg } from './mono-no-graph.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

const T = {
  price: {
    title: 'עד איזה מחיר?', label1: 'המחיר הטוב ביותר', ask1: 'באיזה מחיר הרווח הגדול ביותר?', unit: 'שקלים',
    ask2: 'מתי פונקציית הרווח עולה ומתי היא יורדת?',
    lesson: 'ה-[[x]] של הקודקוד הוא הגבול: עד המחיר הזה הרווח עולה, ואחריו הוא יורד',
  },
  night: {
    title: 'מתי הכי קר?', label1: 'השעה הקרה ביותר', ask1: 'כמה שעות אחרי חצות הטמפרטורה הנמוכה ביותר?', unit: 'שעות',
    ask2: 'מתי פונקציית הטמפרטורה עולה ומתי היא יורדת?',
    lesson: 'ה-[[x]] של הקודקוד הוא הגבול: עד אליו הטמפרטורה יורדת, ואחריו היא עולה',
  },
};
export const text = (it) => T[it.kind];
export const LABEL2 = 'תחומי עלייה וירידה';
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function card(key, kind, a, h, c) {
  const b = -2 * a * h;
  return { key, kind, a, b, c, h, k: c - a * h * h, up: a > 0, sig: `${kind}|${a}|${h}|${c}` };
}
export function make(r = Math.random, key = 'c1') {
  if (r() < 0.55) return card(key, 'price', pick(r, [-1, -2]), ri(r, 5, 15), 0);
  for (;;) {
    const h = ri(r, 3, 5), min = ri(r, 2, 8);
    if (min !== h && h * h + min <= 30) return card(key, 'night', 1, h, h * h + min);
  }
}
export const FIXED = [(key) => card(key, 'price', -1, 10, 0)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'c'), FIXED);

export const head = (it) => (it.up
  ? 'לילה במדבר. הטמפרטורה במעלות, [[x]] שעות אחרי חצות:'
  : 'דוכן מוכר מיץ. הרווח בשקלים, כשהמחיר של כוס הוא [[x]] שקלים:');
export const formula = (it) => `[[${it.up ? 'T' : 'P'} = ${fq(it.a, it.b, it.c)}]]`;

const at = (it, x) => it.a * x * x + it.b * x + it.c;
export const rows1 = (it) => [{ name: ltr('x ='), unit: text(it).unit }];
export function msg1(it, t) {
  if (t < 0) return it.up ? '[[x]] שלילי הוא לפני חצות' : 'מחיר לא יכול להיות שלילי';
  if (same(t, 2 * it.h)) return it.up ? `ב-[[x = ${num(t)}]] הטמפרטורה כמו בחצות, ובין שתי השעות היה קר יותר` : `במחיר [[${num(t)}]] הרווח חוזר ל-[[0]], זה לא הרווח הגדול ביותר`;
  if (same(t, it.k)) return it.up ? 'זו הטמפרטורה עצמה, ושאלנו על השעה' : 'זה הרווח עצמו, ושאלנו על המחיר';
  const v = num(at(it, t));
  if (v === num(it.k)) return 'כאן ה-[[x]] של הקודקוד הוא מספר שלם';
  return it.up ? `ב-[[x = ${num(t)}]] הטמפרטורה היא [[${v}]], ויש שעה קרה יותר` : `במחיר [[${num(t)}]] הרווח הוא [[${v}]], ויש מחיר שנותן יותר`;
}
export function check1(it, vals) {
  const rd = readRows(vals, [it.up ? 'השעה' : 'המחיר']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.h) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg1(it, rd.nums[0])] };
}
export const solved1 = (it) => (it.up
  ? `הכי קר [[${it.h}]] שעות אחרי חצות: [[x = ${it.h}]], והטמפרטורה אז [[${num(it.k)}]]`
  : `הרווח הגדול ביותר הוא במחיר [[${it.h}]] שקלים: [[x = ${it.h}]], והרווח אז [[${num(it.k)}]]`);

/** step 2: both directions swapped → the shape line; anything else → the messages of "בלי גרף" (pp-9-1-a) */
export function msg2(it, res, R, F) {
  if (res.code === 'dir' && !res.rise && !res.fall) {
    return { kind: 'err', lines: [it.up
      ? 'הפרבולה פתוחה כלפי מעלה: קודם היא יורדת, ורק אחרי הקודקוד עולה'
      : 'הפרבולה פתוחה כלפי מטה: קודם היא עולה, ורק אחרי הקודקוד יורדת'] };
  }
  return rangeMsg(it, res, R, F);
}
export const solved2 = (it) => (it.up
  ? `הטמפרטורה יורדת כאשר [[x < ${it.h}]], ועולה כאשר [[${it.h} < x]]`
  : `הרווח עולה כאשר [[x < ${it.h}]], ויורד כאשר [[${it.h} < x]]`);
