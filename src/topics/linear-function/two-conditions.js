/* "ישר לפי שני תנאים" (qtypes lf-6-3-d), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b".
   Step 1 draw the line from two conditions in words, no equation on the screen (the graph step's `line` mode: any two points of the line) ·
   step 2 its slope · step 3 the equation (it comes now) gives y at a far x.
   Kinds: 'pb' a point + where it cuts the y axis (60%) · 'axes' where it cuts both axes (40%). "Parallel to a given line" waits for Sulaiman.
   Pure logic, no React. Tests: node --test src/topics/linear-function/two-conditions.test.mjs
   Card: slope ±1, ±2, ±3, ±4 or ±1/2, everything named ≥ 1 inside a window of ±5; b ≠ 0. */
import { bag, deckOf, withFixed } from '../equations-advanced/more-kit.js';
import { badLine, lineAt, lineOf, tidy, xy } from '../../components/graph/graph-core.js';
import { ri, pick, br, minus, fracStr, lineFrac, checkNums, slopeTrap } from './more-kit.js';

export const TEXT = {
  title: 'ישר לפי שני תנאים',
  head: 'מחפשים ישר שמקיים את שני התנאים:',
  label1: 'ציור הישר', ask1: 'סמנו שתי נקודות, והישר יעבור דרכן',
  label2: 'השיפוע', intro2: 'מה השיפוע [[m]] של הישר?',
  label3: 'נקודה רחוקה',
  lesson: 'שתי נקודות קובעות ישר אחד, ולכן שני תנאים כאלה מספיקים כדי למצוא את המשוואה',
};
export const WIN = [[-5, 5], [-5, 5]];
const SLOPES = ['1', '2', '3', '4', '{1|2}'];
/** A = the point (px, py) or (a, 0), B = (0, b); X = the far x */
export function card(kind, A, b, X) {
  const dy = A[1] - b, dx = A[0];
  return { kind, A, b, dy, dx, m: dy / dx, ms: fracStr(dy, dx), line: lineFrac(dy, dx, b), X, Y: (dy * X) / dx + b, sig: `${kind}${xy(A)}${b}` };
}
const nz4 = (r) => ri(r, 1, 4) * pick(r, [-1, 1]);
export function make(r = Math.random, kind = 'pb', key = 'v1') {
  for (;;) {
    const X = r() < 0.7 ? 2 * ri(r, 5, 20) : -2 * ri(r, 5, 15), it = card(kind, [nz4(r), kind === 'pb' ? nz4(r) : 0], nz4(r), X);
    if (!it.dy || !SLOPES.includes(it.ms.replace('-', '')) || !tidy(WIN, [{ ...lineOf(it.A, [0, it.b]) }], [it.A, [0, it.b]])) continue;
    if (new Set([it.Y, it.Y - it.b, it.Y - 2 * it.b]).size < 3) continue;
    return { ...it, key };
  }
}
export const FIXED = card('pb', [3, 4], -2, 20);
export const deck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['pb', 'axes'], [6, 4]), make, 'tc'), [(key) => ({ ...FIXED, key })]);

