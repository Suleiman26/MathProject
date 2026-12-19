/* "באיזו שיטה מפרקים?" (qtypes ea-2-3-a), chapter "2 — פירוק לגורמים", unit "איזו שיטה מתאימה?". One card = 3
   expressions, 3 choice steps (one tap each): גורם משותף / טרינום / לא מתפרק במספרים שלמים. Each expression is drawn
   on its own from ONE bag of pools over the whole deck (so a card is not "one of each": step 3 is not found by
   elimination). Pools (weight of 35):
     TRI    x² + sx + c = (x + m)(x + n), m, n ∈ ±1..9, m ≠ ±n                          6   → טרינום
     NONE3  x² + sx + c, no whole pair, sized like TRI: c = m·n (m, n ∈ ±1..9), s = m + n ± 1 or ± 2   6 → לא מתפרק
     NONE2a x² + c (c ∈ 2..20)   NONE2b px + q (p ≥ 2, gcd 1)                          1+2 → לא מתפרק
     NONE3n px² + sx + c, p ∈ 2..5, gcd(p, s, c) = 1, s² − 4pc not a square (Fable)    4   → לא מתפרק
     NONE2n px² ± q, p ∈ 2..5, q ∈ ±1..15, gcd 1, never 4x² − k² (Fable; one weight from NONE2a)  4 → לא מתפרק
     CF2a   gpx² + gqx (g ∈ 1..6; g = 1: x² + 5x)   CF2b gpx + gq (g ∈ 2..6)           2+2 → גורם משותף
     CF3    g(x² + sx + c), g ∈ 2..5, the inner does NOT split (cf is the only method)  4   → גורם משותף
     CFsq   g(px² + q), g ∈ 2..6, p ∈ 1..3, never g(x² − k²) (Fable)                    4   → גורם משותף
   No x² − b² and no perfect squares (not among his 3 options). Surface rules measured in the test (all ≤ 60%):
   x² coefficient ≥ 2 → גורם משותף; "ax² + number" → לא מתפרק; "ax² − number" → גורם משותף (the printed sign,
   Fable 2026-12-19); 3 terms; monic 3 terms; a big free number / x coefficient; blind לא מתפרק.
   "x in both of 2 terms → גורם משותף" stays 100%: that is the rule itself.
   Sulaiman's own card (5x² + 15x, x² + 7x + 10, x² + x + 4) is dealt once among the first 8.
   Pure logic, no React. UI: ./WhichMethod.jsx. Tests: node --test src/topics/equations-advanced/which-method.test.mjs */
import { num, sum, term } from '../new/core.js';
import { ri, nz, gcd, bag, withFixed } from './more-kit.js';
import { tri, fac } from './product-sum.js';

export const TEXT = { title: 'באיזו שיטה מפרקים?', head: 'באיזו שיטה מפרקים כל ביטוי?', labels: ['1. ביטוי ראשון', '2. ביטוי שני', '3. ביטוי שלישי'] };
export const OPTS = [{ key: 'cf', text: 'גורם משותף' }, { key: 'tri', text: 'טרינום' }, { key: 'none', text: 'לא מתפרק במספרים שלמים' }];
export const POOLS = ['TRI', 'NONE3', 'NONE2a', 'NONE2b', 'NONE3n', 'NONE2n', 'CF2a', 'CF2b', 'CF3', 'CFsq'];
export const WEIGHTS = [6, 6, 1, 2, 4, 4, 2, 2, 4, 4];
export const CLS = { TRI: 'tri', NONE3: 'none', NONE2a: 'none', NONE2b: 'none', NONE3n: 'none', NONE2n: 'none', CF2a: 'cf', CF2b: 'cf', CF3: 'cf', CFsq: 'cf' };

