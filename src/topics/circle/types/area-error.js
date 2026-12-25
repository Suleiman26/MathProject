/* "איפה הטעות בשטח?" (qtypes cir-4-1-b), chapter "4. שטח" (plan-circle-1.md + Fable review).
   The diameter d = 2r is given (r 3…12); three lines of a solution, exactly one of them wrong, each line equally often
   (lineDeck); the next lines follow correctly from it.
     DIAM     r = 12 | S = π·12^2 | 144π     FORMULA  r = 6 | S = π·6·2  | 12π     SQUARE  r = 6 | S = π·6^2 | 12π
   Step 1: tap the wrong line itself (lineStep; 2026-12-25, as board #205: no line numbers, no "no mistake" button);
   step 2: the right area. No text prints r² (step 2 asks it). His example: r = 6, FORMULA. Pure logic, no React. Tests: ./area-error.test.mjs */
import { ri, boxes, piMsg, pi } from './circ-kit.js';
import { lineDeck, LINE_TEXT } from '../../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'איפה הטעות?',
  label2: '2. השטח הנכון',
  lesson: 'קודם עוברים מהקוטר לרדיוס, ואז כופלים את הרדיוס בעצמו: [[S = π * r^2]]',
};
export const LINES = { 1: { DIAM: 1 }, 2: { FORMULA: 1 }, 3: { SQUARE: 1 } };
const BAD = { DIAM: 1, FORMULA: 2, SQUARE: 3 };

export function card(key, kind, r) {
  const it = { key, kind, r, d: 2 * r, bad: BAD[kind], sig: `${kind}${r}` };
  return { ...it, lines: lines(it), why: reason(it) };
}
export const make = (rnd, kind, key) => card(key, kind, ri(rnd, 3, 12));
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, make, 'ae', { line: 2, card: (key) => card(key, 'FORMULA', 6) });

export const head = (it) => `קוטר המעגל הוא [[${it.d}]] ס"מ, ומחפשים את השטח. ${LINE_TEXT.head}`;
/** the number before π in the solution's last line */
export const shown = (it) => (it.kind === 'DIAM' ? it.d * it.d : 2 * it.r);
export function lines(it) {
  const x = it.kind === 'DIAM' ? it.d : it.r;
  return [`r = ${x}`, `S = π * ${x}${it.kind === 'FORMULA' ? ' * 2' : '^2'}`, `S = ${pi(shown(it))}`];
}
export function reason(it) {
  if (it.kind === 'DIAM') return 'כאן כתבו את הקוטר במקום הרדיוס';
  if (it.kind === 'FORMULA') return 'כאן כפלו ב-[[2]] במקום להעלות בריבוע';
  return `[[${it.r}^2]] הוא [[${it.r} * ${it.r}]], לא [[${it.r} * 2]]`;
}
export function msg(it, v) {
  if (v === shown(it)) return 'זו התוצאה של הפתרון עם הטעות';
  return piMsg(v, it.r, 'S') || 'מכפילים את הרדיוס בעצמו';
}
export const check = (it, vals) => boxes([{ pi: it.r * it.r }], vals, (i, v) => msg(it, v), ['השטח']);
export const solved = (it) => `השטח: [[${pi(it.r * it.r)}]] סמ"ר`;
