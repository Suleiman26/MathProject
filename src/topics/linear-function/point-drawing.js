/* "ציור בנקודות" (qtypes lf-2-1-e), tab "תרגול נוסף" of chapter "2. סימון נקודות". A list of 4–5 points in order; the student's points are joined by the
   student's own line as they are put (shared graph step, order mode: the k-th point against the k-th of the list). Then two numbers: the width and
   height of the drawing, or where a corner goes when the whole drawing moves.
   Pure logic, no React. Tests: node --test src/topics/linear-function/point-drawing.test.mjs
   Card: sizes ≤ 4 (window ±5), at least two points ON the axes: the real trap is (0, 4) against (4, 0). Five shapes; the list starts at any corner
   and goes round either way. */
import { withFixed } from '../equations-advanced/more-kit.js';
import { checkOrder, frame, texts, xy } from '../../components/graph/graph-core.js';
import { ri, pick, makeDeck, checkNums } from './more-kit.js';

export const TEXT = {
  title: 'ציור בנקודות',
  label1: 'הציור',
  ask1: 'סמנו את הנקודות לפי הסדר, והקו יחבר אותן',
  label2: 'מידות הציור',
  label3: 'הציור זז',
  lesson: 'המספר הראשון אומר כמה ימינה או שמאלה, והשני כמה למעלה או למטה. כשאחד מהם [[0]] הנקודה על אחד הצירים',
};
export const WIN = [[-5, 5], [-5, 5]];
export const SHAPE = { rhombus: 'מעוין', kite: 'דלתון', house: 'בית', arrow: 'חץ', trapeze: 'טרפז' };
const span = (l, a) => Math.max(...l.map((p) => p[a])) - Math.min(...l.map((p) => p[a]));
/** move = { by: [right, up], i: which corner } or null (then: width and height) */
export const card = (shape, list, move) => ({ shape, list, move, w: span(list, 0), h: span(list, 1), to: move && [list[move.i][0] + move.by[0], list[move.i][1] + move.by[1]], sig: list.map(xy).join('') });
function outline(shape, r) {
  if (shape === 'rhombus') { const a = ri(r, 1, 4); let b = ri(r, 1, 3); if (b >= a) b += 1; return [[0, b], [a, 0], [0, -b], [-a, 0]]; }
  if (shape === 'kite') { const a = ri(r, 1, 4), b = ri(r, 1, 2), c = ri(r, 3, 4), s = pick(r, [-1, 1]); const k = [[0, b * s], [a, 0], [0, -c * s], [-a, 0]]; return r() < 0.5 ? k : k.map(([x, y]) => [y, x]); }
  if (shape === 'house') { const a = ri(r, 2, 4), c = ri(r, 1, 2); return [[-a, 0], [a, 0], [a, c], [0, ri(r, c + 1, 4)], [-a, c]]; }
  if (shape === 'arrow') { const a = ri(r, 2, 4), c = ri(r, 1, 2), b = ri(r, c + 1, 4), t = ri(r, 1, 4), s = pick(r, [-1, 1]); const k = [[0, t * s], [a, -b * s], [0, -c * s], [-a, -b * s]]; return r() < 0.5 ? k : k.map(([x, y]) => [y, x]); }
  const a = ri(r, 1, 4), b = ri(r, 2, 4), c = ri(r, 1, b - 1), h = ri(r, 2, 4) * pick(r, [-1, 1]), k = [[-a, 0], [b, 0], [c, h], [0, h]]; return r() < 0.5 ? k : k.map(([x, y]) => [-x, y]);
}
export function make(r = Math.random) {
  const shape = pick(r, Object.keys(SHAPE)); let o = outline(shape, r);
  while (texts(frame(WIN), { shapes: [{ kind: 'poly', pts: o, close: true }], dots: o }).lost.length) o = outline(shape, r);   // a thin drawing with no room for the axis numbers
  const n = o.length, at = ri(r, 0, n - 1), way = pick(r, [-1, 1]);
  const list = o.map((_, i) => o[(at + way * i + n * n) % n]).map(([x, y]) => [x + 0 || 0, y + 0 || 0]);
  return card(shape, list, r() < 0.5 ? null : { by: [ri(r, 1, 6), ri(r, 1, 6)], i: ri(r, 0, n - 1) });
}
export const FIXED = card('rhombus', [[-3, 0], [0, 4], [3, 0], [0, -4]], null);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

