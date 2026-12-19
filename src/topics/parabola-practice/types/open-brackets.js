/* "פותחים את הסוגריים" (qtypes pp-2-3-a), chapter "2. הזזות של פרבולה", group "הזזה משולבת"
   (plan-parabola-practice-4.md + Fable plan review: the m = −p line prints the head's own bracket).
   y = a(x − p)^2 + k: a ∈ {1, 1, −1, 2, −2}, p ∈ ±{1…6} with |a|·p^2 ≤ 32, k ∈ ±{1…9}; b = −2ap, c = ap^2 + k, c ≠ 0,
   c ≠ p^2 when a ≠ 1, and b, c never a number of the head (a, ±p, k). Step 1: (x − p)^2 = x^2 + mx + n (m = −2p, n = p^2).
   Step 2: y = ax^2 + bx + c. Number boxes only (an expression box would accept the bracket form retyped).
   A wrong answer: line 1 = the student's numbers failing at the first x of [1, 2, −1, 3, −2] where both sides differ;
   line 2 = the first slip that fits (fixed order), each a true fact wherever it fires.
   Chapter 2 never says "קודקוד" (board #140). Pure logic, no React. Tests: ./open-brackets.test.mjs */
import { fq, fv, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';

export const TEXT = {
  title: 'פותחים את הסוגריים', label1: 'פותחים את הריבוע', label2: `המקדמים ${ltr('b')} ו-${ltr('c')}`,
  lesson: 'פותחים את הריבוע: [[(x - p)^2 = x^2 - 2px + p^2]], אחר כך כופלים במספר שלפני הסוגריים ומוסיפים את המספר שבסוף',
};
export const rows1 = [{ name: ltr('m =') }, { name: ltr('n =') }];
export const rows2 = [{ name: ltr('b =') }, { name: ltr('c =') }];
const N1 = [`המקדם ${ltr('m')}`, `המקדם ${ltr('n')}`];
const N2 = [`המקדם ${ltr('b')}`, `המקדם ${ltr('c')}`];
const XS = [1, 2, -1, 3, -2];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function card(key, a, p, k) {
  return { key, a, p, k, m: -2 * p, n: p * p, b: -2 * a * p, c: a * p * p + k, sig: `${a}|${p}|${k}` };
}
export function make(r = Math.random, key = 'o1') {
  const a = pick(r, [1, 1, -1, 2, -2]);
  const ps = [1, 2, 3, 4, 5, 6].filter((v) => Math.abs(a) * v * v <= 32);
  const p = (r() < 0.5 ? 1 : -1) * pick(r, ps);
  for (;;) {
    const k = (r() < 0.5 ? 1 : -1) * ri(r, 1, 9);
    const it = card(key, a, p, k);
    if (it.c === 0 || (a !== 1 && it.c === p * p)) continue;
    if ([a, p, -p, k].includes(it.b) || [a, p, -p, k].includes(it.c)) continue;
    return it;
  }
}
export const FIXED = [(key) => card(key, 1, 2, -1)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'o'), FIXED);

const br = (p) => `(x ${signed(-p)})`;                       // the head's own bracket: (x - 2), (x + 3)
export const head = (it) => `פותחים את הסוגריים של [[y = ${fv(it.a, it.p, it.k)}]]`;
export const ask1 = (it) => `כתבו את [[${br(it.p)}^2]] בלי סוגריים, בצורה [[x^2 + mx + n]]: מהם [[m]] ו-[[n]]?`;
const tmpl = (a) => `y = ${a === 1 ? '' : a === -1 ? '-' : num(a)}x^2 + bx + c`;
export const ask2 = (it) => `כתבו את [[y = ${fv(it.a, it.p, it.k)}]] בצורה [[${tmpl(it.a)}]]: מהם [[b]] ו-[[c]]?`;

