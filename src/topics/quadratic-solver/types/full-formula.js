/* "פתרון בנוסחה" (qtypes qs-4-1-a), chapter "4. נוסחת השורשים"; UI ./FullFormula.jsx.
   The whole root formula by hand: step 1 the three numbers of x = {-b ± √Δ | 2a}, step 2 how many solutions, step 3 the
   solutions (no step 3 when there are none). Kinds (bag 7):
     TWO 3   a ∈ {2, 4, 5}, Δ a square, at least one solution with one or two decimals. 2x^2 - 5x - 3 = 0
     ONE 2   a = 1 (x^2 - 6x + 9 = 0) or a = 4 (4x^2 - 4x + 1 = 0)
     NONE 2  a ∈ {1, 2, 4, 5}, Δ < 0 (no 3: TWO and ONE never have it). x^2 + 2x + 5 = 0
   Sulaiman's own three cards are dealt once among the first 8. Differs from qs-4-1-b (./how-many.js: only Δ and the
   count), whose Δ messages are reused here.
   Shortcuts: step 2 blind 3/7 = 43%. "Divided by 2 instead of 2a" fires when the typed number = a × a real solution and is
   not itself a solution (Fable 2026-12-21).
   Pure logic, no React. Tests: full-formula.test.mjs */
import { num, poly, gcd, bag, deckOf, withFixed, pick, nz, pm, plus, noStop, checkBoxes, readNum, slip, solBoxes, isFar, COUNT_OPTS, X2 } from './qs-kit.js';
import { slips1, abc } from './how-many.js';

export const TEXT = {
  title: 'פתרון בנוסחה', head: 'פתרו בעזרת נוסחת השורשים', label1: '1. מציבים בנוסחה', label2: '2. כמה פתרונות?', label3: '3. הפתרונות',
  line1: 'מחשבים את שלושת המספרים:', rule: 'x = {-b ± √(b^2 - 4ac)|2a}', blank: 'x = {? ± √(?)|?}',
  ask2: 'לפי המספר שמתחת לשורש, כמה פתרונות יש?',
};
export const OPTS2 = COUNT_OPTS;

const r9 = (v) => Math.round(v * 1e9) / 1e9; // -0.6, not -0.6000000000000001
function build(a, b, c, key) {
  const D = b * b - 4 * a * c, count = D < 0 ? 0 : D === 0 ? 1 : 2, s = Math.sqrt(Math.max(D, 0));
  const roots = count === 0 ? [] : count === 1 ? [0 - b / (2 * a)] : [r9((-b + s) / (2 * a)), r9((-b - s) / (2 * a))];
  return { key, a, b, c, D, s, count, roots, eq: `${poly([a, b, c])} = 0`, sig: `${a}|${b}|${c}` };
}
const ends2 = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
export function make(r = Math.random, kind = 'TWO', key = 'f1') {
  for (let t = 0; t < 9000; t++) {
    if (kind === 'ONE') {
      if (r() < 0.35) { const k = pm(r, 1, 9); return build(1, 2 * k, k * k, key); }
      const k = pick(r, [1, -1, 3, -3, 5, -5, 7, -7]);
      return build(4, 4 * k, k * k, key);
    }
    if (kind === 'NONE') {
      const it = build(pick(r, [1, 2, 4, 5]), nz(r, -9, 9), nz(r, -9, 9), key);
      if (it.count === 0 && gcd(gcd(it.a, it.b), it.c) === 1) return it;
      continue;
    }
    const it = build(pick(r, [2, 4, 5]), nz(r, -15, 15), nz(r, -12, 12), key);
    if (it.count !== 2 || !Number.isInteger(it.s) || gcd(gcd(it.a, it.b), it.c) !== 1) continue;
    if (it.roots.every(Number.isInteger) || !it.roots.every(ends2)) continue;
    return it;
  }
  return build(2, -5, -3, key);
}
export const FIXED = [(key) => build(1, -6, 9, key), (key) => build(1, 2, 5, key), (key) => build(2, -5, -3, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['TWO', 'ONE', 'NONE'], [3, 2, 2]), make, 'f'), FIXED); }

