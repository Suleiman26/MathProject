/* "חיובי או שלילי כאן?" (qtypes pp-10-1-c), chapter "10. חיוביות/שליליות" (plan-parabola-practice-3.md + Fable review).
   No graph, no formula: only the opening and where the graph meets the x-axis (his chapter's words "חותך את ציר x",
   then "(השורשים)"). Roots r1 < r2 whole in −6…6, 2 ≤ r2 − r1 ≤ 8; ∪ / ∩ 50 / 50. Four different whole values in −9…9:
   one strictly between, one left of r1, one right of r2; the 4th is a root on 60% of cards (either root), else another
   value of a random class. Steps 1–4: for each value choose positive / negative / equal to 0.
   Fixed card (Sulaiman's example): roots −1 and 3, ∪, values 0, 5, −4, 3 in that order.
   Pure logic, no React. Tests: ./sign-here.test.mjs */
import { pick, shuffle, deckOf, placeOf } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'חיובי או שלילי כאן?',
  labels: ['הערך הראשון', 'הערך השני', 'הערך השלישי', 'הערך הרביעי'],
  lesson: 'פרבולה ∪ שלילית בין השורשים וחיובית מחוץ להם, ופרבולה ∩ להפך. בשורשים עצמם היא שווה 0',
};
export const OPTS = [{ key: 'pos', text: 'חיובית' }, { key: 'neg', text: 'שלילית' }, { key: 'zero', text: 'שווה 0' }];
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

export function answer(it, v) {
  const p = placeOf(v, [it.r1, it.r2]);
  if (p === 'at') return 'zero';
  return (p === 'between') === it.up ? 'neg' : 'pos';
}
function card(key, r1, r2, up, vals) {
  const it = { key, r1, r2, up, vals, sig: `${r1}|${r2}|${up}|${vals.join(',')}` };
  it.ans = vals.map((v) => answer(it, v));
  return it;
}
/** a value of class k not in `not` (null when the class has no room left) */
function valOf(r, it, k, not) {
  const [lo, hi] = k === 'left' ? [-9, it.r1 - 1] : k === 'right' ? [it.r2 + 1, 9] : [it.r1 + 1, it.r2 - 1];
  const free = [];
  for (let v = lo; v <= hi; v++) if (!not.includes(v)) free.push(v);
  return free.length ? pick(r, free) : null;
}

export function make(r = Math.random, key = 's1') {
  const root = r() < 0.6;                                               // drawn first: stays 60 / 40
  for (;;) {
    const r1 = ri(r, -6, 4);
    const r2 = r1 + ri(r, 2, 8);
    if (r2 > 6) continue;
    const up = r() < 0.5;
    const base = { r1, r2 };
    const vals = [];
    for (const k of ['between', 'left', 'right']) vals.push(valOf(r, base, k, vals));
    if (root) vals.push(r() < 0.5 ? r1 : r2);
    else vals.push(valOf(r, base, pick(r, ['between', 'left', 'right']), vals));
    if (vals.includes(null)) continue;
    return card(key, r1, r2, up, shuffle(r, vals));
  }
}
export const FIXED = [(key) => card(key, -1, 3, true, [0, 5, -4, 3])];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(make, r, 's'), FIXED);

const OPEN = (up) => (up ? 'פתוח כלפי מעלה (∪)' : 'פתוח כלפי מטה (∩)');
export const head = (it) => `בלי גרף ובלי נוסחה: הגרף של פונקציה ריבועית ${OPEN(it.up)}, והוא חותך את ציר [[x]] ב-[[x = ${num(it.r1)}]] וב-[[x = ${num(it.r2)}]] (השורשים)`;
export const ask = (v) => `מה נכון על הפונקציה ב-[[x = ${num(v)}]]?`;

const PARA = (up) => (up ? 'פרבולה שפתוחה כלפי מעלה (∪)' : 'פרבולה שפתוחה כלפי מטה (∩)');
const WHERE = { left: 'משמאל לשני השורשים', right: 'מימין לשני השורשים', between: 'בין השורשים' };
const SIDE = (above) => (above ? 'מעל ציר [[x]]' : 'מתחת לציר [[x]]');
export function wrong(it, v, said) {
  const X = `[[x = ${num(v)}]]`;
  const p = placeOf(v, [it.r1, it.r2]);
  if (p === 'at') return `${X} הוא שורש: שם הגרף פוגש את ציר [[x]]`;
  if (said === 'zero') return `הפונקציה שווה 0 רק בשורשים, [[x = ${num(it.r1)}]] ו-[[x = ${num(it.r2)}]]`;
  return `${X} ${WHERE[p]}, ושם ${PARA(it.up)} נמצאת ${SIDE(answer(it, v) === 'pos')}`;
}
export function why(it, v) {
  const p = placeOf(v, [it.r1, it.r2]);
  return p === 'at' ? `[[x = ${num(v)}]] הוא שורש` : `[[x = ${num(v)}]] ${WHERE[p]}`;
}
