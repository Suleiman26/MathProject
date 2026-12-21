/* Small pure helpers of the intersection "תרגול נוסף" types (qtypes ix-*, batch 1; list ./more.jsx). No React.
   Everything general is imported, never copied: number boxes and line texts from ../linear-function/more-kit.js,
   card decks and the order-free "x =" boxes from ../equations-advanced/more-kit.js.
   Tests: node --test src/topics/intersection/*.test.mjs */
import { lineStr, checkNums } from '../linear-function/more-kit.js';
import { deckOf, withFixed, bag } from '../equations-advanced/more-kit.js';

/** a line as the card writes it: 'std' y = 3x + 1 · 'flip' y = 1 + 3x · 'left' y - 3x = 1 (b ≠ 0) */
export function lineForm(m, b, form = 'std') {
  if (form !== 'left') return lineStr(m, b, form === 'flip');
  const a = Math.abs(m);
  return `y ${m < 0 ? '+' : '-'} ${a === 1 ? '' : a}x = ${b}`;
}
/** checkNums, with an equal line for two boxes shown once */
export function checkBoxes(answers, vals, msgFor, names) {
  const r = checkNums(answers, vals, msgFor, names);
  if (r.msgs) r.msgs = [...new Set(r.msgs)];
  return r;
}
/** a type's deck: kinds by weight, Sulaiman's own card(s) once among the first 8 */
export const makeDeckOf = (r, kinds, weights, make, pre, fixed) => withFixed(r, deckOf(r, bag(r, kinds, weights), make, pre), fixed);
/** the value at x of the polynomial [a, b, c] */
export const at = ([a, b, c], x) => a * x * x + b * x + c;
