/* "כמה ריבועי רדיוס?" (qtypes cir-4-1-c), chapter "4. שטח" (plan-data-grid.md + Fable review).
   A circle, painted whole / three quarters / half / a quarter (equally likely), and a square on the radius drawn beside it
   to the same scale. Step 1 about how many such squares the painted part is (same four options, same order: read from the
   picture). Step 2 the area of one square. Step 3 the painted area with 3.14.
   r 2..12; three quarters and a quarter only with an even r (at most 2 decimals); left out: whole r = 2, half r = 4,
   quarter r = 8 (there 2·3.14·r is the right number). Fixed card (his example): r = 5, half → 25 → 39.25.
   Pure logic, no React. Tests: ./radius-sq.test.mjs */
import { bag, deckOf, withFixed, pick, dec, boxes, T314 } from './circ-kit.js';

export const PARTS = {
  4: { said: 'כל העיגול צבוע', opt: 'k4', about: '3.14' },
  3: { said: 'צבועים שלושה רבעים ממנו', of: 'שלושה רבעים', opt: 'k3', about: '2.36' },
  2: { said: 'צבוע חצי ממנו', of: 'חצי', opt: 'k2', about: '1.57' },
  1: { said: 'צבוע רבע ממנו', of: 'רבע', opt: 'k1', about: '0.79' },
};
const NOT = { 4: 2, 2: 4, 1: 8 };
export const radii = (k) => Array.from({ length: 11 }, (_, i) => i + 2).filter((r) => r !== NOT[k] && (k % 2 === 0 || r % 2 === 0));

export const TEXT = {
  title: 'כמה ריבועי רדיוס?',
  labels: ['1. בערך כמה ריבועים?', '2. שטח ריבוע אחד', '3. השטח הצבוע'],
  ask: 'הריבוע בנוי על הרדיוס. בערך כמה ריבועים כאלה הם השטח הצבוע?',
  rows: ['השטח', 'השטח'], note: T314,
  lesson: 'שטח העיגול הוא [[π]] פעמים ריבוע שבנוי על הרדיוס',
};
export const OPTS = [
  { key: 'k4', text: 'קצת יותר מ-[[3]]' }, { key: 'k3', text: 'קצת יותר מ-[[2]]' },
  { key: 'k2', text: 'קצת יותר מ-[[1]] וחצי' }, { key: 'k1', text: 'קצת פחות מ-[[1]]' },
];
export const card = (key, k, r) => ({ key, k, r, right: PARTS[k].opt, c: (k * r * r) / 4, sig: `${k}|${r}` });
export const FIXED = [(key) => card(key, 2, 5)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, [4, 3, 2, 1]), (r2, k, key) => card(key, k, pick(r2, radii(k))), 'rs'), FIXED);

export const head = (it) => `רדיוס העיגול [[${it.r}]] ס"מ, ו${PARTS[it.k].said}`;
const whole = 'העיגול כולו הוא [[π]] ריבועים כאלה, בערך [[3.14]]';
export const why1 = (it) => (it.k === 4 ? whole : `${whole}, ו${PARTS[it.k].of} מזה הוא בערך [[${PARTS[it.k].about}]]`);

export function msg2(it, v) {
  if (v === 2 * it.r) return `[[${v}]] הוא הקוטר. שטח ריבוע הוא צלע כפול צלע`;
  if (v === 4 * it.r) return 'זה ההיקף של הריבוע. שטח ריבוע הוא צלע כפול צלע';
  return `הצלע של הריבוע היא הרדיוס, [[${it.r}]] ס"מ. שטח ריבוע הוא צלע כפול צלע`;
}
export const check2 = (it, vals) => boxes([{ num: it.r * it.r }], vals, (i, v) => msg2(it, v), ['השטח']);
export const solved2 = (it) => `[[${it.r} * ${it.r} = ${it.r * it.r}]] סמ"ר`;

const is = (v, c) => Math.abs(v - 3.14 * c) < 0.11;
export function msg3(it, v) {
  const { k, r } = it, S = r * r;
  if (k < 4 && is(v, S)) return 'זה השטח של כל העיגול. כאן צבוע רק חלק ממנו';
  if (is(v, 2 * r)) return 'זה ההיקף, לא השטח';
  if (v === S) return 'זה השטח של ריבוע אחד. בעיגול שלם יש [[3.14]] ריבועים כאלה';
  return k === 4 ? `כופלים את השטח של ריבוע אחד, [[${S}]], ב-[[3.14]]`
    : `כופלים את השטח של ריבוע אחד, [[${S}]], ב-[[3.14]], ומוצאים ${PARTS[k].of} מהתוצאה`;
}
export const check3 = (it, vals) => boxes([{ dec: it.c }], vals, (i, v) => msg3(it, v), ['השטח']);
export function solved3(it) {
  const S = it.r * it.r, all = dec(3.14 * S);
  return it.k === 4 ? [`[[3.14 * ${S} = ${all}]] סמ"ר`] : [`כל העיגול: [[3.14 * ${S} = ${all}]]`, `${PARTS[it.k].of} ממנו: [[${dec(3.14 * it.c)}]] סמ"ר`];
}
