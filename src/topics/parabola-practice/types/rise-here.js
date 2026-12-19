/* "עולה או יורדת כאן?" (qtypes pp-9-1-g), chapter "9. עלייה/ירידה" (plan-parabola-practice-3.md + Fable review).
   y = ax^2 + bx + c, no graph: a ∈ {1, −1, 2, −2} (∪ / ∩ 50 / 50), vertex x h ∈ ±{2…5}, b = −2ah, c ∈ −9…9.
   Step 1: type the vertex x (shared ./vertex-x.js). Steps 2–4: three different whole values v ∈ −9…9, for each one:
   rises / falls / the vertex. The vertex is among them on 50% of cards; at least one value lies strictly between 0 and h
   (so "compare with 0" and "the vertex at −h" fail on every card); the three answers are never all the same.
   Fixed card (Sulaiman's example): y = x^2 − 6x + 1 with 0, 5, 3 in that order (dealt once among the first 8).
   Pure logic, no React. Tests: ./rise-here.test.mjs */
import { fq, pick, shuffle, deckOf, placeOf } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'עולה או יורדת כאן?',
  labels: ['הערך הראשון', 'הערך השני', 'הערך השלישי'],
  lesson: 'בלי לחשב ערכים: משווים את ה-[[x]] ל-[[x]] של הקודקוד, ובודקים לאן הפרבולה פתוחה',
};
export const OPTS = [{ key: 'up', text: 'הפונקציה עולה' }, { key: 'down', text: 'הפונקציה יורדת' }, { key: 'vx', text: 'זה הקודקוד' }];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

/** the answer at x = v: 'vx' | 'up' | 'down' */
export function answer(it, v) {
  const p = placeOf(v, [it.h]);
  if (p === 'at') return 'vx';
  return (p === 'left') === (it.a > 0) ? 'down' : 'up';
}
function card(key, a, h, c, vals) {
  const it = { key, a, h, b: -2 * a * h, c, vals, up: a > 0, sig: `${a}|${h}|${c}|${vals.join(',')}` };
  it.ans = vals.map((v) => answer(it, v));
  return it;
}

export function make(r = Math.random, key = 'g1') {
  const vx = r() < 0.5;                                                  // drawn first: the retry below keeps it 50 / 50
  for (;;) {
    const a = pick(r, [1, -1, 2, -2]);
    const h = (r() < 0.5 ? 1 : -1) * ri(r, 2, 5);
    const c = ri(r, -9, 9);
    const mid = h > 0 ? ri(r, 1, h - 1) : ri(r, h + 1, -1);             // strictly between 0 and h
    const vals = vx ? [h, mid] : [mid];
    while (vals.length < 3) { const v = ri(r, -9, 9); if (v !== h && !vals.includes(v)) vals.push(v); }
    const it = card(key, a, h, c, shuffle(r, vals));
    if (new Set(it.ans).size > 1) return it;
  }
}
export const FIXED = [(key) => card(key, 1, 3, 1, [0, 5, 3])];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 'g'), FIXED);

export const head = (it) => `בלי גרף ובלי לחשב ערכים: [[y = ${fq(it.a, it.b, it.c)}]]`;
export const ask = (v) => `מה קורה ב-[[x = ${num(v)}]]?`;

const OPEN = (it) => (it.up ? 'פרבולה שפתוחה כלפי מעלה (∪)' : 'פרבולה שפתוחה כלפי מטה (∩)');
/** the message after a wrong tap at x = v (the right option is outlined, so it may explain fully) */
export function wrong(it, v, said) {
  const right = answer(it, v);
  const X = `[[x = ${num(v)}]]`;
  if (right === 'vx') return `ב-${X} בדיוק הקודקוד: שם הפרבולה מחליפה כיוון`;
  const left = v < it.h;
  if (said === 'vx') return `הקודקוד ב-[[x = ${num(it.h)}]], ו-${X} ${left ? 'משמאל לו' : 'מימין לו'}`;
  return left
    ? `${X} משמאל לקודקוד, ו${OPEN(it)} ${right === 'down' ? 'יורדת' : 'עולה'} עד הקודקוד`
    : `${X} מימין לקודקוד, ו${OPEN(it)} ${right === 'down' ? 'יורדת' : 'עולה'} אחריו`;
}
export function why(it, v) {
  const right = answer(it, v);
  if (right === 'vx') return 'כאן הפרבולה מחליפה כיוון';
  const left = v < it.h;
  const cmp = left ? `[[${num(v)} < ${num(it.h)}]]` : `[[${num(it.h)} < ${num(v)}]]`;
  return `${cmp}: ${left ? 'משמאל לקודקוד' : 'מימין לקודקוד'}, ושם פרבולה ${it.up ? '∪' : '∩'} ${right === 'down' ? 'יורדת' : 'עולה'}`;
}
