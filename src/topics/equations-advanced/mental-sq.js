/* "חשבון בראש עם נוסחה" (qtypes ea-6-2-a), chapter "1 — חוק הפילוג המורחב", group "מקרים מיוחדים". Three kinds (1/3
   each): a square above a round number 51² = (50 + 1)², below 98² = (100 − 2)², a product 47 · 53 = (50 − 3)(50 + 3).
   Step 1 (choice of 4): how to write it with a formula (every wrong option is NOT equal to the target). Step 2 (num):
   each part of the formula (R², 2Rd, d² / R², d²). Step 3 (num): the result. Messages per kind × option / value.
   Pure logic, no React. UI: ./MentalSq.jsx. Tests: node --test src/topics/equations-advanced/mental-sq.test.mjs */
import { ri, bag, deckOf, shuffle } from './more-kit.js';
import { checkBoxes, th } from '../statistics/num-check.js';

export const TEXT = { title: 'חשבון בראש', label1: '1. כותבים בעזרת נוסחה', ask1: 'איך כדאי לכתוב את התרגיל?', label2: '2. מחשבים כל חלק', label3: '3. התוצאה' };
const KINDS = ['up', 'down', 'prod'];
const ROUND = [20, 30, 40, 50, 60, 70, 80, 90, 100];

export function make(r = Math.random, kind = 'up', key = 'm1') {
  const R = ROUND[ri(r, 0, ROUND.length - 1)];
  const d = kind === 'prod' ? ri(r, 1, 4) : ri(r, 1, 3);
  const n = kind === 'up' ? R + d : R - d;
  const target = kind === 'prod' ? (R - d) * (R + d) : n * n;
  const P = `(${R} + ${d})`, M = `(${R} - ${d})`;
  let opts;
  if (kind === 'up') opts = [{ key: 'right', text: `${P}^2` }, { key: 'swap', text: `${M}^2` }, { key: 'nomid', text: `${R}^2 + ${d}^2` }, { key: 'prod', text: `${P}${M}` }];
  else if (kind === 'down') opts = [{ key: 'right', text: `${M}^2` }, { key: 'swap', text: `${P}^2` }, { key: 'diff', text: `${R}^2 - ${d}^2` }, { key: 'prod', text: `${P}${M}` }];
  else opts = [{ key: 'right', text: `${M}${P}` }, { key: 'sqm', text: `${M}^2` }, { key: 'sqp', text: `${P}^2` }, { key: 'plus', text: `${R}^2 + ${d}^2` }];
  return { key, kind, R, d, n, target, opts: shuffle(r, opts).map((o) => ({ ...o, text: `[[${o.text}]]` })), raw: opts, sig: `${kind}|${R}|${d}` };
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, KINDS, [2, 2, 2]), make, 'm'); }

/** what the student is asked: "51^2" / "47 * 53" */
export const task = (it) => (it.kind === 'prod' ? `${it.R - it.d} * ${it.R + it.d}` : `${it.n}^2`);
export const head = (it) => `חשבו בלי מחשבון: [[${task(it)}]]`;
const sg = (it) => (it.kind === 'up' ? '+' : '-');
const Rd = (it) => `${it.R} ${sg(it)} ${it.d}`;

export function wrong1(it, said) {
  const { R, d, n } = it;
  if (it.kind === 'prod') {
    if (said === 'sqm') return `[[(${R} - ${d})^2]] הוא [[${R - d} * ${R - d}]], לא [[${R - d} * ${R + d}]]`;
    if (said === 'sqp') return `[[(${R} + ${d})^2]] הוא [[${R + d} * ${R + d}]], לא [[${R - d} * ${R + d}]]`;
    return 'ב-[[(a - b)(a + b)]] יוצא [[a^2 - b^2]], עם מינוס';
  }
  if (said === 'swap') return `[[${n}]] הוא [[${Rd(it)}]], לא [[${R} ${it.kind === 'up' ? '-' : '+'} ${d}]]`;
  if (said === 'prod') return `[[(${R} + ${d})(${R} - ${d})]] הוא [[${R + d} * ${R - d}]], לא [[${n}^2]]`;
  if (said === 'nomid') return `[[${R}^2 + ${d}^2]] חסר בו האיבר האמצעי [[2 * ${R} * ${d}]]`;
  return `חסר בו האיבר האמצעי [[2 * ${R} * ${d}]], ו-[[${d}^2]] בנוסחה מתווסף, לא מוחסר`; // 'diff' on a "below" card
}
export const why1 = (it) => (it.kind === 'prod'
  ? `[[${it.R - it.d} = ${it.R} - ${it.d}]] ו-[[${it.R + it.d} = ${it.R} + ${it.d}]]`
  : `[[${it.n} = ${Rd(it)}]], ולכן [[${it.n}^2 = (${Rd(it)})^2]]`);

