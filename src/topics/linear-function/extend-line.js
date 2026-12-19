/* "המשיכו את הישר" (qtypes lf-9-1-g), tab "תרגול נוסף" of chapter "9. ישר מ-2 נקודות" (no sub-units).
   Two points: step 1 the equation (m =, b =), step 2 y at a far x that no drawing reaches.
   Pure logic, no React. Tests: node --test src/topics/linear-function/extend-line.test.mjs
   Card: m in ±2..±5; x_A, x_B in −6..6, both ≠ 0 (a point on the y axis hands b over), |Δx| 2..4 (with |Δx| = 1
   "forgot to divide" would be right); b in −9..9 with b ≠ 0 (Fable MUST: with b = 0 the step-2 slip "forgot b"
   equals the answer, and "the pattern from A" would work), b ≠ y_A, b ≠ y_B. Far X in 10..40 (70%) or −30..−10
   (30%), |m·X + b| ≤ 250. */
import { ri, pick, pt, minus, br, lineStr, checkNums, slopeTrap } from './more-kit.js';

export const TEXT = {
  title: 'המשיכו את הישר',
  label1: 'משוואת הישר',
  intro1: 'מצאו את [[m]] ואת [[b]] במשוואה [[y = mx + b]]',
  label2: 'נקודה רחוקה',
  lesson: 'שתי נקודות נותנות את המשוואה, והמשוואה נותנת כל נקודה על הישר, גם רחוק מהשרטוט',
};

export function make(r = Math.random) {
  const far = r() < 0.7 ? 'pos' : 'neg';
  for (;;) {
    const m = ri(r, 2, 5) * pick(r, [-1, 1]);
    const b = ri(r, 1, 9) * pick(r, [-1, 1]);
    const xA = ri(r, -6, 6), xB = ri(r, -6, 6);
    const dx = xB - xA;
    if (!xA || !xB || Math.abs(dx) < 2 || Math.abs(dx) > 4) continue;
    const A = { x: xA, y: m * xA + b }, B = { x: xB, y: m * xB + b };
    if (b === A.y || b === B.y) continue;
    const X = far === 'pos' ? ri(r, 10, 40) : ri(r, -30, -10);
    const Y = m * X + b;
    if (Math.abs(Y) > 250) continue;
    return { m, b, A, B, dx, dy: B.y - A.y, X, Y, far, line: lineStr(m, b), sig: `${A.x},${A.y},${B.x},${B.y}` };
  }
}

export const head = (it) => `ישר עובר דרך [[${pt('A', it.A.x, it.A.y)}]] ודרך [[${pt('B', it.B.x, it.B.y)}]]`;

/* step 1 */
export const rows1 = () => [{ name: 'm =', unit: '' }, { name: 'b =', unit: '' }];
export function msgM(it, v) {
  switch (slopeTrap(it.dy, it.dx, v)) {
    case 'flip': return 'הפכתם: הפרש ה-[[y]] במונה והפרש ה-[[x]] במכנה';
    case 'sign': return 'בדקו את הסימן: מחסרים באותו סדר במונה ובמכנה';
    case 'nodiv': return 'זה רק הפרש ה-[[y]], וצריך לחלק אותו בהפרש ה-[[x]]';
    default: return 'השיפוע: הפרש ה-[[y]] חלקי הפרש ה-[[x]] בין שתי הנקודות';
  }
}
/** the b box: mOk = the m box is right */
export function msgB(it, v, mOk) {
  if (v === it.A.y || v === it.B.y) return '[[b]] הוא ה-[[y]] כאשר [[x = 0]], והנקודה הזו לא על ציר ה-[[y]]';
  if (mOk && (v === it.A.y + it.m * it.A.x || v === it.B.y + it.m * it.B.x)) return 'מציבים נקודה במשוואה ומעבירים אגף: בדקו את הסימן';
  if (mOk) return `הציבו את [[A]] במשוואה [[${lineStr(it.m, 0)} + b]] ומצאו את [[b]]`;
  return 'קודם מצאו את [[m]], ואז הציבו נקודה במשוואה';
}
export function check1(it, vals) {
  const r = checkNums([it.m, it.b], vals, () => '', ['[[m]]', '[[b]]']);
  if (!r.ok) return r;
  const msgs = [];
  if (!r.ok[0]) msgs.push(msgM(it, r.read[0]));
  if (!r.ok[1]) msgs.push(msgB(it, r.read[1], r.ok[0]));
  return { ...r, msgs };
}
export const solved1 = (it) => [
  `[[m = {${minus(it.B.y, it.A.y)}|${minus(it.B.x, it.A.x)}} = ${it.m}]]`,
  `מציבים את [[A]]: [[${it.A.y} = ${it.m} · ${br(it.A.x)} + b]], ולכן [[b = ${it.b}]]`,
  `המשוואה: [[${it.line}]]`,
];

/* step 2 */
export const intro2 = (it) => `מה [[y]] כאשר [[x = ${it.X}]]?`;
export const rows2 = () => [{ name: 'y =', unit: '' }];
export function msg2(it, v) {
  if (v === it.m * it.X) return `שכחתם את המספר החופשי [[b = ${it.b}]]`;
  if (v === it.m * it.X - it.b) return `שימו לב לסימן של [[b = ${it.b}]]`;
  return `הציבו [[x = ${it.X}]] במשוואה [[${it.line}]]`;
}
export const check2 = (it, vals) => checkNums([it.Y], vals, (i, v) => msg2(it, v), ['[[y]]']);
export const solved2 = (it) => `[[y = ${it.m} · ${br(it.X)} ${it.b < 0 ? '-' : '+'} ${Math.abs(it.b)} = ${it.Y}]]`;
