/* "הגורם הגדול ביותר" (qtypes ea-2-1-c), chapter "2 — פירוק לגורמים", group "הוצאת גורם משותף". Ax² + Bx with
   A = gp, B = gq, g ∈ {4, 6, 8, 9, 10, 12}, p ∈ 2..6, q ∈ ±1..7, gcd(p, q) = 1. Four TRUE factorings, shuffled:
   gx(px + q) (the full one); g(px² + qx) (the "biggest number" decoy, x left inside); dx(…) with 1 < d < g;
   and x(…) or d'(…) with 1 < d' < g. One choice step; the message names what is still common in the bracket.
   Pure logic, no React. UI: ./BiggestFactor.jsx. Tests: node --test src/topics/equations-advanced/biggest-factor.test.mjs */
import { sum, term, num } from '../new/core.js';
import { ri, nz, gcd, pick, shuffle, deckOf } from './more-kit.js';

export const TEXT = { title: 'הגורם הגדול ביותר', label: 'איזה פירוק מלא?', ask: 'באיזה מהם הוצא הגורם המשותף הגדול ביותר?' };
export const GS = [4, 6, 8, 9, 10, 12];
const divs = (g) => { const out = []; for (let d = 2; d < g; d++) if (g % d === 0) out.push(d); return out; };

/** an option: outside c (number), ox (x outside?), inside coefficients [i2, i1, i0] of x², x, 1 */
function opt(key, c, ox, inside) {
  const out = ox ? term(c, 'x') : num(c);
  const inn = sum([[inside[0], 'x^2'], [inside[1], 'x'], [inside[2], '']]);
  return { key, c, ox, inside, out, inn, text: `[[${out}(${inn})]]` };
}
export function make(r = Math.random, _k = 0, key = 'b1') {
  let p, q;
  const g = pick(r, GS);
  do { p = ri(r, 2, 6); q = nz(r, -7, 7); } while (gcd(p, q) !== 1);
  const A = g * p, B = g * q;
  const ds = divs(g);
  const d = pick(r, ds);
  const right = opt('right', g, true, [0, p, q]);
  const noX = opt('nox', g, false, [p, q, 0]);
  const dx = opt('dx', d, true, [0, (g / d) * p, (g / d) * q]);
  let third;
  if (r() < 0.5) third = opt('x', 1, true, [0, A, B]);
  else { const d2 = pick(r, ds); third = opt('dn', d2, false, [(g / d2) * p, (g / d2) * q, 0]); }
  const opts = shuffle(r, [right, noX, dx, third]);
  return { key, g, p, q, A, B, d, expr: sum([[A, 'x^2'], [B, 'x']]), opts, sig: `${g}|${p}|${q}` };
}
export function makeDeck(r = Math.random) { return deckOf(r, () => 0, make, 'b'); }

export const head = (it) => `לפניכם ארבעה פירוקים נכונים של [[${it.expr}]]`;
/** what is still common inside an option's bracket: "2", "x", "2x" ("" for the full one) */
export function leftover(o) {
  const nz2 = o.inside.filter((v) => v !== 0);
  const n = nz2.reduce((a, v) => gcd(a, v), 0);
  const xIn = o.inside[2] === 0;                       // every term inside has an x
  return n === 1 ? (xIn ? 'x' : '') : xIn ? term(n, 'x') : num(n);
}
export function wrong(it, said) {
  const o = it.opts.find((x) => x.key === said);
  const lo = leftover(o);
  if (lo === 'x') return `גם זה פירוק נכון, אבל בסוגריים [[(${o.inn})]] עוד יש [[x]] בשני האיברים`;
  return `גם זה פירוק נכון, אבל בסוגריים [[(${o.inn})]] עוד אפשר להוציא [[${lo}]]`;
}
export const why = (it) => { const o = it.opts.find((x) => x.key === 'right'); return `ב-[[${o.out}(${o.inn})]] בסוגריים כבר אין גורם משותף`; };
export const lesson = () => 'כל הפירוקים שווים בערכם. פירוק מלא הוא זה עם הגורם המשותף הגדול ביותר';
