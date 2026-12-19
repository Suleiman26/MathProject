/* "על ישר אחד?" (qtypes lf-9-1-b), tab "תרגול נוסף" of chapter "9. ישר מ-2 נקודות" (no sub-units).
   Three points: step 1 the slopes AB and BC (typed), step 2 are the three on one line?
   Pure logic, no React. Tests: node --test src/topics/linear-function/collinear.test.mjs
   Card: x_A < x_B < x_C in −6..9, gaps 1..4, |y| ≤ 15. BOTH slopes on EVERY card are in ±2, ±3, ±4, ±0.5, ±1.5,
   ±2.5 (Fable MUST: typeable; never ±1, where "flipped" = right; never 0). A half slope sits over an even Δx, so every
   point is whole. A half slope on 25% of cards (typed "1.5"; "3/2" also accepted).
   Kinds: on one line 50% (equal Δx on 30% of these, so "even steps ⇒ yes" fails), off 50%: the same Δy over a
   different Δx (50% of off: "y goes up evenly" looks like a line) or C off by 1..2 in y (Δx equal on 40% of these: Fable,
   Δy always different). Shortcut rates: see the test. */
import { ri, pick, pt, minus, checkNums, slopeTrap } from './more-kit.js';

export const TEXT = {
  title: 'על ישר אחד?',
  label1: 'שני שיפועים',
  formula: 'נוסחת השיפוע: [[m = {y_2 - y_1|x_2 - x_1}]]',
  label2: 'ישר אחד?',
  ask2: 'האם [[A]], [[B]] ו-[[C]] על ישר אחד?',
  yes: 'כן, על ישר אחד',
  no: 'לא, לא על ישר אחד',
  lesson: 'שלוש נקודות על ישר אחד רק אם השיפוע בין כל שתיים מהן שווה',
};
export const SLOPES = [2, 3, 4, 0.5, 1.5, 2.5].flatMap((s) => [s, -s]);
export const okSlope = (s) => SLOPES.some((t) => Math.abs(t - s) < 1e-9);
const isHalf = (s) => !Number.isInteger(s);

export function make(r = Math.random) {
  const col = r() < 0.5;
  const kind = col ? (r() < 0.3 ? 'colEq' : 'colDiff') : (r() < 0.5 ? 'offDy' : 'offE');
  const eqX = kind === 'colEq' || (kind === 'offE' && r() < 0.4);
  const wantHalf = r() < 0.25;
  for (;;) {
    const d1 = ri(r, 1, 4);
    const d2 = eqX ? d1 : ri(r, 1, 4);
    if (!eqX && d1 === d2) continue;
    const m1 = pick(r, SLOPES);
    const dy1 = m1 * d1;
    let dy2;
    if (kind === 'colEq' || kind === 'colDiff') dy2 = m1 * d2;
    else if (kind === 'offDy') dy2 = dy1;
    else dy2 = m1 * d2 + ri(r, 1, 2) * pick(r, [-1, 1]);
    if (!Number.isInteger(dy1) || !Number.isInteger(dy2)) continue;
    const m2 = dy2 / d2;
    if (!okSlope(m2)) continue;
    if (kind === 'offE' && dy1 === dy2) continue;
    if ((isHalf(m1) || isHalf(m2)) !== wantHalf) continue;
    const xA = ri(r, -6, 9 - d1 - d2), yA = ri(r, -12, 12);
    const A = { x: xA, y: yA }, B = { x: xA + d1, y: yA + dy1 }, C = { x: xA + d1 + d2, y: yA + dy1 + dy2 };
    if ([A, B, C].some((p) => Math.abs(p.y) > 15)) continue;
    return { kind, col, A, B, C, d1, d2, dy1, dy2, m1, m2, sig: `${A.x},${A.y},${B.x},${B.y},${C.x},${C.y}` };
  }
}

export const head = (it) => `הנקודות [[${pt('A', it.A.x, it.A.y)}]], [[${pt('B', it.B.x, it.B.y)}]] ו-[[${pt('C', it.C.x, it.C.y)}]]`;

/* step 1 */
export const NAMES = ['שיפוע AB', 'שיפוע BC'];
export const rows1 = () => NAMES.map((name) => ({ name, unit: '' }));
export function msgSlope(name, dy, dx, v) {
  switch (slopeTrap(dy, dx, v)) {
    case 'flip': return `${name}: הפרש ה-[[y]] במונה והפרש ה-[[x]] במכנה, לא הפוך`;
    case 'sign': return `${name}: בדקו את הסימן. מחסרים באותו סדר במונה ובמכנה`;
    case 'nodiv': return `${name}: זה רק הפרש ה-[[y]], וצריך לחלק אותו בהפרש ה-[[x]]`;
    default: return `${name}: הפרש ה-[[y]] חלקי הפרש ה-[[x]] בין שתי הנקודות`;
  }
}
export function check1(it, vals) {
  const d = [[it.dy1, it.d1], [it.dy2, it.d2]];
  return checkNums([it.m1, it.m2], vals, (i, v) => msgSlope(NAMES[i], d[i][0], d[i][1], v), NAMES);
}
export const solved1 = (it) => [
  `[[m_{AB} = {${minus(it.B.y, it.A.y)}|${minus(it.B.x, it.A.x)}} = ${it.m1}]]`,
  `[[m_{BC} = {${minus(it.C.y, it.B.y)}|${minus(it.C.x, it.B.x)}} = ${it.m2}]]`,
];

/* step 2 */
export const opts2 = () => [{ key: 'yes', text: TEXT.yes }, { key: 'no', text: TEXT.no }];
export const right2 = (it) => (it.col ? 'yes' : 'no');
export function msg2(it) {
  if (it.col) return `השיפועים שווים: [[${it.m1}]] וגם [[${it.m2}]]`;
  if (it.kind === 'offDy') {
    const dir = it.dy1 > 0 ? 'עולה' : 'יורד';
    return `ה-[[y]] ${dir} ב-[[${Math.abs(it.dy1)}]] בכל פעם, אבל ה-[[x]] עולה פעם ב-[[${it.d1}]] ופעם ב-[[${it.d2}]]: השיפועים [[${it.m1}]] ו-[[${it.m2}]]`;
  }
  return `השיפועים שונים: [[${it.m1}]] ו-[[${it.m2}]]`;
}
export const why2 = (it) => (it.col
  ? `השיפוע בין כל שתי נקודות הוא [[${it.m1}]]: הנקודות על ישר אחד`
  : `השיפועים [[${it.m1}]] ו-[[${it.m2}]] שונים: הנקודות לא על ישר אחד`);
