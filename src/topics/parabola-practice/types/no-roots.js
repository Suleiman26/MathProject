/* "בלי שורשים" (qtypes pp-10-1-a), chapter "10. חיוביות/שליליות" (plan-parabola-practice-3.md + Fable review).
   y = a(x − h)^2 + k written expanded: a ∈ {1, −1, 2, −2}, b = −2ah, c = ah^2 + k, |c| ≤ 40. Kinds 50 / 50:
   N no roots (k ∈ ±{1…6} with the sign of a: ∪ above the axis / ∩ below), O one root (k = 0, h ≠ 0: Fable SHOULD, so
   step 2 is never "0" with nothing to do). Δ = b^2 − 4ac = −4ak: N → Δ < 0, O → Δ = 0.
   Step 1: one of 4 options, a 2×2 of sign × "everywhere / but one point"; exactly one true; no step-1 text holds the
   step-2 answer. Step 2 by kind: O → the x where it is 0 (h); N ∪ → the smallest value (k); N ∩ → the largest (k).
   Fixed cards (Sulaiman's examples): y = x^2 + 2 (N ∪) and y = −x^2 + 2x − 1 (his −(x − 1)^2, O ∩).
   Pure logic, no React. Tests: ./no-roots.test.mjs */
import { fq, ltr, pick, shuffle, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'בלי שורשים', label1: 'חיובית או שלילית', ask1: 'מה נכון על הפונקציה?',
  lesson: 'פרבולה בלי שורשים לא חוצה את ציר [[x]]: ∪ כולה מעליו ו-∩ כולה מתחתיו. עם שורש אחד היא רק נוגעת בציר, בקודקוד',
};
const BUT = ', חוץ מנקודה אחת שבה היא 0';
export const OPTS = [
  { key: 'pos', text: 'חיובית לכל [[x]]' },
  { key: 'neg', text: 'שלילית לכל [[x]]' },
  { key: 'pos1', text: `חיובית לכל [[x]]${BUT}` },
  { key: 'neg1', text: `שלילית לכל [[x]]${BUT}` },
];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function card(key, a, h, k, r = null) {
  const b = -2 * a * h, c = a * h * h + k;
  const one = k === 0;
  const right = `${a > 0 ? 'pos' : 'neg'}${one ? '1' : ''}`;
  const opts = r ? shuffle(r, OPTS) : OPTS;
  return { key, a, h, k, b, c, one, up: a > 0, D: b * b - 4 * a * c, right, opts, sig: `${a}|${h}|${k}` };
}
export function make(r = Math.random, key = 'r1') {
  const one = r() < 0.5;                                               // drawn first: kinds stay 50 / 50
  for (;;) {
    const a = pick(r, [1, -1, 2, -2]);
    const h = ri(r, -4, 4);
    const k = one ? 0 : Math.sign(a) * ri(r, 1, 6);
    if (one && h === 0) continue;
    if (Math.abs(a * h * h + k) > 40) continue;
    return card(key, a, h, k, r);
  }
}
export const FIXED = [(key) => card(key, 1, 0, 2), (key) => card(key, -1, 1, 0)];
export function makeDeck(r = Math.random) {
  const fx = FIXED.map((f) => (key) => { const it = f(key); return { ...it, opts: shuffle(r, OPTS) }; });
  return withFixed(r, deckOf(make, r, 'r'), fx);
}

export const head = (it) => `בלי שרטוט: [[y = ${fq(it.a, it.b, it.c)}]]`;
const y = (it, x) => it.a * x * x + it.b * x + it.c;
/** the step-2 answer: h on O cards, k on N cards */
export const answer2 = (it) => (it.one ? it.h : it.k);
/** a point where the function is clearly not 0 and whose numbers are not the step-2 answer */
function probe(it) {
  for (const x of [0, 1, -1, 2, -2, 3]) {
    const v = y(it, x);
    if (v !== 0 && x !== answer2(it) && v !== answer2(it)) return { x, v };
  }
  return { x: 0, v: y(it, 0) };
}
export function wrong1(it, said) {
  const out = [];
  const sayPos = said.startsWith('pos');
  if (sayPos !== it.up) {
    const p = probe(it);
    out.push(`כאשר [[x = ${num(p.x)}]] מקבלים [[y = ${num(p.v)}]], מספר ${p.v > 0 ? 'חיובי' : 'שלילי'}`);
  }
  const sayOne = said.endsWith('1');
  if (sayOne !== it.one) {
    out.push(it.one
      ? '[[Δ = 0]]: יש נקודה אחת שבה [[y = 0]]'
      : `[[Δ = ${num(it.D)}]], מספר שלילי: אין אף נקודה שבה [[y = 0]]`);
  }
  return out.join('\n');
}
export const why1 = (it) => (it.one
  ? `[[Δ = 0]]: שורש אחד, והפרבולה פתוחה ${it.up ? 'כלפי מעלה (∪), ולכן היא מעל הציר' : 'כלפי מטה (∩), ולכן היא מתחת לציר'} ורק נוגעת בו`
  : `[[Δ = ${num(it.D)}]]: אין שורשים, והפרבולה פתוחה ${it.up ? 'כלפי מעלה (∪), ולכן כולה מעל ציר [[x]]' : 'כלפי מטה (∩), ולכן כולה מתחת לציר [[x]]'}`);

const W = (it) => (it.up ? 'הקטן' : 'הגדול');
export const label2 = (it) => (it.one ? 'איפה היא 0' : `הערך ${W(it)} ביותר`);
export const ask2 = (it) => (it.one ? 'באיזה [[x]] הפונקציה שווה 0?' : `מהו הערך ${W(it)} ביותר של הפונקציה?`);
export const rows2 = (it) => [{ name: ltr(it.one ? 'x =' : 'y =') }];
export function msg2(it, t) {
  if (it.one) {
    const out = [`כאשר [[x = ${num(t)}]] מקבלים [[y = ${num(it.a * (t - it.h) ** 2)}]], ולא 0`];
    if (same(t, -it.h)) out.push('שימו לב למינוס בנוסחה [[x = {-b|2a}]]');
    return out;
  }
  if (same(t, it.c) && it.h !== 0) return [`[[${num(t)}]] הוא הערך כאשר [[x = 0]], אבל הערך ${W(it)} ביותר הוא בקודקוד`];
  if (same(t, it.h)) return [`[[${num(t)}]] הוא ה-[[x]] של הקודקוד, והערך הוא ה-[[y]] שלו`];
  return [`הערך ${W(it)} ביותר הוא ה-[[y]] של הקודקוד: מצאו את ה-[[x]] שלו והציבו`];
}
export function check2(it, vals) {
  const rd = readRows(vals, [it.one ? `ה-${ltr('x')}` : 'הערך']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], answer2(it)) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg2(it, rd.nums[0]) };
}
export const solved2 = (it) => (it.one
  ? `הפונקציה שווה 0 רק כאשר [[x = ${num(it.h)}]]`
  : `הערך ${W(it)} ביותר: [[${num(it.k)}]], בקודקוד [[(${num(it.h)}, ${num(it.k)})]]`);
