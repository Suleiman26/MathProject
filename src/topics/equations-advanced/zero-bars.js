/* "איפה מתאפס?" (qtypes ea-2-2-f "איפה הטרינום מתאפס?"), chapter "2 — פירוק לגורמים", group "משלימים מספרים" (slider plan 2026-12-21).
   A column shows the value of x^2 + sx + c over each place of the slider: up = positive, down = negative, gone = 0. The slider only
   shows facts: it reaches ONE of the two zeros (r1 = ±2..±5, slider 0..5 or -5..0). Step 1 (typed): the other zero (±7..±12, outside),
   from the product. Step 2 (typed): the two numbers in the brackets. Changed: his x^2 - 7x + 12 has both zeros on the slider.
   Cards: 4 × 6 × 4 signs = 96. When the exercise is over the slider reaches both zeros. Pure logic. Tests: …/zero-bars.test.mjs */
import { num, poly, signed } from '../new/core.js';
import { ri, pick, par, plus, noStop, pairBoxes } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { valuesOf } from '../../components/slide/slide-core.js';
import { firstDeck } from './sl2-kit.js';

export const TEXT = {
  title: 'איפה מתאפס?', slider: 'המספר ⁦x⁩', table: 'הערכים שראיתם', names: ['x', 'ערך'], label1: '1. הערך השני', label2: '2. הפירוק',
  line2: 'השלימו את המספרים שבסוגריים:',
  lesson: 'המספרים שמאפסים את הטרינום הם המספרים שבסוגריים, בסימן הפוך',
};
export const at = (it, x) => x * x + it.s * x + it.c;
export function card(r1, r2, key) {
  return { key, r1, r2, s: -(r1 + r2), c: r1 * r2, text: poly([1, -(r1 + r2), r1 * r2]), sig: `${r1},${r2}` };
}
export const make = (r = Math.random, key = 'z1') => card(pick(r, [-1, 1]) * ri(r, 2, 5), pick(r, [-1, 1]) * ri(r, 7, 12), key);
export const FIRST = card(3, 9, 'first');
export const makeDeck = (r = Math.random) => firstDeck(FIRST, make, r, 'z');

/** closed: 0 … 5 on the side of r1; open: one place past both zeros */
export function slider(it, open) {
  const lo = open ? Math.min(0, it.r1 - 1, it.r2 - 1) : it.r1 > 0 ? 0 : -5, hi = open ? Math.max(0, it.r1 + 1, it.r2 + 1) : it.r1 > 0 ? 5 : 0;
  return { label: TEXT.slider, min: lo, max: hi, start: 0, every: hi - lo <= 11 };
}
export const frame = (it, open) => { const v = valuesOf(slider(it, open)).map((x) => at(it, x)); return [Math.min(0, ...v), Math.max(0, ...v)]; };
export const trail = (it, got) => valuesOf(slider(it)).map((x) => (got.includes(x) ? { x, y: at(it, x) } : { x }));
/** "ב-x = 3" for a place, also a negative one */
const inX = (x) => `ב-[[x = ${num(x)}]]`;
export const head = 'העמודה מראה את ערך הטרינום. הזיזו את [[x]] ומצאו איפה היא נעלמת';
export const ask1 = (it) => { const s = slider(it); return `מ-[[x = ${s.min}]] עד [[x = ${s.max}]] הטרינום מתאפס רק פעם אחת. מצאו את ה-[[x]] השני שמאפס אותו`; };
export const rows1 = [{ name: 'x =' }];
/** got = the places the student has seen: the product with the first zero only once that zero was on the screen */
export function msg1(it, v, got) {
  const val = `${inX(v)} הטרינום שווה [[${num(at(it, v))}]], ולא [[0]]`;
  if (v === it.r1) return `${inX(v)} הוא באמת מתאפס, וזה המקום שבתחום המחוון. מחפשים את השני`;
  if (!got.includes(it.r1)) return `${val} (מצאו קודם במחוון איפה הוא מתאפס)`;
  if (!Number.isInteger(v)) return 'מחפשים מספר שלם';
  const s = slider(it);
  if ((v >= s.min && v <= s.max) || Math.abs(v) > 999) return val;
  return `[[${num(it.r1)} * ${par(v)} = ${num(it.r1 * v)}]], והמספר החופשי הוא [[${num(it.c)}]]`;
}
export const check1 = (it, vals, got) => noStop(checkBoxes([it.r2], plus(vals), (i, v) => msg1(it, v, got), ['מספר']));
export const solved1 = (it) => `המכפלה היא המספר החופשי: [[${num(it.r1)} * ${par(it.r2)} = ${num(it.c)}]], ולכן הטרינום מתאפס גם ${inX(it.r2)}`;

export const parts2 = ['(x + ', 'א', ')(x + ', 'ב', ')'];
export const rows2 = [{ name: 'א' }, { name: 'ב' }];
export function msg2(it, a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return 'מחפשים מספרים שלמים';
  const f = (v) => (v === 0 ? 'x' : `(x ${signed(v)})`), x = [it.r1, it.r2].find((v) => (v + a) * (v + b) !== 0);
  if (Math.abs(a) > 99 || Math.abs(b) > 99) return 'כל אחד משני ה-[[x]] שמצאתם צריך לאפס סוגריים אחדים';
  return `${inX(x)} הביטוי [[${f(a)}${f(b)}]] שווה [[${num((x + a) * (x + b))}]], ולא [[0]]`;
}
export const check2 = (it, vals) => noStop(pairBoxes([-it.r1, -it.r2], vals, (i, v, [a, b]) => msg2(it, a, b), ['מספר א', 'מספר ב']));
export const solved2 = (it) => `[[${it.text}]] שווה [[(x ${signed(-it.r1)})(x ${signed(-it.r2)})]]`;
export const facts = (it) => (x) => [{ q: `value at ${x}`, value: at(it, x) }];
export const asks = (it) => [{ q: `value at ${it.r2}`, value: 0 }, { q: 'factors', value: 0 }];
