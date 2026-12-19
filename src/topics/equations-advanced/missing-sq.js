/* "מה חסר בריבוע?" (qtypes ea-1-1-a), chapter "2 — פירוק לגורמים", unit "פירוק בעזרת כפל מקוצר". An expanded square
   = (bracket)², some numbers missing; signs are printed (σ = + or −, half each), so the boxes take numbers without a sign.
   Kinds (bag A 4 : B 4 : C 2):
     A  x² ± 2b·x + א = (x ± ב)²          → b², b        (b ∈ 2..9)
     B  n²x² ± אx + b² = (nx ± b)²         → 2nb           (n = 1 in half, else n ∈ 2..3; b ∈ 1..9, gcd(n, b) = 1)
     C  אx² ± 2nb·x + b² = (בx ± b)²       → n², n        (n ∈ 2..4, b ∈ 1..7, gcd(n, b) = 1)
   Every template has one solution only (the middle fixes the bracket number). Messages by the box's ROLE, computed
   with the card's own sign. Sulaiman's own cards (x² + 10x + ? = (x + ?)², 4x² − ?x + 9 = (2x − 3)²) are dealt once
   among the first 8.
   Pure logic, no React. UI: ./MissingSq.jsx. Tests: node --test src/topics/equations-advanced/missing-sq.test.mjs */
import { num, term } from '../new/core.js';
import { ri, gcd, bag, deckOf, withFixed, plus, noStop, NOSIGN } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = { title: 'מה חסר בריבוע?', label: 'משלימים את המספרים', head: 'השלימו את המספרים החסרים' };
export const KC_WEIGHT = 2; // kind C (the x² coefficient is missing; beyond Sulaiman's two examples): 2 of 10 cards

const sg = (σ) => (σ < 0 ? '-' : '+');
function build(kind, n, b, σ, key) {
  const nx = term(n, 'x'), mid = 2 * n * b;
  const it = { key, kind, n, b, σ, sig: `${kind}|${n}|${b}|${σ}` };
  if (kind === 'A') Object.assign(it, { parts: [`x^2 ${sg(σ)} ${mid}x + `, 'א', ` = (x ${sg(σ)} `, 'ב', ')^2'], ans: [b * b, b] });
  if (kind === 'B') Object.assign(it, { parts: [`${term(n * n, 'x^2')} ${sg(σ)} `, 'א', `x + ${b * b} = (${nx} ${sg(σ)} ${b})^2`], ans: [mid] });
  if (kind === 'C') Object.assign(it, { parts: ['א', `x^2 ${sg(σ)} ${mid}x + ${b * b} = (`, 'ב', `x ${sg(σ)} ${b})^2`], ans: [n * n, n] });
  it.letters = it.ans.length === 2 ? ['א', 'ב'] : ['א'];
  it.left = `${term(n * n, 'x^2')} ${sg(σ)} ${mid}x + ${b * b}`;
  it.right = `(${nx} ${sg(σ)} ${b})^2`;
  return it;
}
export function make(r = Math.random, kind = 'A', key = 's1') {
  const σ = r() < 0.5 ? 1 : -1;
  let n = 1, b;
  if (kind === 'A') b = ri(r, 2, 9);
  if (kind === 'B') {
    if (r() < 0.5) b = ri(r, 2, 9);
    else do { n = ri(r, 2, 3); b = ri(r, 1, 9); } while (gcd(n, b) !== 1);
  }
  if (kind === 'C') do { n = ri(r, 2, 4); b = ri(r, 1, 7); } while (gcd(n, b) !== 1);
  return build(kind, n, b, σ, key);
}
export const FIXED = [(key) => build('A', 1, 5, 1, key), (key) => build('B', 2, 3, -1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['A', 'B', 'C'], [4, 4, KC_WEIGHT]), make, 's'), FIXED); }

export const rows = (it) => it.letters.map((name) => ({ name }));
const sq = (k, b, σ) => `(${term(k, 'x')} ${sg(σ)} ${b})^2`;
export function msg(it, i, v) {
  const { kind, n, b, σ } = it;
  if (!Number.isInteger(v) || v === 0) return 'כתבו מספר שלם, גדול מ-[[0]]';
  if (v < 0) return NOSIGN;
  if (kind === 'A' && i === 1) return `[[${sq(1, v, σ)}]] נותן באמצע [[${term(2 * v * σ, 'x')}]], לא [[${term(2 * b * σ, 'x')}]]`;
  if (kind === 'A') return 'המספר החופשי הוא המספר שבסוגריים בריבוע';
  if (kind === 'B') {
    if (v === n * b) return `זו המכפלה של [[${term(n, 'x')}]] ו-[[${b}]], ובאיבר האמצעי היא מופיעה פעמיים`;
    return 'האיבר האמצעי: פעמיים המכפלה של שני האיברים שבסוגריים';
  }
  if (i === 1) return `[[${sq(v, b, σ)}]] נותן באמצע [[${term(2 * v * b * σ, 'x')}]], לא [[${term(2 * n * b * σ, 'x')}]]`;
  return 'המקדם של [[x^2]] הוא המקדם שבסוגריים בריבוע';
}
/** the boxes' names for the notes (empty / not a number), by their role (Fable 2026-12-19: not "בתיבה של התיבה ב") */
const NAMES = { A: ['מספר החופשי', 'מספר שבסוגריים'], B: ['מקדם של [[x]]'], C: ['מקדם של [[x^2]]', 'מקדם שבסוגריים'] };
export const check = (it, vals) => noStop(checkBoxes(it.ans, plus(vals), (i, v) => msg(it, i, v), NAMES[it.kind]));
export const solved = (it) => `[[${it.left} = ${it.right}]]`;
export function lesson(it) {
  const { n, b, σ } = it;
  const a = n === 1 ? 'x' : `${n}x`, aa = n === 1 ? 'x^2' : `(${n}x)^2`;
  return `[[${it.right}]] הוא [[${aa} ${sg(σ)} 2 * ${a} * ${b} + ${b}^2]], כלומר [[${it.left}]]`; // short math pieces: fits 320px
}
