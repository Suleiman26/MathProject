/* "כפולה חכמה" (qtypes ea-5-2-c), chapter "5 — ריבועית עם מכנה", unit "מכנה עם x ומספר"; UI ./SmartLcd.jsx.
   x + {a|m1(x - p)} = {b|m2(x - p)} + c, the denominators shown opened (2x - 6). Step 1 which of three common denominators is
   the handiest: L(x - p); the product of the two (works, too big); L(x - m·p), the 2 not taken out of the 6 (does not work;
   his 3x - 9 does clear his fractions, so the plan replaced it). Step 2 × L(x - p) (Slots, signed boxes), step 3 the site's
   shared EqBox up to ax^2 + bx + c = 0, step 4 the solutions.
   (m1, m2) = (1,2) 2 : (2,1), (1,3), (3,1), (2,4), (4,2), (2,3) 1 each (the plan had no (3,1) and (4,2): then the second
   numerator stayed as printed on 67% of the cards, now 50%); p ±1..5, a 1..9, b 1..12, c ±2..6; two different whole
   solutions, ≠ 0, ≠ p, |x| ≤ 9. With whole solutions one fraction can always be reduced first, so the question is "the
   handiest OF THE THREE" (Fable 2026-12-21). EqBox starts after × : from the fractions it offers only the product (plan §1).
   His own card x + {2|x - 3} = {12|2x - 6} + 3 is dealt once among the first 8. Shortcut (test): "never the product" 50%.
   Pure logic. Tests: node --test src/topics/equations-advanced/smart-lcd.test.mjs */
import { num, poly, factor, signed } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, shuffle, lcm, par, lin, boxLin, slotBoxes, rootBoxes, subMsg, valAt } from './more-kit.js';

export const TEXT = {
  title: 'כפולה חכמה', head: 'פתרו את המשוואה', label1: '1. המכנה המשותף', ask1: 'איזה מהשלושה הכי נוח כמכנה משותף?',
  label2: '2. כופלים', label3: '3. מסדרים', ask3: 'פתחו סוגריים והעבירו הכול לאגף שמאל', label4: '4. הפתרונות',
};
export const MS = ['1,2', '2,1', '1,3', '3,1', '2,4', '4,2', '2,3'];

function build([m1, m2], p, a, b, c, order, key) {
  const L = lcm(m1, m2), A = (a * L) / m1, B = (b * L) / m2, C = c * L, s = p + c, P = c * p + a / m1 - b / m2;
  const D = Math.sqrt(s * s - 4 * P), d1 = poly([m1, -m1 * p]), d2 = poly([m2, -m2 * p]), m = Math.max(m1, m2);
  return {
    key, m1, m2, m, p, a, b, c, L, A, B, C, s, P, roots: [(s - D) / 2 + 0, (s + D) / 2 + 0], order, sig: `${m1}|${m2}|${p}|${a}|${b}|${c}`,
    d1, d2, base: lin(-p), lcd: `${L}${factor(-p)}`, prod: `(${d1})(${d2})`, off: `${L}${factor(-m * p)}`,
    eq: `x + {${a}|${d1}} = {${b}|${d2}} ${signed(c)}`,
    parts2: [`${L}x${factor(-p)} + `, 'א'], tail2: ['= ', 'ב', ' + ', 'ג', factor(-p)],
    left: `${L}x${factor(-p)} + ${A}`, right: `${B} ${signed(C)}${factor(-p)}`,
    box: `${L}x${boxLin(-p)}+${A}=${B}${C < 0 ? '-' : '+'}${Math.abs(C)}${boxLin(-p)}`,   // the string EqBox reads
    quad: poly([1, -s, P]),
  };
}
export function make(r = Math.random, kind = '1,2', key = 'k1') {
  const ms = kind.split(',').map(Number);
  for (let t = 0; t < 20000; t++) {
    const it = build(ms, nz(r, -5, 5), ri(r, 1, 9), ri(r, 1, 12), nz(r, -6, 6, [1, -1]), shuffle(r, ['lcd', 'prod', 'off']), key);
    const [u, v] = it.roots;
    if (!Number.isInteger(u) || !Number.isInteger(v) || u === v || [u, v].some((x) => x === 0 || x === it.p || Math.abs(x) > 9)) continue;
    return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build([1, 2], 3, 2, 12, 3, ['prod', 'lcd', 'off'], key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, MS, [2, 1, 1, 1, 1, 1, 1]), make, 'k'), FIXED); }

