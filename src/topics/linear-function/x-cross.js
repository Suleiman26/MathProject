/* "איפה הישר חוצה את ציר x" (qtypes lf-6-2-c), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b" (unit "תרגול").
   A line: step 1 the point where it cuts the x axis (x =, y =), step 2 where it is positive.
   Pure logic, no React. Tests: node --test src/topics/linear-function/x-cross.test.mjs
   Card: root r in ±2..±6 (not ±1: the counter-point of step 2 is a whole x strictly between r and 0), m in ±2..±5
   (|m| ≥ 2: with m = −1 the slip "x = b" equals r), b = −m·r (never 0, |b| ≤ 30). Signs of m and r 50/50 each;
   25% written with the free number first.
   Step 1 slips of the x box: −b (moved b, did not divide by m), b/m = −r (the sign when moving b), b (the free
   number: where it cuts the y axis), 0 (the y-axis point). All differ from r and from each other (|m| ≥ 2, b ≠ 0).
   No step-1 line evaluates y at an x (that would tell the sign on one side of r, i.e. step 2).
   Step 2 (Fable MUST, one defensible answer): ask for the WHOLE positive domain; four options "x > r", "x < r",
   "x > 0", "x < 0" (2 × 2, no centre). A wrong "x > 0" / "x < 0" gets a computed counter-point: a whole x inside
   the chosen set where y < 0, else a whole x outside it where y > 0. */
import { ri, pick, shuffle, lineStr, checkNums } from './more-kit.js';

export const TEXT = {
  title: 'חיתוך עם ציר x',
  label1: 'החיתוך עם ציר x',
  intro1: 'באיזו נקודה הישר חותך את ציר ה-[[x]]?',
  label2: 'מתי חיובית?',
  ask2: 'מהו תחום החיוביות של הפונקציה: כל ערכי ה-[[x]] שבהם [[y > 0]]?',
  lesson: 'החיתוך עם ציר ה-[[x]]: מציבים [[y = 0]] ופותרים. ישר עולה חיובי מימין לנקודה הזו, ישר יורד משמאל לה',
};

export function make(r = Math.random) {
  const mSign = pick(r, [-1, 1]), rSign = pick(r, [-1, 1]);
  const root = ri(r, 2, 6) * rSign;
  const m = ri(r, 2, 5) * mSign;
  const b = -m * root;
  const flip = r() < 0.25;
  const opts = shuffle(r, ['gtR', 'ltR', 'gt0', 'lt0']);
  return { m, b, root, flip, line: lineStr(m, b, flip), opts, right2: m > 0 ? 'gtR' : 'ltR', sig: `${m},${root}` };
}

export const head = (it) => `הישר [[${it.line}]]`;
export const rows1 = () => [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }];
export const MSG1 = {
  y: 'על ציר ה-[[x]], ה-[[y]] של כל נקודה הוא [[0]]',
  sign: 'בדקו את הסימן כשמעבירים את המספר החופשי לאגף השני',
  zero: 'בנקודה שבה [[x = 0]] הישר חותך את ציר ה-[[y]], לא את ציר ה-[[x]]: על ציר ה-[[x]], ה-[[y]] הוא [[0]]',
  other: 'מציבים [[y = 0]] במשוואה ופותרים',
};
export function slipOf(it, v) {
  if (v === -it.b) return 'nodiv';
  if (v === -it.root) return 'sign';
  if (v === it.b) return 'b';
  if (v === 0) return 'zero';
  return null;
}
export function msgX(it, v) {
  switch (slipOf(it, v)) {
    case 'nodiv': return `אחרי שמעבירים את המספר החופשי לאגף השני, עוד מחלקים ב-[[${it.m}]]`;
    case 'sign': return MSG1.sign;
    case 'b': return `[[${it.b}]] הוא המספר החופשי: שם הישר חותך את ציר ה-[[y]]`;
    case 'zero': return MSG1.zero;
    default: return MSG1.other;
  }
}
export function check1(it, vals) {
  const r = checkNums([it.root, 0], vals, (i, v) => (i === 0 ? msgX(it, v) : MSG1.y), ['[[x]]', '[[y]]']);
  // a wrong x already says where y = 0 is looked for: the y line only when x is right or the y box alone is wrong
  if (r.ok && !r.ok[0] && !r.ok[1] && slipOf(it, r.read[0]) === 'zero') r.msgs = [MSG1.zero];
  return r;
}
export const solved1 = (it) => `[[0 = ${it.line.replace(/^y = /, '')}]], ולכן [[x = ${it.root}]]: הנקודה [[(${it.root}, 0)]]`;

/* step 2 */
export const optText = (it, k) => ({ gtR: `[[x > ${it.root}]]`, ltR: `[[x < ${it.root}]]`, gt0: '[[x > 0]]', lt0: '[[x < 0]]' }[k]);
const inSet = (it, k, x) => ({ gtR: x > it.root, ltR: x < it.root, gt0: x > 0, lt0: x < 0 }[k]);
const yAt = (it, x) => it.m * x + it.b;
const XS = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10];
/** a whole x that shows the chosen set is wrong: inside it with y < 0, else outside it with y > 0 */
export function counter(it, k) {
  const near = XS.slice().sort((p, q) => Math.abs(p - it.root) - Math.abs(q - it.root) || Math.abs(p) - Math.abs(q));
  const bad = near.find((x) => inSet(it, k, x) && yAt(it, x) < 0);
  if (bad !== undefined) return { x: bad, y: yAt(it, bad), inside: true };
  const miss = near.find((x) => !inSet(it, k, x) && yAt(it, x) > 0);
  return miss !== undefined ? { x: miss, y: yAt(it, miss), inside: false } : null;
}
const dirLine = (it) => (it.m > 0
  ? `השיפוע חיובי: הישר עולה, ולכן הוא מעל ציר ה-[[x]] כאשר [[x > ${it.root}]]`
  : `השיפוע שלילי: הישר יורד, ולכן הוא מעל ציר ה-[[x]] כאשר [[x < ${it.root}]]`);
export function msg2(it, k) {
  if (k === 'gt0' || k === 'lt0') {
    const c = counter(it, k);
    const pt = c.inside
      ? `כאשר [[x = ${c.x}]] הפונקציה שלילית: [[y = ${c.y}]]`
      : `גם כאשר [[x = ${c.x}]] הפונקציה חיובית: [[y = ${c.y}]]`;
    return `חיובית פירושו [[y > 0]]: הסימן של [[x]] לא קובע. ${pt}`;
  }
  return dirLine(it);
}
export const why2 = dirLine;
