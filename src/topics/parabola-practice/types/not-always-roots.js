/* "לא תמיד יש שורשים" (qtypes pp-11-1-a, his "חקירה בלי שורשים"), chapter "11. חקירה מלאה" (plan-parabola-practice-5.md +
   Fable review 1221-b). A whole investigation from the formula only. Kinds:
   N 45% no roots: vertex (h, k), h ∈ ±{1…4}, k ∈ 1…6 with the sign of a, k ≠ ±h, |c| ≤ 40; O 20% one root: k = 0;
     both: a = ±4 on 3 of 4, else ±1, ±2 (else "4 → two roots" alone wins step 1; Fable result review 1221-c); with a = ±4
     k is mostly odd, since c is always odd on H ("c odd → two roots");
   H 35% half roots: a = ±4, roots p/2 < q/2 with p, q odd, |p|, |q| ≤ 7, p + q ≠ 0 divisible by 4 (h, k whole).
   Steps: how many roots (Δ) → H only: the roots → the vertex → the sign (N / O: the 2×2 options of ./no-roots.js;
   H: all the x where it is positive, between / outside × the right / the opposite signs) → rising and falling.
   Fixed card (Sulaiman's example): y = x^2 − 4x + 5 (N). Pure logic, no React. Tests: ./not-always-roots.test.mjs */
import { fq, pt, ltr, pick, shuffle, deckOf } from './pp-kit.js';
import { OPTS, wrong1 as wrongSign, why1 as whySign } from './no-roots.js';
import { readRowsHalf } from './half-vertex.js';
import { yOf } from './vertex-x.js';
import { wpick, withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'לא תמיד יש שורשים', label1: 'מספר השורשים', ask1: 'כמה שורשים יש לפונקציה? בדקו עם [[Δ]]',
  label2: 'השורשים', ask2: 'מהם השורשים? אפשר לכתוב שבר, למשל [[1/2]], או מספר עשרוני, למשל [[0.5]]',
  label3: 'הקודקוד', ask3: 'מהו הקודקוד של הפרבולה?',
  label4: 'חיובית או שלילית', ask4: 'מה נכון על הפונקציה?', ask4H: 'מהו כל התחום שבו הפונקציה חיובית?',
  label5: 'תחומי עלייה וירידה',
  lesson: '[[Δ]] אומר כמה שורשים יש. גם כשאין שורשים יש קודקוד, ולפיו מוצאים איפה הפונקציה חיובית ואיפה היא עולה',
};
export const COUNT = [{ key: 0, text: 'אין שורשים' }, { key: 1, text: 'שורש אחד' }, { key: 2, text: 'שני שורשים' }];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

const ODD = [-7, -5, -3, -1, 1, 3, 5, 7];
export const PAIRS = ODD.flatMap((p) => ODD.filter((q) => p < q && (p + q) % 4 === 0 && p + q !== 0).map((q) => [p, q]));

function card(key, kind, a, h, k, roots = [], r = null) {
  const b = -2 * a * h, c = a * h * h + k;
  const up = a > 0, one = kind === 'O';
  const it = { key, kind, a, b, c, h, k, one, up, D: b * b - 4 * a * c, count: { N: 0, O: 1, H: 2 }[kind], roots, sig: `${a}|${b}|${c}` };
  const all = kind === 'H' ? signOpts(roots) : OPTS;
  it.right4 = kind === 'H' ? (up ? 'out' : 'in') : `${up ? 'pos' : 'neg'}${one ? '1' : ''}`;
  it.opts4 = r ? shuffle(r, all) : all;
  return it;
}
function signOpts([u, v]) {
  const inn = (x, y) => `[[${num(x)} < x < ${num(y)}]]`, out = (x, y) => `[[x < ${num(x)}]] או [[${num(y)} < x]]`;
  return [
    { key: 'in', text: inn(u, v) }, { key: 'out', text: out(u, v) },
    { key: 'in-', text: inn(-v, -u) }, { key: 'out-', text: out(-v, -u) },
  ];
}
export function make(r = Math.random, key = 'i1') {
  const kind = wpick(r, [['N', 45], ['O', 20], ['H', 35]]);
  if (kind === 'H') {
    const [p, q] = pick(r, PAIRS), a = pick(r, [4, -4]);
    return card(key, kind, a, (p + q) / 4, -a * ((q - p) / 4) ** 2, [p / 2, q / 2], r);
  }
  const a = pick(r, [-1, 1]) * pick(r, [1, 2, 4, 4, 4, 4, 4, 4]);
  for (;;) {
    const h = pick(r, [-1, 1]) * ri(r, 1, 4);
    const k = kind === 'O' ? 0 : Math.sign(a) * (Math.abs(a) === 4 ? pick(r, [1, 3, 5, 1, 3, 5, 2, 4]) : ri(r, 1, 6));
    if (Math.abs(k) === Math.abs(h) || Math.abs(a * h * h + k) > 40) continue;
    return card(key, kind, a, h, k, [], r);
  }
}
export function makeDeck(r = Math.random) {
  return withFixed(r, deckOf(make, r, 'i'), [(key) => card(key, 'N', 1, 2, 1, [], r)]);
}

