/* "מחלקים את המעגל" (qtypes cir-2-1-e), chapter "2. רדיאנים" (slider plan 2026-12-21 + Fable review).
   Step 1 (slider = the answer): into how many equal parts, so that every angle at the centre is 40°? The circle is cut live into
   the number on the slider; the angle itself is never written before a check. Step 2 (typed): the angle gets smaller by a given
   number of degrees; how many parts now?
   Cards: n1 ∈ 5, 6, 8, 9, 10, 12, 15, 18, 20, 24; n2 a divisor of 360, n1 + 2 ≤ n2 ≤ 36, both angles whole. 35 places, start 4.
   "בערך" is written only when the shown angle was really rounded (Fable: 22.5°, 14.4°, 11.25° are exact).
   Dropped from the idea: "a number up to 10 that is not whole" (always 7). First: his 40°.
   Pure logic, no React. Tests: ./cut-circle.test.mjs */
import { deckOf, pick, boxes } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מחלקים את המעגל',
  label1: '1. חלוקה לזווית נתונה',
  label2: '2. זווית קטנה יותר',
  slider: 'מספר החלקים',
  lesson: 'הזווית של כל חלק היא [[360°]] חלקי מספר החלקים',
};
export const MIN = 2, MAX = 36, START = 4;
export const SLIDERS = [{ label: TEXT.slider, min: MIN, max: MAX, start: START }];
const TARGETS = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24];
const PAIRS = TARGETS.flatMap((n) => Array.from({ length: MAX - n - 1 }, (_, i) => n + 2 + i)
  .filter((m) => 360 % m === 0 && m !== n + 360 / n - 360 / m).map((m) => [n, m]));
export const CARDS = PAIRS.length;

export const card = (key, n, m) => ({ key, n, m, deg: 360 / n, deg2: 360 / m, drop: 360 / n - 360 / m, sig: `${n}|${m}` });
/** the first number of parts is drawn first, so every angle comes equally often */
const make = (r, _kind, key) => { const n = pick(r, TARGETS); return card(key, ...pick(r, PAIRS.filter((p) => p[0] === n))); };
export const FIRST = [card('first', 9, 12)];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(r, () => null, make, 'cc'));

/** the angle of one of v parts as text: "45°", or rounded to one decimal → { text: "51.4°", about: true } */
export function angleOf(v) {
  const a = 360 / v, two = Math.round(a * 100) / 100;
  return Math.abs(a - two) < 1e-9 ? { text: `${two}°`, about: false } : { text: `${Math.round(a * 10) / 10}°`, about: true };
}
export const inParts = (v) => (v === 2 ? 'בשני חלקים' : `ב-[[${v}]] חלקים`);
/** "ב-8 חלקים כל זווית היא 45°" */
export const angleLine = (v) => { const a = angleOf(v); return `${inParts(v)} כל זווית היא ${a.about ? 'בערך ' : ''}[[${a.text}]]`; };

/* step 1 */
export const ask1 = (it) => `לכמה חלקים שווים מחלקים את המעגל, כדי שכל זווית במרכז תהיה [[${it.deg}°]]? חשבו, ואז הזיזו`;
/** once the step is over the caption of the picture says it, with the angle */
export const line = (v, over) => (over ? null : v === 2 ? 'שני חלקים שווים' : `[[${v}]] חלקים שווים`);
export const check1 = (it, v) => (v === it.n ? { ok: true } : { msg: angleLine(v) });
export const solved1 = (it) => `[[{360°|${it.n}} = ${it.deg}°]]: ${inParts(it.n)} כל זווית היא [[${it.deg}°]]`;
/** the picture; the angle is written only once the exercise is over */
export const pic = (it, { v, over }) => ({ n: v, ok: over && v === it.n, angle: over ? angleLine(v) : null });
export const spec = (it) => ({ sliders: SLIDERS, line, check: (v) => check1(it, v), answer: it.n, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
export const ask2 = (it) => `לכמה חלקים שווים מחלקים, אם רוצים שכל זווית תהיה קטנה ב-[[${it.drop}°]] מזו שקיבלתם?`;
export const rows2 = [{ name: 'חלקים' }];
export function msg2(it, v) {
  if (!Number.isInteger(v) || v < 1) return 'מספר החלקים הוא מספר שלם וחיובי';
  if (v === 1) return 'חלק אחד הוא המעגל כולו: [[360°]]';
  if (v === it.n) return `${angleLine(v)}, כמו קודם`;
  if (v === it.deg2) return `[[${it.deg2}°]] היא הזווית החדשה, לא מספר החלקים`;
  if (v > 360) return `${inParts(v)} כל זווית קטנה מ-[[1°]]`;
  return angleLine(v);
}
export const check2 = (it, vals) => boxes([{ num: it.m }], vals, (i, v) => msg2(it, v), [TEXT.slider]);
export const solved2 = (it) => `הזווית החדשה היא [[${it.deg2}°]], ו-[[{360°|${it.deg2}°} = ${it.m}]] חלקים`;
