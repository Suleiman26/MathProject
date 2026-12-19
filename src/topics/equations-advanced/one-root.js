/* "כמה פתרונות?" (qtypes ea-6-4-b "למה רק פתרון אחד?"), chapter "6 — הכל יחד", tab "פתרון עם פירוק"; UI ./OneRoot.jsx.
   x^2 − 2rx + r^2 = k: step 1 factor the left side as a square (Slots (x ∓ א)^2, the sign printed), step 2 how many
   solutions (choice, asked on the factored line; the reason is the `why`), step 3 the solutions (order-free "x =" rows;
   no step 3 when there are none).
   Kinds (bag ZERO 2 : POS 3 : NEG 2; Fable 2026-12-19 MUST: the calculator's equation mode answers k = 0 cards at once,
   so they are fewer than half), r ∈ ±1..9:
     ZERO k = 0 → one solution r (Sulaiman's case)   POS k = t², t ∈ 1..9 → r ± t (a solution 0 is allowed)
     NEG k ∈ −1..−25 → none.
   Sulaiman's own card x^2 − 10x + 25 = 0 is dealt once among the first 8.
   Shortcuts (test): step 2 by the sign of the right side 100% = the rule itself (a square is ≥ 0, and 0 only once);
   blind "פתרון אחד" 29%. Step 3 on ZERO = step 1's box with the sign of the bracket flipped (a real step).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/one-root.test.mjs */
import { num, poly } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, plus, noStop, sqStr, NOSIGN, POS_WHOLE, SQ_NEVER_NEG, rootBoxes } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = {
  title: 'כמה פתרונות?', head: 'פתרו את המשוואה',
  label1: '1. מפרקים', line1: 'כותבים את אגף שמאל כריבוע:', label2: '2. כמה פתרונות?', label3: '3. הפתרונות',
};
export const KINDS = ['ZERO', 'POS', 'NEG'];
export const WEIGHTS = [2, 3, 2];
export const OPTS2 = [{ key: 0, text: 'אין פתרון' }, { key: 1, text: 'פתרון אחד' }, { key: 2, text: 'שני פתרונות' }];

function build(r, k, key) {
  const t = k > 0 ? Math.round(Math.sqrt(k)) : 0;
  const roots = k === 0 ? [r] : k > 0 ? [r - t, r + t] : [];
  return {
    key, r, k, t, roots, count: roots.length, kind: k === 0 ? 'ZERO' : k > 0 ? 'POS' : 'NEG', sig: `${r}|${k}`,
    left: poly([1, -2 * r, r * r]),
    sq: sqStr(-r),                 // (x - 5)^2
    eq: `${poly([1, -2 * r, r * r])} = ${num(k)}`,
  };
}
export function make(rnd = Math.random, kind = 'ZERO', key = 'o1') {
  const r = nz(rnd, -9, 9);
  if (kind === 'ZERO') return build(r, 0, key);
  if (kind === 'POS') { const t = ri(rnd, 1, 9); return build(r, t * t, key); }
  return build(r, -ri(rnd, 1, 25), key);
}
export const FIXED = [(key) => build(5, 0, key)];
export function makeDeck(rnd = Math.random) { return withFixed(rnd, deckOf(rnd, bag(rnd, KINDS, WEIGHTS), make, 'o'), FIXED); }

/* step 1: x^2 − 10x + 25 = (x − א)^2 */
export const parts1 = (it) => [`(x ${it.r > 0 ? '-' : '+'} `, 'א', ')^2'];
export function msg1(it, v) {
  const R = Math.abs(it.r);
  if (!Number.isInteger(v) || v === 0) return POS_WHOLE;
  if (v < 0) return NOSIGN;
  if (v === 2 * R) return `האיבר האמצעי [[${num(-2 * it.r)}x]] הוא פעמיים המכפלה של [[x]] והמספר שבסוגריים`;
  if (v === it.r * it.r) return `[[${it.r * it.r}]] הוא המספר שבסוגריים בריבוע`;
  return it.r > 0 ? 'בדקו בפתיחה: [[(x - a)^2]] שווה [[x^2 - 2ax + a^2]]' : 'בדקו בפתיחה: [[(x + a)^2]] שווה [[x^2 + 2ax + a^2]]';
}
export const check1 = (it, vals) => noStop(checkBoxes([Math.abs(it.r)], plus(vals), (i, v) => msg1(it, v), ['מספר בסוגריים']));
export const solved1 = (it) => `[[${it.left} = ${it.sq}]]`;

/* step 2: how many solutions (on the factored line) */
export const ask2 = (it) => `כמה פתרונות יש ל-[[${it.sq} = ${num(it.k)}]]?`;
export function why2(it) {
  if (it.kind === 'ZERO') return 'ריבוע שווה [[0]] רק כשהבסיס שלו [[0]], ולכן יש פתרון אחד';
  if (it.kind === 'POS') return `יש שני מספרים שהריבוע שלהם [[${it.k}]]: אחד חיובי ואחד שלילי`;
  return `${SQ_NEVER_NEG}, ולכן אין פתרון`;
}
export function wrong2(it, said) {
  if (it.kind === 'ZERO') return said === 2 ? 'רק מספר אחד בריבוע שווה [[0]], והוא [[0]] עצמו' : `יש [[x]] שבו הבסיס [[${it.sq.slice(1, -3)}]] שווה [[0]]`;
  if (it.kind === 'POS') return why2(it);
  return `${SQ_NEVER_NEG}, ו-[[${num(it.k)}]] שלילי`;
}

/* step 3: the solutions (order-free) */
export const rows3 = (it) => it.roots.map(() => ({ name: 'x =' }));
const names3 = (it) => (it.count === 1 ? ['פתרון'] : ['פתרון הראשון', 'פתרון השני']);
export const valueAt = (it, x) => (x - it.r) ** 2;
export const check3 = (it, vals) => rootBoxes(it.roots, vals, (x) => valueAt(it, x), it.k, names3(it));
export const solved3 = (it) => it.roots.map((v) => `[[x = ${num(v)}]]`).join(' או ');

export function lesson(it) {
  const f = `[[${it.left} = ${it.sq}]]`;
  if (it.kind === 'ZERO') return `${f}, ו-[[${it.sq} = 0]] רק כאשר [[x = ${num(it.r)}]]: פתרון אחד`;
  if (it.kind === 'POS') {
    const b = it.sq.slice(1, -3); // x - 5
    return `${f}, ולכן [[${b} = ${it.t}]] או [[${b} = -${it.t}]], כלומר [[x = ${num(it.r + it.t)}]] או [[x = ${num(it.r - it.t)}]]`;
  }
  return `${f}, ו-[[${it.sq}]] לא יכול להיות שלילי: אין פתרון`;
}