/* step 1 */
export const rows1 = [{ name: 'לפני ±' }, { name: 'מתחת לשורש' }, { name: 'המכנה' }];
const NAMES1 = ['מספר שלפני [[±]]', 'מספר שמתחת לשורש', 'מכנה'];
export function msgs1(it, [vp, vq, vr], ok) {
  const { a, b, D, s } = it, out = [];
  if (!ok[0]) out.push(vp === b ? 'לפני [[b]] בנוסחה יש מינוס' : `לפני [[±]] כותבים [[-b]], וכאן [[b = ${num(b)}]]`);
  if (!ok[1]) out.push(slip([...slips1(it), ...(D > 1 && Number.isInteger(s) ? [[s, 'מתחת לשורש כותבים את [[b^2 - 4ac]] עצמו']] : [])], vq, abc(it)));
  if (!ok[2]) out.push(slip([[2, 'מחלקים ב-[[2a]], לא ב-[[2]]'], [a, 'מחלקים ב-[[2a]], לא ב-[[a]]']], vr, `במכנה כותבים [[2a]], וכאן [[a = ${a}]]`));
  return out;
}
export function check1(it, vals) {
  const vs = plus(vals), res = noStop(checkBoxes([-it.b, it.D, 2 * it.a], vs, () => '', NAMES1));
  if (!res.ok || res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: msgs1(it, vs.map(readNum), res.ok) };
}
export const solved1 = (it) => `x = {${num(-it.b)} ± √(${num(it.D)})|${2 * it.a}}`;

/* step 2 */
export function why2(it) {
  if (it.count === 0) return 'המספר שמתחת לשורש שלילי, ואי אפשר להוציא ממנו שורש';
  if (it.count === 1) return 'מתחת לשורש כתוב [[0]], ולכן [[±]] לא משנה דבר';
  return 'המספר שמתחת לשורש חיובי, ולכן מחשבים פעם עם [[+]] ופעם עם [[-]]';
}

/* step 3 */
export const rows3 = (it) => X2.slice(0, it.count);
export const leftAt = (it, x) => it.a * x * x + it.b * x + it.c;
const same = (p, q) => Math.abs(p - q) < 1e-9;
export function extra3(it, v) {
  const { a, roots } = it;
  if (isFar(v) || roots.some((x) => same(x, v))) return null;
  const hit = (f) => roots.some((x) => same(f(x), v));
  return slip([
    ...(a !== 1 && hit((x) => a * x) ? [[v, 'חילקתם ב-[[2]] במקום ב-[[2a]]']] : []),
    ...(a > 2 && hit((x) => 2 * x) ? [[v, 'חילקתם ב-[[a]] במקום ב-[[2a]]']] : []),
    ...(hit((x) => -x) ? [[v, 'בדקו את הסימן של [[-b]]']] : []),
  ], v, null);
}
export const check3 = (it, vals) => solBoxes(it.roots, vals, (x) => leftAt(it, x), 0, (i, v) => extra3(it, v));
export const solved3 = (it) => it.roots.map((x) => `[[x = ${num(x)}]]`).join(' או ');

export function lesson(it) {
  const { b, D, s, a, roots } = it;
  if (it.count === 0) return `מתחת לשורש כתוב [[${num(D)}]], מספר שלילי, ולכן אין פתרון`;
  if (it.count === 1) return `מתחת לשורש כתוב [[0]], ולכן יש פתרון אחד: [[x = ${num(roots[0])}]]`;
  return `מחשבים פעמיים: [[{${num(-b)} + ${s}|${2 * a}} = ${num(roots[0])}]] ואחר כך [[{${num(-b)} - ${s}|${2 * a}} = ${num(roots[1])}]]`;
}
