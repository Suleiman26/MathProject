/* "קשת במידה מדויקת" (qtypes cir-5-1-d), chapter "5. קשת" (slider plan 2026-12-21 + Fable review).
   Step 1 (slider = the answer): the radius is given; which angle gives an arc of exactly 6π? The sector and its arc follow the
   slider, the length of the arc is written only by a check ("בזווית 60° אורך הקשת הוא 3π"), with the student's own angle.
   Step 2 (typed, the new part): the same arc, but the radius is 2 or 3 times as big or as small. Which angle now?
   Changed from the idea: the length does not run live (the slider would read the answer out), and instead of a second slider for the
   radius the student finds how the angle pays for a new radius.
   Cards: r = 3, 6 … 24; angle 30°…330° in steps of 15° (21 places); the arc a whole number of π; the new radius whole and ≤ 48, the
   new angle whole, 10°…330°. The slider starts at an angle dealt by chance, never within 30° of the right one.
   First his own: r = 9, arc 6π. Pure logic, no React. Tests: ./arc-exact.test.mjs */
import { deckOf, bag, pick, pi, dec, boxes } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'קשת במידה מדויקת',
  label1: '1. הזווית שנותנת את הקשת',
  label2: '2. אותה קשת, רדיוס אחר',
  slider: 'הזווית',
  row: 'הזווית',
};
export const MIN = 30, MAX = 330, STEP = 15;
export const ANGLES = Array.from({ length: (MAX - MIN) / STEP + 1 }, (_, i) => MIN + i * STEP);
export const RADII = [3, 6, 9, 12, 15, 18, 21, 24];
/** the new radius: [times, divided by] */
export const FACTORS = [[2, 1], [3, 1], [1, 2], [1, 3]];
export const arcOf = (r, a) => (r * a) / 180;              // in π
const whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
export const PAIRS = RADII.flatMap((r) => ANGLES.filter((a) => whole(arcOf(r, a))).map((a) => [r, a]));
const fits = ([r, a], [up, down]) => whole((r * up) / down) && (r * up) / down <= 48 && whole((a * down) / up) && (a * down) / up >= 10 && (a * down) / up <= MAX;
export const CARDS = PAIRS.flatMap((p) => FACTORS.filter((f) => fits(p, f)).map((f) => [...p, ...f]));

export const card = (key, r, a, up, down, start) => ({
  key, r, a, up, down, start, arc: Math.round(arcOf(r, a)), r2: (r * up) / down, a2: (a * down) / up, k: up * down, sig: `${r}|${a}|${up}/${down}`,
});
export const startFor = (rnd, a) => pick(rnd, ANGLES.filter((s) => Math.abs(s - a) >= 30));
export const makeDeck = (rnd = Math.random) => {
  const f = bag(rnd, FACTORS);
  const make = (q, [up, down], key) => {                   // the factor, then the angle, then the radius: no angle comes much more often
    const all = CARDS.filter((c) => c[2] === up && c[3] === down), a = pick(q, [...new Set(all.map((c) => c[1]))]);
    return card(key, ...pick(q, all.filter((c) => c[1] === a)), startFor(q, a));
  };
  return firstThen([card('first', 9, 120, 2, 1, startFor(rnd, 120))], deckOf(rnd, f, make, 'ax'));
};

/* step 1 */
export const ask1 = (it) => `במעגל שהרדיוס שלו [[${it.r}]], איזו זווית נותנת קשת באורך [[${pi(it.arc)}]]? חשבו, ואז הזיזו`;
export const slidersOf = (it) => [{ label: TEXT.slider, min: MIN, max: MAX, step: STEP, start: it.start, fmt: (v) => `${v}°` }];
export const line = (it, v) => ({ a: `r = ${it.r}, θ =`, hot: `${v}°` });
export const arcLine = (r, v) => `בזווית [[${v}°]] אורך הקשת הוא [[${pi(arcOf(r, v))}]]`;
export const check1 = (it, v) => (v === it.a ? { ok: true } : { msg: `${arcLine(it.r, v)}, ולא [[${pi(it.arc)}]]` });
/** 120/360 in lowest terms: {1|3} */
export function part(a) { let x = a, y = 360; while (y) [x, y] = [y, x % y]; return `{${a / x}|${360 / x}}`; }
export const solved1 = (it) => `היקף המעגל הוא [[${pi(2 * it.r)}]], והקשת היא [[${part(it.a)}]] ממנו: [[${it.a}°]]`;
/** what is drawn: the open picture never knows the wanted angle; the length is written only once the step is over */
export const pic = (it, { v, tested, over }) => ({ r: it.r, a: v, tested: over || tested === v ? null : tested, ok: over && v === it.a, arc: over ? pi(arcOf(it.r, v)) : null });
export const spec = (it) => ({ sliders: slidersOf(it), line: (v) => line(it, v), check: (v) => check1(it, v), answer: it.a, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
const TIMES = { 2: 'פי [[2]]', 3: 'פי [[3]]' };
export const bigger = (it) => it.up > 1;
export const ask2 = (it) => `איזו זווית נותנת קשת באותו אורך, [[${pi(it.arc)}]], במעגל שהרדיוס שלו ${bigger(it) ? 'גדול' : 'קטן'} ${TIMES[it.k]}?`;
export function msg2(it, v) {
  if (v <= 0) return 'הזווית של קשת גדולה מ-[[0°]]';
  if (v === 360) return '[[360°]] הם סיבוב שלם: הקשת היא כל ההיקף';
  if (v > 360) return `[[${dec(v)}°]] הם יותר מסיבוב שלם`;
  const c = arcOf(it.r2, v), head = `ברדיוס [[${it.r2}]] ובזווית [[${dec(v)}°]]`;
  if (Math.abs(c * 100 - Math.round(c * 100)) < 1e-7 && Math.abs(v * 100 - Math.round(v * 100)) < 1e-7) return `${head} אורך הקשת הוא [[${pi(c)}]], ולא [[${pi(it.arc)}]]`;
  return `${head} הקשת ${c > it.arc ? 'ארוכה' : 'קצרה'} מ-[[${pi(it.arc)}]]`;
}
export const check2 = (it, vals) => boxes([{ num: it.a2 }], vals, (i, v) => msg2(it, v), [TEXT.row]);
export const solved2 = (it) => `הרדיוס ${bigger(it) ? 'גדל' : 'קטן'} ${TIMES[it.k]} ל-[[${it.r2}]], ולכן הזווית ${bigger(it) ? 'קטנה' : 'גדלה'} ${TIMES[it.k]}: [[${bigger(it) ? `{${it.a}°|${it.k}}` : `${it.a}° * ${it.k}`} = ${it.a2}°]]`;
export const lesson = (it) => `כדי לקבל את אותה קשת ברדיוס ${bigger(it) ? 'גדול' : 'קטן'} ${TIMES[it.k]}, צריך זווית ${bigger(it) ? 'קטנה' : 'גדולה'} ${TIMES[it.k]}`;
