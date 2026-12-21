/* "איזו סקיצה?" (qtypes pp-6-1-a), chapter "6. שרטוט חופשי" (plan-parabola-practice-5.md + Fable review 1221-b).
   Two facts: the sign of a and the vertex (h, k), h ∈ ±{1…4}, k ∈ ±{1…4} or 0.
   Step 1 (before any picture): how many common points with the x-axis; the answer is drawn first: 2 (k against the
   opening) 40%, 1 (k = 0) 20%, 0 (k with the opening) 40%.
   Step 2: one of four sketches, a strict 2×2: two of { opens up / down, vertex right / left of the y-axis, vertex above /
   below the x-axis } vary and the third is as in the facts; k = 0 → always opens × right / left.
   A sketch = { up, sx: ±1, sy: ±1 | 0 }: only signs count, no scale (./Sketch.jsx).
   Fixed card (Sulaiman's example): a < 0, (1, −2). Pure logic, no React. Tests: ./which-sketch.test.mjs */
import { pt, ltr, pick, shuffle, deckOf } from './pp-kit.js';
import { COUNT_OPTS } from './meet-axis.js';
import { wpick, withFixed } from '../../equations-advanced/more-kit.js';

export { COUNT_OPTS };
export const TEXT = {
  title: 'איזו סקיצה?', label1: `נקודות משותפות עם ציר ${ltr('x')}`, ask1: 'כמה נקודות משותפות יש לפרבולה ולציר [[x]]?',
  label2: 'הסקיצה המתאימה', ask2: 'איזו סקיצה מתאימה לשתי העובדות?',
  lesson: 'לסקיצה מספיקות שתי עובדות: הסימן של [[a]] אומר לאן הפרבולה פתוחה, והקודקוד אומר איפה היא נמצאת',
};
const VARY = [['up', 'sx'], ['up', 'sy'], ['sx', 'sy']];
const keyOf = (s) => `${s.up ? 'u' : 'd'}${s.sx > 0 ? 'r' : 'l'}${s.sy > 0 ? 'a' : s.sy < 0 ? 'b' : '0'}`;
const flip = (s, f) => ({ ...s, [f]: f === 'up' ? !s.up : -s[f] });

function card(key, up, h, k, vary, r) {
  const me = { up, sx: Math.sign(h), sy: Math.sign(k) };
  const [f, g] = vary;
  const opts = shuffle(r, [me, flip(me, f), flip(me, g), flip(flip(me, f), g)]).map((s) => ({ key: keyOf(s), ...s, name: nameOf(s) }));
  return { key, up, h, k, me, vary, opts, right: keyOf(me), count: k === 0 ? 1 : (k < 0) === up ? 2 : 0, sig: `${up}|${h}|${k}` };
}
export function make(r = Math.random, key = 'q1') {
  const count = wpick(r, [[2, 40], [1, 20], [0, 40]]);
  const up = r() < 0.5, h = pick(r, [-1, 1]) * pick(r, [1, 2, 3, 4]);
  const size = count === 1 ? 0 : pick(r, [1, 2, 3, 4]);
  const k = count === 1 ? 0 : (count === 2) === up ? -size : size;
  return card(key, up, h, k, count === 1 ? VARY[0] : pick(r, VARY), r);
}
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'q'), [(key) => card(key, false, 1, -2, pick(r, VARY), r)]);

const OPEN = (up) => `פתוחה כלפי ${up ? 'מעלה' : 'מטה'}`;
const LEVEL = (sy) => (sy === 0 ? 'בדיוק על ציר [[x]]' : sy > 0 ? 'מעל ציר [[x]]' : 'מתחת לציר [[x]]');
/** the words of a sketch (its button's name for screen readers) */
export function nameOf(s) {
  return `פרבולה ${OPEN(s.up)}, קודקוד ${s.sx > 0 ? 'מימין' : 'משמאל'} לציר y ו${LEVEL(s.sy).replace(/\[\[x\]\]/, 'x')}`;
}
const A = (up) => (up ? '[[0 < a]]' : '[[a < 0]]');
export const facts = (it) => [`[[a]] ${it.up ? 'חיובי' : 'שלילי'}: ${A(it.up)}`, `הקודקוד הוא [[${pt(it.h, it.k)}]]`];
export const head = 'על פרבולה אחת ידועות שתי עובדות:';

export const wrongCount = (it) => (it.k === 0 ? 'הקודקוד בדיוק על ציר [[x]]'
  : `הקודקוד ${LEVEL(it.k)} והפרבולה ${OPEN(it.up)}. לאן היא ממשיכה?`);
export const whyCount = (it) => (it.k === 0 ? 'הקודקוד בדיוק על ציר [[x]], והפרבולה נוגעת בציר רק בו'
  : `הקודקוד ${LEVEL(it.k)} והפרבולה ${OPEN(it.up)}: ${it.count === 2 ? 'היא חותכת את הציר משני הצדדים' : 'היא מתרחקת מהציר'}`);

/** the first difference between the tapped sketch and the facts */
export function wrongSketch(it, said) {
  const s = it.opts.find((o) => o.key === said);
  if (s.up !== it.up) return `בסקיצה הזאת הפרבולה ${OPEN(s.up)}, ואצלנו ${A(it.up)}`;
  if (s.sx !== it.me.sx) return `כאן הקודקוד ${s.sx > 0 ? 'מימין' : 'משמאל'} לציר [[y]], ואצלנו ה-[[x]] שלו ${it.h > 0 ? 'חיובי' : 'שלילי'}`;
  return `כאן הקודקוד ${LEVEL(s.sy)}, ואצלנו ה-[[y]] שלו ${it.k > 0 ? 'חיובי' : 'שלילי'}`;
}
export const whySketch = (it) => `${A(it.up)}, ולכן היא ${OPEN(it.up)}, והקודקוד [[${pt(it.h, it.k)}]] ${it.h > 0 ? 'מימין' : 'משמאל'} לציר [[y]] ו${LEVEL(it.k)}`;

/** the drawing in a 100×100 box: the axes cross at (50, 50), the vertex 22 units from each axis (or on the x-axis).
    → { vx, vy, ex, ey, cy }: the curve from (vx − ex, ey) to (vx + ex, ey), control point (vx, cy) (an exact parabola) */
export function shape({ up, sx, sy }) {
  const vx = 50 + 22 * sx, vy = 50 - 22 * sy, W = 0.075;
  const room = up ? vy - 7 : 93 - vy;                 // up to the edge of the box
  const ex = Math.min(24, Math.sqrt(room / W));
  const rise = W * ex * ex;
  return { vx, vy, ex, ey: up ? vy - rise : vy + rise, cy: up ? vy + rise : vy - rise };
}
