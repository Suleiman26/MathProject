/* "נקודה ושיפוע" (qtypes lf-8-1-d), tab "תרגול נוסף" of chapter "8. ישר מ-m ונקודה".
   Step 1 the line hangs on a given point P: one more point gives it the asked slope (graph step, `line` mode with a pin; the slope of the
   student's line is never shown while turning) · step 2 read b where the drawn line cuts the y axis · step 3 the same P, another slope,
   no picture: b by substitution.
   Pure logic, no React. Tests: node --test src/topics/linear-function/pin-slope.test.mjs
   Card: slope ±1, ±2, ±3, ±1/2; P off the axes in ±1..±4; b whole, ≠ 0, in ±4 (window ±5). Step 3: slope ±2..±5, b2 ≠ 0, |b2| ≤ 20. */
import { withFixed } from '../equations-advanced/more-kit.js';
import { badLine, lineOf, tidy } from '../../components/graph/graph-core.js';
import { ri, pick, pt, br, fracStr, lineFrac, lineStr, checkNums, makeDeck } from './more-kit.js';

export const TEXT = {
  title: 'נקודה ושיפוע',
  label1: 'ציור הישר', label2: 'קריאה מהגרף', label3: 'שיפוע אחר',
  lesson: 'דרך נקודה אחת עוברים הרבה ישרים, והשיפוע קובע איזה מהם. את [[b]] מוצאים בהצבת הנקודה',
};
export const WIN = [[-5, 5], [-5, 5]];
const SLOPES = [[1, 1], [2, 1], [3, 1], [1, 2]].flatMap(([a, d]) => [[a, d], [-a, d]]);
/** the slope n/d, P = (x, y), the slope m2 of step 3 */
export function card([n, d], [x, y], m2) {
  const b = y - (n * x) / d;
  return { n, d, P: [x, y], b, ms: fracStr(n, d), m2, b2: y - m2 * x, sig: `${n}/${d},${x},${y}` };
}
const given = (it) => [{ kind: 'point', at: it.P, name: 'P' }];
export function make(r = Math.random) {
  for (;;) {
    const v = () => ri(r, 1, 4) * pick(r, [-1, 1]), it = card(pick(r, SLOPES), [v(), v()], ri(r, 2, 5) * pick(r, [-1, 1])), { n, d, P: [, y], b, m2, b2 } = it;
    if (!Number.isInteger(b) || !b || Math.abs(b) > 4) continue;
    if (n === m2 * d || !b2 || Math.abs(b2) > 20 || new Set([b2, b, y, 2 * y - b2]).size < 4) continue;
    if (!tidy(WIN, given(it)) || !tidy(WIN, [...given(it), lineOf(it.P, [0, b])], [[0, b]])) continue;
    return it;
  }
}
export const FIXED = card([-1, 1], [2, 1], 3);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

const P = (it) => `[[${pt('P', ...it.P)}]]`;
export const head = (it) => `ישר עובר דרך הנקודה ${P(it)}, והשיפוע שלו [[${it.ms}]]`;
export function msg1(it, l) {
  if (!l.dx) return 'הישר שלכם אנכי, ולישר אנכי אין שיפוע';
  if (!l.dy) return 'הישר שלכם אופקי, והשיפוע שלו [[0]]';
  const own = fracStr(l.dy, l.dx);
  if (Math.sign(l.dy) !== Math.sign(it.n)) return `הישר שלכם ${l.dy > 0 ? 'עולה' : 'יורד'} משמאל לימין, וכשהשיפוע הוא [[${it.ms}]] הישר ${it.n > 0 ? 'עולה' : 'יורד'}`;
  if (l.dy * it.n === l.dx * it.d) return `השיפוע של הישר שלכם הוא [[${own}]]: הפכתם בין הפרש ה-[[y]] להפרש ה-[[x]]`;
  return `השיפוע של הישר שלכם הוא [[${own}]], ולא [[${it.ms}]]`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: `סמנו עוד נקודה, כך שהשיפוע של הישר יהיה [[${it.ms}]]`, win: WIN, line: true, pin: it.P, given: given(it),
  answer: [near(it)], check: (v, l) => (l.dx && l.dy * it.d === it.n * l.dx ? { ok: true } : badLine(msg1(it, l))),
  after: () => [{ ...lineOf(it.P, [0, it.b]), tone: 'ok' }],
  solved: `הישר עובר דרך [[P]], והשיפוע שלו [[${it.ms}]]`,
});
/** the point "הצגת התשובה" marks: one step from P when it is inside the picture, else where the line cuts the y axis */
function near(it) {
  const [x, y] = it.P, q = [[x + it.d, y + it.n], [x - it.d, y - it.n]].find((p) => p.every((v) => Math.abs(v) <= 4) && p[0]);
  return q || [0, it.b];
}

/* step 2: b, read from the drawn line */
export const eqB = (it) => lineFrac(it.n, it.d, 0);
export const intro2 = (it) => `המשוואה היא [[${eqB(it)} + b]] והישר מצויר. מה [[b]]?`;
export const rows2 = () => [{ name: 'b =', unit: '' }];
export function msg2(it, v) {
  if (v === it.P[1]) return 'זה ה-[[y]] של [[P]], ו-[[b]] הוא הגובה שבו הישר חותך את ציר ה-[[y]]';
  if (v === (-it.b * it.d) / it.n) return 'שם הישר חותך את ציר ה-[[x]], ו-[[b]] הוא החיתוך עם ציר ה-[[y]]';
  if (v === -it.b) return 'בדקו את הסימן: הישר חותך את ציר ה-[[y]] מעל ציר ה-[[x]] או מתחתיו?';
  return 'מצאו על הגרף את הנקודה שבה הישר חותך את ציר ה-[[y]]';
}
export const check2 = (it, vals) => checkNums([it.b], vals, (i, v) => msg2(it, v), ['[[b]]']);
export const solved2 = (it) => `הישר חותך את ציר ה-[[y]] בגובה [[${it.b}]], ולכן [[${lineFrac(it.n, it.d, it.b)}]]`;

/* step 3: another line through P, no picture */
export const intro3 = (it) => `מצאו את [[b]] של ישר אחר דרך ${P(it)}, שהשיפוע שלו [[${it.m2}]]`;
export const rows3 = rows2;
export function msg3(it, v) {
  if (v === it.P[1]) return 'זה ה-[[y]] של [[P]], ו-[[b]] הוא ה-[[y]] כאשר [[x = 0]]';
  if (v === it.b) return 'זה ה-[[b]] של הישר הקודם';
  if (v === it.P[1] + it.m2 * it.P[0]) return 'מציבים נקודה במשוואה ומעבירים אגף: בדקו את הסימן';
  return `הציבו את [[P]] במשוואה [[${lineStr(it.m2, 0)} + b]] ומצאו את [[b]]`;
}
export const check3 = (it, vals) => checkNums([it.b2], vals, (i, v) => msg3(it, v), ['[[b]]']);
export const solved3 = (it) => [`[[${it.P[1]} = ${it.m2} · ${br(it.P[0])} + b]], ולכן [[b = ${it.b2}]]`, `המשוואה: [[${lineStr(it.m2, it.b2)}]]`];