const isSq = (d) => d >= 0 && Number.isInteger(Math.sqrt(d));
/** x² + sx + c with no whole pair */
/** NONE3: sized like TRI (c = m·n, s next to m + n), so a big number never tells the class */
function noPairLikeTri(r) {
  for (;;) {
    const m = nz(r, -9, 9), n = nz(r, -9, 9), c = m * n, s = m + n + (r() < 0.5 ? -1 : 1) * ri(r, 1, 2);
    if (s !== 0 && !isSq(s * s - 4 * c)) return [s, c];
  }
}
function noPair(r, cmax) {
  let s, c;
  do { s = nz(r, -12, 12); c = nz(r, -cmax, cmax); } while (isSq(s * s - 4 * c));
  return [s, c];
}
export function build(pool, a, key) {
  const e = { key, pool, cls: CLS[pool], ...a };
  const { g, p, q, s, c, m, n } = a;
  switch (pool) {
    case 'TRI': Object.assign(e, { expr: tri(m + n, m * n), s: m + n, c: m * n, f: fac(m, n), terms: 3 }); break;
    case 'NONE3': Object.assign(e, { expr: tri(s, c), terms: 3 }); break;
    case 'NONE2a': Object.assign(e, { expr: `x^2 + ${c}`, terms: 2 }); break;
    case 'NONE2b': Object.assign(e, { expr: sum([[p, 'x'], [q, '']]), terms: 2 }); break;
    case 'NONE3n': Object.assign(e, { expr: sum([[p, 'x^2'], [s, 'x'], [c, '']]), terms: 3 }); break;
    case 'NONE2n': Object.assign(e, { expr: sum([[p, 'x^2'], [q, '']]), terms: 2 }); break;
    case 'CF2a': Object.assign(e, { expr: sum([[g * p, 'x^2'], [g * q, 'x']]), G: term(g, 'x'), f: `${term(g, 'x')}(${sum([[p, 'x'], [q, '']])})`, terms: 2 }); break;
    case 'CF2b': Object.assign(e, { expr: sum([[g * p, 'x'], [g * q, '']]), G: num(g), f: `${g}(${sum([[p, 'x'], [q, '']])})`, terms: 2 }); break;
    case 'CF3': Object.assign(e, { expr: sum([[g, 'x^2'], [g * s, 'x'], [g * c, '']]), G: num(g), f: `${g}(${tri(s, c)})`, terms: 3 }); break;
    case 'CFsq': Object.assign(e, { expr: sum([[g * p, 'x^2'], [g * q, '']]), G: num(g), f: `${g}(${sum([[p, 'x^2'], [q, '']])})`, terms: 2 }); break;
    default: break;
  }
  const lm = /^(\d*)x\^2/.exec(e.expr);
  e.lead = lm ? (lm[1] === '' ? 1 : Number(lm[1])) : 0; // the x² coefficient (0: no x²)
  e.sig = e.expr;
  return e;
}
export function makeExpr(r, pool, key) {
  let g, p, q, s, c, m, n;
  switch (pool) {
    case 'TRI': m = nz(r, -9, 9); n = nz(r, -9, 9, [m, -m]); return build(pool, { m, n }, key);
    case 'NONE3': [s, c] = noPairLikeTri(r); return build(pool, { s, c }, key);
    case 'NONE2a': return build(pool, { c: ri(r, 2, 20) }, key);
    case 'NONE2b': do { p = ri(r, 2, 9); q = nz(r, -9, 9); } while (gcd(p, q) !== 1); return build(pool, { p, q }, key);
    case 'NONE3n':
      do { p = ri(r, 2, 5); s = nz(r, -12, 12); c = nz(r, -15, 15); } while (gcd(gcd(p, s), c) !== 1 || isSq(s * s - 4 * p * c));
      return build(pool, { p, s, c }, key);
    case 'NONE2n': do { p = ri(r, 2, 5); q = nz(r, -15, 15); } while (gcd(p, q) !== 1 || (p === 4 && q < 0 && isSq(-q))); return build(pool, { p, q }, key);
    case 'CF2a': do { g = ri(r, 1, 6); p = ri(r, 1, 5); q = nz(r, -9, 9); } while (gcd(p, q) !== 1); return build(pool, { g, p, q }, key);
    case 'CF2b': do { g = ri(r, 2, 6); p = ri(r, 1, 5); q = nz(r, -9, 9); } while (gcd(p, q) !== 1); return build(pool, { g, p, q }, key);
    case 'CF3': g = ri(r, 2, 5); [s, c] = noPair(r, 20); return build(pool, { g, s, c }, key);
    default: // CFsq
      do { g = ri(r, 2, 6); p = ri(r, 1, 3); q = nz(r, -12, 12); } while (gcd(p, q) !== 1 || (p === 1 && q < 0 && isSq(-q)));
      return build(pool, { g, p, q }, key);
  }
}
let serial = 0;
export function makeDeck(r = Math.random) {
  const next = bag(r, POOLS, WEIGHTS);
  let last = '';
  const deck = () => {
    serial += 1;
    for (let t = 0; t < 30; t++) {
      const items = [];
      while (items.length < 3) { const e = makeExpr(r, next(), `w${serial}-${items.length}`); if (!items.some((x) => x.sig === e.sig)) items.push(e); }
      const sig = items.map((e) => e.sig).join('|');
      if (sig !== last || t === 29) { last = sig; return { key: `w${serial}`, items, sig }; }
    }
    return null;
  };
  return withFixed(r, deck, FIXED);
}
export const FIXED = [(key) => ({ key, sig: 'fixed', items: [build('CF2a', { g: 5, p: 1, q: 3 }, `${key}-0`), build('TRI', { m: 2, n: 5 }, `${key}-1`), build('NONE3', { s: 1, c: 4 }, `${key}-2`)] })];

