/* "שני מכנים" (qtypes ea-7-1-a), chapter "6 — הכל יחד", level "מכנה מספרי"; UI ./TwoDens.jsx.
   {(x + a)^2|d1} ± {x^2 - q|d2} = c: a ∈ ±1..5, q a square ≤ 25, d1 ≠ d2, L = lcm ≤ 12, |c| 1..10. After × L the x^2
   coefficient A is 1..5 and divides the rest, two different whole solutions, |x| ≤ 12.
   Step 1 the smallest common denominator, step 2 the site's shared EqBox (× L, open, collect) up to ax^2 + bx + c = 0,
   any multiple of it is fine, step 3 the solutions; its messages substitute in the CARD's own equation, so they are true
   for any line the student reached.
   Drawn apart: the pair's type (DIV 3 : COP 2 : SHARE 1) and the sign (minus 3 : plus 1).
   Shortcuts (test): step 1 "the bigger one" 50%, "the product" 33%. New against his level "מכנה מספרי": two different
   denominators and a quadratic. EqBox opens the squares and the minus itself: the student trains the ORDER of the steps.
   His own card {(x + 1)^2|2} - {x^2 - 1|4} = 2 is dealt once early. Pure logic.
   Tests: node --test src/topics/equations-advanced/two-dens.test.mjs */
import { num, poly } from '../new/core.js';
import { ri, bag, deckOf, withFixed, lcm, sqStr, sumQ, lcdMsg, oneX, rootBoxes, subMsg } from './more-kit.js';

export const TEXT = {
  title: 'שני מכנים', head: 'פתרו את המשוואה',
  label1: '1. המכנה המשותף', line1: 'מהו המכנה המשותף הקטן ביותר?',
  label2: '2. מסדרים', ask2: 'כפלו במכנה המשותף, פתחו סוגריים והעבירו הכול לאגף שמאל',
  label3: '3. הפתרונות', left: 'אגף שמאל של המשוואה המקורית',
};
export const TYPES = ['DIV', 'COP', 'SHARE'];

function build({ a, d1, d2, s, q, c }, key) {
  const L = lcm(d1, d2), m1 = L / d1, m2 = (s * L) / d2, A = m1 + m2, B = (2 * a * m1) / A, C = (a * a * m1 - q * m2 - c * L) / A;
  const D = Math.sqrt(B * B - 4 * C), roots = [(-B - D) / 2 + 0, (-B + D) / 2 + 0];
  const op = s < 0 ? '-' : '+', br = `(x${a < 0 ? '-' : '+'}${Math.abs(a)})`;
  return {
    key, a, d1, d2, s, q, c, L, A, B, C, roots, type: Math.max(d1, d2) === L ? 'DIV' : L === d1 * d2 ? 'COP' : 'SHARE',
    sig: `${a}|${d1}|${d2}|${s}|${q}|${c}`,
    eq: `{${sqStr(a)}|${d1}} ${op} {x^2 - ${q}|${d2}} = ${num(c)}`,
    box: `${br}²/${d1}${op}(x²-${q})/${d2}=${c}`,   // the string EqBox reads
    quad: poly([1, B, C]),
  };
}
const fits = (it) => it.A >= 1 && it.A <= 5 && Number.isInteger(it.B) && Number.isInteger(it.C)
  && it.roots.every((x) => Number.isInteger(x) && Math.abs(x) <= 12) && it.roots[0] !== it.roots[1];
/** every card, by "type|sign" */
export const CARDS = (() => {
  const out = {};
  for (let d1 = 2; d1 <= 12; d1++) for (let d2 = 2; d2 <= 12; d2++) {
    if (d1 === d2 || lcm(d1, d2) > 12) continue;
    for (const s of [-1, 1]) for (let a = -5; a <= 5; a++) for (const q of [1, 4, 9, 16, 25]) for (let c = -10; c <= 10; c++) {
      if (!a || !c) continue;
      const v = { a, d1, d2, s, q, c }, it = build(v, 'x');
      if (fits(it)) (out[`${it.type}|${s}`] ||= []).push(v);
    }
  }
  return out;
})();
export function make(r = Math.random, kind = 'DIV|-1', key = 'd1') { const cs = CARDS[kind]; return build(cs[ri(r, 0, cs.length - 1)], key); }
export const FIXED = [(key) => build({ a: 1, d1: 2, d2: 4, s: -1, q: 1, c: 2 }, key)];
export function makeDeck(r = Math.random) {
  const nt = bag(r, TYPES, [3, 2, 1]), ns = bag(r, [-1, 1], [3, 1]);
  return withFixed(r, deckOf(r, () => `${nt()}|${ns()}`, make, 'd'), FIXED);
}

/* step 1 */
export const check1 = (it, vals) => oneX(it.L, vals, (v) => lcdMsg(v, [it.d1, it.d2]), 'מכנה המשותף');
export const solved1 = (it) => `המכנה המשותף הוא [[${it.L}]]`;
/* step 2: EqBox */
export const BOX = { goal: 'zero', chips: ['x²', 'x'], cross: false };
export const accept2 = (r) => r.kind === 'zero';
export const shown2 = (it) => `[[${it.quad} = 0]]`;
/* step 3 */
export const leftAt = (it, x) => sumQ([[(x + it.a) ** 2, it.d1], [it.s * (x * x - it.q), it.d2]]);
export const check3 = (it, vals) => rootBoxes(it.roots, vals, null, 0, ['פתרון הראשון', 'פתרון השני'], (i, v) => subMsg(v, leftAt(it, v), it.c, TEXT.left));
export const solved3 = (it) => it.roots.map((v) => `[[x = ${num(v)}]]`).join(' או ');
/* the line after × L has x^2 coefficient A: when it is not 1, the division is said too */
export const lesson = (it) => `כופלים ב-[[${it.L}]], פותחים סוגריים${it.A > 1 ? `, מחלקים ב-[[${it.A}]]` : ''} ומגיעים ל-[[${it.quad} = 0]], ולכן ${solved3(it)}`;
