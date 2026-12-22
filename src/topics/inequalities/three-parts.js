/* "שלושה חלקים" (qtypes ineq-3-1-d), chapter "3. מערכת אי-שוויונות" (plan-tapline.md T2 + Fable review). lo < ax + b <= hi, typed.
   POS a > 0 "-3 < 2x + 1 <= 7" (the four sign pairs equally) 2 : NEG a < 0 "-3 < 1 - 2x <= 7" 1 (until Sulaiman answers). NEG
   cards always have two DIFFERENT signs: the ends change places and each sign goes with its end, so copying the signs in order
   is wrong there. |a| 2…5, b ±1…9, the solution's ends whole, −8…8, 2…8 apart. Step 1 the middle keeps only ax (Slots), step 2
   the two ends (the smaller one on the left), step 3 the signs (dblOpts). His card is dealt once among the first 8.
   Pure logic, no React. Tests: ./three-parts.test.mjs */
import { ri, bag, deckOf, withFixed, dblOpts, dblStr, dblKey, COMBOS, boxes, num } from './iq-kit.js';
import { nz, slotBoxes, par } from '../equations-advanced/more-kit.js';
import { poly, term } from '../new/core.js';

export const TEXT = {
  title: 'שלושה חלקים', head: 'פתרו את אי-השוויון: עושים אותה פעולה בכל שלושת החלקים',
  label1: '1. הפעולה הראשונה', line1: 'משאירים באמצע רק את האיבר עם [[x]]:', signed: 'מספר שלילי כותבים עם מינוס, למשל [[-4]]',
  label2: '2. מחלקים', label3: '3. הסימנים', ask3: 'מה הפתרון?',
  order: 'את המספר הקטן יותר כותבים משמאל', all: 'את הפעולה עושים בכל שלושת החלקים',
  why: { POS: 'חילקנו במספר חיובי, ולכן כל סימן נשאר במקומו', NEG: 'חילקנו במספר שלילי: הקצוות התחלפו, וכל סימן עבר יחד עם הקצה שלו' },
  lesson: { POS: 'אי-שוויון עם שלושה חלקים הוא שני אי-שוויונות יחד, ולכן כל פעולה עושים בשלושת החלקים', NEG: 'כשמחלקים במספר שלילי, הקצוות מתחלפים, וכל קצה לוקח איתו את הסימן שלו' },
};
const op = (closed) => (closed ? '<=' : '<');
/** the solution's ends n1 < n2 and the SHOWN signs sl, sr (true = with equality), left to right */
export function build(key, a, b, n1, n2, sl, sr) {
  const neg = a < 0, lo = (neg ? n2 : n1) * a + b, hi = (neg ? n1 : n2) * a + b;
  const mid = neg ? `${num(b)} - ${term(-a, 'x')}` : poly([a, b]);
  const text = `${num(lo)} ${op(sl)} ${mid} ${op(sr)} ${num(hi)}`;
  return { key, kind: neg ? 'NEG' : 'POS', a, b, lo, hi, L: lo - b, R: hi - b, n1, n2, sl, sr, cl: neg ? sr : sl, ch: neg ? sl : sr, mid, text, sig: text };
}
const KINDS = [...COMBOS.map((c) => `POS ${c}`), 'NEG oc', 'NEG co'];
export function make(r = Math.random, kind = 'POS oc', key = 'd1') {
  const [k, c] = kind.split(' '), len = ri(r, 2, 8), n1 = ri(r, -8, 8 - len);
  const a = ri(r, 2, 5) * (k === 'NEG' ? -1 : 1), b = k === 'NEG' ? ri(r, 1, 9) : nz(r, -9, 9);
  return build(key, a, b, n1, n1 + len, c[0] === 'c', c[1] === 'c');
}
export const FIXED = [(key) => build(key, 2, 1, -2, 3, false, true)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, [2, 2, 2, 2, 2, 2]), make, 'd'), FIXED);

