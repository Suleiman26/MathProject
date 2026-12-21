/* "שני ערכים אסורים" (qtypes ea-4-3-c), chapter "4 — לינארית עם מכנה", unit "נעלם במכנה"; UI ./TwoForbidden.jsx.
   {a|x + p} = {b|x + q}, p ≠ q ∈ ±1..6. Step 1 the two forbidden values (two boxes, any order), step 2 the solution in the
   site's shared EqBox (× the common denominator, its own chips).
   Kinds (bag ONE 4 : NONE 1): ONE a, b 1..9 with no common factor, x whole ≠ 0, |x| ≤ 12; NONE a = b: no solution, EqBox
   itself asks "אין פתרון / אינסוף פתרונות". The solution is never a forbidden value (x = -p would need p = q), so there is
   no "accepted or rejected?" step: its answer would always be the same; the closing line says it.
   His own card {3|x - 1} = {5|x + 3} is dealt once among the first 8. "Equal numerators → none" is the maths itself.
   Pure logic. Tests: node --test src/topics/equations-advanced/two-forbidden.test.mjs */
import { num, factor } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, gcd, lin, boxLin, kLin, pairBoxes, noStop } from './more-kit.js';

export const TEXT = {
  title: 'שני ערכים אסורים', head: 'פתרו את המשוואה',
  label1: '1. ערכים אסורים', line1: 'אילו שני ערכים של [[x]] מאפסים מכנה?', label2: '2. פותרים', ask2: 'כופלים במכנה המשותף ופותרים:',
  none: 'אין פתרון', twice: 'את אותו ערך כתבתם פעמיים',
};
export const KINDS = ['ONE', 'NONE'];

function build(a, b, p, q, key) {
  const none = a === b;
  return {
    key, kind: none ? 'NONE' : 'ONE', a, b, p, q, out: [-p, -q], x: none ? null : (b * p - a * q) / (a - b), sig: `${a}|${b}|${p}|${q}`,
    eq: `{${a}|${lin(p)}} = {${b}|${lin(q)}}`, box: `${a}/${boxLin(p)}=${b}/${boxLin(q)}`,
    lcd: `${factor(p)}${factor(q)}`, mult: `${kLin(a, q, true)} = ${kLin(b, p, true)}`,
  };
}
export function make(r = Math.random, kind = 'ONE', key = 'f1') {
  for (let t = 0; t < 3000; t++) {
    const p = nz(r, -6, 6), q = nz(r, -6, 6, [p]), a = ri(r, 1, 9);
    if (p === q) continue;
    if (kind === 'NONE') return build(a, a, p, q, key);
    const b = ri(r, 1, 9), x = (b * p - a * q) / (a - b);
    if (a === b || gcd(a, b) > 1 || !Number.isInteger(x) || x === 0 || Math.abs(x) > 12) continue;
    return build(a, b, p, q, key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(3, 5, -1, 3, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, [4, 1]), make, 'f'), FIXED); }

/* step 1 */
export function msg1(it, v) {
  if (it.out.includes(v)) return TEXT.twice;
  return `בהצבה של [[x = ${num(v)}]] המכנים שווים [[${num(v + it.p)}]] ו-[[${num(v + it.q)}]], ואף אחד לא [[0]]`;
}
export const check1 = (it, vals) => noStop(pairBoxes(it.out, vals, (i, v) => msg1(it, v), ['ערך הראשון', 'ערך השני']));
export const solved1 = (it) => `[[x != ${num(it.out[0])}]] וגם [[x != ${num(it.out[1])}]]`;
/* step 2: EqBox */
export const BOX = { cross: false, domain: 'page' };
export const accept2 = (it) => (r) => (it.kind === 'NONE' ? r.kind === 'none' : r.kind === 'value' && r.value === it.x);
export const end2 = (it) => (it.kind === 'NONE' ? TEXT.none : `[[x = ${num(it.x)}]]`);
export const lesson = (it) => (it.kind === 'NONE'
  ? `המונים שווים והמכנים אף פעם לא שווים, ולכן גם השברים אף פעם לא שווים, ולמשוואה אין פתרון`
  : `כופלים ב-[[${it.lcd}]] ומקבלים [[${it.mult}]], ולכן [[x = ${num(it.x)}]], והוא לא אחד משני הערכים האסורים`);
