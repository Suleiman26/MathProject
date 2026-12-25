/* "טעות בנוסחה" (qtypes qs-4-1-c), chapter "4. נוסחת השורשים"; UI ./FormulaSlip.jsx.
   A student's solution with the root formula, four lines, exactly one wrong: 1 Δ with the numbers, 2 Δ worked out,
   3 x = {-b ± s|2a}, 4 the two solutions. Step 1 tap the wrong line, step 2 type the two right solutions.
   a ∈ {2, 4, 5}, |b| ≤ 13, |c| ≤ 15, no common factor, Δ > 0 a square, right and wrong solutions ≤ 2 decimals.
   Every line is the wrong one equally often (lineDeck). Kinds, with their weights inside the line:
     1  NOA 2    the a of 4ac left out                        CSIGN 1   c = -3 put in without its minus
     2  DSIGN 2  the sign of 4ac turned                       DROPC 1   4ac worked out without the c
     3  DIV2 3   divided by 2, not by 2a (his own mistake)    MINUSB 1  b instead of -b
     4  LAST     the numerator with the minus worked out wrong (see last())
   (Lines 1 and 2 need TWO square numbers under the root: 16, 6, 12 and 16 cards. DIV2 / MINUSB cards whose wrong pair shares a solution with the right one are left out.)
   Pure logic, no React. Tests: formula-slip.test.mjs */
import { num, poly, par, gcd, pick, solBoxes, X2, LINE_TEXT } from './qs-kit.js';
import { lineDeck } from '../../equations-advanced/more-kit.js';

export const TEXT = { title: 'טעות בנוסחה', ask2: 'פתרו נכון, וכתבו את שני הפתרונות' };
export const LINES = { 1: { NOA: 2, CSIGN: 1 }, 2: { DSIGN: 2, DROPC: 1 }, 3: { DIV2: 3, MINUSB: 1 }, 4: { LAST: 1 } };
const BAD = { NOA: 1, CSIGN: 1, DSIGN: 2, DROPC: 2, DIV2: 3, MINUSB: 3, LAST: 4 };

const r9 = (v) => Math.round(v * 1e9) / 1e9;
const ends2 = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-7;
const root = (D) => { const s = Math.sqrt(D); return D > 0 && Number.isInteger(s) ? s : null; };
const or = ([p, q]) => `[[x = ${num(p)}]] או [[x = ${num(q)}]]`;

/** what the student makes of the numerator -b - s (the right one is -b - s; null: no such slip):
    b > 0, s > b   -3 - 5 = -2   (subtracted instead of adding)
    b > 0, s < b   -5 - 3 = 8    ("minus and minus is plus")
    b < 0, s > -b   3 - 5 = 2    (the smaller from the bigger) */
export function last(b, s) {
  if (b > 0) return s > b ? b - s : b + s;
  return s > -b ? s + b : null;
}

function build(kind, a, b, c, key) {
  const D = b * b - 4 * a * c, s = root(D);
  if (s === null || gcd(gcd(a, b), c) !== 1) return null;
  const roots = [r9((-b + s) / (2 * a)), r9((-b - s) / (2 * a))];
  // the student's own numbers: q = what is subtracted from b², t = its root, m = the number before ±, d = the denominator
  if (kind === 'CSIGN' && c > 0) return null;
  const q = kind === 'NOA' ? 4 * c : kind === 'CSIGN' ? -4 * a * c : kind === 'DROPC' ? 4 * a : 4 * a * c, D2 = kind === 'DSIGN' ? b * b + q : b * b - q, t = root(D2);
  if (t === null) return null;
  const m = kind === 'MINUSB' ? b : -b, d = kind === 'DIV2' ? 2 : 2 * a, low = kind === 'LAST' ? last(b, s) : m - t;
  if (low === null) return null;
  const wrong = [r9((m + t) / d), r9(low / d)];
  if (![...roots, ...wrong].every(ends2)) return null;
  if (kind !== 'LAST' && wrong.some((x) => roots.includes(x))) return null;
  const minus = kind === 'DSIGN' ? q < 0 : q > 0;
  return {
    key, kind, a, b, c, D, s, roots, wrong, bad: BAD[kind], sig: `${a}|${b}|${c}`, eq: `${poly([a, b, c])} = 0`,
    lines: [
      `Δ = ${b * b} - 4${kind === 'NOA' ? '' : `*${a}`}*${par(kind === 'CSIGN' ? -c : c)}`,
      `Δ = ${b * b} ${minus ? '-' : '+'} ${Math.abs(q)} = ${D2}`,
      `x = {${num(m)} ± ${t}|${d}}`,
      or(wrong),
    ],
    why: {
      DIV2: 'מחלקים ב-[[2a]], לא ב-[[2]]',
      MINUSB: 'לפני [[±]] כותבים [[-b]], ולא את [[b]] עצמו',
      LAST: `החישוב של [[${num(m)} - ${t}]] לא נכון`,
      NOA: 'בנוסחה כתוב [[4ac]], וכאן ה-[[a]] חסר',
      CSIGN: 'כאן [[c]] שלילי, ובהצבה המינוס שלו נשכח',
      DROPC: 'במכפלה [[4ac]] שכחו לכפול ב-[[c]]',
      DSIGN: c < 0 ? 'כאן [[c]] שלילי, ולכן מחסרים מספר שלילי' : 'מחסרים את [[4ac]], לא מוסיפים',
    }[kind],
  };
}
/** every card of a kind (small enough to list) */
export function pool(kind) {
  const out = [];
  for (const a of [2, 4, 5]) for (let b = -13; b <= 13; b++) for (let c = -15; c <= 15; c++) if (b && c) { const it = build(kind, a, b, c, ''); if (it) out.push([a, b, c]); }
  return out;
}
const pools = {};
export function make(r = Math.random, kind = 'DIV2', key = 'l1') { return build(kind, ...pick(r, pools[kind] || (pools[kind] = pool(kind))), key); }
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, make, 'l', { line: 3, card: (key) => build('DIV2', 2, 3, -2, key) });

/* step 2: the two right solutions, any order */
export const rows2 = X2;
export const leftAt = (it, x) => it.a * x * x + it.b * x + it.c;
const same = (p, q) => Math.abs(p - q) < 1e-9;
/** exactly the student's pair → "that is the result with the mistake" */
export const isWrongPair = (it, [p, q]) => (same(p, it.wrong[0]) && same(q, it.wrong[1])) || (same(p, it.wrong[1]) && same(q, it.wrong[0]));
export const check2 = (it, vals) => solBoxes(it.roots, vals, (x) => leftAt(it, x), 0, (i, v, nums) => (isWrongPair(it, nums) ? LINE_TEXT.same : null));
export const solved2 = (it) => or(it.roots);
export const rightX = (it) => `x = {${num(-it.b)} ± ${it.s}|${2 * it.a}}`;
export const lesson = (it) => `הדרך הנכונה: [[${rightX(it)}]], ולכן ${or(it.roots)}`;
