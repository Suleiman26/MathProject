/* "גורם משותף ואז נוסחה" (qtypes ea-6-1-g), chapter "2 — פירוק לגורמים", unit "פירוק בעזרת כפל מקוצר"; UI
   ./TwoStage.jsx. Step 1 (./two-stage.js): the common factor; step 2: the formula inside the brackets.
   Kinds: D  g(x² − b²)   g ∈ 2..7, b ∈ 2..9      → step 2 g(x + א)(x + ב), order-free {b, −b}
          S+ g(x + b)², S− g(x − b)²  g ∈ 2..5, b ∈ 1..6  → step 2 g(x + א)², one box ±b
          D2 g(n²x² − b²) g ∈ 2..5, n ∈ 2..3, b ∈ 1..7, gcd(n, b) = 1 → step 2 g(אx + ב)(אx − ב) → n, b
   (bag D 2 : S+ 1 : S− 1; D2 replaces a card with chance D2_SHARE). g·b² ≤ 200 (every kind); every inner part has gcd 1, so
   the factor is exactly g. Shortcut, said openly: on D / S cards box א always equals the x² coefficient (the inner part
   starts with x²); D2 (`8x^2 - 18 = 2(2x - 3)(2x + 3)`) breaks that pattern (Fable MUST 2026-12-19): with
   D2_SHARE 0.3, "א = x² coefficient" is right on about 70% of cards (test). Sulaiman decides the share (0 = off).
   Sulaiman's own card 2x² − 18 is dealt once among the first 8.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/cf-formula.test.mjs */
import { sum, term, factor } from '../new/core.js';
import { ri, gcd, bag, deckOf, withFixed, pairBoxes, plus, SIGNED, PRINTED, NOSIGN } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { POS } from './two-stage.js';

export const D2_SHARE = 0.3; // ONE weight: the share of non-monic cards (Sulaiman decides; 0 turns them off)
export const TEXT = {
  title: 'גורם משותף ואז נוסחה', head: 'פרקו לגורמים עד הסוף: קודם גורם משותף, ואז נוסחה',
  label1: '1. מוציאים גורם משותף', label2: '2. מזהים נוסחה', then: 'נוסחה',
};
const sg = (v) => (v < 0 ? '-' : '+');
const NEG = 'בסוגריים כתוב [[x^2]] עם פלוס, ולכן הגורם חיובי';

function build(kind, g, b, n, key) {
  const it = { key, kind, g, b, n, sig: `${kind}|${g}|${b}|${n}` };
  if (kind === 'D') {
    Object.assign(it, { expr: sum([[g, 'x^2'], [-g * b * b, '']]), inner: `x^2 - ${b * b}`, abs: [g, g * b * b], src: [1],
      tpl1: ['א', '(x^2 - ', 'ב', ')'], ans1: [g, b * b], names1: ['גורם', 'מספר בסוגריים'], neg: NEG,
      tpl2: [`${g}(x + `, 'א', ')(x + ', 'ב', ')'], ans2: [b, -b], hint2: SIGNED, final: `${g}(x - ${b})(x + ${b})` });
  } else if (kind === 'D2') {
    Object.assign(it, { expr: sum([[g * n * n, 'x^2'], [-g * b * b, '']]), inner: `${n * n}x^2 - ${b * b}`, abs: [g * n * n, g * b * b], src: [0, 1],
      tpl1: ['א', '(', 'ב', 'x^2 - ', 'ג', ')'], ans1: [g, n * n, b * b], names1: ['גורם', 'מקדם של [[x^2]] בסוגריים', 'מספר בסוגריים'], neg: 'בסוגריים האיבר עם [[x^2]] חיובי, ולכן הגורם חיובי',
      tpl2: [`${g}(`, 'א', 'x + ', 'ב', ')(', 'א', 'x - ', 'ב', ')'], ans2: [n, b], hint2: PRINTED, final: `${g}(${n}x + ${b})(${n}x - ${b})` });
  } else {
    const σ = kind === 'S+' ? 1 : -1;
    Object.assign(it, { σ, expr: sum([[g, 'x^2'], [2 * g * b * σ, 'x'], [g * b * b, '']]), inner: sum([[1, 'x^2'], [2 * b * σ, 'x'], [b * b, '']]),
      abs: [g, 2 * g * b, g * b * b], src: [1, 2],
      tpl1: ['א', `(x^2 ${sg(σ)} `, 'ב', 'x + ', 'ג', ')'], ans1: [g, 2 * b, b * b], names1: ['גורם', 'מקדם של [[x]] בסוגריים', 'מספר בסוגריים'], neg: NEG,
      tpl2: [`${g}(x + `, 'א', ')^2'], ans2: [σ * b], hint2: SIGNED, final: `${g}${factor(σ * b)}^2` });
  }
  it.hint1 = PRINTED;
  return it;
}
export function make(r = Math.random, kind = 'D', key = 'f1') {
  let g, b, n = 1;
  if (r() < D2_SHARE) {
    do { g = ri(r, 2, 5); n = ri(r, 2, 3); b = ri(r, 1, 7); } while (gcd(n, b) !== 1 || g * b * b > 200);
    return build('D2', g, b, n, key);
  }
  if (kind === 'D') do { g = ri(r, 2, 7); b = ri(r, 2, 9); } while (g * b * b > 200);
  else { g = ri(r, 2, 5); b = ri(r, 1, 6); }
  return build(kind, g, b, n, key);
}
export const FIXED = [(key) => build('D', 2, 3, 1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['D', 'S+', 'S-'], [2, 1, 1]), make, 'f'), FIXED); }

