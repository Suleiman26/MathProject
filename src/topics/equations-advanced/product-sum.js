/* "טבלת מכפלה וסכום" (qtypes ea-2-2-a), chapter "2 — פירוק לגורמים", unit "פירוק טרינום". x² + sx + c: the table of
   ALL whole pairs with product c, the right row is the one with sum s.
   Cards (Fable MUST 2026-12-19): c first: |c| ∈ CS (2 or 3 divisor pairs, never a square, so every row has two
   different numbers and a sum ≠ 0: 4 or 6 rows, no dead row), sign ± half each; then the right row EVENLY from all
   rows of the table, so a row with ±1 or a number above 9 is right as often as any other (x² − 14x − 15 appears).
   Sulaiman's own card x² − 2x − 15 is dealt once among the first 8.
   Step 1 (choice): the pair (the table, natural order: 1 first, then by size, positive first).
   Step 2 (num, order-free pair): the SAME c with the sum of ANOTHER row (s′ ≠ s; the flipped row −m, −n at half
   weight), so the typed part is not a copy of step 1.
   Pure logic, no React. UI: ./ProductSum.jsx. Tests: node --test src/topics/equations-advanced/product-sum.test.mjs */
import { num, poly, factor } from '../new/core.js';
import { pick, wpick, deckOf, withFixed, pairBoxes, pairMsg, par } from './more-kit.js';

export const TEXT = {
  title: 'טבלת מכפלה וסכום', label1: '1. בוחרים זוג', ask1: 'איזה זוג מתאים לפירוק?', label2: '2. אותה מכפלה, טרינום אחר',
};
/** |c| with exactly 2 or 3 divisor pairs, not a square (6 … 50) */
export const CS = [6, 8, 10, 12, 14, 15, 18, 20, 21, 22, 26, 27, 28, 32, 33, 34, 35, 38, 39, 44, 45, 50];

/** every unordered whole pair with product c, in the natural order */
export function table(c) {
  const N = Math.abs(c), out = [];
  for (let d = 1; d * d <= N; d++) {
    if (N % d) continue;
    const e = N / d;
    if (c > 0) out.push([d, e], [-d, -e]); else out.push([d, -e], [-d, e]);
  }
  return out;
}
const sumOf = (p) => p[0] + p[1];
export const tri = (s, c) => poly([1, s, c]);
export const fac = (m, n) => `${factor(m)}${factor(n)}`;
const same = (p, q) => (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]);

function build(c, ri, key, r) {
  const rows = table(c), right = rows[ri], [m, n] = right, s = m + n;
  const others = rows.filter((p, i) => i !== ri && sumOf(p) !== s);
  const flip = (p) => p[0] === -m && p[1] === -n;
  const p2 = r ? wpick(r, others.map((p) => [p, flip(p) ? 1 : 2])) : others.find((p) => !flip(p));
  const s2 = sumOf(p2);
  const opts = rows.map((p, i) => ({ key: `r${i}`, text: `[[${num(p[0])}]] ו-[[${num(p[1])}]]`, pair: p }));
  return { key, c, m, n, s, rows, ri, opts, right: `r${ri}`, m2: p2[0], n2: p2[1], s2, flipped: flip(p2), expr: tri(s, c), expr2: tri(s2, c), sig: `${c}|${s}` };
}
export function make(r = Math.random, kind = 0, key = 'p1') {
  const c = pick(r, CS) * (r() < 0.5 ? 1 : -1);
  const ri = Math.floor(r() * table(c).length);
  return build(c, ri, key, r);
}
export const FIXED = [(key) => build(-15, 2, key, null)]; // x² − 2x − 15, the pair 3 and −5; step 2 a row that is not the flip
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, () => 0, make, 'p'), FIXED); }

export const head = (it) => `כל הזוגות של מספרים שלמים שהמכפלה שלהם [[${num(it.c)}]]`;
export const wrong1 = (it, said) => {
  const p = it.opts.find((o) => o.key === said).pair;
  return `[[${par(p[0])} + ${par(p[1])} = ${num(sumOf(p))}]], אבל הסכום צריך להיות [[${num(it.s)}]], המקדם של [[x]]`;
};
export const why1 = (it) => `[[${par(it.m)} * ${par(it.n)} = ${num(it.c)}]] וגם [[${par(it.m)} + ${par(it.n)} = ${num(it.s)}]], ולכן [[${it.expr} = ${fac(it.m, it.n)}]]`;

/* step 2: the boxes א, ב of (x + א)(x + ב) for x² + s′x + c */
export const rows2 = [{ name: 'א' }, { name: 'ב' }];
export function msg2(it, i, v, nums) {
  const [a, b] = nums;
  if (Number.isInteger(a) && Number.isInteger(b) && same([a, b], [it.m, it.n])) return `זה הזוג של [[${it.expr}]], וכאן הסכום צריך להיות [[${num(it.s2)}]]`;
  return pairMsg(it.c, it.s2, a, b);
}
export const check2 = (it, vals) => pairBoxes([it.m2, it.n2], vals, (i, v, nums) => msg2(it, i, v, nums), ['מספר הראשון', 'מספר השני']);
export const solved2 = (it) => `[[${it.expr2} = ${fac(it.m2, it.n2)}]]`;
export const lesson = (it) => `אותו מספר חופשי, אותה טבלה: רק הסכום בוחר את הזוג. [[${num(it.s)}]] נותן [[${fac(it.m, it.n)}]], ו-[[${num(it.s2)}]] נותן [[${fac(it.m2, it.n2)}]]`;
