/* "בונים זווית" (qtypes cir-2-1-d), chapter "2. רדיאנים" (plan-data-grid.md §5 + Fable review).
   Step 1: turn a radius until the painted central angle is the wanted one, by eye: no marks, no degrees. Right within ±5°.
   A wrong check says what was built and where the wanted angle lies (between which quarter turns).
   Step 2 (typed): how many degrees are left to the full turn.
   Targets: the multiples of 30 and 45 from 30 to 330, without 180: 14. The fixed radius points right on the first two cards, later in
   any of the four directions, so a size is learnt and not a place on the page. First his 135° and 240°.
   The radius starts at an angle dealt by chance (Fable), never within 10° of the target: from a known start "+5°" would only be counting.
   Pure logic, no React. Tests: ./build-angle.test.mjs */
import { deckOf, bag, pick, ri, boxes } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'בונים זווית',
  labels: ['1. בונים את הזווית', '2. משלימים לסיבוב שלם'],
  row: 'הזווית',
  lesson: 'רבע סיבוב הוא [[90°]], חצי סיבוב הוא [[180°]] וסיבוב שלם הוא [[360°]]',
};
export const NEAR = 5, STARTS = [16, 60];          // from 16: the end of the radius is off the fixed one and the arrow has room
export const TARGETS = [30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330];
export const card = (key, t, base, start) => ({ key, t, base, start, sig: String(t) });
export const startFor = (r, t) => { for (;;) { const s = ri(r, ...STARTS); if (Math.abs(s - t) >= 10) return s; } };
export const FIRST = [135, 240];
export function makeDeck(r = Math.random) {
  const T = bag(r, TARGETS), wait = [];
  let last = FIRST[1];
  const next = () => {                              // never the same angle twice in a row (a new round may start with the last one)
    let t = wait.length ? wait.pop() : T();
    if (t === last) { wait.push(t); t = T(); }
    last = t;
    return t;
  };
  return firstThen(FIRST.map((t) => card('first', t, 0, startFor(r, t))), deckOf(r, next, (q, t, key) => card(key, t, pick(q, [0, 0, 90, 180, 270]), startFor(q, t)), 'ba'));
}

/* step 1 */
export const ask1 = (it) => `סובבו את הרדיוס, עד שהזווית הצבועה תהיה [[${it.t}°]]`;
/** where the wanted angle lies, never the angle that is still missing */
export function hint(t) {
  if (t === 90) return 'היא בדיוק רבע סיבוב';
  if (t === 270) return 'היא בדיוק שלושה רבעי סיבוב';
  return t < 90 ? 'קטנה מרבע סיבוב' : t < 180 ? 'גדולה מרבע סיבוב וקטנה מחצי סיבוב' : t < 270 ? 'גדולה מחצי סיבוב וקטנה משלושה רבעי סיבוב' : 'גדולה משלושה רבעי סיבוב וקטנה מסיבוב שלם';
}
export const isRight = (it, a) => Math.abs(a - it.t) <= NEAR;
export const check1 = (it, a) => (isRight(it, a) ? { ok: true } : { msg: `בניתם [[${a}°]], והזווית המבוקשת ${hint(it.t)}` });
export const again1 = (it, a) => `כבר בדקתם זווית של [[${a}°]], והזווית המבוקשת ${hint(it.t)}`;
const PART = {
  30: 'שליש של רבע סיבוב', 45: 'חצי של רבע סיבוב', 60: 'שני שלישים של רבע סיבוב', 90: 'רבע סיבוב', 120: 'שליש של סיבוב', 135: 'רבע סיבוב ועוד חצי רבע', 150: 'רבע סיבוב ועוד [[60°]]',
  210: 'חצי סיבוב ועוד [[30°]]', 225: 'חצי סיבוב ועוד חצי רבע', 240: 'שני שלישים של סיבוב', 270: 'שלושה רבעי סיבוב', 300: 'שלושה רבעי סיבוב ועוד [[30°]]', 315: 'שלושה רבעי סיבוב ועוד חצי רבע', 330: 'שלושה רבעי סיבוב ועוד [[60°]]',
};
/** a = the angle of the check that ended the step */
export const solved1 = (it, a) => `${a === it.t ? '' : `בניתם [[${a}°]], קרוב מאוד. `}[[${it.t}°]] הם ${PART[it.t]}`;

/* step 2 */
export const ask2 = (it) => `הזווית הצבועה היא [[${it.t}°]]: כמה מעלות יש בחלק הלבן של העיגול?`;
export function msg2(it, v) {
  if (v === it.t) return `[[${v}°]] היא הזווית הצבועה`;
  if (v === 180 - it.t) return `עם [[${v}°]] מקבלים רק חצי סיבוב. סיבוב שלם הוא [[360°]]`;
  if (v === 360) return '[[360°]] הם כל הסיבוב, יחד עם החלק הצבוע';
  if (v <= 0 || v > 360) return 'החלק הלבן גדול מ-[[0°]] וקטן מ-[[360°]]';
  const sum = Math.round((it.t + v) * 100) / 100;
  if (sum === 360 - it.t) return `עם [[${v}°]] לא מגיעים לסיבוב שלם, [[360°]]`;            // the sum itself would be the answer
  return `[[${it.t}°]] ועוד [[${v}°]] הם [[${sum}°]], וסיבוב שלם הוא [[360°]]`;
}
export const check2 = (it, vals) => boxes([{ num: 360 - it.t }], vals, (i, v) => msg2(it, v), [TEXT.row]);
export const solved2 = (it) => `[[360° - ${it.t}° = ${360 - it.t}°]]`;
