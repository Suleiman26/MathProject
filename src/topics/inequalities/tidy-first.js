/* "קודם לסדר" (qtypes ineq-4-1-a), chapter "4. אי-שוויון ריבועי". An inequality that is not tidy: move everything to one side
   (choice), find both roots (typed: this catches the lost root), choose the solution.
   SQ x^2 < 9 (k 2…9) 2 : FACT x^2 > 3x (b ±2…9) 2 : GEN x^2 + 2x < 8 1. Half the cards have x^2 on the RIGHT (9 > x^2), so
   "keep the sign you see" is right on half of step 1. Strict 3 : with equality 1.
   Step 3 options: between, outside, and the two traps x < root / x > root (r2, or the root that is not 0: what is left after dividing by x or taking a root).
   Pure logic, no React. Tests: ./tidy-first.test.mjs */
import { ri, pick, shuffle, bag, deckOf, withFixed, holdsOp, FLIP, rootBoxes, subMsg, MOVE_SIGN, num } from './iq-kit.js';
import { poly, term } from '../new/core.js';

export const TEXT = {
  title: 'קודם לסדר', label1: '1. מסדרים', ask1: 'איזה אי-שוויון מתאים, כשהכול באגף אחד?', label2: '2. השורשים', label3: '3. הפתרון', ask3: 'אילו מספרים פותרים את אי-השוויון?',
};
const KINDS = ['SQ', 'FACT', 'GEN'].flatMap((k) => ['L', 'R'].map((s) => `${k} ${s}`)), WEIGHTS = [2, 2, 2, 2, 1, 1];
export const GEN = [];
for (let a = -7; a <= 8; a++) for (let b = a + 2; b <= 8; b++) if (a && b && a + b !== 0 && Math.abs(a * b) <= 40 && b - a <= 9) GEN.push([a, b]);

function build(key, kind, right, r1, r2, op, o1, o3) {     // op: the sign of the tidy inequality x^2 + sx + m op 0
  const s = -(r1 + r2) || 0, m = r1 * r2 || 0;
  const co = [1, s, m];
  const q = kind === 'GEN' ? poly([1, s, 0]) : 'x^2';                       // the side with x^2
  const moved = kind === 'FACT' ? term(-s, 'x') : num(-m);                  // the other side
  const text = right ? `${moved} ${FLIP[op]} ${q}` : `${q} ${op} ${moved}`;
  const badCo = kind === 'FACT' ? [1, -s, 0] : [1, s, -m];                  // the moved term kept its sign
  const it = { key, kind, xRight: right, r1, r2, op, co, text, tidy: poly(co), turned: `${q} ${op} ${moved}`, strict: op.length === 1, sig: text };
  const O1 = [
    { key: 'ok', c: co, o: op }, { key: 'sign', c: co, o: FLIP[op] }, { key: 'term', c: badCo, o: op }, { key: 'both', c: badCo, o: FLIP[op] },
  ];
  it.opts1 = o1.map((i) => ({ ...O1[i], text: `[[${poly(O1[i].c)} ${O1[i].o} 0]]` }));
  const l = it.strict ? '<' : '<=', g = it.strict ? '>' : '>=';
  const tr = kind === 'FACT' && r2 === 0 ? r1 : r2;                         // the root that is left after dividing by x
  const O3 = [
    { key: 'in', text: `[[${num(r1)} ${l} x ${l} ${num(r2)}]]`, has: (x) => holdsOp(r1, l, x) && holdsOp(x, l, r2) },
    { key: 'out', text: `[[x ${l} ${num(r1)}]] או [[x ${g} ${num(r2)}]]`, has: (x) => holdsOp(x, l, r1) || holdsOp(x, g, r2) },
    { key: 'lt', text: `[[x ${l} ${num(tr)}]]`, has: (x) => holdsOp(x, l, tr) },
    { key: 'gt', text: `[[x ${g} ${num(tr)}]]`, has: (x) => holdsOp(x, g, tr) },
  ];
  it.opts3 = o3.map((i) => O3[i]);
  it.right3 = op.startsWith('<') ? 'in' : 'out';
  return it;
}
export function make(r = Math.random, kind = 'SQ L', key = 't1') {
  const [k, side] = kind.split(' ');
  let r1, r2;
  if (k === 'SQ') { r2 = ri(r, 2, 9); r1 = -r2; }
  if (k === 'FACT') { const b = (r() < 0.5 ? 1 : -1) * ri(r, 2, 9); [r1, r2] = b > 0 ? [0, b] : [b, 0]; }
  if (k === 'GEN') [r1, r2] = pick(r, GEN);
  const op = pick(r, ['<', '>']) + (r() < 0.25 ? '=' : '');
  return build(key, k, side === 'R', r1, r2, op, shuffle(r, [0, 1, 2, 3]), shuffle(r, [0, 1, 2, 3]));
}
export const FIXED = [
  (key) => build(key, 'FACT', false, 0, 3, '>', [2, 1, 0, 3], [3, 0, 1, 2]),
  (key) => build(key, 'SQ', false, -3, 3, '<', [1, 0, 3, 2], [2, 1, 0, 3]),
];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 't'), FIXED);
export const valueAt = (it, x) => it.co[0] * x * x + it.co[1] * x + it.co[2];

