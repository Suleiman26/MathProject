/* The mixed practice of ch. 2 "פירוק לגורמים" (fixes board #177, Sulaiman 2026-12-12: "in the mixed one, only factoring").
   Every exercise is one of the chapter's three kinds: common factor, trinomial, short-multiplication formula.
   Step 1: which method fits. Step 2: write the whole factorisation.
   The expressions come from the generators the other sub-chapters already use (common / trinomial from
   new/chapters/algebra/factoring.js, makeFactoring from Topic.jsx), so the maths is the same.
   Answers are compared by value, never as text: any order, x² or x^2, (x + 3)(x + 3) or (x + 3)².
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/mix-factor.test.mjs */
import { commonSub, trinomialSub } from '../new/chapters/algebra/factoring.js';
import { gcd, makeR, poly, sum, factor } from '../new/core.js';

export const METHODS = [
  { k: 'common', label: 'גורם משותף' },
  { k: 'trinomial', label: 'טרינום' },
  { k: 'formula', label: 'כפל מקוצר' },
];
const pretty = (s) => s.replace(/\^2/g, '²').replace(/-/g, '−');
/** [x², x, number] → "6x² − 9x" */
export const exprText = (c) => pretty(poly(c));

/* keep drawing until the numbers suit the level (the generators themselves have no levels) */
function draw(make, ok) {
  let v;
  for (let i = 0; i < 400; i++) { v = make(); if (ok(v)) return v; }
  return v;
}

/** kind: 'common' | 'trinomial' | 'formula'; makeFormula = the topic's makeFactoring(level) */
export function makeMix(level, kind, makeFormula, rand = Math.random) {
  const R = makeR(rand);
  if (kind === 'common') {
    const { E, withX } = draw(() => commonSub.gens[0].make(R).data, (d) => (level === 1 ? !d.withX : d.withX && (level === 2 ? d.E[0] <= 24 : d.E[0] > 12)));
    const g = gcd(E[0], E[1]);
    const inner = `(${sum([[E[0] / g, 'x'], [E[1] / g, '']])})`;
    return { kind, c: withX ? [E[0], E[1], 0] : [0, E[0], E[1]], g, withX, answer: pretty(`${g}${withX ? 'x' : ''}${inner}`) };
  }
  if (kind === 'trinomial') {
    const d = draw(() => trinomialSub.gens[0].make(R), (q) => {
      const [, s, c] = q.data.coefs;
      return level === 1 ? s > 0 && c > 0 && c <= 36 : level === 2 ? Math.abs(c) <= 36 && !(s > 0 && c > 0) : Math.abs(c) > 20;
    });
    const [p, q] = d.rows[0].parts.filter((x) => 'ans' in x).map((x) => x.ans);
    return { kind, c: d.data.coefs, p, q, answer: pretty(`${factor(p)}${factor(q)}`) };
  }
  const { type, n, b, expr } = makeFormula(level);
  const a = n === 1 ? 'x' : `${n}x`;
  return { kind: 'formula', type, n, b, c: [expr.x2, expr.x1, expr.x0],
    answer: type === 'diff_sq' ? `(${a} + ${b})(${a} − ${b})` : `(${a} ${type === 'sq_plus' ? '+' : '−'} ${b})²` };
}

/** The next kind: the three come one after the other in a shuffled round, so none is rare and no kind repeats */
export function nextKind(bag, last, rand = Math.random) {
  if (bag.length) return { kind: bag[0], bag: bag.slice(1) };
  const round = makeR(rand).shuffle(METHODS.map((m) => m.k));
  if (round[0] === last) round.push(round.shift());
  return { kind: round[0], bag: round.slice(1) };
}

/** Step 1. { ok, note? } | { ok: false, why }.  x² + 10x + 25 really is a trinomial too (5 and 5): accepted, with a note. */
export function checkMethod(ex, k) {
  if (k === ex.kind) return { ok: true };
  if (ex.kind === 'common') {
    return { ok: false, why: ex.withX ? 'קודם בודקים גורם משותף: בשני האיברים יש x.' : 'קודם בודקים גורם משותף: יש מספר גדול מ־1 שמחלק את שני האיברים.' };
  }
  if (k === 'common') return { ok: false, why: 'לאיברים כאן אין גורם משותף (חוץ מ־1).' };
  if (ex.kind === 'trinomial') return { ok: false, why: 'זה לא ריבוע של סוגריים ולא הפרש ריבועים: בדקו את האיבר האמצעי.' };
  if (ex.type === 'diff_sq') return { ok: false, why: 'בטרינום יש שלושה איברים, וכאן יש רק שניים.' };
  if (ex.n === 1) return { ok: true, note: 'נכון, אפשר לפרק גם כטרינום. כאן מתאימה גם נוסחת כפל מקוצר.' };
  return { ok: false, why: 'לפני x² יש מספר. בדקו: האיבר הראשון והאחרון הם ריבועים, ומה האיבר האמצעי?' };
}

