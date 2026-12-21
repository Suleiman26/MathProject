/* "הרדיוס גדל ב-1" (qtypes cir-3-1-b), chapter "3. היקף" (plan-circle-1.md + Fable review).
   The radius of a small circle (r 3…9) and of a giant one (R 50…200 by 10) grows by the same k (1, 2, 3; bag 2 : 1 : 1):
   the circumference grows by 2k (times π) in both. Step 3: a third circle (R3 15…45 by 5) grows by another k3 (1…5,
   k3 ≠ k, 2k): options 2k3 (right), k3 (on a third of the cards 2R3, the circumference before), 2(R3 + k3) and a fourth:
   2k (3 of 5 cards) or 4k3 (doubled twice), so that the right one has no fixed place by size. Always four different options. Fixed card (his example): 5 and 100, k = 1.
   Pure logic, no React. Tests: ./grow-r.test.mjs */
import { bag, deckOf, withFixed, pick, ri, shuffle, boxes, piMsg, pi } from './circ-kit.js';

export const TEXT = {
  title: 'הרדיוס גדל',
  labels: ['1. המעגל הקטן', '2. המעגל הענק', '3. מעגל שלישי'],
  lesson: 'התוספת להיקף תלויה רק בכמה גדל הרדיוס: כל [[1]] ברדיוס מוסיף [[2π]] להיקף',
};
export const ROWS = ['לפני', 'אחרי', 'גדל ב-'];
export const NAMES = ['ההיקף לפני', 'ההיקף אחרי', 'התוספת להיקף'];

/** circles = the radius before, small and giant; r3, k3 = the third circle; opts = its four options (numbers before π) */
export function card(r, key, k, r1, r2, r3, k3, twice = false, before = false) {
  return { key, k, circles: [r1, r2], r3, k3, opts: shuffle(r, [2 * k3, before ? 2 * r3 : k3, twice ? 4 * k3 : 2 * k, 2 * (r3 + k3)]), sig: `${k}|${r1}|${r2}|${r3}|${k3}` };
}
export function make(r, k, key) {
  const k3 = pick(r, [1, 2, 3, 4, 5].filter((x) => x !== k && x !== 2 * k));
  return card(r, key, k, ri(r, 3, 9), 10 * ri(r, 5, 20), 5 * ri(r, 3, 9), k3, r() < 0.4, r() < 1 / 3);
}
export const FIXED = [(key) => card(Math.random, key, 1, 5, 100, 20, 3)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, [1, 2, 3], [2, 1, 1]), make, 'gr'), FIXED);

export const head = (it) => {
  const [a, b] = it.circles;
  return `מגדילים את הרדיוס של שני מעגלים ב-[[${it.k}]]: מעגל קטן, מ-[[${a}]] ל-[[${a + it.k}]], ומעגל ענק, מ-[[${b}]] ל-[[${b + it.k}]]`;
};
export const askRow = (it, n) => `מה קורה להיקף כשהרדיוס גדל מ-[[${it.circles[n]}]] ל-[[${it.circles[n] + it.k}]]?`;
/** the three numbers before π of circle n: before, after, the difference */
export const right = (it, n) => { const r = it.circles[n]; return [2 * r, 2 * (r + it.k), 2 * it.k]; };

export function msg(it, n, i, v) {
  const r = it.circles[n], R = r + it.k;
  if (i === 2) return v === it.k ? 'זו התוספת לרדיוס. כמה נוסף להיקף?' : 'ההיקף אחרי פחות ההיקף לפני';
  if (i === 1 && v === 2 * r + it.k) return `רק הרדיוס גדל ב-[[${it.k}]], לכן חשבו היקף חדש מהרדיוס [[${R}]]`;
  return piMsg(v, i ? R : r, 'C') || 'ההיקף הוא [[2π]] כפול הרדיוס';
}
export const check = (it, n, vals) => boxes(right(it, n).map((c) => ({ pi: c })), vals, (i, v) => msg(it, n, i, v), NAMES);
export const solved = (it, n) => { const [a, b, c] = right(it, n); return `ההיקף גדל מ-[[${pi(a)}]] ל-[[${pi(b)}]]: תוספת של [[${pi(c)}]]`; };

export const ask3 = (it) => `בכמה גדל ההיקף כשהרדיוס גדל מ-[[${it.r3}]] ל-[[${it.r3 + it.k3}]]?`;
export const opts3 = (it) => it.opts.map((c) => ({ key: String(c), text: `[[${pi(c)}]]` }));
export const right3 = (it) => String(2 * it.k3);
export const WHY = 'התוספת תלויה רק בכמה גדל הרדיוס, לא בגודל המעגל';
export function wrong3(it, said) {
  const v = Number(said);
  if (v === it.k3) return `כשהרדיוס גדל ב-[[${it.k3}]], הקוטר גדל ב-[[${2 * it.k3}]]`;
  if (v === 2 * it.k) return `זו התוספת כשהרדיוס גדל ב-[[${it.k}]], וכאן הוא גדל ב-[[${it.k3}]]`;
  if (v === 4 * it.k3) return `הקוטר גדל ב-[[${2 * it.k3}]], ואין צורך לכפול שוב ב-[[2]]`;
  if (v === 2 * it.r3) return 'זה ההיקף לפני ההגדלה, לא התוספת';
  return 'זה ההיקף אחרי ההגדלה, לא התוספת';
}
