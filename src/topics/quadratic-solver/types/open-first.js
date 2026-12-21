/* "קודם פותחים" (qtypes qs-5-1-a), chapter "5. סיכום ותרגול"; UI ./OpenFirst.jsx.
   A product or a square that does not equal 0: step 1 open the brackets and arrange, x^2 + אx + ב = 0, step 2 the two
   solutions. Kinds (bag 5):
     PROD 3    (x - 3)(x + 2) = 6      p ≠ ±q, |p|, |q| ≤ 9, N ∈ 2..30
     SQUARE 2  (x + 1)^2 = x + 7       p ∈ ±1..6, k ∈ ±1..3, 0 < |m| ≤ 40, never k(x + p) on the right
                                      (there taking out the bracket is the short way: ea-6-5-b)
   Two different whole solutions, |r| ≤ 9; א and ב are never 0. Sulaiman's own card (x - 3)(x + 2) = 6 is dealt once
   among the first 8.
   Shortcuts: nothing blind. Solutions read straight from the brackets are never right (N ≠ 0).
   Messages of step 1 say only what is true for the card (Fable 2026-12-21: the free number is NOT the product alone).
   Pure logic, no React. Tests: open-first.test.mjs */
import { num, poly, par, bag, deckOf, withFixed, nz, pm, slip, twoBoxes, solBoxes, isFar, WHOLE, fac, prod, MOVE_SIGN, NAMES_Q, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'קודם פותחים', head: 'פתרו את המשוואה', label1: '1. פותחים ומסדרים', label2: '2. הפתרונות',
  line1: 'פותחים סוגריים ומעבירים הכול לאגף שמאל:',
};
/* PROD: (x + p)(x + q) = N */
function product(p, q, N, rs, key) {
  const eq = `${prod(p, q)} = ${N}`, A = p + q, B = p * q - N;
  return { key, kind: 'PROD', p, q, N, A, B, roots: rs, eq, eq2: `${poly([1, A, B])} = 0`, sig: eq };
}
/* SQUARE: (x + p)^2 = kx + m */
function square(p, k, m, rs, key) {
  const br = `${fac(p)}^2`, eq = `${br} = ${poly([k, m])}`, A = 2 * p - k, B = p * p - m;
  return { key, kind: 'SQUARE', p, k, m, br, kx: poly([k, 0]), A, B, roots: rs, eq, eq2: `${poly([1, A, B])} = 0`, sig: eq };
}
export function make(r = Math.random, kind = 'PROD', key = 'o1') {
  for (let t = 0; t < 6000; t++) {
    const r1 = nz(r, -9, 9), r2 = nz(r, -9, 9, [r1, -r1]), S = r1 + r2, P = r1 * r2, rs = [Math.max(r1, r2), Math.min(r1, r2)];
    if (kind === 'PROD') {
      const p = nz(r, -9, 9), q = -S - p, N = p * q - P;
      if (q === 0 || Math.abs(q) > 9 || q === p || N < 2 || N > 30) continue;
      return product(p, q, N, rs, key);
    }
    const p = pm(r, 1, 6), k = 2 * p + S, m = p * p - P;
    if (k === 0 || Math.abs(k) > 3 || m === 0 || Math.abs(m) > 40 || m === k * p) continue;
    return square(p, k, m, rs, key);
  }
  return product(-3, 2, 6, [4, -3], key);
}
export const FIXED = [(key) => product(-3, 2, 6, [4, -3], key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['PROD', 'SQUARE'], [3, 2]), make, 'o'), FIXED); }

/* step 1: x^2 + אx + ב = 0 */
export function msgs1(it, [va, vb], ok) {
  const { kind, p, q, N, k, m, br, kx, A } = it, out = [];
  if (kind === 'PROD') {
    const mul = `${num(p)} * ${par(q)}`;
    if (!ok[0]) out.push(slip([[-A, 'בדקו את הסימן של האיבר עם [[x]]']], va, `בפיתוח הסוגריים המקדם של [[x]] הוא הסכום: [[${num(p)} + ${par(q)}]]`));
    if (!ok[1]) {
      out.push(slip([
        [p * q, `גם [[${N}]] עובר לאגף שמאל`], [p * q + N, MOVE_SIGN], [-N, `בפיתוח הסוגריים יש גם מספר חופשי: [[${mul}]]`],
      ], vb, `בפיתוח הסוגריים המספר החופשי הוא [[${mul}]], ואחר כך מעבירים גם את [[${N}]]`));
    }
    return out;
  }
  const open = 'ריבוע של סוגריים הוא הסוגריים כפול עצמם';
  if (!ok[0]) {
    out.push(slip([
      [-k, `${open}, ולכן יש גם איבר עם [[x]]`], [2 * p, `גם [[${kx}]] עובר לאגף שמאל`], [2 * p + k, MOVE_SIGN],
      [p - k, `בפיתוח [[${br}]] האיבר [[${poly([p, 0])}]] מופיע פעמיים`],
    ], va, `פתחו את [[${br}]], ואז העבירו את [[${kx}]] לאגף שמאל`));
  }
  if (!ok[1]) {
    out.push(slip([
      [p * p, `גם [[${num(m)}]] עובר לאגף שמאל`], [p * p + m, MOVE_SIGN], [-m, `${open}, ולכן יש גם מספר חופשי`],
    ], vb, `פתחו את [[${br}]], ואז העבירו את [[${num(m)}]] לאגף שמאל`));
  }
  return out;
}
export const check1 = (it, vals) => twoBoxes([it.A, it.B], vals, NAMES_Q, (n, ok) => msgs1(it, n, ok));

/* step 2 */
export const rows2 = X2;
export const leftAt = (it, x) => (it.kind === 'PROD' ? (x + it.p) * (x + it.q) : (x + it.p) ** 2);
export const rightOf = (it) => (it.kind === 'PROD' ? it.N : (x) => it.k * x + it.m);
export function extra2(it, v) {
  if (it.roots.includes(v)) return null;
  if (!Number.isInteger(v)) return WHOLE;
  if (isFar(v) || it.kind !== 'PROD') return null;
  const { p, q, N } = it;
  if (v === -p || v === -q) return `המכפלה שווה [[${N}]] ולא [[0]], ולכן לא משווים כל גורם ל-[[0]]`;
  if (v === N - p || v === N - q) return `לא משווים כל גורם ל-[[${N}]]: זה עובד רק כשהמכפלה שווה [[0]]`;
  return null;
}
export const check2 = (it, vals) => solBoxes(it.roots, vals, (x) => leftAt(it, x), rightOf(it), (i, v) => extra2(it, v));
export const solved2 = (it) => `[[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]`;
export const lesson = (it) => (it.kind === 'PROD'
  ? `המכפלה שווה [[${it.N}]] ולא [[0]], ולכן קודם פותחים סוגריים ומסדרים`
  : 'יש [[x]] בשני האגפים, ולכן קודם פותחים סוגריים ומסדרים');