/* ── reading a typed product ── polynomials are [number, x, x², …] */
const mul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const trim = (p) => { const r = p.slice(); while (r.length > 1 && r[r.length - 1] === 0) r.pop(); return r; };
const clean = (s) => String(s == null ? '' : s).replace(/[‎‏‪-‮⁦-⁩\s]/g, '').toLowerCase()
  .replace(/[−–—]/g, '-').replace(/[·×]/g, '*').replace(/\^2/g, '²').replace(/=0?$/, '');

/** "3x(x − 4)" → { factors: [[0,3],[-4,1]] } ; a sum outside brackets → { sum: true, value } ; unreadable → null */
export function readProduct(src) {
  const s = clean(src);
  if (!s || s.length > 60 || /[^0-9x²()+\-*]/.test(s)) return null;
  let i = 0, bad = false;
  const squared = (p) => { if (s[i] === '²') { i++; return [p, p]; } return [p]; };
  function product() {            // factors written next to each other (or with ·)
    const f = [];
    for (;;) {
      if (s[i] === '*') { if (!f.length) { bad = true; return f; } i++; if (!/[0-9x(]/.test(s[i] || '')) { bad = true; return f; } }
      const m = /^\d+/.exec(s.slice(i));
      if (m) { if (f.length && s[i - 1] === 'x') { bad = true; return f; } i += m[0].length; f.push(...squared([Number(m[0])])); }   // x2 is not a number times x
      else if (s[i] === 'x') { i++; f.push(...squared([0, 1])); }
      else if (s[i] === '(') {
        i++; const r = sumOf(); if (bad || s[i] !== ')') { bad = true; return f; }
        i++; f.push(...squared(r.value));
      } else return f;
    }
  }
  function sumOf() {
    let value = [0], n = 0, only = null;
    for (;;) {
      let sign = 1;
      if (s[i] === '+' || s[i] === '-') { sign = s[i] === '-' ? -1 : 1; i++; } else if (n) break;
      const f = product();
      if (bad || !f.length) { bad = true; break; }
      if (sign < 0) f.unshift([-1]);
      const v = f.reduce(mul, [1]);
      value = Array.from({ length: Math.max(value.length, v.length) }, (_, k) => (value[k] || 0) + (v[k] || 0));
      n++; only = f;
      if (s[i] !== '+' && s[i] !== '-') break;
    }
    return { value: trim(value), n, factors: only };
  }
  const r = sumOf();
  if (bad || i !== s.length) return null;
  return r.n > 1 ? { sum: true, value: r.value } : { factors: r.factors.map(trim), value: r.value };
}

/* can a bracket still be factored? (a number or an x in every term, or a product of two whole-number brackets) */
function unfinished(p) {
  if (p.length < 2) return false;
  if (p.filter(Boolean).length === 1) return false;     // 3x, x²
  if (p[0] === 0 || Math.abs(p.reduce((g, v) => (v ? gcd(g, v) : g), 0)) > 1) return true;
  if (p.length < 3) return false;
  const D = p[1] * p[1] - 4 * p[2] * p[0];
  return D >= 0 && Number.isInteger(Math.sqrt(D));
}

/** Step 2 → { code: 'ok' | 'empty' | 'syntax' | 'open' | 'partial' | 'value', opened? }
    syntax / empty / open are notes (not mistakes); opened = what the typed brackets give when opened. */
export function checkFactored(src, ex) {
  if (!clean(src)) return { code: 'empty' };
  const r = readProduct(src);
  if (!r) return { code: 'syntax' };
  const want = trim([ex.c[2], ex.c[1], ex.c[0]]);
  const equal = want.length === r.value.length && want.every((v, k) => v === r.value[k]);
  if (!equal) return { code: 'value', opened: r.value.length <= 3 ? exprText([r.value[2] || 0, r.value[1] || 0, r.value[0] || 0]) : '' };
  if (r.sum || !r.factors.some((p) => p.filter(Boolean).length > 1)) return { code: 'open' };
  if (r.factors.length === 1) return { code: 'open' };    // the same expression inside one pair of brackets
  return { code: r.factors.some(unfinished) ? 'partial' : 'ok' };
}

/** the solution, line by line (shown on request after three mistakes) */
export function solution(ex) {
  if (ex.kind === 'common') return [`הגורם המשותף הגדול ביותר: ⁦${ex.g}${ex.withX ? 'x' : ''}⁩`];
  if (ex.kind === 'trinomial') {
    const n = (v) => pretty(String(v));
    return [`מכפלה ⁦${n(ex.c[2])}⁩ וסכום ⁦${n(ex.c[1])}⁩: המספרים הם ⁦${n(ex.p)}⁩ ו־⁦${n(ex.q)}⁩`];
  }
  const f = { sq_plus: 'a² + 2ab + b²', sq_minus: 'a² − 2ab + b²', diff_sq: 'a² − b²' }[ex.type];
  return [`הנוסחה: ⁦${f}⁩ , כאשר ⁦a = ${ex.n === 1 ? 'x' : `${ex.n}x`}⁩ ו־⁦b = ${ex.b}⁩`];
}