/** the formula line above step 2 */
export const formula = (it) => (it.kind === 'prod'
  ? `[[(${it.R} - ${it.d})(${it.R} + ${it.d}) = ${it.R}^2 - ${it.d}^2]]`
  : `[[(${Rd(it)})^2 = ${it.R}^2 ${sg(it)} 2 * ${it.R} * ${it.d} + ${it.d}^2]]`);
export const rows2 = (it) => (it.kind === 'prod'
  ? [{ name: `${it.R}²` }, { name: `${it.d}²` }]
  : [{ name: `${it.R}²` }, { name: `2·${it.R}·${it.d}` }, { name: `${it.d}²` }]);
const NAMES2 = (it) => (it.kind === 'prod' ? ['ריבוע הראשון', 'ריבוע השני'] : ['ריבוע הראשון', 'איבר האמצעי', 'ריבוע השני']);
export const parts = (it) => (it.kind === 'prod' ? [it.R * it.R, it.d * it.d] : [it.R * it.R, 2 * it.R * it.d, it.d * it.d]);
export function msg2(it, i, v) {
  const isMid = it.kind !== 'prod' && i === 1;
  if (isMid) return `[[2 * ${it.R} * ${it.d}]]: כפלו את שלושת המספרים`;
  const base = i === 0 ? it.R : it.d;
  return `[[${base}^2 = ${base} * ${base}]]`;
}
export const check2 = (it, vals) => checkBoxes(parts(it), vals, (i, v) => msg2(it, i, v), NAMES2(it));
export const solved2 = (it) => {
  const p = parts(it);
  return it.kind === 'prod'
    ? `[[${it.R}^2 = ${th(p[0])}]], [[${it.d}^2 = ${p[1]}]]`
    : `[[${it.R}^2 = ${th(p[0])}]], [[2 * ${it.R} * ${it.d} = ${p[1]}]], [[${it.d}^2 = ${p[2]}]]`;
};

/** "2500 + 100 + 1" with the card's own signs */
export const joinText = (it) => {
  const p = parts(it).map(th);
  return it.kind === 'prod' ? `${p[0]} - ${p[1]}` : `${p[0]} ${sg(it)} ${p[1]} + ${p[2]}`;
};
export const rows3 = (it) => [{ name: it.kind === 'prod' ? `${it.R - it.d}·${it.R + it.d}` : `${it.n}²` }];
export function msg3(it, v) {
  const { R, d } = it;
  if (it.kind === 'prod') {
    if (v === R * R + d * d) return `ב-[[(a - b)(a + b)]] מחסירים: [[${R}^2 - ${d}^2]]`;
    return `חשבו: [[${joinText(it)}]]`;
  }
  if (it.kind === 'down' && v === R * R + 2 * R * d + d * d) return `ב-[[(${R} - ${d})^2]] מחסירים את [[2 * ${R} * ${d}]]`;
  if (v === R * R + d * d || v === R * R - d * d) return `שכחתם את האיבר האמצעי [[2 * ${R} * ${d}]]`;
  return `חשבו: [[${joinText(it)}]]`;
}
export const check3 = (it, vals) => checkBoxes([it.target], vals, (i, v) => msg3(it, v), ['תוצאה']);
export const solved3 = (it) => `[[${task(it)} = ${joinText(it)} = ${th(it.target)}]]`;
export const lesson = (it) => `[[${task(it)} = ${joinText(it)} = ${th(it.target)}]]. הנוסחה הופכת תרגיל קשה לשלושה קלים`;
export const lessonOf = (it) => (it.kind === 'prod'
  ? `[[${task(it)} = ${joinText(it)} = ${th(it.target)}]]. הנוסחה הופכת כפל קשה לחיסור קל`
  : lesson(it));
