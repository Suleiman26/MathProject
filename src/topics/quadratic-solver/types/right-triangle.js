/* "משולש ויתר" (qtypes qs-6-1-a), chapter "6. שאלות מילוליות"; UI ./RightTriangle.jsx.
   A right triangle with a known hypotenuse c, one leg longer by k: step 1 the equation (Slots, signs printed), step 2 the
   reduced quadratic x² ± kx − ab = 0 (always whole), step 3 the two lengths.
   Cards: the 11 whole triples with c ≤ 30 (a < b, k = b − a). x = the short leg 3 : the long leg 2. Stories: TRI 3, RECT 1
   (a diagonal), LADDER 1 (c ≤ 15). Sulaiman's own card (k = 7, c = 13, x the short leg) is dealt once among the first 8.
   Shortcuts: nothing blind; whoever knows 5-12-13 gets step 3 at once (that is the maths), steps 1–2 come first.
   Pure logic, no React. Tests: right-triangle.test.mjs */
import { num, poly, bag, deckOf, withFixed, pick, slip, twoBoxes, fac, MOVE_SIGN, NOSIGN, NAMES_Q } from './qs-kit.js';

export const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30]];
export const TEXT = {
  title: 'משולש ויתר', label1: '1. המשוואה', line1: 'כתבו משוואה לפי משפט פיתגורס:',
  label2: '2. מסדרים', line2: 'פותחים סוגריים, מעבירים הכול לאגף שמאל ומחלקים ב-[[2]]:', label3: '3. האורכים',
  gen: 'פתחו, כנסו, ואז חלקו כל איבר ב-[[2]]',
};
/* hyp: the hypotenuse in the story's words; diff: the difference; short / long: the rows of step 3 */
const STORY = {
  TRI: { hyp: 'היתר', diff: 'ההפרש בין הניצבים', short: 'הניצב הקצר', long: 'הניצב הארוך', unit: 'ס״מ',
    text: (k, c) => `במשולש ישר זווית ניצב אחד ארוך מהשני ב-[[${k}]] ס״מ, והיתר [[${c}]] ס״מ. מה אורכי הניצבים?` },
  RECT: { hyp: 'האלכסון', diff: 'ההפרש בין האורך לרוחב', short: 'הרוחב', long: 'האורך', unit: 'ס״מ',
    text: (k, c) => `האורך של מלבן גדול מהרוחב שלו ב-[[${k}]] ס״מ, והאלכסון של המלבן [[${c}]] ס״מ. מה האורך ומה הרוחב?` },
  LADDER: { hyp: 'אורך הסולם', diff: 'ההפרש בין הגובה למרחק', short: 'המרחק', long: 'הגובה', unit: 'מטרים',
    text: (k, c) => `סולם שאורכו [[${c}]] מטרים נשען על קיר. הגובה שאליו הוא מגיע גדול ${k === 1 ? 'במטר אחד' : `ב-[[${k}]] מטרים`} מהמרחק שלו מהקיר. מה המרחק ומה הגובה?` },
};
function build(story, long, tr, key) {
  const [a, b, c] = tr, k = b - a, S = STORY[story];
  const br = fac(long ? -k : k), A = long ? -k : k, B = -a * b;
  return {
    key, story, long, a, b, c, k, A, B, br, S, unit: S.unit, sig: `${story}|${long}|${c}|${a}`,
    text: S.text(k, c), mark: `נסמן ב-[[x]] את ${long ? S.long : S.short}`,
    parts1: ['x^2 + (x ' + (long ? '- ' : '+ '), 'א', ')^2 = ', 'ב'], eq1: `x^2 + ${br}^2 = ${c * c}`, eq2: `${poly([1, A, B])} = 0`,
  };
}
export function make(r = Math.random, kind = 'TRI|SHORT', key = 't1') {
  const [story, who] = kind.split('|');
  return build(story, who === 'LONG', pick(r, story === 'LADDER' ? TRIPLES.filter((t) => t[2] <= 15) : TRIPLES), key);
}
export const FIXED = [(key) => build('TRI', false, [5, 12, 13], key)];
export function makeDeck(r = Math.random) {
  const s = bag(r, ['TRI', 'RECT', 'LADDER'], [3, 1, 1]), w = bag(r, ['SHORT', 'LONG'], [3, 2]);
  return withFixed(r, deckOf(r, () => `${s()}|${w()}`, make, 't'), FIXED);
}

/* step 1: x^2 + (x ± א)^2 = ב */
export function msgs1(it, [va, vb], ok) {
  const { c, k, S } = it, out = [];
  if (!ok[0]) out.push(va < 0 ? NOSIGN : `בסוגריים כותבים את ${S.diff}`);
  if (!ok[1]) {
    out.push(vb < 0 ? 'ריבוע של מספר אף פעם לא שלילי' : slip([
      [c, `גם ${S.hyp} בריבוע: [[${c}^2]]`], [2 * c, `[[${c}^2]] הוא [[${c}]] כפול עצמו`],
    ], vb, `באגף ימין כותבים את ${S.hyp} בריבוע`));
  }
  return out;
}
export const check1 = (it, vals) => twoBoxes([it.k, it.c * it.c], vals, NAMES_Q, (n, ok) => msgs1(it, n, ok));

/* step 2: x^2 + אx + ב = 0 */
export function msgs2(it, [va, vb], ok) {
  const { A, B, br, c } = it, out = [];
  if (!ok[0]) {
    out.push(slip([
      [2 * A, 'גם את האיבר עם [[x]] מחלקים ב-[[2]]'], [-A, `בדקו את הסימן של האיבר עם [[x]] בפיתוח [[${br}^2]]`],
      [0, `בפיתוח [[${br}^2]] יש גם איבר עם [[x]]`],
    ], va, TEXT.gen));
  }
  if (!ok[1]) {
    out.push(slip([
      [2 * B, 'גם את המספר החופשי מחלקים ב-[[2]]'], [-B, MOVE_SIGN], [-2 * B, MOVE_SIGN],
      [-c * c, `פתחו את [[${br}^2]]: יש בו גם מספר חופשי`],
    ], vb, TEXT.gen));
  }
  return out;
}
export const check2 = (it, vals) => twoBoxes([it.A, it.B], vals, NAMES_Q, (n, ok) => msgs2(it, n, ok));

/* step 3 */
export const rows3 = (it) => [{ name: it.S.short, unit: it.unit }, { name: it.S.long, unit: it.unit }];
export function msgs3(it, [p, q]) {
  if (p < 0 || q < 0) return ['אורך הוא מספר חיובי'];
  if (p === it.b && q === it.a) return [`בתיבה הראשונה כותבים את ${it.S.short}`];
  if (!Number.isInteger(p) || !Number.isInteger(q)) return ['האורכים כאן הם מספרים שלמים'];
  if (q - p !== it.k) return [`${it.S.diff} הוא [[${it.k}]]`];
  if (p > 999) return ['האורכים שכתבתם גדולים מדי'];
  return [`סכום הריבועים יוצא [[${p * p + q * q}]], לא [[${it.c * it.c}]]`];
}
export const check3 = (it, vals) => twoBoxes([it.a, it.b], vals, [it.S.short, it.S.long].map((s) => s.slice(1)), (n) => msgs3(it, n));
export const solved3 = (it) => `${it.S.short} [[${it.a}]] ${it.unit}, ${it.S.long} [[${it.b}]] ${it.unit}`;
export const lesson = (it) => `הפתרון השני של המשוואה, [[x = ${num(it.long ? -it.a : -it.b)}]], נפסל, כי אורך הוא מספר חיובי`;
