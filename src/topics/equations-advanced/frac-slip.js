/* "איפה השתבש?" (qtypes ea-4-2-a "המינוס שלפני השבר"), chapter "4 — לינארית עם מכנה", unit "ביטוי במונה"; UI ./FracSlip.jsx.
   x - {px + q|d} = c, p ∈ {1, 2}, d 2..6, d - p ≥ 2, c 1..9, right and wrong x whole ≠ 0, |x| ≤ 15. A student's solution, four
   lines, exactly one wrong: 1 both sides times d, 2 the brackets opened, 3 collected, 4 x. Step 1 tap the wrong line, step 2
   type the right x. Every line is the wrong one equally often (lineDeck):
     1 WHOLE  c was not multiplied by d (c > 1)          2 MINUS  the minus turned only the first term (his own mistake)
     3 MOVE   the number moved without turning its sign  4 TAKE   2x = 12 → x = 10: the 2 taken off instead of divided by
   q is positive and negative equally inside every kind (the sign on line 2 says nothing).
   ea-4-2-b (./minus-frac.js) trains the same minus by typing; here it is judged. Pure logic.
   Tests: node --test src/topics/equations-advanced/frac-slip.test.mjs */
import { num, poly } from '../new/core.js';
import { ri, pick, lineDeck, gcd, lin, oneX, subMsg, sumQ, LINE_TEXT } from './more-kit.js';

export const TEXT = { title: 'איפה השתבש?', whole: 'הפתרון כאן הוא מספר שלם' };
export const LINES = { 1: { WHOLE: 1 }, 2: { MINUS: 1 }, 3: { MOVE: 1 }, 4: { TAKE: 1 } };
const BAD = { WHOLE: 1, MINUS: 2, MOVE: 3, TAKE: 4 };

function build(kind, p, q, d, c, key) {
  const k = d - p, C = c * d, x = (C + q) / k;                      // dx - (px + q) = cd
  const right = kind === 'WHOLE' ? c : C, open = kind === 'MINUS' ? q : -q;
  const move = kind === 'MOVE' ? right + open : right - open, bad = kind === 'TAKE' ? move - k : move / k;
  const ok = (v) => Number.isInteger(v) && v !== 0 && Math.abs(v) <= 15;
  if (k < 2 || !ok(x) || !ok(bad) || x === bad || move === 0 || (kind === 'WHOLE' && c === 1) || gcd(gcd(p, q), d) !== 1) return null;
  const px = poly([p, 0]), top = p === 1 ? lin(q) : poly([p, q]);
  return {
    key, kind, p, q, d, c, x, own: bad, bad: BAD[kind], sig: `${kind}|${p}|${q}|${d}|${c}`, eq: `x - {${top}|${d}} = ${c}`,
    lines: [`${d}x - (${top}) = ${right}`, `${d}x - ${px} ${open < 0 ? '-' : '+'} ${Math.abs(open)} = ${right}`, `${k}x = ${num(move)}`, `x = ${num(bad)}`],
    good: [`${d}x - (${top}) = ${C}`, `${k}x = ${num(C + q)}`],
    why: {
      MINUS: 'המינוס שלפני הסוגריים חל על שני האיברים שבתוכם',
      WHOLE: `גם את [[${c}]] כופלים ב-[[${d}]]`,
      MOVE: 'העבירו את המספר לאגף השני בלי להפוך את הסימן שלו',
      TAKE: `כאן החסירו [[${k}]], אבל [[${k}x]] הוא כפל, ולכן מחלקים ב-[[${k}]]`,
    }[kind],
  };
}
export function make(r = Math.random, kind = 'MINUS', key = 'f1') {
  const s = r() < 0.5 ? 1 : -1;
  for (;;) { const it = build(kind, pick(r, [1, 2]), s * ri(r, 1, 9), ri(r, 3, 6), ri(r, 1, 9), key); if (it) return it; }
}
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, make, 'f', { line: 2, card: (key) => build('MINUS', 1, -2, 3, 4, key) });

/* step 2 */
export const leftAt = (it, x) => sumQ([[x, 1], [-(it.p * x + it.q), it.d]]);
export function msg2(it, v) {
  if (v === it.own) return LINE_TEXT.same;
  return Number.isInteger(v) ? subMsg(v, leftAt(it, v), it.c, 'אגף שמאל של המשוואה המקורית') : TEXT.whole;
}
export const check2 = (it, vals) => oneX(it.x, vals, (v) => msg2(it, v));
export const solved2 = (it) => `[[x = ${num(it.x)}]]`;
export const lesson = (it) => `הדרך הנכונה: [[${it.good[0]}]], ואחרי הפתיחה והכינוס [[${it.good[1]}]], ולכן ${solved2(it)}`;
