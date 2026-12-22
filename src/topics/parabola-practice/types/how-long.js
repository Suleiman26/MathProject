/* "כמה זמן?" (qtypes pp-10-1-f "כמה זמן מתחת למים?"), chapter "10. חיוביות/שליליות" (plan-numline.md NL2 + Fable review).
   A story in which y < 0 means below the water / below 0°. Step 1: the two moments with y = 0 and the coloured times with y < 0, on a
   time axis. Step 2: how long together. The time axis is fixed for each story (10 seconds, 12 hours): never "roots + something".
     IN  (57%)  y = x^2 − 6x + 5: below 0 between the roots. BIRD (a kingfisher, 2–4 seconds) or LAB (3–7 hours).
     OUT (43%)  y = −x^2 + …, LAB: below 0 at the start AND at the end, so "the time between the roots" is the time above 0.
   Changed from the plan: LAB = a substance in a lab instead of "a cold night": over 12 hours such a formula gives −20° or 30°, which
   no night has. The two LAB kinds have the same sentence: only the formula tells them apart.
   Bag BIRD 1 : LAB 3 : OUT 3: inside the lab story both kinds are equal, so the story does not tell the answer.
   First card: his y = x^2 − 6x + 5. Pure logic, no React. Tests: ./how-long.test.mjs */
import { fq, pick, readRows } from './pp-kit.js';
import { bag, deckOf } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';
import { has, pair } from '../../../components/line/line-core.js';

export const TEXT = {
  title: 'כמה זמן?', labels: ['1. מתי מתחת ל-0?', '2. כמה זמן ביחד?'],
  lesson: { IN: 'הפונקציה שלילית בין השורשים, ולכן הזמן הוא המרחק בין השורשים', OUT: 'הפונקציה שלילית מחוץ לשורשים, ולכן מחברים את הזמן שלפני השורש הראשון ואת הזמן שאחרי השורש השני' },
};
export const STORY = {
  BIRD: { T: 10, one: 'שנייה אחת', many: 'שניות', unit: 'שניות', head: 'שלדג צולל למים ויוצא מהם. הגובה שלו מעל פני המים, במטרים, אחרי [[x]] שניות:', q: 'כמה זמן הוא מתחת למים ב-[[10]] השניות הראשונות?' },
  LAB: { T: 12, one: 'שעה אחת', many: 'שעות', unit: 'שעות', head: 'במעבדה מודדים את הטמפרטורה של חומר, במעלות. הטמפרטורה אחרי [[x]] שעות:', q: 'כמה זמן היא מתחת ל-[[0°]] ב-[[12]] השעות הראשונות?' },
};
const T = (it) => STORY[it.story].T;
const BIRDS = [[1, 5], [2, 5], [2, 6], [3, 5], [3, 6], [3, 7], [4, 6]];
const LABS = [];
for (let p = 1; p <= 5; p++) for (let q = p + 3; q <= 11; q++) if (p * q <= 40 && (12 - p) * (12 - q) <= 40) LABS.push([p, q]);
export const PAIRS = { BIRD: BIRDS, LAB: LABS.filter(([p, q]) => q - p <= 7), OUT: LABS.filter(([p, q]) => q - p !== 6 && 12 - q + p !== q) };

export function build(key, kind, p, q) {
  const out = kind === 'OUT', a = out ? -1 : 1, story = kind === 'BIRD' ? 'BIRD' : 'LAB', d = q - p;
  return { key, kind, out, story, a, b: -a * (p + q), c: a * p * q, p, q, text: `y = ${fq(a, -a * (p + q), a * p * q)}`, long: out ? 12 - d : d, truth: pair(p, true, true, q, !out), sig: `${kind}|${p}|${q}` };
}
export const at = (it, x) => it.a * (x - it.p) * (x - it.q) + 0;
export const make = (r = Math.random, kind = 'BIRD', key = 't1') => build(key, kind, ...pick(r, PAIRS[kind]));
export const FIRST = build('first', 'BIRD', 1, 5);
/** the first card is his own numbers; it does not come back */
export function makeDeck(r = Math.random) {
  const again = (q, kind, key) => { let it = make(q, kind, key); while (it.sig === FIRST.sig) it = make(q, kind, key); return it; };
  const deck = deckOf(r, bag(r, ['BIRD', 'LAB', 'OUT'], [1, 3, 3]), again, 't');
  let n = 0;
  return () => { n += 1; return n === 1 ? FIRST : deck(); };
}

/** "אחרי [[4]] שעות הטמפרטורה היא [[-3°]]" · "בהתחלה הגובה הוא [[5]] מטרים" */
export function when(it, x) {
  const s = STORY[it.story];
  return x === 0 ? 'בהתחלה' : x === 1 ? `אחרי ${s.one}` : `אחרי [[${num(x)}]] ${s.many}`;
}
const metres = (v) => (v === 1 ? 'מטר אחד' : v === -1 ? '[[-1]] מטר' : `[[${num(v)}]] מטרים`);
export const value = (it, x) => (it.story === 'BIRD' ? `הגובה הוא ${metres(at(it, x))}` : `הטמפרטורה היא [[${num(at(it, x))}°]]`);
/** a time on which the drawing and the truth disagree: first a coloured one that is not below 0, then one left out (whole numbers),
    then a point of the student that is no root, then a half */
