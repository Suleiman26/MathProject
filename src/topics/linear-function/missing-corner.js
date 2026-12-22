/* "מצאו את הקודקוד החסר" (qtypes lf-2-1-c "השלימו למלבן"), tab "תרגול נוסף" of chapter "2. סימון נקודות".
   Step 1 on the graph: three corners of a rectangle are given, mark the fourth ('one') · two opposite corners are given, mark the other two
   ('two'). Step 2 without a picture: another rectangle with bigger numbers, type the fourth corner.
   Pure logic, no React. Tests: node --test src/topics/linear-function/missing-corner.test.mjs
   Card: sides ≥ 2 and not equal, corners in ±1..±4 (window ±5). Step 2: numbers 3..25, four different sizes, the three corners in any order. */
import { withFixed } from '../equations-advanced/more-kit.js';
import { checkSet, xy } from '../../components/graph/graph-core.js';
import { ri, pick, shuffle, pt, makeDeck, checkNums } from './more-kit.js';

export const TEXT = {
  title: 'השלימו למלבן',
  label1: 'סימון על הגרף',
  label2: 'בלי ציור',
  lesson: 'כשהצלעות מקבילות לצירים, כל [[x]] וכל [[y]] מופיעים בשני קודקודים של המלבן',
};
export const WIN = [[-5, 5], [-5, 5]];
const LET = ['A', 'B', 'C', 'D'];
/** c: the four corners in order around the rectangle (A, B, C given or A, C given); s = step 2 { X (twice), x (once), Y (twice), y (once), list } */
export const card = (kind, c, s) => ({ kind, c, s, sig: `${kind}${c.map(xy).join('')}` });
export function second(r = Math.random) {
  for (;;) {
    const v = () => ri(r, 3, 25) * pick(r, [-1, 1]), [X, x, Y, y] = [v(), v(), v(), v()];
    if (new Set([X, x, Y, y].map(Math.abs)).size < 4 || Math.abs(X - x) < 3 || Math.abs(Y - y) < 3) continue;
    return { X, x, Y, y, list: shuffle(r, [[X, y], [X, Y], [x, Y]]) };
  }
}
export function make(r = Math.random) {
  const kind = r() < 0.5 ? 'one' : 'two', one = () => ri(r, 1, 4) * pick(r, [-1, 1]);
  for (;;) {
    const [x1, x2, y1, y2] = [one(), one(), one(), one()], w = Math.abs(x1 - x2), h = Math.abs(y1 - y2);
    if (w < 2 || h < 2 || w === h) continue;
    const c = r() < 0.5 ? [[x1, y1], [x2, y1], [x2, y2], [x1, y2]] : [[x1, y1], [x1, y2], [x2, y2], [x2, y1]];
    return card(kind, c, second(r));
  }
}
export const FIXED = card('one', [[1, 1], [4, 1], [4, 3], [1, 3]], { X: 20, x: -4, Y: -8, y: 5, list: [[20, 5], [20, -8], [-4, -8]] });
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

const known = (it) => (it.kind === 'one' ? [0, 1, 2] : [0, 2]);
export const head = (it) => (it.kind === 'one' ? 'שלושה קודקודים של מלבן מסומנים על הגרף. הצלעות מקבילות לצירים' : 'שני קודקודים נגדיים של מלבן מסומנים על הגרף. הצלעות מקבילות לצירים');
export const given = (it) => known(it).map((i) => pt(LET[i], ...it.c[i]));
export const answer1 = (it) => (it.kind === 'one' ? [it.c[3]] : [it.c[1], it.c[3]]);
/** the given corners hold both x and both y of the rectangle: a point with a right x and a right y is a corner */
export function msg1(it, p) {
  const okX = it.c.some((q) => q[0] === p[0]), okY = it.c.some((q) => q[1] === p[1]), at = `[[${xy(p)}]]`;
  if (okX) return `ל-${at} אין אותו [[y]] כמו לאף קודקוד נתון`;
  if (okY) return `ל-${at} אין אותו [[x]] כמו לאף קודקוד נתון`;
  return `ל-${at} אין אותו [[x]] וגם לא אותו [[y]] כמו לאף קודקוד נתון`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: it.kind === 'one' ? 'סמנו את הקודקוד הרביעי' : 'סמנו את שני הקודקודים החסרים', win: WIN, n: answer1(it).length,
  given: known(it).map((i) => ({ kind: 'point', at: it.c[i], name: LET[i] })),
  check: (pts) => checkSet(pts, answer1(it), (p) => msg1(it, p)), answer: answer1(it),
  after: () => [{ kind: 'poly', tone: 'ok', close: true, pts: it.c }],
  solved: it.kind === 'one' ? `הקודקוד הרביעי: [[${xy(it.c[3])}]]` : `הקודקודים החסרים: [[${xy(it.c[1])}]] ו-[[${xy(it.c[3])}]]`,
});
/* step 2 */
export const INTRO2 = 'גם במלבן הזה הצלעות מקבילות לצירים. שלושה קודקודים שלו:';
export const list2 = ({ s }) => s.list.map(xy);
export const ASK2 = 'מה הקודקוד הרביעי?';
export const rows2 = () => [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }];
export function msg2({ s }, i, v) {
  const l = i ? 'y' : 'x', twice = i ? s.Y : s.X;
  if (v === twice) return `המספר [[${v}]] כבר מופיע בתור [[${l}]] בשני קודקודים`;
  return `חפשו את ה-[[${l}]] שמופיע עד עכשיו רק בקודקוד אחד`;
}
export function check2(it, vals) {
  const { s } = it, r = checkNums([s.x, s.y], vals, (i, v) => msg2(it, i, v), ['[[x]]', '[[y]]']);
  if (r.ok && r.read[0] === s.y && r.read[1] === s.x) r.msgs = ['החלפתם בין [[x]] ל-[[y]]: המספר הראשון בזוג הוא [[x]], והשני הוא [[y]]'];
  return r;
}
export const solved2 = ({ s }) => `הקודקוד הרביעי: [[${xy([s.x, s.y])}]]`;
