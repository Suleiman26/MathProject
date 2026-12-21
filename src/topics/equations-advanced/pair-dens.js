/* "שני מכנים" (qtypes ea-4-1-a), chapter "4 — לינארית עם מכנה", unit "שבר פשוט"; UI ./PairDens.jsx.
   Step 1 the smallest common denominator (typed), step 2 the whole solution in the site's shared EqBox.
   Families (bag 2 : 1 : 1), L = lcm ≤ 30, p, q 1..3 reduced, x whole ≠ 0, |x| ≤ 30:
     BOTH {px|a} + e = {qx|b};   COEF {px|a} ± {qx|b} = c (p or q ≥ 2);   TAIL {x|a} ± {x|b} + e = c.
   (ea-4-1-b keeps the plain {x|a} ± {x|b} = c; his {x|2} + {x|3} = 5 is dealt once among the first 8.)
   The pair's type is drawn first (DIV : COP : SHARE = 1 : 1 : 1), so "the product" and "the bigger one" are each right on
   33%; x = L (L is on the screen) on at most ~20%. The tool multiplies the terms itself: ea-4-1-b and ea-4-2-b train that.
   Pure logic. Tests: node --test src/topics/equations-advanced/pair-dens.test.mjs */
import { num, poly, term, signed } from '../new/core.js';
import { ri, nz, pick, bag, deckOf, withFixed, gcd, lcm, lcdPairs, LCD_TYPES, lcdMsg, oneX, tooPlain } from './more-kit.js';

export const TEXT = {
  title: 'שני מכנים', head: 'פתרו את המשוואה', label1: '1. המכנה המשותף', line1: 'מהו המכנה המשותף הקטן ביותר?', label2: '2. פותרים',
};
export const FAMS = ['BOTH', 'COEF', 'TAIL'];
export const PAIRS = lcdPairs(30);

/** v = { a, b, p, q, s, e, c }: BOTH uses e, COEF s and c, TAIL s, e and c */
function build(fam, v, key) {
  const { a, b, p, q, s = 1, e = 0, c = 0 } = v, L = lcm(a, b), P = (p * L) / a, Q = (q * L) / b;
  const both = fam === 'BOTH', x = both ? (-e * L) / (P - Q) : ((c - e) * L) / (P + s * Q);
  const f1 = `{${term(p, 'x')}|${a}}`, f2 = `{${term(q, 'x')}|${b}}`, op = s < 0 ? '-' : '+', tail = e ? ` ${signed(e)}` : '';
  const b1 = `${term(p, 'x')}/${a}`, b2 = `${term(q, 'x')}/${b}`, bt = e ? `${e < 0 ? '-' : '+'}${Math.abs(e)}` : '';
  return {
    key, fam, a, b, p, q, s, e, c, L, x, type: Math.max(a, b) === L ? 'DIV' : L === a * b ? 'COP' : 'SHARE',
    sig: `${fam}|${a}|${b}|${p}|${q}|${s}|${e}|${c}`,
    eq: both ? `${f1}${tail} = ${f2}` : `${f1} ${op} ${f2}${tail} = ${num(c)}`,
    box: both ? `${b1}${bt}=${b2}` : `${b1}${op}${b2}${bt}=${c}`,   // the string EqBox reads
    mult: both ? `${poly([P, e * L])} = ${term(Q, 'x')}` : `${term(P, 'x')} ${op} ${term(Q, 'x')}${e ? ` ${signed(e * L)}` : ''} = ${num(c * L)}`,
  };
}
export function make(r = Math.random, kind = 'COP|BOTH', key = 'p1') {
  const [type, fam] = kind.split('|'), ps = PAIRS.filter((p) => p.type === type);
  for (let t = 0; t < 4000; t++) {
    const w = pick(r, ps), [a, b] = r() < 0.5 ? [w.a, w.b] : [w.b, w.a], one = fam === 'TAIL';
    const p = one ? 1 : ri(r, 1, 3), q = one ? 1 : ri(r, 1, 3), s = fam === 'BOTH' ? 1 : pick(r, [1, -1]);
    if (gcd(p, a) > 1 || gcd(q, b) > 1 || (fam === 'COEF' && p === 1 && q === 1)) continue;
    if (fam === 'BOTH' ? p * b === q * a : p * b + s * q * a === 0) continue;
    const it = build(fam, { a, b, p, q, s, e: fam === 'COEF' ? 0 : nz(r, -9, 9), c: fam === 'BOTH' ? 0 : ri(r, 1, 12) }, key);
    if (!Number.isInteger(it.x) || it.x === 0 || Math.abs(it.x) > 30 || tooPlain(r, Math.abs(it.x), it.L)) continue;
    return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build('COEF', { a: 2, b: 3, p: 1, q: 1, s: 1, c: 5 }, key)];
export function makeDeck(r = Math.random) {
  const nt = bag(r, LCD_TYPES), nf = bag(r, FAMS, [2, 1, 1]);
  return withFixed(r, deckOf(r, () => `${nt()}|${nf()}`, make, 'p'), FIXED);
}

/* step 1 */
export const check1 = (it, vals) => oneX(it.L, vals, (v) => lcdMsg(v, [it.a, it.b]), 'מכנה המשותף');
export const solved1 = (it) => `המכנה המשותף הוא [[${it.L}]]`;
/* step 2: EqBox */
export const BOX = { cross: false };
export const ask2 = (it) => `כופלים את שני האגפים ב-[[${it.L}]] ופותרים:`;
export const xLine = (it) => `[[x = ${num(it.x)}]]`;
export const lesson = (it) => `כופלים ב-[[${it.L}]] ומקבלים [[${it.mult}]], ולכן ${xLine(it)}`;
