/* "איפה הטעות בשטח?" (qtypes cir-4-1-b), chapter "4. שטח" (plan-circle-1.md + Fable review).
   The diameter d = 2r is given (r 3…12); three lines of a solution, exactly one of them wrong (the next lines follow
   correctly from it), or none. Bag FORMULA 2 : SQUARE 2 : DIAM 2 : NONE 1.
     FORMULA  r = 6 | S = π·6·2  | 12π     SQUARE  r = 6 | S = π·6^2 | 12π
     DIAM     r = 12 | S = π·12^2 | 144π   NONE    r = 6 | S = π·6^2 | 36π
   Step 1: which line; step 2 (not on NONE): the right area. No text prints r² (step 2 asks it).
   Fixed card (his example): r = 6, FORMULA. Pure logic, no React. Tests: ./area-error.test.mjs */
import { bag, deckOf, withFixed, ri, boxes, piMsg, pi } from './circ-kit.js';

export const TEXT = {
  title: 'איפה הטעות?',
  labels: ['1. איפה הטעות?', '2. השטח הנכון'],
  lesson: 'קודם עוברים מהקוטר לרדיוס, ואז כופלים את הרדיוס בעצמו: [[S = π * r^2]]',
};
export const OPTS = [{ key: '1', text: 'בשורה 1' }, { key: '2', text: 'בשורה 2' }, { key: '3', text: 'בשורה 3' }, { key: '0', text: 'אין טעות' }];
const LINE = { DIAM: '1', FORMULA: '2', SQUARE: '3', NONE: '0' };

export const card = (key, kind, r) => ({ key, kind, r, d: 2 * r, sig: `${kind}${r}` });
export const make = (rnd, kind, key) => card(key, kind, ri(rnd, 3, 12));
export const FIXED = [(key) => card(key, 'FORMULA', 6)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['FORMULA', 'SQUARE', 'DIAM', 'NONE'], [2, 2, 2, 1]), make, 'ae'), FIXED);

export const head = (it) => `קוטר המעגל הוא [[${it.d}]] ס"מ, ומחפשים את השטח. כך פתרו תלמידים:`;
/** the number before π in the solution's last line */
export const shown = (it) => (it.kind === 'DIAM' ? it.d * it.d : it.kind === 'NONE' ? it.r * it.r : 2 * it.r);
export function lines(it) {
  const x = it.kind === 'DIAM' ? it.d : it.r;
  return [`r = ${x}`, `S = π * ${x}${it.kind === 'FORMULA' ? ' * 2' : '^2'}`, `S = ${pi(shown(it))}`];
}
export const right = (it) => LINE[it.kind];
export function reason(it) {
  if (it.kind === 'DIAM') return 'בשורה 1 כתוב הקוטר, לא הרדיוס';
  if (it.kind === 'FORMULA') return 'בשורה 2 כפלו ב-[[2]] במקום להעלות בריבוע';
  if (it.kind === 'SQUARE') return `בשורה 3: [[${it.r}^2]] הוא [[${it.r} * ${it.r}]], לא [[${it.r} * 2]]`;
  return 'כל השורות נכונות';
}
export function msg(it, v) {
  if (v === shown(it)) return 'זו התוצאה של הפתרון עם הטעות';
  return piMsg(v, it.r, 'S') || 'מכפילים את הרדיוס בעצמו';
}
export const check = (it, vals) => boxes([{ pi: it.r * it.r }], vals, (i, v) => msg(it, v), ['השטח']);
export const solved = (it) => `השטח: [[${pi(it.r * it.r)}]] סמ"ר`;
