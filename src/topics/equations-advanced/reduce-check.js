/* "צמצום מותר או אסור?" (qtypes ea-3-1-b), chapter "3 — שברים אלגבריים", unit "תרגול"; UI ./ReduceCheck.jsx.
   A reduction someone wrote, {N|D} = A. Step 1: right or wrong (choice); step 2 (wrong ones only): what went wrong,
   three statements written about the thing that was crossed out (X), exactly one of them true:
     A  X is an addend, not a factor: the fraction cannot be reduced      (true ⇔ X does not divide N)
     B  X divides the whole numerator, but only part of it was divided    (true ⇔ X | N and A = N with SOME terms ÷ X)
     C  X divides the whole numerator, but X was left instead of the other factor   (true ⇔ X | N and A = X)
   Kinds (bag, total 47): RIGHT 25 — R1 {x^2 + kx|x} = x + k (3), R2 {ax + ab|a} = x + b (6), R3 {x^3 + kx^2|x} =
   x^2 + kx (3), R4 {x^2 - b^2|x + b} = x - b (3), R5 {(x + p)(x + q) expanded|x + p} = x + q (3), R6 {(x + b)^2
   expanded|x + b} = x + b (4), R7 {kx + kb|x + b} = k (3); WRONG 22 — A1 {x + k|k} = x + 1 or x (6), A2 {x + a|x + b}
   = {a|b} (4; a ≠ b, gcd(a, |b|) = 1, Fable MUST/SHOULD), B1 {x^2 + kx|x} = x^2 + k (4), B2 {ax + ab|a} = x + ab (2),
   B3 = ax + b (2), C1 {x^2 - b^2|x - b} = x - b (2), C2 {(x + p)(x + q)|x + p} = x + p (2; p ≠ ±q, Fable MUST).
   a, k ∈ 2..9, b, p, q ∈ ±1..9, never 0. Shortcuts (test): blind "נכון" 53%, "the denominator is a number → wrong"
   62.5%, "x² in the answer" 57%, "answer = denominator" 50%, "answer is a number or a fraction" 57%.
   Sulaiman's own cards {x^2 + 3x|x} = x^2 + 3 and {x + 6|6} = x + 1 are dealt once among the first 8.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/reduce-check.test.mjs */
import { poly, factor } from '../new/core.js';
import { ri, nz, gcd, bag, deckOf, withFixed, valAt, mulPoly, ratStr } from './more-kit.js';

export const TEXT = {
  title: 'צמצום מותר או אסור?', head: 'כך צמצמו את השבר:', ask1: 'האם הצמצום נכון (בתחום ההגדרה)?',
  label1: '1. נכון או שגוי?', label2: '2. מה הטעות?',
};
export const OPTS1 = [{ key: 'ok', text: 'הצמצום נכון' }, { key: 'bad', text: 'הצמצום שגוי' }];
export const KINDS = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'A1', 'A2', 'B1', 'B2', 'B3', 'C1', 'C2'];
export const WEIGHTS = [3, 6, 3, 3, 3, 4, 3, 6, 4, 4, 2, 2, 2, 2];