/* step 1 */
export function wrong1(it, said) {
  const out = [];
  if (said === 'term' || said === 'both') out.push(MOVE_SIGN);
  if (said === 'sign' || said === 'both') out.push(it.xRight ? 'כשמחליפים בין האגפים, סימן אי-השוויון מתהפך' : 'העברת איבר לאגף השני לא משנה את סימן אי-השוויון');
  return out.join('\n');
}
export const why1 = (it) => (it.xRight ? `מחליפים בין האגפים: [[${it.turned}]], ואז מעבירים איבר` : 'האיבר שעבר לאגף השני החליף סימן, וסימן אי-השוויון נשאר');

/* step 2 */
export const ask2 = (it) => `מצאו את שני השורשים: פתרו את [[${it.tidy} = 0]]`;
export const rows2 = [{ name: 'x =' }, { name: 'x =' }];
export const check2 = (it, vals) => rootBoxes([it.r1, it.r2], vals, (x) => valueAt(it, x), 0, ['שורש הראשון', 'שורש השני'],
  (i, v, nums) => (nums.filter((x) => x === v).length > 1 && valueAt(it, v) === 0 ? null : subMsg(v, valueAt(it, v), 0, `הביטוי [[${it.tidy}]]`)));
export const solved2 = (it) => `[[x = ${num(it.r1)}]] או [[x = ${num(it.r2)}]]`;

/* step 3 */
export function wrong3(it, said) {
  const O = it.opts3.find((o) => o.key === said), R = it.opts3.find((o) => o.key === it.right3);
  const mid = Math.floor((it.r1 + it.r2) / 2);
  const xs = [it.r1 - 2, it.r2 + 2, mid, mid + 1, it.r1 - 1, it.r2 + 1].filter((x) => x !== it.r1 && x !== it.r2);
  const t = xs.find((x) => O.has(x) && !R.has(x));
  if (t !== undefined) {
    const y = `[[${num(valueAt(it, t))}]]`;
    return `התשובה שבחרתם כוללת את [[${num(t)}]], אבל שם הביטוי [[${it.tidy}]] שווה ${y}, ו-${y} לא ${it.op.startsWith('<') ? 'קטן' : 'גדול'} מ-[[0]]`;
  }
  const u = xs.find((x) => R.has(x) && !O.has(x));
  return `גם [[${num(u)}]] הוא פתרון, והוא חסר בתשובה שבחרתם`;
}
export function why3(it) {
  const where = it.right3 === 'in' ? 'בין השורשים היא מתחת לציר ה-[[x]]' : 'משני צדי השורשים היא מעל ציר ה-[[x]]';
  return `הפרבולה ישרה (מחייכת): ${where}${it.strict ? '' : ', והשורשים עצמם כלולים'}`;
}
export const LESSON = {
  SQ: 'לא מוציאים שורש משני האגפים: כך מאבדים חלק מהפתרון', FACT: 'לא מחלקים ב-[[x]]: כך מאבדים חלק מהפתרון', GEN: 'קודם מסדרים, ואז מחפשים שורשים',
};
export const lesson = (it) => LESSON[it.kind];
