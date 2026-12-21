/* "מסגרת ושביל" (qtypes qs-6-1-g), chapter "6. שאלות מילוליות"; UI ./FramePath.jsx, picture ./FramePic.jsx.
   A rectangle a × b with a strip of width x around it; the total area N is known. Step 1 how many times x is added to
   each side, step 2 the reduced quadratic, step 3 the width.
   Kinds (bag 6), [p, q] = how many times x is added to a and to b:
     FRAME 3   a picture frame, all four sides [2, 2]
     PATH3 2   a garden by a wall, a path on the other three sides [2, 1] (wall above) or [1, 2] (wall at the side)
     PATH2 1   a path on two adjacent sides [1, 1]
   a (across), b (down) even, different, 6..40, x ∈ 2..5, N ≤ 2000. Everything divides to whole numbers by d = 4 / 2 / 1.
   Sulaiman's own card (20 × 30, 1064, x = 4) is dealt once among the first 8.
   Shortcuts: "2, 2" 50% (paths were added: with frames only it was 100%). Pure logic, no React. Tests: frame-path.test.mjs */
import { num, poly, bag, deckOf, withFixed, ri, pick, plus, noStop, checkBoxes, readNum, slip, twoBoxes, MOVE_SIGN, NAMES_Q } from './qs-kit.js';

export const TEXT = {
  title: 'מסגרת ושביל', scale: 'הציור לא בקנה מידה', label1: '1. המידות', line1: 'כמה פעמים נוסף [[x]] לכל מידה?',
  label2: '2. מסדרים', label3: '3. הרוחב', gen: 'פתחו סוגריים: כל איבר כפול כל איבר',
};
const DIVIDE = { FRAME: 4, PATH3: 2, PATH2: 1 };
const grow = (v, n) => `(${v} + ${n === 1 ? '' : n}x)`;

function build(kind, wall, a, b, x, key) {
  const [p, q] = kind === 'FRAME' ? [2, 2] : kind === 'PATH2' ? [1, 1] : wall === 'TOP' ? [2, 1] : [1, 2];
  const N = (a + p * x) * (b + q * x), d = DIVIDE[kind], A = (a * q + b * p) / d, B = (a * b - N) / d;
  const frame = kind === 'FRAME', unit = frame ? 'ס״מ' : 'מטרים', sq = frame ? 'סמ״ר' : 'מ״ר';
  const text = frame
    ? `תמונה שמידותיה [[${a}]] ס״מ על [[${b}]] ס״מ מוקפת מסגרת ברוחב אחיד. השטח של התמונה עם המסגרת הוא [[${N}]] ${sq}. מה רוחב המסגרת?`
    : `מידות של גינה מלבנית הן [[${a}]] מטרים על [[${b}]] מטרים. ${kind === 'PATH3' ? 'צד אחד שלה צמוד לקיר, ומשלושת הצדדים האחרים יש שביל ברוחב אחיד' : 'משני צדדים סמוכים שלה יש שביל ברוחב אחיד'}. השטח של הגינה עם השביל הוא [[${N}]] ${sq}. מה רוחב השביל?`;
  return {
    key, kind, wall: kind === 'PATH3' ? wall : '', a, b, x, p, q, N, d, A, B, unit, text, what: frame ? 'המסגרת' : 'השביל',
    mark: `נסמן ב-[[x]] את רוחב ${frame ? 'המסגרת' : 'השביל'}`, sig: `${kind}|${wall}|${a}|${b}|${x}`,
    parts1: [`(${a} + `, 'א', `x)(${b} + `, 'ב', 'x)'], tail1: [`= ${N}`], eq1: `${grow(a, p)}${grow(b, q)} = ${N}`, eq2: `${poly([1, A, B])} = 0`,
    line2: `פותחים סוגריים${d === 1 ? ' ומעבירים הכול לאגף שמאל' : `, מעבירים הכול לאגף שמאל ומחלקים ב-[[${d}]]`}:`,
  };
}
export function make(r = Math.random, kind = 'FRAME', key = 'f1') {
  for (let t = 0; t < 400; t++) {
    const a = 2 * ri(r, 3, 20), b = 2 * ri(r, 3, 20), x = ri(r, 2, 5);
    if (a === b || Math.max(a, b) > 3 * Math.min(a, b)) continue;
    const it = build(kind, pick(r, ['TOP', 'SIDE']), a, b, x, key);
    if (it.N <= 2000) return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build('FRAME', 'TOP', 20, 30, 4, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['FRAME', 'PATH3', 'PATH2'], [3, 2, 1]), make, 'f'), FIXED); }