export function miss(it, val) {
  const root = (x) => x === it.p || x === it.q, own = (x) => val.ends.some((e) => e.v === x), below = (x) => at(it, x) < 0;
  const off = (xs) => { const bad = xs.filter((x) => !root(x) && !own(x) && has(val, x) !== below(x)); const said = bad.filter((x) => has(val, x)); const a = said.length ? said : bad; return a[Math.floor((a.length - 1) / 2)]; };
  const all = Array.from({ length: 2 * T(it) + 1 }, (_, i) => i / 2), w = off(all.filter(Number.isInteger));
  if (w !== undefined) return { x: w };
  const e = val.ends.find((q) => !root(q.v));
  if (e) return { x: e.v, end: true };
  const h = off(all);
  return h === undefined ? null : { x: h };
}
export function check1(it, val) {
  const w = miss(it, val);
  if (!w) return { ok: true };
  const say = `${when(it, w.x)} ${value(it, w.x)}`;
  return { msg: w.end ? `${say}, לא [[0]]` : has(val, w.x) ? `${say}, אבל הזמן הזה צבוע` : `${say}, אבל הזמן הזה לא צבוע`, mark: { x: w.x } };
}
export const ask1 = (it) => `סמנו את שני הרגעים שבהם ${it.story === 'BIRD' ? 'הגובה הוא [[0]]' : 'הטמפרטורה היא [[0°]]'}, וצבעו את כל הזמן שבו ${it.story === 'BIRD' ? 'השלדג מתחת למים' : 'הטמפרטורה מתחת ל-[[0°]]'}`;
export const spec1 = (it) => ({
  label: TEXT.labels[0], ask: ask1(it), min: 0, max: T(it), ends: 2, dots: 'full', parts: 'paint', nudge: true, shut: true, name: `ציר הזמן ב${STORY[it.story].many}`,
  hint: 'לחיצה: נקודה · גרירה: הזזה · צביעה: בכפתורים', notes: { end: 'סמנו על ציר הזמן את הרגעים, ואז צבעו', part: 'צבעו חלק מציר הזמן' },
  answer: it.truth, check: (v) => check1(it, v),
  solved: it.out ? `מתחת ל-0: עד [[${it.p}]], וגם מ-[[${it.q}]] עד [[12]]` : `מתחת ל-0: מ-[[${it.p}]] עד [[${it.q}]]`,
});

export const rows2 = (it) => [{ name: 'הזמן', unit: STORY[it.story].unit }];
export function msg2(it, v) {
  const s = STORY[it.story], bird = it.story === 'BIRD', d = it.q - it.p;
  if (v <= 0 || v > T(it)) return `ציר הזמן הוא מ-[[0]] עד [[${T(it)}]]`;
  if (it.out) {
    if (same(v, d)) return 'זה הזמן שבו הטמפרטורה מעל [[0°]]';
    if (same(v, it.p) || same(v, T(it) - it.q)) return 'זה רק חלק אחד';
    if (same(v, it.q)) return `[[${num(v)}]] הוא רגע, לא אורך של זמן`;
    return 'חברו את האורך של שני החלקים הצבועים';
  }
  const first = it.p === 1 ? (bird ? 'בשנייה הראשונה' : 'בשעה הראשונה') : `ב-[[${it.p}]] ה${s.many} הראשונות`;
  if (same(v, it.q)) return bird ? `[[${it.q}]] הוא רגע היציאה מהמים. ${first} הוא עוד לא במים` : `[[${it.q}]] הוא הרגע שבו הטמפרטורה חוזרת ל-[[0°]], אבל ${first} היא עוד מעל [[0°]]`;
  if (same(v, it.p)) return bird ? `[[${it.p}]] הוא רגע הכניסה למים` : `[[${it.p}]] הוא הרגע שבו הטמפרטורה יורדת ל-[[0°]]`;
  if (same(v, T(it) - d)) return bird ? 'זה הזמן שבו השלדג מעל המים' : 'זה הזמן שבו הטמפרטורה מעל [[0°]]';
  if (same(v, d + 1)) return 'ספרו את הצעדים בין שתי הנקודות, לא את המספרים';
  return 'חשבו את האורך של החלק הצבוע';
}
export function check2(it, vals) {
  const rd = readRows(vals, ['הזמן']);
  if (!rd.nums) return rd;
  const ok = same(rd.nums[0], it.long);
  return { ok: [ok], msgs: ok ? [] : [msg2(it, rd.nums[0])] };
}
export const solved2 = (it) => `${it.out ? `[[${it.p} + ${T(it) - it.q} = ${it.long}]]` : `[[${it.q} - ${it.p} = ${it.long}]]`} ${STORY[it.story].many}`;
