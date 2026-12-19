/* "מצאו את b ואת c" (qtypes pp-7-1-b), chapter "7. חיתוך ציר y" (plan-parabola-practice-3.md + Fable MUSTs).
   y = ax^2 + bx + c through two points, one of them on the y-axis: a = 1 (50%) or a ∈ {−1, 2, −2}; b ∈ ±{1…6};
   c ∈ ±{1…9}; x1 ∈ ±{1, 2, 3}; y1 = a·x1^2 + b·x1 + c, |y1| ≤ 30, y1 ≠ c. Chips (0, c) and (x1, y1) in a random order.
   Step 1: c (the y-axis point). Step 2: b (put the other point in).
   Step 1 messages never hand c over (Fable MUST 1): line 1 = the student's c failing ("(0, t) is not one of the two points"),
   line 2 by slip: typed y1 (wins over "typed 0" when y1 = 0) / typed 0. Step 2: line 1 = the student's b failing at
   (x1, y1); line 2: forgot a·x1^2, or the sign of b ONLY when x1 < 0 (Fable MUST 2). No card where b = −a(1 + x1) with x1 ≠ 1:
   there "b = y1 − c − a" (the sum of his own example) would be right by luck.
   Fixed card (Sulaiman's example): y = x^2 + bx + c through (0, −4) and (1, 0): c = −4, b = 3.
   Pure logic, no React. Tests: ./find-bc.test.mjs */
import { fq, pt, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pm = (r, lo, hi) => (r() < 0.5 ? 1 : -1) * ri(r, lo, hi);

export const TEXT = {
  title: 'מצאו את b ואת c', label1: `המקדם ${ltr('c')}`, label2: `המקדם ${ltr('b')}`, ask1: 'מהו [[c]]?', ask2: 'מהו [[b]]?',
  lesson: 'קודם [[c]]: הנקודה שעל ציר [[y]] נותנת אותו מיד. אחר כך מציבים את הנקודה השנייה ומוצאים את [[b]]',
};
export const rows1 = [{ name: ltr('c =') }];
export const rows2 = [{ name: ltr('b =') }];

function card(key, a, b, c, x1, axisFirst) {
  const y1 = a * x1 * x1 + b * x1 + c;
  const P0 = pt(0, c), P1 = pt(x1, y1);
  return { key, a, b, c, x1, y1, axisFirst, chips: axisFirst ? [P0, P1] : [P1, P0], sig: `${a}|${b}|${c}|${x1}` };
}
export function make(r = Math.random, key = 'c1') {
  const axisFirst = r() < 0.5;
  for (;;) {
    const a = r() < 0.5 ? 1 : pick(r, [-1, 2, -2]);
    const b = pm(r, 1, 6), c = pm(r, 1, 9), x1 = pm(r, 1, 3);
    const it = card(key, a, b, c, x1, axisFirst);
    if (Math.abs(it.y1) > 30 || it.y1 === c) continue;
    if (x1 !== 1 && it.y1 - c - a === b) continue;              // "b = y1 − c − a" (his example's sum) right only when x1 = 1
    return it;
  }
}
export const FIXED = [(key) => card(key, 1, 3, -4, 1, true)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'c'), FIXED);

export const head = (it) => `הפרבולה [[y = ${fq(it.a, 0, 0)} + bx + c]] עוברת דרך שתי הנקודות:`;

export function msg1(it, t) {
  const out = [`עם [[c = ${num(t)}]] הפרבולה חותכת את ציר [[y]] ב-[[${pt(0, t)}]], וזו לא אחת משתי הנקודות`];
  if (same(t, it.y1)) out.push(`הנקודה [[${pt(it.x1, it.y1)}]] לא על ציר [[y]], כי בה [[x = ${num(it.x1)}]]`);
  else if (same(t, 0)) out.push('[[0]] הוא שיעור ה-[[x]] של הנקודה שעל ציר [[y]], ו-[[c]] הוא שיעור ה-[[y]] שלה');
  return out;
}
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));   // negatives in brackets
export function msg2(it, t) {
  const { a, c, x1, y1 } = it;
  const val = a * x1 * x1 + t * x1 + c;
  const out = [`עם [[b = ${num(t)}]] מקבלים כאשר [[x = ${num(x1)}]]: [[${par(a)}·${par(x1)}^2 + ${par(t)}·${par(x1)} ${c < 0 ? '-' : '+'} ${num(Math.abs(c))} = ${num(val)}]], ולא [[${num(y1)}]]`];
  if (same(t, (y1 - c) / x1)) out.push(`גם [[${fq(a, 0, 0)}]] מקבל ערך: כאשר [[x = ${num(x1)}]] הוא [[${num(a * x1 * x1)}]]`);
  else if (same(t, -it.b) && x1 < 0) out.push('שימו לב לסימן של [[x]] בנקודה');
  return out;
}
function check(it, vals, ans, name, msg) {
  const rd = readRows(vals, [name]);
  if (!rd.nums) return rd;
  return same(rd.nums[0], ans) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg(it, rd.nums[0]) };
}
export const check1 = (it, v) => check(it, v, it.c, `המקדם ${ltr('c')}`, msg1);
export const check2 = (it, v) => check(it, v, it.b, `המקדם ${ltr('b')}`, msg2);
export const solved1 = (it) => `[[c = ${num(it.c)}]]: הנקודה [[${pt(0, it.c)}]] על ציר [[y]]`;
export const solved2 = (it) => `[[b = ${num(it.b)}]], ולכן [[y = ${fq(it.a, it.b, it.c)}]]`;