/* step 1 */
export const opts1 = (it) => it.order.map((k) => ({ key: k, text: `[[${it[k]}]]` }));
/** one denominator divides the other one ("x - 3 is already inside 2x - 6")? (2, 4) and (2, 3): both hold a number too */
const small = (it) => (it.m1 === 1 ? [it.d1, it.d2] : it.m2 === 1 ? [it.d2, it.d1] : null);
export const why1 = (it) => (small(it) ? `[[${small(it)[1]}]] שווה [[${it.lcd}]], ולכן הוא מתאים לשני המכנים`
  : `בשני המכנים מופיע הגורם [[${it.base}]], ו-[[${it.L}]] מתחלק ב-[[${it.m1}]] וב-[[${it.m2}]]`);
export function wrong1(it, said) {
  if (said === 'prod') return `גם בו אפשר לכפול, אבל ${small(it) ? `[[${it.base}]] כבר נמצא ב-[[${small(it)[1]}]]` : `הגורם [[${it.base}]] מופיע בו פעמיים`}`;
  return it.L === it.m ? `[[${it.off}]] שווה [[${poly([it.L, -it.L * it.m * it.p])}]], לא [[${poly([it.L, -it.L * it.p])}]]` : `[[${it.off}]] לא מתחלק ב-[[${it.base}]]`;
}
/* step 2: Lx(x - p) + א = ב + ג(x - p) */
export const line2 = (it) => `כופלים כל איבר ב-[[${it.lcd}]]:`;
function top(it, v, n, m, den, right) {   // the box of the fraction {n|m(x - p)}, right = n·L/m
  if (v === n && right !== n) return `כדי להגיע ל-[[${it.lcd}]] חסר במכנה [[${den}]] מספר, ובו כופלים גם את המונה`;
  if (m === it.L) return `המכנה [[${den}]] הוא כבר [[${it.lcd}]], ולכן המונה לא משתנה`;
  return `מחלקים את [[${it.lcd}]] ב-[[${den}]], ובתוצאה כופלים את המונה`;
}
export function msgs2(it, [va, vb, vc]) {
  const out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if (va !== it.A) add(top(it, va, it.a, it.m1, it.d1, it.A));
  if (vb !== it.B) add(top(it, vb, it.b, it.m2, it.d2, it.B));
  if (vc !== it.C) add(vc === it.c ? `גם את [[${num(it.c)}]] כופלים ב-[[${it.L}]]` : vc === -it.C ? `הסימן של [[${num(it.c)}]] נשאר` : `בתיבה ג מחשבים [[${par(it.c)} * ${it.L}]]`);
  return out;
}
export const check2 = (it, vals) => slotBoxes([it.A, it.B, it.C], vals, (vs) => msgs2(it, vs));
/** the finished line, drawn by Slots (it may wrap only at the "=") */
export const solved2 = (it) => ({ parts: [it.left], tail: [`= ${it.right}`] });
/* step 3: EqBox; any multiple of the monic line is fine, and the line below names the monic one for step 4 */
export const BOX = { goal: 'zero', chips: ['x²', 'x'], cross: false };
export const accept3 = (r) => r.kind === 'zero';
export const shown3 = (it) => `[[${it.quad} = 0]]`;
export const end3 = (it) => (r) => (r.a === 1 ? shown3(it) : `[[${r.text.replace(/²/g, '^2')}]], כלומר ${shown3(it)}`);
/* step 4 */
export const Q = (it, x) => valAt([1, -it.s, it.P], x);
export const check4 = (it, vals) => rootBoxes(it.roots, vals, null, 0, ['פתרון הראשון', 'פתרון השני'], (i, v) => subMsg(v, Q(it, v), 0, `אגף שמאל של ${shown3(it)}`));
export const solved4 = (it) => it.roots.map((v) => `[[x = ${num(v)}]]`).join(' או ');
export const lesson = (it) => `כופלים ב-[[${it.lcd}]], מסדרים ומקבלים ${shown3(it)}, ולכן ${solved4(it)}, ואף אחד מהם לא מאפס מכנה`;
