/* "אותם מספרים, סימנים אחרים" (qtypes lf-2-1-f), tab "תרגול נוסף" of chapter "2. סימון נקודות". One point is marked; the student marks the
   three points with the same numbers and other signs (shared graph step), then the four are joined: the width and height of the rectangle.
   Pure logic, no React. Tests: node --test src/topics/linear-function/other-signs.test.mjs
   Card: |x| ≠ |y|, both 1..4 (window ±5: never on the edge), all four quadrants: 48 cards. */
import { checkMixed } from '../statistics/num-check.js';
import { withFixed } from '../equations-advanced/more-kit.js';
import { checkSet, xy } from '../../components/graph/graph-core.js';
import { ri, pick, makeDeck, noDotNote } from './more-kit.js';

export const TEXT = {
  title: 'אותם מספרים, סימנים אחרים',
  label1: 'סימון על הגרף',
  ask1: 'סמנו את שלוש הנקודות עם אותם מספרים וסימנים אחרים',
  label2: 'המלבן',
  ask2: 'ארבע הנקודות הן קודקודים של מלבן. מה הרוחב ומה הגובה שלו?',
  lesson: 'סימן אחר ב-[[x]] מעביר את הנקודה לצד השני, וסימן אחר ב-[[y]] מעביר אותה מלמעלה למטה או מלמטה למעלה',
};
export const WIN = [[-5, 5], [-5, 5]];
export const card = (x, y) => ({ x, y, w: 2 * Math.abs(x), h: 2 * Math.abs(y), sig: xy([x, y]) });
export function make(r = Math.random) {
  const a = ri(r, 1, 4); let b = ri(r, 1, 3); if (b >= a) b += 1;
  return card(a * pick(r, [-1, 1]), b * pick(r, [-1, 1]));
}
export const FIXED = card(3, 2);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

export const head = (it) => `הנקודה [[${xy([it.x, it.y])}]] מסומנת על הגרף`;
/* step 1: graphStep props */
export const answer1 = ({ x, y }) => [[-x, y], [-x, -y], [x, -y]];
export function msg1({ x, y }, [px, py]) {
  const a = Math.abs(x), b = Math.abs(y), p = Math.abs(px), q = Math.abs(py);
  if (p === b && q === a) return `ב-[[${xy([px, py])}]] המספרים החליפו מקום: המספר של [[x]] צריך להיות [[${a}]], עם פלוס או עם מינוס`;
  return `ב-[[${xy([px, py])}]] המספרים הם [[${p}]] ו-[[${q}]], ולא [[${a}]] ו-[[${b}]]`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, win: WIN, n: 3, given: [{ kind: 'point', at: [it.x, it.y] }],
  check: (pts) => checkSet(pts, answer1(it), (p) => msg1(it, p)), answer: answer1(it),
  after: () => [{ kind: 'poly', tone: 'ok', close: true, pts: [[it.x, it.y], ...answer1(it)] }],
  solved: 'יצא מלבן שהצירים חוצים אותו',
});
/* step 2 */
export const rows2 = () => [{ name: 'הרוחב', unit: 'יחידות' }, { name: 'הגובה', unit: 'יחידות' }];
export function msg2(it, i, v) {
  const [own, other] = i ? [it.h, it.w] : [it.w, it.h], keys = [v === own / 2 && 'half', v === other && 'swap'].filter(Boolean);
  if (v < 0) return 'אורך הוא תמיד מספר חיובי';
  if (keys.length === 1 && keys[0] === 'half') return i ? 'זה המרחק מהציר עד הצלע העליונה, ולא מהצלע התחתונה עד העליונה' : 'זה המרחק מהציר עד הצלע הימנית, ולא מהצלע השמאלית עד הימנית';
  if (keys.length === 1) return 'הרוחב נמדד משמאל לימין, והגובה מלמטה למעלה';
  return i ? 'ספרו יחידות מהצלע התחתונה עד הצלע העליונה' : 'ספרו יחידות מהצלע השמאלית עד הצלע הימנית';
}
export const check2 = (it, vals) => { const r = noDotNote(checkMixed([it.w, it.h], vals, (i, v) => msg2(it, i, v), ['הרוחב', 'הגובה'])); return r.msgs ? { ...r, msgs: [...new Set(r.msgs)] } : r; };
export const solved2 = (it) => `רוחב: [[${it.w / 2} + ${it.w / 2} = ${it.w}]], גובה: [[${it.h / 2} + ${it.h / 2} = ${it.h}]]`;