const cutX = (a) => `חותך את ציר ה-[[x]] ב-[[x = ${a}]]`, cutY = (b) => `חותך את ציר ה-[[y]] ב-[[y = ${b}]]`;
export const conds = (it) => [it.kind === 'pb' ? `עובר דרך הנקודה [[${xy(it.A)}]]` : cutX(it.A[0]), cutY(it.b)];
/** whole numbers and halves are said, anything else is not */
const nice = ([n, d]) => (Number.isInteger((2 * n) / d) ? fracStr(n, d) : null);
/** the first condition the student's line breaks */
export function msg1(it, l) {
  if (!l.dx) return l.x ? 'הישר שבדקתם אנכי, והוא לא חותך את ציר ה-[[y]]' : 'הישר שבדקתם הוא ציר ה-[[y]] עצמו';
  const at = lineAt(l, it.A[0]), cut = nice(lineAt(l, 0)), okA = at[0] === it.A[1] * at[1];
  if (it.kind === 'axes' && !l.dy) return l.b ? 'הישר שבדקתם אופקי, והוא לא חותך את ציר ה-[[x]]' : 'הישר שבדקתם הוא ציר ה-[[x]] עצמו';
  if (!okA && it.kind === 'pb') {
    const h = nice(at);
    return h ? `ב-[[x = ${it.A[0]}]] הישר שבדקתם בגובה [[${h}]], ולא בגובה [[${it.A[1]}]]` : `ב-[[x = ${it.A[0]}]] הישר שבדקתם לא בגובה [[${it.A[1]}]]`;
  }
  if (!okA) {
    const c = nice([-(l.p[1] * l.dx - l.dy * l.p[0]) * Math.sign(l.dy), Math.abs(l.dy)]);
    return c ? `הישר שבדקתם ${cutX(c)}, ולא ב-[[x = ${it.A[0]}]]` : `הישר שבדקתם לא ${cutX(it.A[0])}`;
  }
  const first = it.kind === 'pb' ? `הישר שבדקתם עובר דרך [[${xy(it.A)}]]` : `הישר שבדקתם ${cutX(it.A[0])}`;
  return cut ? `${first}, אבל הוא ${cutY(cut)}, ולא ב-[[y = ${it.b}]]` : `${first}, אבל הוא לא ${cutY(it.b)}`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, win: WIN, still: 'left', line: true, answer: [it.A, [0, it.b]],
  check: (v, l) => (l.dx && l.dy * it.dx === it.dy * l.dx && lineAt(l, 0)[0] === it.b * l.dx ? { ok: true } : badLine(msg1(it, l))),
  after: () => [{ ...lineOf(it.A, [0, it.b]), tone: 'ok' }],
  solved: `הישר ${conds(it)[0]} ו${conds(it)[1]}`,
});

/* step 2: the slope */
export const rows2 = () => [{ name: 'm =', unit: '' }];
export function msg2(it, v) {
  switch (slopeTrap(it.dy, it.dx, v)) {
    case 'flip': return 'הפכתם: הפרש ה-[[y]] במונה והפרש ה-[[x]] במכנה';
    case 'sign': return it.m > 0 ? 'הישר עולה משמאל לימין, ולכן השיפוע חיובי' : 'הישר יורד משמאל לימין, ולכן השיפוע שלילי';
    case 'nodiv': return 'זה רק הפרש ה-[[y]], וצריך לחלק אותו בהפרש ה-[[x]]';
    default: return 'בחרו שתי נקודות על הישר: השיפוע הוא הפרש ה-[[y]] חלקי הפרש ה-[[x]]';
  }
}
export const check2 = (it, vals) => checkNums([it.m], vals, (i, v) => msg2(it, v), ['[[m]]']);
export const solved2 = (it) => [`[[m = {${minus(it.A[1], it.b)}|${minus(it.A[0], 0)}} = ${it.ms}]]`, `המשוואה: [[${it.line}]]`];

/* step 3: far away */
export const intro3 = (it) => `מה [[y]] כאשר [[x = ${it.X}]]?`;
export const rows3 = () => [{ name: 'y =', unit: '' }];
export function msg3(it, v) {
  if (v === it.Y - it.b) return `שכחתם את המספר החופשי [[b = ${it.b}]]`;
  if (v === it.Y - 2 * it.b) return `שימו לב לסימן של [[b = ${it.b}]]`;
  return `הציבו [[x = ${it.X}]] במשוואה [[${it.line}]]`;
}
export const check3 = (it, vals) => checkNums([it.Y], vals, (i, v) => msg3(it, v), ['[[y]]']);
export const solved3 = (it) => `[[y = ${it.m === 1 ? it.X : it.m === -1 ? `-${br(it.X)}` : `${it.ms} · ${br(it.X)}`} ${it.b < 0 ? '-' : '+'} ${Math.abs(it.b)} = ${it.Y}]]`;
