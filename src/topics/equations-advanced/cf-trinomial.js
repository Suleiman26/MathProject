/* "פירוק מלא בשני שלבים" (qtypes ea-2-3-c), chapter "2 — פירוק לגורמים", unit "איזו שיטה מתאימה?"; UI ./TwoStage.jsx.
   g(x + m)(x + n), g ∈ 2..6, m, n ∈ ±1..9, m ≠ ±n, |g·m·n| ≤ 200. Step 1 (./two-stage.js): א(x² ± בx ± ג), signs
   printed from the expression (dividing by g > 0 keeps them) → g, |s|, |c|. Step 2: g(x + א)(x + ב), order-free {m, n},
   messages pairMsg with the INNER c, s (they name the inner trinomial, never the whole expression).
   Shortcut, said openly: box א always equals the x² coefficient (100% of cards: the trinomial unit is monic only);
   accepted (Fable 2026-12-19) because ב, ג need the division and step 2 the pair search. Typing the step-1 numbers
   into step 2 is right on 0% of cards (test). Sulaiman's own card 3x² − 12x − 15 is dealt once among the first 8.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/cf-trinomial.test.mjs */
import { sum } from '../new/core.js';
import { ri, nz, deckOf, withFixed, pairBoxes, pairMsg, SIGNED, PRINTED } from './more-kit.js';
import { tri, fac } from './product-sum.js';

export const TEXT = {
  title: 'פירוק מלא בשני שלבים', head: 'פרקו לגורמים עד הסוף: קודם גורם משותף, ואז טרינום',
  label1: '1. מוציאים גורם משותף', label2: '2. מפרקים את הטרינום',
};
const sg = (v) => (v < 0 ? '-' : '+');

function build(g, m, n, key) {
  const s = m + n, c = m * n;
  return {
    key, g, m, n, s, c, sig: `${g}|${Math.min(m, n)}|${Math.max(m, n)}`,
    expr: sum([[g, 'x^2'], [g * s, 'x'], [g * c, '']]), inner: tri(s, c), abs: [g, Math.abs(g * s), Math.abs(g * c)], src: [1, 2],
    tpl1: ['א', `(x^2 ${sg(s)} `, 'ב', `x ${sg(c)} `, 'ג', ')'], ans1: [g, Math.abs(s), Math.abs(c)],
    names1: ['גורם', 'מקדם של [[x]] בסוגריים', 'מספר בסוגריים'], neg: 'בסוגריים כתוב [[x^2]] עם פלוס, ולכן הגורם חיובי', hint1: PRINTED,
    tpl2: [`${g}(x + `, 'א', ')(x + ', 'ב', ')'], ans2: [m, n], hint2: SIGNED, final: `${g}${fac(m, n)}`,
  };
}
export function make(r = Math.random, kind = 0, key = 't1') {
  let g, m, n;
  do { g = ri(r, 2, 6); m = nz(r, -9, 9); n = nz(r, -9, 9, [m, -m]); } while (Math.abs(g * m * n) > 200);
  return build(g, m, n, key);
}
export const FIXED = [(key) => build(3, -5, 1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, () => 0, make, 't'), FIXED); }

export const rows2 = () => [{ name: 'א' }, { name: 'ב' }];
export const check2 = (it, vals) => pairBoxes(it.ans2, vals, (i, v, nums) => pairMsg(it.c, it.s, nums[0], nums[1]), ['מספר הראשון', 'מספר השני']);
export const solved2 = (it) => `[[${it.g}(${it.inner}) = ${it.final}]]`;
export const lesson = (it) => `קודם גורם משותף: [[${it.g}(${it.inner})]], ואז טרינום: [[${it.final}]]`;
