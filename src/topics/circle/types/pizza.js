/* "פיצה גדולה או שתיים קטנות?" (qtypes cir-4-1-a), chapter "4. שטח" (plan-circle-1.md + Fable review).
   One big pizza (radius R 10…20) against n = 2…4 small ones (radius r ≥ 8: no pizza under 16 cm), given as DIAMETERS;
   n·r > R always, so "add up the diameters" always says "the small ones". Kinds BIG 2 : SMALL 2 : EQ 1; BIG and SMALL
   differ by 4%–60%, and in both the number of small pizzas is 2 : 3 : 4 = 2 : 1 : 1 (n alone tells nothing); EQ: n = 4, R = 2r (R up to 22, so there are 4 such cards).
   Step 1: three areas with π; step 2: where is there more. Fixed card (his example): 30 against 2 × 20.
   Pure logic, no React. Tests: ./pizza.test.mjs */
import { bag, deckOf, withFixed, pick, boxes, piMsg, pi } from './circ-kit.js';

export const TEXT = {
  title: 'פיצה או שתיים?',
  labels: ['1. השטחים', '2. איפה יש יותר?'],
  lesson: 'משווים שטחים, לא קטרים: בשטח הרדיוס מוכפל בעצמו',
};
export const ROWS = ['הגדולה', 'קטנה אחת', 'כל הקטנות'];
export const NAMES = ['הפיצה הגדולה', 'הפיצה הקטנה', 'כל הפיצות הקטנות'];
export const OPTS = [{ key: 'BIG', text: 'בפיצה הגדולה' }, { key: 'SMALL', text: 'בפיצות הקטנות' }, { key: 'EQ', text: 'אותה כמות' }];
const COUNT = { 2: 'שתי', 3: 'שלוש', 4: 'ארבע' };

const kindOf = (R, n, r) => (R * R > n * r * r ? 'BIG' : R * R < n * r * r ? 'SMALL' : 'EQ');
export const card = (key, R, n, r) => ({ key, R, n, r, kind: kindOf(R, n, r), sig: `${R}|${n}|${r}` });
export const POOL = { BIG: [], SMALL: [], EQ: [] };
for (let R = 10; R <= 22; R++) for (let n = 2; n <= 4; n++) for (let r = 8; r < R; r++) {
  const a = R * R, b = n * r * r, gap = Math.abs(a - b) / Math.max(a, b), kind = kindOf(R, n, r);
  if (n * r <= R) continue;
  if (kind === 'EQ' || (R <= 20 && gap >= 0.04 && gap <= 0.6)) POOL[kind].push([R, n, r]);
}
export function make(r, kind, key) {
  const n = kind === 'EQ' ? 4 : pick(r, [2, 2, 3, 4]);
  return card(key, ...pick(r, POOL[kind].filter((c) => c[1] === n)));
}
export const FIXED = [(key) => card(key, 15, 2, 10)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['BIG', 'SMALL', 'EQ'], [2, 2, 1]), make, 'pz'), FIXED);

export const head = (it) => `באותו מחיר: פיצה אחת בקוטר [[${2 * it.R}]] ס"מ, או ${COUNT[it.n]} פיצות בקוטר [[${2 * it.r}]] ס"מ כל אחת. איפה יש יותר פיצה?`;
export const areas = (it) => [it.R * it.R, it.r * it.r, it.n * it.r * it.r];

export function msg(it, i, v) {
  const { R, n, r } = it;
  if (i === 2) {
    if (v === r * r) return 'זו פיצה אחת בלבד';
    if (v === (n * r) ** 2) return 'לא מחברים רדיוסים: מכפילים את השטח של פיצה אחת';
    return 'מכפילים את השטח של פיצה קטנה אחת במספר הפיצות';
  }
  return piMsg(v, i ? r : R, 'S') || 'השטח הוא [[π]] כפול הרדיוס בריבוע';
}
export const check = (it, vals) => boxes(areas(it).map((c) => ({ pi: c })), vals, (i, v) => msg(it, i, v), NAMES);
export const solved = (it) => { const [a, , c] = areas(it); return `הגדולה: [[${pi(a)}]] סמ"ר, כל הקטנות: [[${pi(c)}]] סמ"ר`; };
/** the comparison: why the answer is right, and also the message after a wrong tap */
export function compare(it) {
  const [a, , c] = areas(it);
  if (it.kind === 'EQ') return `שני השטחים שווים: [[${pi(a)}]]`;
  return it.kind === 'BIG' ? `בפיצה הגדולה יש יותר: [[${pi(c)} < ${pi(a)}]]` : `בפיצות הקטנות יש יותר: [[${pi(a)} < ${pi(c)}]]`;
}