/* step 1 */
export function msg1(it, p, i) {
  const q = it.list[i], at = `[[${xy(q)}]]`, mine = `[[${xy(p)}]]`;
  if (p[0] === q[1] && p[1] === q[0]) return `סימנתם ${mine} במקום ${at}, והמספר הראשון הוא ימינה או שמאלה`;
  const l = p[0] === q[0] ? 'y' : p[1] === q[1] ? 'x' : null;
  return `נקודה ${i + 1} היא ${at}, ואתם סימנתם ${mine}${l ? `: ה-[[${l}]] שונה` : ''}`;
}
/** the student's own line: through the points next to each other in the list, closed when all are there */
export function own(pts, n) {
  if (pts.length === n && pts.every(Boolean)) return [{ kind: 'poly', tone: 'own', close: true, pts }];
  const runs = [[]]; for (const p of pts) if (p) runs[runs.length - 1].push(p); else runs.push([]);
  return runs.filter((r) => r.length > 1).map((r, i) => ({ kind: 'poly', tone: 'own', pts: r, key: `r${i}` }));
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, win: WIN, n: it.list.length, order: true, own: (pts) => own(pts, it.list.length),
  check: (pts) => checkOrder(pts, it.list, (p, i) => msg1(it, p, i)), answer: it.list,
  after: () => [{ kind: 'poly', tone: 'ok', close: true, pts: it.list }], solved: `יצא ציור של ${SHAPE[it.shape]}`,
});
/* step 2 */
export const label2 = (it) => (it.move ? TEXT.label3 : TEXT.label2);
export const intro2 = (it) => (it.move ? `מזיזים את כל הציור [[${it.move.by[0]}]] ימינה ו-[[${it.move.by[1]}]] למעלה. לאן תגיע הנקודה [[${xy(it.list[it.move.i])}]]?` : 'מה הרוחב ומה הגובה של כל הציור?');
export const rows2 = (it) => (it.move ? [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }] : [{ name: 'הרוחב', unit: 'יחידות' }, { name: 'הגובה', unit: 'יחידות' }]);
export function msg2(it, i, v) {
  if (it.move) {
    const q = it.list[it.move.i], by = it.move.by;
    if (v === q[i] - by[i]) return i ? 'כשזזים למעלה ה-[[y]] גדל' : 'כשזזים ימינה ה-[[x]] גדל';
    if (v === q[i] + by[1 - i]) return i ? 'ל-[[y]] מוסיפים את התנועה למעלה, לא את התנועה ימינה' : 'ל-[[x]] מוסיפים את התנועה ימינה, לא את התנועה למעלה';
    return i ? `ה-[[y]] של הנקודה הוא [[${q[1]}]], והיא עולה [[${by[1]}]] יחידות` : `ה-[[x]] של הנקודה הוא [[${q[0]}]], והיא זזה [[${by[0]}]] ימינה`;
  }
  if (v < 0) return 'אורך הוא תמיד מספר חיובי';
  if (v === (i ? it.w : it.h)) return 'הרוחב נמדד משמאל לימין, והגובה מלמטה למעלה';
  return i ? 'ספרו יחידות מהנקודה הנמוכה ביותר עד הגבוהה ביותר' : 'ספרו יחידות מהנקודה השמאלית ביותר עד הימנית ביותר';
}
export function check2(it, vals) {
  const r = checkNums(it.move ? it.to : [it.w, it.h], vals, (i, v) => msg2(it, i, v), it.move ? ['[[x]]', '[[y]]'] : ['הרוחב', 'הגובה']);
  return r.ok ? { ...r, msgs: [...new Set(r.msgs)] } : r;
}
const plus = (a, b) => `${a} + ${b} = ${a + b}`;
export const solved2 = (it) => (it.move ? [0, 1].map((a) => `ה-[[${a ? 'y' : 'x'}]] עכשיו הוא [[${plus(it.list[it.move.i][a], it.move.by[a])}]]`) : [`הרוחב הוא [[${it.w}]] והגובה הוא [[${it.h}]]`]);
