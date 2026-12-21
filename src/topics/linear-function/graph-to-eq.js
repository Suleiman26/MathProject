/* "איזו משוואה לישר?" (qtypes lf-6-3-a), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b".
   A drawn line with two marked dots: step 1 b (where it cuts the y axis), step 2 the whole equation, typed (ExprStep,
   checked by value: any order, 1/2x, x/2, 0.5x).
   Pure logic, no React. Tests: node --test src/topics/linear-function/graph-to-eq.test.mjs
   Card: slope ±1 (20%), ±1/2 (20%), ±2 / ±3 (60%); b in ±1..±5, |b| ≠ |m|; dots at (0, b) and (x, y) with |x| 2 or 3
   (2 or 4 for a half), |y| ≤ 7, y ≠ 0 (else the dot marks the x-crossing).
   Step 2 slips, by value: m and b swapped; −m; 1/m; the change of y not divided (m·|x|). A value that fits two of them
   (half slope, |x| = 4) gets the value line. Sulaiman's own card ((0, 1), (2, −3)) is dealt once among the first 8. */
import { ri, pick, checkNums, short, lineFrac, makeDeck } from './more-kit.js';
import { readExpr, same, constDiff, hasX, niceValue } from '../../components/expr-step/expr-read.js';
import { withFixed } from '../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'איזו משוואה לישר?',
  head: 'קראו מהגרף וכתבו את משוואת הישר',
  label1: 'החיתוך עם ציר y',
  intro1: 'באיזה [[y]] הישר חותך את ציר ה-[[y]]?',
  label2: 'משוואת הישר',
  ask2: 'מצאו את השיפוע לפי שתי הנקודות המסומנות וכתבו את כל המשוואה',
  lesson: '[[b]] הוא המקום שבו הישר חותך את ציר ה-[[y]], והשיפוע הוא השינוי ב-[[y]] חלקי השינוי ב-[[x]]',
};
export function card(m, b, x) { return { m, b, x, y: m * x + b, sig: `${m},${b},${x}` }; }
export function make(r = Math.random) {
  const k = r();
  const m = (k < 0.2 ? 1 : k < 0.4 ? 0.5 : pick(r, [2, 3])) * pick(r, [-1, 1]);
  for (;;) {
    const b = ri(r, 1, 5) * pick(r, [-1, 1]);
    const x = pick(r, m % 1 ? [2, 4] : [2, 3]) * pick(r, [-1, 1]);
    const y = m * x + b;
    if (Math.abs(b) === Math.abs(m) || !y || Math.abs(y) > 7) continue;
    return card(m, b, x);
  }
}
export const FIXED = card(-2, 1, 2);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);
export const dots = (it) => [{ x: 0, y: it.b }, { x: it.x, y: it.y }];

/* step 1 */
export const rows1 = () => [{ name: 'b =', unit: '' }];
export function msg1(it, v) {
  if (Math.abs(v + it.b / it.m) < 1e-6) return 'זה החיתוך עם ציר ה-[[x]]';
  if (v === -it.b) return 'בדקו: הישר חותך את ציר ה-[[y]] מעל הראשית או מתחתיה?';
  const t = short(v);
  return t === null ? TEXT.intro1 : `הנקודה [[(0, ${t})]] לא על הישר`;
}
export const check1 = (it, vals) => checkNums([it.b], vals, (i, v) => msg1(it, v), ['[[b]]']);
export const solved1 = (it) => `הישר עובר דרך [[(0, ${it.b})]], ולכן [[b = ${it.b}]]`;

/* step 2 */
export const slips = (it) => [
  [`(${it.b})*x+(${it.m})`, 'swap'],
  [`(${-it.m})*x+(${it.b})`, 'sign'],
  [`x/(${it.m})+(${it.b})`, 'flip'],
  [`(${it.m * Math.abs(it.x)})*x+(${it.b})`, 'nodiv'],
];
export const rightExpr = (it) => `(${it.m})*x+(${it.b})`;
export function line2(it, key) {
  switch (key) {
    case 'swap': return 'החלפתם בין השיפוע לבין המספר החופשי';
    case 'sign': return it.m < 0 ? 'הישר יורד משמאל לימין, ולכן השיפוע שלילי' : 'הישר עולה משמאל לימין, ולכן השיפוע חיובי';
    case 'flip': return 'השיפוע הוא השינוי ב-[[y]] חלקי השינוי ב-[[x]], לא להפך';
    default: return `זה השינוי ב-[[y]] בין שתי הנקודות. חלקו אותו בשינוי ב-[[x]]`;
  }
}
export const MSG2 = {
  noX: 'כתבו גם את השיפוע כפול [[x]]',
  num: 'השיפוע נכון. בדקו את המספר החופשי',
  generic: 'מצאו שוב את השיפוע לפי שתי הנקודות המסומנות',
};
/** typed → { empty } | { note } | { ok: true } | { ok: false, msg, why } (why: which rule fired, for the tests) */
export function check2(it, typed) {
  const r = readExpr(typed);
  if (r.empty) return { empty: true };
  if (r.note) return { note: r.note };
  const t = r.ast;
  if (same(t, rightExpr(it))) return { ok: true };
  if (!hasX(t)) return { note: MSG2.noX };
  const hit = slips(it).filter(([e]) => !same(e, rightExpr(it)) && same(t, e));
  if (hit.length === 1) return { ok: false, msg: line2(it, hit[0][1]), why: hit[0][1] };
  if (constDiff(t, rightExpr(it))) return { ok: false, msg: MSG2.num, why: 'num' };
  for (const x of [it.x, 0]) {
    const mine = niceValue(t, x), real = it.m * x + it.b;
    if (mine !== null && Number(mine) !== real) return { ok: false, msg: `בהצבה של [[x = ${x}]] מקבלים [[y = ${mine}]], ובגרף [[y = ${real}]]`, why: 'value' };
  }
  return { ok: false, msg: MSG2.generic, why: 'generic' };
}
export const eqText = (it) => (it.m % 1 ? lineFrac(it.m * 2, 2, it.b) : lineFrac(it.m, 1, it.b));
/** the changes from the left dot to the right one, in words: no unreduced fraction, no minus under a bar */
export const solved2 = (it) => {
  const s = Math.sign(it.x), slope = it.m % 1 ? `${it.m < 0 ? '-' : ''}{1|2}` : `${it.m}`;
  return [`השינוי ב-[[y]] הוא [[${s * (it.y - it.b)}]] והשינוי ב-[[x]] הוא [[${Math.abs(it.x)}]], ולכן [[m = ${slope}]]`, `[[${eqText(it)}]]`];
};
