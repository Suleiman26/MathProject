/* "איזו שורה?" (qtypes ea-7-1-c), chapter "6 — הכל יחד", level "מכנה מספרי"; UI ./NextLine.jsx.
   {(x + p)^2|d} - m = {x^2 - q|d}: p ∈ ±1..5, d 2..6, m ∈ ±1..6, q a square ≤ 25, x whole, |x| ≤ 10, md ≠ p².
   Step 1 the line after × d (choice of 4), step 2 open and collect (Slots x^2 + אx + ב, signed), step 3 x (x^2 cancels).
   Three slips: 1 the number m is not multiplied, 2 (x + p)^2 written x^2 + p^2, 3 the right side x^2 - dq.
   Deck cards: the right line and the three lines that hold TWO slips, so every half of a line stands in exactly 2 of the
   4 options ("the one that shares most with the others" wins nothing). Sulaiman's own card keeps his 4 options (one slip
   each) and is dealt once among the first 8; there ב = 0.
   Shortcut (test): blind 25%. Pure logic. Tests: node --test src/topics/equations-advanced/next-line.test.mjs */
import { num, poly, term } from '../new/core.js';
import { nz, ri, pick, shuffle, withFixed, sqStr, sqMsg, slotBoxes, oneX, subMsg } from './more-kit.js';

export const TEXT = {
  title: 'איזו שורה מתקבלת?', head: 'פתרו את המשוואה', label1: '1. השורה הבאה', label2: '2. פותחים ומכנסים',
  line2: 'פותחים את הריבוע ומכנסים מספרים באגף שמאל:', label3: '3. הפתרון', whole: 'הפתרון כאן הוא מספר שלם',
};
const cst = (v) => `${v < 0 ? '-' : '+'} ${Math.abs(v)}`; // "+ 4" / "- 4"
/** the line with some slips: e.g. '12' = slips 1 and 2, '' = the right line */
export function lineOf({ p, d, m, q }, slips) {
  const has = (k) => slips.includes(k);
  const M = has('1') ? m : m * d;
  return `${has('2') ? `x^2 + ${p * p}` : sqStr(p)} ${cst(-M)} = x^2 - ${has('3') ? d * q : q}`;
}
export const PAIRED = ['R', '12', '13', '23'];
export const SINGLE = ['1', 'R', '2', '3']; // his order

function build(p, d, m, q, order, key) {
  const it = { key, p, d, m, q, x: (m * d - q - p * p) / (2 * p) + 0, A: 2 * p, B: p * p - m * d, sig: `${p}|${d}|${m}|${q}` };
  it.eq = `{${sqStr(p)}|${d}} ${cst(-m)} = {x^2 - ${q}|${d}}`;
  it.opts = order.map((k) => ({ key: k, text: `[[${lineOf(it, k)}]]` }));
  it.line = lineOf(it, '');
  it.open = `${poly([1, it.A, it.B])} = x^2 - ${q}`;
  return it;
}
/** a wrong option that is also true at the right x would not be wrong for a student who substitutes */
const holds = (it, slips) => {
  const { p, d, m, q, x } = it, has = (k) => slips.includes(k);
  return (has('2') ? x * x + p * p : (x + p) ** 2) - (has('1') ? m : m * d) === x * x - (has('3') ? d * q : q);
};
export function make(r = Math.random, kind = null, key = 'n1') {
  for (let t = 0; t < 900; t++) {
    const p = nz(r, -5, 5), d = ri(r, 2, 6), m = nz(r, -6, 6), q = pick(r, [1, 4, 9, 16, 25]);
    const x = (m * d - q - p * p) / (2 * p);
    if (!Number.isInteger(x) || Math.abs(x) > 10 || m * d === p * p) continue;
    if (p * p === -2 * m * d) continue; // typing -md (the square forgotten) would read as a sign slip (msgs2)
    const it = build(p, d, m, q, shuffle(r, PAIRED), key);
    if (PAIRED.slice(1).some((k) => holds(it, k))) continue;
    return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(2, 4, 1, 4, SINGLE, key)];
export function makeDeck(r = Math.random) { let n = 0; return withFixed(r, () => make(r, null, `n${(n += 1)}`), FIXED); }

/* step 1 */
export const ask1 = (it) => `איזו שורה מתקבלת כשכופלים את שני האגפים ב-[[${it.d}]]?`;
export const why1 = (it) => `כל איבר נכפל ב-[[${it.d}]], והמכנים מצטמצמים`;
export function wrong1(it, said) {
  if (said.includes('1')) return `גם את [[${Math.abs(it.m)}]] כופלים ב-[[${it.d}]]`;
  if (said.includes('2')) return `[[${sqStr(it.p)}]] הוא לא [[x^2 + ${it.p * it.p}]]: חסר האיבר האמצעי`;
  return 'באגף ימין המכנה מצטמצם, והמונה לא משתנה';
}
/* step 2: x^2 + אx + ב = x^2 - q */
export const PARTS2 = ['x^2 + ', 'א', 'x + ', 'ב'];
export const tail2 = (it) => [`= x^2 - ${it.q}`];
export function msgs2(it, [va, vb]) {
  const { p, d, m, A, B } = it, a = Math.abs(p), md = m * d, out = [];
  if (va !== A) out.push(va === -A ? 'הסימן של האיבר האמצעי הוא הסימן שבתוך הסוגריים' : sqMsg(p, 'mid', Math.abs(va) === a ? a : 2 * a + 1));
  if (vb !== B) {
    out.push(vb === p * p ? `חסר עוד המספר [[${num(-md)}]]`
      : vb === p * p + md ? `שימו לב לסימן של [[${num(-md)}]]`
        : vb === -md ? `חסר הריבוע של [[${a}]]`
          : `מכנסים את הריבוע של [[${a}]] ואת [[${num(-md)}]]`);
  }
  return out;
}
export const check2 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs2(it, vs));
export const solved2 = (it) => `[[${it.open}]], ו-[[x^2]] מתבטל`;
/* step 3: אx + ב = -q */
export const check3 = (it, vals) => oneX(it.x, vals, (v) => (Number.isInteger(v) ? subMsg(v, it.A * v + it.B, -it.q, `הביטוי [[${poly([it.A, it.B])}]]`) : TEXT.whole));
export const solved3 = (it) => `[[x = ${num(it.x)}]]`;
export const lesson = (it) => `כופלים כל איבר ב-[[${it.d}]], פותחים את הריבוע, ו-[[x^2]] מתבטל. נשאר [[${term(it.A, 'x')} = ${num(-it.q - it.B)}]], ולכן [[x = ${num(it.x)}]]`;
