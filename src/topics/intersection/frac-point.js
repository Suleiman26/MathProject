/* "נקודה עם שברים" (qtypes ix-1-1-c "נקודת חיתוך עם שברים"), tab "תרגול נוסף" of chapter "1. ישר–ישר".
   Two lines that meet between the grid points: the equation line = line is solved in the shared EqBox (EqStep,
   src/components/geo/steps.jsx), then y is typed as a fraction. After that the point is drawn. Pure logic.
   Tests: ./frac-point.test.mjs
   Card: m ±1..±4, b ±1..±6, x = p/q reduced with q 2..5, |x| ≤ 4; y not whole, |y| ≤ 6, y ≠ x. */
import { nz } from '../equations-advanced/more-kit.js';
import { fracStr, lineStr } from '../linear-function/more-kit.js';
import { checkMixed } from '../statistics/num-check.js';
import { q } from '../statistics/exact.js';
import { makeDeckOf } from './more-kit.js';

export const TEXT = {
  title: 'נקודה עם שברים',
  label1: 'מוצאים את x',
  label2: 'מוצאים את y',
  ask1: 'משווים בין שני הביטויים ופותרים. התשובה היא שבר',
  intro2: 'הציבו את ה-[[x]] שמצאתם באחד הישרים',
  caption: 'הנקודה נמצאת בין קווי הרשת, ולכן קשה לקרוא אותה מהגרף',
  lesson: 'כשנקודת החיתוך היא עם שברים, מהגרף רואים אותה רק בערך. החישוב נותן את הנקודה המדויקת',
};
function card(m1, b1, m2, b2, key) {
  const x = q(b2 - b1, m1 - m2), y = q(m1 * x.n + b1 * x.d, x.d);
  return { key, m1, b1, m2, b2, x, y, lines: [lineStr(m1, b1), lineStr(m2, b2)], sig: `${m1},${b1},${m2},${b2}` };
}
export function make(r, kind, key) {
  for (;;) {
    const m1 = nz(r, -4, 4), m2 = nz(r, -4, 4, [m1]), b1 = nz(r, -6, 6), b2 = nz(r, -6, 6, [b1]);
    const it = card(m1, b1, m2, b2, key), { x, y } = it;
    if (x.d < 2 || x.d > 5 || Math.abs(x.n / x.d) > 4 || y.d === 1 || Math.abs(y.n / y.d) > 6 || (x.n === y.n && x.d === y.d)) continue;
    return it;
  }
}
export const FIXED = [(key) => card(2, -1, -1, 1, key)];           // his example: (2/3, 1/3)
export const makeDeck = (r = Math.random) => makeDeckOf(r, ['any'], [1], make, 'fp', FIXED);

export const head = (it) => `מצאו את נקודת החיתוך של [[${it.lines[0]}]] ושל [[${it.lines[1]}]]`;
/** "2x - 1 = -x + 1": the equation EqBox gets */
export const equation = (it) => it.lines.map((s) => s.replace(/^y = /, '')).join(' = ');
const F = (v) => fracStr(v.n, v.d);
export const solved1 = (it) => `[[x = ${F(it.x)}]]`;

export const rows2 = () => [{ name: 'y =', frac: true }];
const eq = (v, a) => v.n * a.d === a.n * v.d;
export function msg2(it, v) {
  if (eq(v, it.x)) return 'זה ה-[[x]], הציבו אותו באחד הישרים';
  if (eq(v, { n: -it.y.n, d: it.y.d })) return 'בדקו את הסימן';
  if ([it.m1, it.m2].some((m) => eq(v, { n: m * it.x.n, d: it.x.d }))) return 'אל תשכחו את המספר החופשי';
  return 'הציבו שוב: קודם כפל, אחר כך המספר החופשי';
}
export function check2(it, vals) {
  const r = checkMixed([[it.y.n, it.y.d]], vals, (i, v) => msg2(it, v), ['[[y]]']);
  if (r.note) r.note = r.note.replace(/\.$/, '');
  return r;
}
export const solved2 = (it) => `נקודת החיתוך: [[(${F(it.x)}, ${F(it.y)})]]`;
/** the window of the end graph (whole numbers, square units) */
export function graphOf(it) {
  const x = it.x.n / it.x.d, y = it.y.n / it.y.d;
  const win = (v) => [Math.min(-2, Math.floor(v) - 2), Math.max(2, Math.ceil(v) + 2)];
  return { x: win(x), y: win(y), point: { x, y } };
}
