/* "צעד אחר צעד" (qtypes ineq-1-1-a), chapter "1. אי-שוויון פשוט" (plan-tapline.md T2 + Fable review). x on both sides, typed.
   BRACKET k(x + p) op rx + s : LINE p + qx op rx + s = 1 : 1. In BOTH forms the coefficient that is left after moving, C, is
   negative on half the cards, so neither the brackets nor a minus before x tells whether the sign turns. |C| 2…9, the boundary
   whole, ±1…10, the four signs equally. Step 1 the line Cx op B (Slots, x on the left), step 2 B ÷ C, step 3 the sign (relOpts).
   His two cards are dealt once each among the first 8. Pure logic, no React. Tests: ./all-steps.test.mjs */
import { ri, pick, bag, deckOf, withFixed, relOpts, MOVE_SIGN, num } from './iq-kit.js';
import { nz, slotBoxes, oneX, par } from '../equations-advanced/more-kit.js';
import { poly, factor, term } from '../new/core.js';
import { relAfter, signWrong, signWhy } from './iq-sign.js';

export const TEXT = {
  title: 'צעד אחר צעד', head: 'פתרו את אי-השוויון',
  label1: '1. מסדרים', line1: 'כל האיברים עם [[x]] באגף שמאל, והמספרים באגף ימין:', signed: 'מספר שלילי כותבים עם מינוס, למשל [[-4]]',
  label2: '2. מחלקים', ask2: 'מחלקים את שני האגפים במספר שלפני [[x]]: איזה מספר מתקבל באגף ימין?', row2: 'המספר',
  label3: '3. הסימן', ask3: 'מה הפתרון?',
  sides: 'האיברים עם [[x]] עוברים לאגף שמאל, והמספרים לאגף ימין',
  lesson: 'מחלקים במספר שלילי: הסימן מתהפך. מחלקים במספר חיובי: הסימן נשאר',
};
/* LINE: the signs of q, r and C. Only two of the eight are impossible; the two in which the signs of q and r already decide
   get a small weight, so "a minus before x on the left" and "a plus on the right" both stay near one half */
const LINES = [['L ++p', 5], ['L ++n', 5], ['L --p', 5], ['L --n', 5], ['L +-p', 1], ['L -+n', 1]];
const KINDS = ['B p', 'B n', ...LINES.map((l) => l[0])], WEIGHTS = [11, 11, ...LINES.map((l) => l[1])];

/** "4 - 3x": the number first; the number 0 is never used here */
const numFirst = (b, a) => `${num(b)} ${a < 0 ? '-' : '+'} ${term(Math.abs(a), 'x')}`;
/** the left side is k(x + p) (k given) or p + qx; the right side rx + s (written "s - 3x" when r < 0) */
export function build(key, { k = 0, p, q = 0, r, s, op }) {
  const kp = k ? k * p : p, a = k || q, C = a - r, B = s - kp;
  const left = k ? `${k}${factor(p)}` : numFirst(p, q), right = r < 0 ? numFirst(s, r) : poly([r, s]);
  const text = `${left} ${op} ${right}`;
  return { key, k, p, a, kp, r, s, op, C, B, n: B / C, neg: C < 0, bracket: !!k, text, sig: text };
}
export function make(rnd = Math.random, kind = 'B p', key = 's1') {
  const op = pick(rnd, ['<', '<=', '>', '>=']);
  for (let t = 0; t < 2000; t++) {
    const neg = kind.endsWith('n'), n = nz(rnd, -10, 10), p = kind[0] === 'B' ? nz(rnd, -6, 6) : ri(rnd, 1, 12);
    let k = 0, q = 0, r;
    if (kind[0] === 'B') { k = ri(rnd, 2, 5); r = ri(rnd, 1, 9); }
    else { q = ri(rnd, 1, 6) * (kind[2] === '+' ? 1 : -1); r = ri(rnd, 1, 8) * (kind[3] === '+' ? 1 : -1); }
    const C = (k || q) - r;
    if ((C < 0) !== neg || Math.abs(C) < 2 || Math.abs(C) > 9) continue;
    const s = C * n + (k ? k * p : p);
    if (s === 0 || Math.abs(s) > 40) continue;
    return build(key, { k, p, q, r, s, op });
  }
  return FIXED[neg0(kind)](key);
}
const neg0 = (kind) => (kind.endsWith('n') ? 1 : 0);
export const FIXED = [
  (key) => build(key, { k: 3, p: -2, r: 1, s: 4, op: '<' }),
  (key) => build(key, { p: 5, q: -2, r: 1, s: 11, op: '>=' }),
];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 's'), FIXED);

/* step 1: אx op ב */
export const parts1 = (it) => ['א', `x ${it.op} `, 'ב'];
const X = (c) => term(c, 'x');
export function msgs1(it, [va, vb]) {
  const { k, p, a, kp, r, s, C, B } = it, out = [];
  if (va === -C && vb === -B) return [TEXT.sides];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if (va !== C) { if (va === a + r) add(MOVE_SIGN); else add(`בתיבה א מחשבים [[${X(a)} ${r < 0 ? '+' : '-'} ${X(Math.abs(r))}]]`); }
  if (vb !== B) {
    if (k && (vb === s - p || vb === s + p)) add(`את [[${k}]] כופלים בשני האיברים שבסוגריים`);
    else if (vb === s + kp) add(MOVE_SIGN);
    else add(`בתיבה ב מחשבים [[${num(s)} ${kp < 0 ? '+' : '-'} ${Math.abs(kp)}]]`);
  }
  return out;
}
export const check1 = (it, vals) => slotBoxes([it.C, it.B], vals, (vs) => msgs1(it, vs));
export const mid = (it) => `${X(it.C)} ${it.op} ${num(it.B)}`;
export const solved1 = (it) => (it.bracket ? `פותחים סוגריים, מעבירים איברים, ומקבלים [[${mid(it)}]]` : `מעבירים איברים ומקבלים [[${mid(it)}]]`);
/* step 2: B ÷ C */
export function msg2(it, v) {
  const { B, C, n } = it, q = `[[${num(B)} ÷ ${par(C)}]]`;
  if (v === -n) return `שימו לב לסימן של התוצאה: ${q}`;
  if (v === B - C || v === B + C) return `כאן מחלקים, לא מחברים ולא מחסרים: ${q}`;
  return `מחשבים ${q}`;
}
export const check2 = (it, vals) => oneX(it.n, vals, (v) => msg2(it, v), 'מספר');
export const solved2 = (it) => `[[${num(it.B)} ÷ ${par(it.C)} = ${num(it.n)}]]`;
/* step 3: the sign */
export const opts3 = (it) => relOpts(it.n);
export const right3 = (it) => relAfter(it.op, it.neg);
export const wrong3 = (it, said) => signWrong(it, said);
export const why3 = (it) => signWhy(it);