const absl = (v) => num(Math.abs(v));
const noCommonMonic = (e) => `המקדם של [[x^2]] הוא [[1]], וב-[[${absl(e.c)}]] אין [[x]]: אין גורם משותף`; // the number as printed, no "ב-−5"
const noPairLine = (e) => `אין שני מספרים שלמים שהמכפלה שלהם [[${num(e.c)}]] והסכום שלהם [[${num(e.s)}]]`;
function noCommon(e) {
  if (e.pool === 'NONE3' || e.pool === 'NONE2a') return noCommonMonic(e);
  if (e.pool === 'NONE3n') return `ל-[[${absl(e.p)}]], [[${absl(e.s)}]] ו-[[${absl(e.c)}]] אין מחלק משותף גדול מ-[[1]], וב-[[${absl(e.c)}]] אין [[x]]`;
  return `ל-[[${absl(e.p)}]] ול-[[${absl(e.q)}]] אין מחלק משותף גדול מ-[[1]], וב-[[${absl(e.q)}]] אין [[x]]`; // NONE2b, NONE2n
}
const cfLine = (e) => `לכל האיברים יש גורם משותף, [[${e.G}]]: מוציאים אותו${e.pool === 'CF3' ? ', ומה שנשאר בסוגריים לא מתפרק' : ''}`;
/** the message for a wrong tap: right class × said */
export function wrong(e, said) {
  if (e.cls === 'cf') return said === 'tri' ? cfLine(e) : `הביטוי מתפרק: [[${e.f}]]`; // short math: fits 320px in WebKit
  if (e.cls === 'tri') return said === 'cf' ? noCommonMonic(e) : `הביטוי מתפרק: [[${e.f}]]`;
  if (said === 'cf') return noCommon(e);
  if (e.pool === 'NONE3') return noPairLine(e);
  if (e.terms === 2) return 'טרינום הוא ביטוי עם שלושה איברים, וכאן יש שניים';
  return 'אין גורם משותף, והביטוי לא מתפרק במספרים שלמים';
}
export function why(e) {
  if (e.cls === 'cf') return `מוציאים את [[${e.G}]]: [[${e.f}]]${e.pool === 'CF3' ? ', ומה שנשאר בסוגריים לא מתפרק' : ''}`;
  if (e.cls === 'tri') return `מתפרק לשני סוגריים: [[${e.f}]]`;
  if (e.pool === 'NONE3') return noPairLine(e);
  if (e.terms === 2) return 'אין גורם משותף, ויש רק שני איברים: זה לא טרינום';
  return 'אין גורם משותף, והביטוי לא מתפרק במספרים שלמים';
}
export const lesson = () => 'קודם בודקים גורם משותף, אחר כך טרינום, ולפעמים הביטוי לא מתפרק במספרים שלמים';