const X = (x) => (x < 0 ? `(${num(x)})` : num(x));
/** A·x^2 + B·x + C at x as a substitution line: "2·1^2 - 12·1 + 5" (A always written, zero terms dropped) */
function subst(A, B, C, x, showA) {
  let s = showA ? `${num(A)}·${X(x)}^2` : `${X(x)}^2`;
  if (!same(B, 0)) s += ` ${signed(B)}·${X(x)}`;
  if (!same(C, 0)) s += ` ${signed(C)}`;
  return s;
}
/** a(x − p)^2 + k at x, written as the head writes it: "2(1 - 3)^2 - 1" */
const right = (a, p, k, x) => `${a === 1 ? '' : a === -1 ? '-' : num(a)}(${X(x)} ${signed(-p)})^2${k === 0 ? '' : ` ${signed(k)}`}`;
/** the first test x where the typed A x^2 + B x + C and the right side differ */
export const testX = (A, B, C, f) => XS.find((x) => !same(A * x * x + B * x + C, f(x)));

export function line1(it, step, B, C) {
  const a = step === 1 ? 1 : it.a, k = step === 1 ? 0 : it.k;
  const f = (x) => a * (x - it.p) ** 2 + k;
  const x = testX(a, B, C, f);
  return `עם מה שכתבתם, ב-[[x = ${num(x)}]] מקבלים [[${subst(a, B, C, x, step === 2)} = ${num(a * x * x + B * x + C)}]], אבל [[${right(a, it.p, k, x)} = ${num(f(x))}]]`;
}
export function slip1(it, m, n) {
  const { p } = it;
  if (!same(m, it.m)) {
    if (same(m, 0)) return `[[${br(p)}^2]] הוא [[${br(p)}${br(p)}]]: כפלו כל איבר בכל איבר`;
    if (same(m, -p)) return `בכפל [[${br(p)}${br(p)}]] יש שני איברים עם [[x]]`;
    if (same(m, 2 * p)) return 'שימו לב לסימן שבתוך הסוגריים';
  }
  if (!same(n, it.n)) {
    if (same(n, -p * p)) return 'מספר כפול עצמו הוא אף פעם לא שלילי';
    if (same(n, 2 * p) || same(n, -2 * p)) return 'המספר החופשי הוא ריבוע, לא כפל ב-[[2]]';
  }
  return null;
}
export function slip2(it, b, c) {
  const { a, p, k } = it;
  const bw = !same(b, it.b), cw = !same(c, it.c);
  if (a < 0 && ((bw && same(b, 2 * a * p)) || (cw && same(c, -a * p * p + k)))) return 'המינוס שלפני הסוגריים הופך את הסימן של כל איבר';
  if (Math.abs(a) === 2 && ((bw && same(b, -2 * p)) || (cw && same(c, p * p + k)))) return `המספר [[${num(a)}]] שלפני הסוגריים כופל כל איבר`;
  if (cw && same(c, a * p * p)) return `גם [[${num(k)}]] שבסוף הנוסחה נכנס ל-[[c]]`;
  if (cw && same(c, a * p * p - k)) return 'שימו לב לסימן של המספר שבסוף הנוסחה';
  if (Math.abs(a) === 2 && cw && same(c, a * a * p * p + k)) return `[[${num(a)}${br(p)}^2]] הוא [[${num(a)}]] כפול הריבוע`;
  return null;
}
function checkWith(it, vals, names, want, msg) {
  const rd = readRows(vals, names);
  if (!rd.nums) return rd;
  const [u, v] = rd.nums;
  const ok = [same(u, want[0]), same(v, want[1])];
  if (ok[0] && ok[1]) return { ok, msgs: [] };
  return { ok, msgs: msg(u, v) };
}
export const check1 = (it, vals) => checkWith(it, vals, N1, [it.m, it.n], (m, n) => [line1(it, 1, m, n), slip1(it, m, n)].filter(Boolean));
export const check2 = (it, vals) => checkWith(it, vals, N2, [it.b, it.c], (b, c) => [line1(it, 2, b, c), slip2(it, b, c)].filter(Boolean));
export const solved1 = (it) => `[[${br(it.p)}^2 = ${fq(1, it.m, it.n)}]]`;
export const solved2 = (it) => `[[y = ${fq(it.a, it.b, it.c)}]]`;
