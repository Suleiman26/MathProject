/* "נקודות מטבלה" (qtypes lf-2-1-a), tab "תרגול נוסף" of chapter "2. סימון נקודות".
   A table of x and y with equal steps in x. Step 1 mark its three points · step 2 are they on one straight line? · step 3 one more point:
   the next one of the line ('line'), or the place that turns the three into a line when ONE of them is off ('off': the first, the middle or
   the last, so "the third is wrong" is never known). Half of the cards each. The word "שיפוע" (chapter 4) is not used.
   Pure logic, no React. Tests: node --test src/topics/linear-function/table-points.test.mjs
   Card: x grows by 1 or 2, y by ±1 or ±2 a step; 'off' = one y moved by 1..3. Every point ≥ 1 inside a window of 10 × 10 units. */
import { bag, deckOf, withFixed } from '../equations-advanced/more-kit.js';
import { checkSet, inside, lineOf, xy } from '../../components/graph/graph-core.js';
import { ri, pick } from './more-kit.js';

export const TEXT = {
  title: 'נקודות מטבלה',
  head: 'כל עמודה בטבלה היא נקודה',
  label1: 'סימון על הגרף', ask1: 'סמנו את שלוש הנקודות מהטבלה', solved1: 'שלוש הנקודות מסומנות',
  label2: 'קו ישר או לא?', ask2: 'האם שלוש הנקודות נמצאות על קו ישר אחד?', yes: 'כן', no: 'לא',
  label3: { line: 'הנקודה הבאה', off: 'תיקון נקודה אחת' },
  lesson: 'כשה-[[x]] גדל בצעדים שווים וה-[[y]] משתנה בכל צעד באותו מספר, הנקודות נמצאות על קו ישר אחד',
};
const X = [-5, 5], WINS = [[X, [-5, 5]], [X, [-4, 6]], [X, [-6, 4]]];
/** base: the points of the line (3, and the next one as the 4th) · off: which of the three is moved (−1: none) · by: how far */
export function card(xs, ys, win, off = -1, by = 0) {
  const base = xs.map((x, i) => [x, ys[i]]), kind = off < 0 ? 'line' : 'off', pts = base.slice(0, 3).map(([x, y], i) => [x, i === off ? y + by : y]);
  return { kind, off, base, pts, win, goal: off < 0 ? base[3] : base[off], sig: `${kind}${pts.map(xy).join('')}${off}` };
}
export function make(r = Math.random, kind = 'line', key = 'v1') {
  const way = r() < 0.75;                                       // most 'off' cards still go one way, so "it always grows" is no shortcut
  for (;;) {
    const s = ri(r, 1, 2), d = pick(r, [1, 2, -1, -2]), x0 = ri(r, -4, 3), y0 = ri(r, -5, 5), win = pick(r, WINS), at = [0, 1, 2, 3];
    const off = kind === 'line' ? -1 : ri(r, 0, 2), it = card(at.map((k) => x0 + k * s), at.map((k) => y0 + k * d), win, off, ri(r, 1, 3) * pick(r, [-1, 1]));
    if (off >= 0 && way !== (it.pts[1][1] - it.pts[0][1]) * (it.pts[2][1] - it.pts[1][1]) > 0) continue;
    if ([...it.pts, it.goal].every((p) => inside(win, p, 1))) return { ...it, key };
  }
}
export const FIXED = card([0, 1, 2, 3], [-1, 1, 3, 5], WINS[1]);
export const deck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['line', 'off'], [5, 5]), make, 'tp'), [(key) => ({ ...FIXED, key })]);

const goes = (d, past) => (d ? `${d > 0 ? (past ? 'עלה' : 'עולה') : past ? 'ירד' : 'יורד'} ב-[[${Math.abs(d)}]]` : past ? 'לא השתנה' : 'לא משתנה');
const steps = (pts) => pts.slice(1).map((p, i) => p[1] - pts[i][1]);

export function msg1(it, p) {
  if (it.pts.some((q) => q[0] === p[1] && q[1] === p[0])) return `ב-[[${xy(p)}]] המספרים החליפו מקום: קודם [[x]], ואחר כך [[y]]`;
  if (it.pts.some((q) => q[0] === p[0])) return `בטבלה, כאשר [[x = ${p[0]}]] ה-[[y]] הוא לא [[${p[1]}]]`;
  return `אין בטבלה עמודה שבה [[x = ${p[0]}]]`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, win: it.win, still: 'left', n: 3, clearNote: true, check: (v) => checkSet(v, it.pts, (p) => msg1(it, p)), answer: it.pts, solved: TEXT.solved1,
});
export function why2(it) {
  const [a, b] = steps(it.pts);
  return a === b ? `ה-[[x]] גדל בצעדים שווים, וה-[[y]] ${goes(a)} בכל צעד` : `ה-[[x]] גדל בצעדים שווים, אבל ה-[[y]] קודם ${goes(a)}, ואחר כך ${goes(b)}`;
}
export const step2 = (it) => ({
  kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: [{ key: 'line', text: TEXT.yes }, { key: 'off', text: TEXT.no }], right: it.kind, why: why2(it), wrong: why2(it),
});
export function msg3(it, p) {
  const x = it.goal[0];
  if (p[0] !== x) return `הנקודה שבדקתם נמצאת ב-[[x = ${p[0]}]], וצריך [[x = ${x}]]`;
  if (it.kind === 'line') return `עד עכשיו ה-[[y]] ${goes(steps(it.pts)[0], true)} בכל צעד, ועד הנקודה שבדקתם הוא ${goes(p[1] - it.pts[2][1], true)}`;
  const [a, b] = steps(it.pts.map((q, i) => (i === it.off ? p : q)));
  return `עם הנקודה שבדקתם, ה-[[y]] קודם ${goes(a)}, ואחר כך ${goes(b)}`;
}
export const step3 = (it) => ({
  label: TEXT.label3[it.kind], win: it.win, still: 'left', n: 1, clearNote: true,
  ask: it.kind === 'line' ? `סמנו את הנקודה הבאה על אותו קו ישר, שבה [[x = ${it.goal[0]}]]` : `לאן צריך להזיז את הנקודה שבה [[x = ${it.goal[0]}]], כדי לקבל קו ישר?`,
  given: it.pts.map((at, i) => ({ kind: 'point', at, tone: i === it.off ? 'was' : 'given' })),
  check: (v) => checkSet(v, [it.goal], (p) => msg3(it, p)), answer: [it.goal],
  after: () => [{ ...lineOf(it.base[0], it.base[1]), tone: 'ok' }],
  solved: it.kind === 'line' ? `הנקודה הבאה: [[${xy(it.goal)}]]` : `עכשיו שלוש הנקודות על קו ישר אחד: [[${xy(it.goal)}]]`,
});