/* step 1: א < ax <= ב */
export const parts1 = (it) => ['א', ` ${op(it.sl)} ${term(it.a, 'x')} ${op(it.sr)} `, 'ב'];
export function msgs1(it, vs) {
  const { b, lo, hi, L, R } = it, out = [], add = (t) => { if (!out.includes(t)) out.push(t); };
  vs.forEach((v, i) => {
    const e = i ? hi : lo;
    if (v === (i ? R : L)) return;
    if (v === e) add(TEXT.all);
    else if (v === e + b) add(it.kind === 'NEG' ? `באמצע יש גם [[${b}]], ולכן מחסרים [[${b}]] מכל חלק` : b > 0 ? `באמצע מוסיפים [[${b}]], ולכן מחסרים [[${b}]] מכל חלק` : `באמצע מחסרים [[${-b}]], ולכן מוסיפים [[${-b}]] לכל חלק`);
    else add(`בתיבה ${i ? 'ב' : 'א'} מחשבים [[${num(e)} ${b > 0 ? '-' : '+'} ${Math.abs(b)}]]`);
  });
  return out;
}
export const check1 = (it, vals) => slotBoxes([it.L, it.R], vals, (vs) => msgs1(it, vs));
export const line2 = (it) => `${num(it.L)} ${op(it.sl)} ${term(it.a, 'x')} ${op(it.sr)} ${num(it.R)}`;
export const solved1 = (it) => (it.b > 0 ? `מחסרים [[${it.b}]] מכל חלק: [[${line2(it)}]]` : `מוסיפים [[${-it.b}]] לכל חלק: [[${line2(it)}]]`);
/* step 2: the two ends */
export const rows2 = [{ name: 'הקצה השמאלי' }, { name: 'הקצה הימני' }];
export const ask2 = (it) => `מחלקים ב-[[${par(it.a)}]] את שלושת החלקים. בין אילו מספרים נמצא [[x]]? ${TEXT.order}`;
export function msgs2(it, vs) {
  const { n1, n2, a, L, R } = it;
  if (vs[0] === n2 && vs[1] === n1) return [TEXT.order];
  if (it.kind === 'NEG' && vs[0] === -n2 && vs[1] === -n1) return [`מחלקים במספר [[${num(a)}]], לא במספר [[${-a}]]`];
  return [`הקצוות הם התוצאות של [[${num(L)} ÷ ${par(a)}]] ושל [[${num(R)} ÷ ${par(a)}]]`];
}
export function check2(it, vals) {
  const r = boxes([it.n1, it.n2], vals, () => '-', ['קצה השמאלי', 'קצה הימני']);
  if (!r.ok || r.ok.every(Boolean)) return r;
  const vs = vals.map((v) => Number(String(v).trim().replace(/[−–]/g, '-').replace(',', '.')));
  return { ...r, msgs: msgs2(it, vs) };
}
export const solved2 = (it) => `[[x]] נמצא בין [[${num(it.n1)}]] לבין [[${num(it.n2)}]]`;
/* step 3: the signs */
export const opts3 = (it) => dblOpts(it.n1, it.n2);
export const right3 = (it) => dblKey(it.cl, it.ch);
export function wrong3(it, said) {
  return [[it.n1, it.cl, said[0] === 'c'], [it.n2, it.ch, said[1] === 'c']].filter(([, t, s]) => t !== s).map(([n, closed]) => {
    const e = it.a * n + it.b;
    return `כש-[[x = ${num(n)}]] באמצע יש [[${num(e)}]], ולידו הסימן [[${op(closed)}]], ולכן ${closed ? `גם [[${num(n)}]] פתרון` : `המספר [[${num(n)}]] לא פתרון`}`;
  }).join('\n');
}
export const why3 = (it) => TEXT.why[it.kind];
export const answer = (it) => dblStr(it.n1, it.cl, it.ch, it.n2);
export const lesson = (it) => TEXT.lesson[it.kind];