/* step 2 */
export const rows2 = (it) => (it.kind === 'D' || it.kind === 'D2' ? [{ name: 'א' }, { name: 'ב' }] : [{ name: 'א' }]);
export function msg2(it, i, v, nums) {
  const { kind, b, n } = it;
  if (kind === 'D') {
    const [p, q] = nums;
    if (!Number.isInteger(p) || !Number.isInteger(q)) return 'מחפשים מספרים שלמים';
    if (p === q) return `ב-[[${it.inner}]] אין איבר עם [[x]]: אותו מספר, פעם עם פלוס ופעם עם מינוס`;
    if (p === -q) { const k = Math.abs(p); return `[[(x + ${k})(x - ${k}) = x^2 - ${k * k}]], לא [[${it.inner}]]`; }
    return `כפלו בחזרה: [[${factor(p)}${factor(q)}]] לא נותן [[${it.inner}]]`;
  }
  if (kind === 'D2') {
    if (!Number.isInteger(v) || v === 0) return POS;
    if (v < 0) return NOSIGN;
    if (i === 0) return `[[${v === 1 ? 'x * x' : `(${v}x)^2`} = ${term(v * v, 'x^2')}]] ולא [[${n * n}x^2]]`;
    return `[[${v}^2 = ${v * v}]] ולא [[${b * b}]]`;
  }
  if (!Number.isInteger(v) || v === 0) return 'כתבו מספר שלם, לא [[0]]';
  const mid = term(2 * b * it.σ, 'x');
  if (v === -it.σ * b) return `האיבר האמצעי [[${mid}]] ${it.σ < 0 ? 'שלילי, ולכן בסוגריים מספר שלילי' : 'חיובי, ולכן בסוגריים מספר חיובי'}`;
  return `[[${factor(v)}^2]] נותן באמצע [[${term(2 * v, 'x')}]], לא [[${mid}]]`;
}
export function check2(it, vals) {
  const f = (i, v, nums) => msg2(it, i, v, nums || []);
  if (it.kind === 'D') return pairBoxes(it.ans2, vals, f, ['מספר הראשון', 'מספר השני']);
  return checkBoxes(it.ans2, plus(vals), (i, v) => f(i, v), it.kind === 'D2' ? ['מקדם של [[x]] בסוגריים', 'מספר בסוגריים'] : ['מספר בסוגריים']);
}
export const solved2 = (it) => `[[${it.g}(${it.inner}) = ${it.final}]]`;
export const lesson = (it) => `קודם גורם משותף: [[${it.g}(${it.inner})]], ואז נוסחה: [[${it.final}]]`;
