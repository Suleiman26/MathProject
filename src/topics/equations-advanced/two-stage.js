/* Shared step 1 of the two-stage factoring types (qtypes ea-6-1-g ./cf-formula.js, ea-2-3-c ./cf-trinomial.js; UI
   ./TwoStage.jsx): take out the common factor g. The template's signs are printed, so the boxes take numbers without
   a sign. A card carries: g, abs (the expression's numbers as printed, without sign), tpl1 (Slots parts), ans1
   ([g, …inner numbers]), src (for each inner box, the index in abs of the number it comes from), names1, neg (the
   message for a negative factor). Pure logic, no React. */
import { num } from '../new/core.js';
import { plus, NOSIGN } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const POS = 'כתבו מספר שלם, גדול מ-[[0]]';
export function msg1(it, i, v) {
  if (!Number.isInteger(v) || v === 0) return POS;
  if (i === 0) {
    if (v < 0) return it.neg;
    if (it.g % v === 0) return 'בסוגריים עוד יישאר גורם משותף'; // v < g: a proper divisor (v = g is right)
    const bad = it.abs.find((a) => a % v !== 0);               // gcd of abs is g, so v ∤ g → v misses one of them
    return `[[${num(v)}]] לא מחלק את [[${num(bad)}]] בלי שארית`;
  }
  if (v < 0) return NOSIGN;
  return `חלקו את [[${num(it.abs[it.src[i - 1]])}]] בגורם המשותף`;
}
export const check1 = (it, vals) => checkBoxes(it.ans1, plus(vals), (i, v) => msg1(it, i, v), it.names1);
export const rows1 = (it) => it.ans1.map((_, i) => ({ name: ['א', 'ב', 'ג'][i] }));
export const solved1 = (it) => `[[${it.expr} = ${it.g}(${it.inner})]]`;