/* step 1: (a + אx)(b + בx) = N */
function msg1(it, side, want, v) {
  if (want === 2 && v === 1) return `${it.what} ${it.kind === 'FRAME' ? 'נמצאת' : 'נמצא'} משני הצדדים של המידה [[${side}]]`;
  if (want === 1 && v === 2) return `למידה [[${side}]] השביל נוסף רק מצד אחד`;
  if (v === 0) return `גם המידה [[${side}]] גדלה`;
  return `הסתכלו בציור: מכמה צדדים נוסף [[x]] למידה [[${side}]]?`;
}
export const check1 = (it, vals) => twoBoxes([it.p, it.q], vals, NAMES_Q,
  ([va, vb], ok) => [...(ok[0] ? [] : [msg1(it, it.a, it.p, va)]), ...(ok[1] ? [] : [msg1(it, it.b, it.q, vb)])]);

/* step 2: x^2 + אx + ב = 0 */
export function msgs2(it, [va, vb], ok) {
  const { A, B, a, b, d, N } = it, out = [], ab = a * b;
  if (!ok[0]) out.push(slip([...(d > 1 ? [[A * d, `גם את האיבר עם [[x]] מחלקים ב-[[${d}]]`]] : []), [-A, 'בדקו את הסימן של האיבר עם [[x]]']], va, TEXT.gen));
  if (!ok[1]) {
    out.push(slip([
      ...(d > 1 ? [[B * d, `גם את המספר החופשי מחלקים ב-[[${d}]]`]] : []), [-B, MOVE_SIGN],
      [ab, `חסר השטח הכולל: גם [[${N}]] עובר לאגף שמאל`], [ab / d, `חסר השטח הכולל: גם [[${N}]] עובר לאגף שמאל`],
      [-N, `חסרה המכפלה [[${a} * ${b}]]`], [-N / d, `חסרה המכפלה [[${a} * ${b}]]`],
    ], vb, TEXT.gen));
  }
  return out;
}
export const check2 = (it, vals) => twoBoxes([it.A, it.B], vals, NAMES_Q, (n, ok) => msgs2(it, n, ok));

/* step 3 */
export const rows3 = (it) => [{ name: 'x =', unit: it.unit }];
export const areaAt = (it, x) => (it.a + it.p * x) * (it.b + it.q * x);
export function msg3(it, v) {
  if (v <= 0) return 'רוחב הוא מספר חיובי';
  if (it.kind !== 'PATH2' && v === 2 * it.x) return 'זה מה שנוסף משני הצדדים יחד';
  if (!Number.isInteger(v)) return 'הרוחב כאן הוא מספר שלם';
  if (v > 999) return 'הרוחב שכתבתם גדול מדי';
  return `עם רוחב [[${v}]] השטח [[${areaAt(it, v)}]], לא [[${it.N}]]`;
}
export function check3(it, vals) {
  const vs = plus(vals), res = checkBoxes([it.x], vs, () => '', ['רוחב']);
  if (!res.ok || res.ok[0]) return noStop(res);
  return { ok: res.ok, msgs: [msg3(it, readNum(vs[0]))] };
}
export const solved3 = (it) => `רוחב ${it.what} [[${it.x}]] ${it.unit}`;
export const lesson = (it) => `הפתרון השני של המשוואה, [[x = ${num(-it.A - it.x)}]], נפסל, כי רוחב הוא מספר חיובי`;
