/* "פירוק פותר משוואה" (qtypes ea-2-2-c), chapter "2 — פירוק לגורמים", unit "פירוק טרינום". x² + sx + c = 0 with
   (x + m)(x + n), m, n ∈ ±1..9, m ≠ ±n (the unit's own rule). Step 1 (num, order-free pair): m, n in (x + א)(x + ב) = 0.
   Step 2 (num, order-free pair): the two solutions −m, −n. Never a copy: m ∉ {−m, −n} (m ≠ 0, m ≠ −n), so typing the
   step-1 numbers again is wrong on every card. Sulaiman's own card x² − 7x + 12 = 0 is dealt once among the first 8.
   Pure logic, no React. UI: ./SolveEq.jsx. Tests: node --test src/topics/equations-advanced/solve-eq.test.mjs */
import { num, sum } from '../new/core.js';
import { nz, deckOf, withFixed, pairBoxes, pairMsg } from './more-kit.js';
import { tri, fac } from './product-sum.js';

export const TEXT = { title: 'פירוק פותר משוואה', label1: '1. מפרקים', label2: '2. הפתרונות' };

function build(m, n, key) {
  const s = m + n, c = m * n;
  return { key, m, n, s, c, expr: tri(s, c), sig: `${Math.min(m, n)}|${Math.max(m, n)}` };
}
export function make(r = Math.random, kind = 0, key = 'q1') {
  const m = nz(r, -9, 9);
  const n = nz(r, -9, 9, [m, -m]);
  return build(m, n, key);
}
export const FIXED = [(key) => build(-3, -4, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, () => 0, make, 'q'), FIXED); }

export const head = (it) => `פתרו את המשוואה בעזרת פירוק: [[${it.expr} = 0]]`;

/* step 1: (x + א)(x + ב) = 0 */
export const rows1 = [{ name: 'א' }, { name: 'ב' }];
export const check1 = (it, vals) => pairBoxes([it.m, it.n], vals, (i, v, nums) => pairMsg(it.c, it.s, nums[0], nums[1]), ['מספר הראשון', 'מספר השני']);
export const solved1 = (it) => `[[${fac(it.m, it.n)} = 0]]`;

/* step 2: x = …, x = … */
export const rows2 = [{ name: 'x =' }, { name: 'x =' }];
const lin = (k) => sum([[1, 'x'], [k, '']]);
export function msg2(it, i, v, nums) {
  if (!Number.isInteger(v)) return 'הציבו ובדקו: צריך לצאת [[0]]';
  if (v === it.m || v === it.n) return `[[${lin(v)} = 0]] כש-[[x = ${num(-v)}]], לא כש-[[x = ${num(v)}]]`;
  if (v === -it.m || v === -it.n) return 'הפתרון השני בא מהגורם השני'; // a right root, wrong only as the same number twice
  const P = (v + it.m) * (v + it.n);
  return `בהצבה של [[x = ${num(v)}]] יוצא [[(${num(v)} ${it.m < 0 ? '-' : '+'} ${Math.abs(it.m)})(${num(v)} ${it.n < 0 ? '-' : '+'} ${Math.abs(it.n)}) = ${num(P)}]], לא [[0]]`;
}
export const check2 = (it, vals) => pairBoxes([-it.m, -it.n], vals, (i, v, nums) => msg2(it, i, v, nums), ['פתרון הראשון', 'פתרון השני']);
export const solved2 = (it) => `[[x = ${num(-it.m)}]] או [[x = ${num(-it.n)}]]`;
export const lesson = (it) => `מכפלה שווה [[0]] כשאחד הגורמים שווה [[0]]: [[${lin(it.m)} = 0]] או [[${lin(it.n)} = 0]]`;