export const head = 'חוקרים בלי שרטוט את הפונקציה:';
export const formula = (it) => `[[y = ${fq(it.a, it.b, it.c)}]]`;

export const wrongCount = 'הסימן של [[Δ]] קובע: חיובי, אפס או שלילי. חשבו שוב את [[b^2 - 4ac]]';
export const whyCount = (it) => `[[Δ = ${num(it.D)}]], ולכן ${['אין שורשים', 'יש שורש אחד', 'יש שני שורשים'][it.count]}`;

export const rows2 = [{ name: ltr('x₁ =') }, { name: ltr('x₂ =') }];
const A2 = (it) => (it.a < 0 ? '(-8)' : '8');
export function msg2(it, t) {
  if (it.roots.some((x) => same(t, 2 * x))) return `בנוסחה מחלקים ב-[[2a]], כלומר ב-[[${A2(it)}]]`;
  const v = num(yOf(it, t));
  return v === '0' ? 'כמעט: כתבו את המספר המדויק' : `בהצבה של [[x = ${num(t)}]] מקבלים [[${v}]] ולא [[0]]`;
}
export function check2(it, vals) {
  const rd = readRowsHalf(vals, ['השורש הראשון', 'השורש השני']);
  if (!rd.nums) return rd;
  const left = [...it.roots];
  const msgs = [];
  const ok = rd.nums.map((t) => {
    const i = left.findIndex((x) => same(x, t));
    if (i >= 0) { left.splice(i, 1); return true; }
    const m = it.roots.some((x) => same(x, t)) ? 'את אותו שורש כתבתם פעמיים' : msg2(it, t);
    if (!msgs.includes(m)) msgs.push(m);
    return false;
  });
  return { ok, msgs };
}
export const solved2 = (it) => `השורשים: [[x₁ = ${num(it.roots[0])}]], [[x₂ = ${num(it.roots[1])}]]`;

export const rows3 = [{ name: ltr('x =') }, { name: ltr('y =') }];
export function check3(it, vals) {
  const rd = readRowsHalf(vals, [`ה-${ltr('x')}`, `ה-${ltr('y')}`]);
  if (!rd.nums) return rd;
  const [x, y] = rd.nums;
  const ok = [same(x, it.h), same(y, it.k)];
  const msgs = [];
  if (!ok[0]) {
    msgs.push(same(x, -it.h) ? 'בנוסחה [[x = {-b|2a}]] יש מינוס לפני [[b]]'
      : same(x, 2 * it.h) ? 'בנוסחה [[x = {-b|2a}]] מחלקים ב-[[2a]], לא ב-[[a]]'
        : 'חשבו שוב את ה-[[x]] של הקודקוד: [[x = {-b|2a}]]');
  }
  if (!ok[1]) msgs.push('את ה-[[y]] מקבלים כשמציבים בפונקציה את ה-[[x]] של הקודקוד');
  return { ok, msgs };
}
export const solved3 = (it) => `הקודקוד: [[${pt(it.h, it.k)}]]`;

export const ask4 = (it) => (it.kind === 'H' ? TEXT.ask4H : TEXT.ask4);
export function wrong4(it, said) {
  if (it.kind !== 'H') return wrongSign(it, said);
  const out = [];
  if (said.replace('-', '') !== it.right4) out.push(`הפרבולה פתוחה כלפי ${it.up ? 'מעלה: בין השורשים היא מתחת לציר' : 'מטה: בין השורשים היא מעל הציר'}`);
  if (said.endsWith('-')) out.push('המספרים כאן הם לא השורשים של הפונקציה');
  return out.join('\n');
}
export const why4 = (it) => (it.kind !== 'H' ? whySign(it)
  : it.up ? 'הפרבולה פתוחה כלפי מעלה (∪): מעל הציר משני הצדדים של השורשים'
    : 'הפרבולה פתוחה כלפי מטה (∩): מעל הציר בין השורשים');
