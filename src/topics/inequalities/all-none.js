/* "כל מספר או אף מספר" (qtypes ineq-4-1-b), chapter "4. אי-שוויון ריבועי". ax^2 + bx + c rel 0 where the parabola does not
   cross the x axis: no roots, a((x - h)^2 + k), or one root, a(x - r)^2. How many solutions: every number / none / one number
   only / every number but one; for the last two, which number.
   Fable MUST: the chapter so far had only two-root cases, so every card shows a hint line above step 1 and Sulaiman's three
   cards come first, in his order. "every number but one" is ours (→ ASK SULAIMAN).
   Bag ALL 2 : NONE 2 : ONE 2 : BUT 1 (ALL / NONE: half without roots, half one root + the fitting sign); a = 1 60%, −1 40%.
   Pure logic, no React. Tests: ./all-none.test.mjs */
import { ri, bag, deckOf, firstFixed, holdsOp, boxes, subMsg, num } from './iq-kit.js';
import { poly } from '../new/core.js';

export const TEXT = {
  title: 'כל מספר או אף מספר', hint: 'שרטטו סקיצה: בכמה נקודות הפרבולה פוגשת את ציר ה-[[x]]?', label1: '1. כמה פתרונות יש?', ask1: 'אילו מספרים פותרים את אי-השוויון?', label2: '2. איזה מספר?',
};
export const OPTS = [
  { key: 'ALL', text: 'כל מספר' }, { key: 'NONE', text: 'אין פתרון' }, { key: 'ONE', text: 'מספר אחד בלבד' }, { key: 'BUT', text: 'כל מספר חוץ ממספר אחד' },
];
const KINDS = ['ALL0', 'ALL1', 'NONE0', 'NONE1', 'ONE1', 'BUT1'], WEIGHTS = [1, 1, 1, 1, 2, 1];

function build(key, a, v, k, op) {            // vertex x = v, k = 0 → one root v; else |vertex value| = k
  const co = [a, -2 * a * v, a * (v * v + k)];
  const f = (x) => co[0] * x * x + co[1] * x + co[2];
  const zero = k === 0, incl = op.length === 2, up = a > 0 === op.startsWith('>');   // up: the sign asks for the parabola's own side
  const right = zero ? (up ? (incl ? 'ALL' : 'BUT') : (incl ? 'ONE' : 'NONE')) : (up ? 'ALL' : 'NONE');
  const left = poly(co);
  return { key, a, v, k, op, co, f, zero, incl, right, left, text: `${left} ${op} 0`, special: right === 'ONE' || right === 'BUT', sig: `${left}|${op}` };
}
export function make(r = Math.random, kind = 'ALL0', key = 'q1') {
  const a = r() < 0.6 ? 1 : -1, right = kind.slice(0, -1), zero = kind.endsWith('1');
  const own = right === 'ALL' || right === 'BUT';                                     // solutions on the parabola's own side
  const dir = own === (a > 0) ? '>' : '<';
  const eq = zero ? right === 'ALL' || right === 'ONE' : r() < 0.5;
  const op = dir + (eq ? '=' : '');
  if (zero) return build(key, a, (r() < 0.5 ? 1 : -1) * ri(r, 1, 7), 0, op);
  for (;;) { const h = ri(r, -4, 4), k = ri(r, 1, 9); if (h * h + k <= 25) return build(key, a, h, k, op); }
}
export const FIXED = [(key) => build(key, 1, 0, 4, '>'), (key) => build(key, 1, 3, 0, '<='), (key) => build(key, 1, -1, 4, '<')];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, KINDS, WEIGHTS), make, 'q'), FIXED);

/** two numbers that are not the root, for the messages: 0, then 1 (root ±1: first the opposite number, because the value at 0
    would be the root's own number) */
export const probes = (it) => (it.zero && Math.abs(it.v) === 1 ? [-it.v, 0] : [0, 1]);
export const isSol = (it, x) => holdsOp(it.f(x), it.op, 0);
const EQ = (it) => `יש מספר שבו הביטוי שווה [[0]], והסימן [[${it.op}]] ${it.incl ? 'כולל' : 'לא כולל'} שוויון`;
export function wrong1(it, said) {
  const [t, u] = probes(it), R = it.right;
  const one = (tail) => `כאשר [[x = ${num(t)}]] הביטוי שווה [[${num(it.f(t))}]], ולכן [[${num(t)}]] ${tail}`;
  if ((R === 'NONE' || R === 'ONE') && said === 'ALL') return one('לא פתרון');
  if ((R === 'NONE' || R === 'ONE') && said === 'BUT') return `גם [[${num(t)}]] וגם [[${num(u)}]] הם לא פתרונות: הציבו ובדקו`;
  if ((R === 'ALL' || R === 'BUT') && said === 'NONE') return one('פתרון');
  if ((R === 'ALL' || R === 'BUT') && said === 'ONE') return `גם [[${num(t)}]] וגם [[${num(u)}]] הם פתרונות: הציבו ובדקו`;
  return it.zero ? EQ(it) : 'הביטוי אף פעם לא שווה [[0]]';      // ONE ↔ NONE, BUT ↔ ALL
}
const shape = (it) => (it.a > 0 ? 'הפרבולה ישרה (מחייכת)' : 'הפרבולה הפוכה (עצובה)');
export function why1(it) {
  if (it.special) return 'הפרבולה נוגעת בציר ה-[[x]] בנקודה אחת';
  if (it.zero) return `${shape(it)}, ורק נוגעת בציר ה-[[x]] בנקודה אחת`;
  return `${shape(it)} וכולה ${it.a > 0 ? 'מעל ציר' : 'מתחת לציר'} ה-[[x]], כי ${it.a > 0 ? 'הנקודה הנמוכה' : 'הנקודה הגבוהה'} ביותר שלה היא [[(${num(it.v)}, ${num(it.a * it.k)})]]`;
}
/* step 2 (ONE / BUT) */
export const ask2 = (it) => (it.right === 'ONE' ? 'איזה מספר הוא הפתרון היחיד?' : 'איזה מספר הוא היחיד שלא פותר?');
export const rows2 = [{ name: 'x =' }];
export function msg2(it, v) {
  if (!Number.isInteger(v)) return 'מחפשים מספר שלם';
  return subMsg(v, it.f(v), 0, 'הביטוי');
}
export const check2 = (it, vals) => boxes([it.v], vals, (i, v) => msg2(it, v), ['מספר']);
export const solved2 = (it) => (it.right === 'ONE' ? `הפתרון היחיד: [[x = ${num(it.v)}]]` : `כל מספר הוא פתרון, חוץ מ-[[${num(it.v)}]]`);
export function lesson(it) {
  const sign = it.zero ? `, והסימן [[${it.op}]] ${it.incl ? 'כולל' : 'לא כולל'} שוויון` : '';
  return `${why1(it)}${sign}${it.special ? '' : it.right === 'ALL' ? ', ולכן כל מספר הוא פתרון' : ', ולכן אין פתרון'}`;
}

