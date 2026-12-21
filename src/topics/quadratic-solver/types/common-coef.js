/* "מקדם גדול מ-1" (qtypes qs-2-1-a), chapter "2. גורם משותף"; UI ./CommonCoef.jsx.
   ax^2 + bx = 0 with a ∈ 2..5: step 1 the common factor in the lesson's own form x(אx + ב) = 0, step 2 the two solutions,
   0 and −b/a. Forms (bag 5): ZERO 2  3x^2 + 12x = 0      SIDES 3  2x^2 = 7x  (also 2x^2 = -7x)
   Half of the second solutions are whole, half have one or two decimals; |−b/a| ≤ 9, |b| ≤ 36.
   Sulaiman's own two cards, 3x^2 + 12x = 0 and 2x^2 = 7x, are dealt once among the first 8.
   Shortcuts: copying the printed coefficients with their signs gives step 1 on the ZERO cards only (40%); on SIDES the
   sign has to change. Typing 0 fills one box of two in step 2.
   Pure logic, no React. Tests: common-coef.test.mjs */
import { num, poly, term } from '../../new/core.js';
import { bag, deckOf, withFixed, ri, pm, slip, twoBoxes, solBoxes, isFar, MOVE_SIGN, NAMES_Q, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'מקדם גדול מ-1', head: 'פתרו את המשוואה', label1: '1. גורם משותף', label2: '2. הפתרונות',
  line1: 'מוציאים [[x]] כגורם משותף:', lineSides: 'מסדרים, ואז מוציאים [[x]] כגורם משותף:',
};
export const PARTS = ['x(', 'א', 'x + ', 'ב', ') = 0'];

function build(sides, a, b, key) {
  return {
    key, sides, a, b, root: -b / a, bx: term(sides ? -b : b, 'x'),
    eq: sides ? `${term(a, 'x^2')} = ${term(-b, 'x')}` : `${poly([a, b, 0])} = 0`,
    inner: poly([a, b]), sig: `${sides}|${a}|${b}`,
  };
}
const ends2 = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
export function make(r = Math.random, kind = 'ZERO|WHOLE', key = 'c1') {
  const [form, sort] = kind.split('|');
  for (let t = 0; t < 4000; t++) {
    const a = ri(r, 2, 5), b = pm(r, 1, 36), whole = b % a === 0;
    if (whole !== (sort === 'WHOLE') || Math.abs(b) > 9 * a || !ends2(b / a)) continue;
    return build(form === 'SIDES', a, b, key);
  }
  return build(false, 3, 12, key);
}
export const FIXED = [(key) => build(false, 3, 12, key), (key) => build(true, 2, -7, key)];
export function makeDeck(r = Math.random) {
  const form = bag(r, ['ZERO', 'SIDES'], [2, 3]), sort = bag(r, ['WHOLE', 'DEC']);
  return withFixed(r, deckOf(r, () => `${form()}|${sort()}`, make, 'c'), FIXED);
}

/* step 1: x(אx + ב) = 0 */
export const line1 = (it) => (it.sides ? TEXT.lineSides : TEXT.line1);
export function msgs1(it, [va, vb], ok) {
  const { a, b, sides, bx } = it, out = [];
  if (!ok[0]) out.push(va === 1 ? 'המקדם של [[x^2]] נשאר בסוגריים' : `כשפותחים חזרה את הסוגריים צריך לצאת [[${term(a, 'x^2')}]]`);
  if (!ok[1]) {
    out.push(slip([
      ...(sides ? [[-b, MOVE_SIGN]] : []),
      [b / a, `מוציאים מחוץ לסוגריים רק [[x]], בלי לחלק ב-[[${a}]]`],
      [0, `גם מהאיבר [[${bx}]] נשאר מספר בסוגריים`],
    ], vb, sides ? `קודם מעבירים את [[${bx}]] לאגף שמאל, ואז רואים מה נשאר ממנו בסוגריים`
      : `כשפותחים חזרה את הסוגריים צריך לצאת גם [[${bx}]]`));
  }
  return out;
}
export const check1 = (it, vals) => twoBoxes([it.a, it.b], vals, NAMES_Q, (n, ok) => msgs1(it, n, ok));
export const solved1 = (it) => `x(${it.inner}) = 0`;

/* step 2 */
export const rows2 = X2;
export const leftAt = (it, x) => it.a * x * x + (it.sides ? 0 : it.b * x);
export const rightOf = (it) => (it.sides ? (x) => -it.b * x : 0);
export function extra2(it, v) {
  if (isFar(v) || v === it.root || v === 0) return null;
  return slip([
    [-it.b, `זה הערך של [[${it.a}x]], לא של [[x]]`],
    [-it.root, `מתי [[${it.inner}]] שווה [[0]]? בדקו את הסימן`],
  ], v, null);
}
export const check2 = (it, vals) => solBoxes([0, it.root], vals, (x) => leftAt(it, x), rightOf(it), (i, v) => extra2(it, v));
export const solved2 = (it) => `[[x = 0]] או [[x = ${num(it.root)}]]`;
export const lesson = (it) => `הפתרון הראשון הוא [[x = 0]], והשני מגיע מהסוגריים: [[${it.inner} = 0]]`;