const lin = (b) => factor(b).slice(1, -1); // "x + 3"
/** o: { N, D (coefs), A (coefs) | Af ([n, d]), X (text), Xc (coefs), fac (the numerator factored, text), right (text) } */
function build(kind, o, key) {
  const it = { key, kind, ...o };
  it.good = kind[0] === 'R';
  it.Ntxt = poly(o.N); it.Dtxt = poly(o.D);
  it.Atxt = o.Af ? ratStr(o.Af[0], o.Af[1]) : poly(o.A);
  it.frac = `{${it.Ntxt}|${it.Dtxt}}`;
  it.line = `${it.frac} = ${it.Atxt}`;
  it.cls = it.good ? null : kind[0];
  it.sig = `${kind}|${it.line}`;
  return it;
}
function draw(r, kind) {
  const a = ri(r, 2, 9), k = ri(r, 2, 9), b = nz(r, -9, 9);
  if (kind === 'R1' || kind === 'B1') return { N: [1, k, 0], D: [1, 0], A: kind === 'R1' ? [1, k] : [1, 0, k], X: 'x', Xc: [1, 0], fac: `x${factor(k)}`, right: lin(k) };
  if (kind === 'R2' || kind === 'B2' || kind === 'B3') {
    const A = { R2: [1, b], B2: [1, a * b], B3: [a, b] }[kind];
    return { N: [a, a * b], D: [a], A, X: String(a), Xc: [a], fac: `${a}${factor(b)}`, right: lin(b) };
  }
  if (kind === 'R3') return { N: [1, k, 0, 0], D: [1, 0], A: [1, k, 0], X: 'x', Xc: [1, 0], fac: `x(${poly([1, k, 0])})`, right: poly([1, k, 0]) };
  if (kind === 'R4') return { N: [1, 0, -b * b], D: [1, b], A: [1, -b], X: lin(b), Xc: [1, b], fac: `${factor(b)}${factor(-b)}`, right: lin(-b) };
  if (kind === 'C1') return { N: [1, 0, -b * b], D: [1, -b], A: [1, -b], X: lin(-b), Xc: [1, -b], fac: `${factor(-b)}${factor(b)}`, right: lin(b) };
  if (kind === 'R5' || kind === 'C2') {
    const p = nz(r, -9, 9), q = nz(r, -9, 9, [p, -p]);
    return { N: mulPoly([1, p], [1, q]), D: [1, p], A: kind === 'R5' ? [1, q] : [1, p], X: lin(p), Xc: [1, p], fac: `${factor(p)}${factor(q)}`, right: lin(q) };
  }
  if (kind === 'R6') return { N: mulPoly([1, b], [1, b]), D: [1, b], A: [1, b], X: lin(b), Xc: [1, b], fac: `${factor(b)}${factor(b)}`, right: lin(b) };
  if (kind === 'R7') return { N: [k, k * b], D: [1, b], A: [k], X: lin(b), Xc: [1, b], fac: `${k}${factor(b)}`, right: String(k) };
  if (kind === 'A1') return { N: [1, k], D: [k], A: r() < 0.5 ? [1, 1] : [1, 0], X: String(k), Xc: [k], right: null };
  // A2: a ≠ b and gcd(a, |b|) = 1 (else the "student's" answer {a|b} would be 1 or not reduced)
  let a2 = a, b2 = b;
  while (a2 === b2 || gcd(a2, Math.abs(b2)) !== 1) { a2 = ri(r, 2, 9); b2 = nz(r, -9, 9); }
  return { N: [1, a2], D: [1, b2], Af: [a2, b2], X: 'x', Xc: [1, 0], right: null };
}
export function make(r = Math.random, kind = 'R1', key = 'r1') { return build(kind, draw(r, kind), key); }
export const FIXED = [
  (key) => build('B1', { N: [1, 3, 0], D: [1, 0], A: [1, 0, 3], X: 'x', Xc: [1, 0], fac: 'x(x + 3)', right: 'x + 3' }, key),
  (key) => build('A1', { N: [1, 6], D: [6], A: [1, 1], X: '6', Xc: [6], right: null }, key),
];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'r'), FIXED); }

/** both sides at x as exact fractions: [n, d] */
export const leftAt = (it, x) => [valAt(it.N, x), valAt(it.D, x)];
export const rightAt = (it, x) => (it.Af ? [it.Af[0], it.Af[1]] : [valAt(it.A, x), 1]);
/** the first x in 2..12 where both sides are defined and differ, the left side whole if possible */
export function probe(it) {
  let first = null;
  for (let x = 2; x <= 12; x++) {
    const [n, d] = leftAt(it, x), [m, e] = rightAt(it, x);
    if (d === 0 || n * e === m * d) continue;
    if (n % d === 0) return x;
    if (first === null) first = x;
  }
  return first;
}
/* step 1 */
const factLine = (it) => `[[${it.Ntxt} = ${it.fac}]], ומצמצמים את הגורם [[${it.X}]]`;
export const why1 = (it) => (it.good ? factLine(it) : null);
export function wrong1(it) {
  if (it.good) return `הצמצום נכון: ${factLine(it)}`;
  const x = probe(it);
  const [n, d] = leftAt(it, x), [m, e] = rightAt(it, x);
  return `בהצבה של [[x = ${x}]] השבר שווה [[${ratStr(n, d)}]], אבל התשובה שווה [[${ratStr(m, e)}]]`;
}
/* step 2 (wrong reductions only) */
export const opts2 = (it) => [
  { key: 'A', text: `[[${it.X}]] הוא מחובר ולא גורם: את השבר אי אפשר לצמצם` },
  { key: 'B', text: `[[${it.X}]] הוא גורם של כל המונה, אבל חילקו בו רק חלק מהמונה` },
  { key: 'C', text: `[[${it.X}]] הוא גורם של כל המונה, אבל בתשובה נשאר [[${it.X}]] במקום הגורם השני` },
];
export function wrong2(it) {
  if (it.cls === 'A') return `[[${it.X}]] הוא מחובר במונה: אי אפשר לצמצם אותו`;
  if (it.cls === 'B') return `צריך לחלק ב-[[${it.X}]] את כל המונה: [[${it.frac} = ${it.right}]]`;
  return `[[{${it.fac}|${it.X}} = ${it.right}]]: נשאר הגורם השני`;
}
export const why2 = (it) => (it.cls === 'A' ? `את [[${it.frac}]] אי אפשר לצמצם` : `התוצאה הנכונה: [[${it.right}]]`);
export const lesson = (it) => {
  if (it.good) return `הצמצום נכון: [[${it.frac} = {${it.fac}|${it.X}}]], כלומר [[${it.Atxt}]]`;
  if (it.cls === 'A') return `מצמצמים רק גורם של כל המונה ושל כל המכנה. את [[${it.frac}]] אי אפשר לצמצם`;
  return `מצמצמים גורם של כל המונה: [[${it.frac} = {${it.fac}|${it.X}}]], כלומר [[${it.right}]]`;
};
