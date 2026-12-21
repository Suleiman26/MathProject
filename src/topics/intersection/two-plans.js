/* "שתי חבילות גלישה" (qtypes ix-1-1-b), tab "תרגול נוסף" of chapter "1. ישר–ישר".
   Two price plans (a fixed sum + a price per unit): when are they equal (typed), how much is paid then (typed), and
   when is one of them cheaper (4 options: the amount or the price, before or after). Pure logic. Tests: ./two-plans.test.mjs
   Card: "low" starts lower (c₂ ≥ 2, Fable) and costs more per unit, "high" the other way: c₁ = c₂ + d·X, m₁ 2..10,
   m₂ = m₁ + d, d 1..4, X 3..12, c₁ ≤ 60, price ≤ 150, price ≠ X. Which of them is plan א is random; the plan asked
   about in step 3 is random too. Three stories with their own words (./STORY). x first appears in step 3, explained there. */
import { ri, pick, shuffle } from '../equations-advanced/more-kit.js';
import { num } from '../new/core.js';
import { makeDeckOf, checkBoxes } from './more-kit.js';

export const STORY = {
  net: { open: 'שתי חבילות גלישה:', plan: 'חבילה', cheap: 'זולה יותר', dear: 'יקרה יותר', per: "לכל ג'יגה", units: "ג'יגה", one: "בג'יגה אחת", count: "מספר הג'יגה", both: 'שתי החבילות', ask1: "בכמה ג'יגה המחירים שווים?" },
  gym: { open: 'שני מנויים לחדר כושר:', plan: 'מנוי', cheap: 'זול יותר', dear: 'יקר יותר', per: 'לכל כניסה', units: 'כניסות', one: 'בכניסה אחת', count: 'מספר הכניסות', both: 'שני המנויים', ask1: 'בכמה כניסות המחירים שווים?' },
  bike: { open: 'שני מסלולים להשכרת אופניים:', plan: 'מסלול', cheap: 'זול יותר', dear: 'יקר יותר', per: 'לכל שעה', units: 'שעות', one: 'בשעה אחת', count: 'מספר השעות', both: 'שני המסלולים', ask1: 'בכמה שעות המחירים שווים?' },
};
export const TEXT = {
  title: 'שתי חבילות גלישה',
  label1: 'מחיר שווה',
  label2: 'המחיר',
  label3: 'מתי כדאי?',
  ask2: 'כמה משלמים אז?',
  neg: 'כמות לא יכולה להיות שלילית',
  lesson: 'בנקודת החיתוך המחירים שווים. לפניה עדיף הסכום ההתחלתי הקטן, ואחריה עדיף המחיר הקטן לכל יחידה',
};
const NAME = ['א', 'ב'];
const KINDS = ['net', 'gym', 'bike'];

function card(story, low, high, X, lowFirst, askLow, order, key) {
  const plans = lowFirst ? [low, high] : [high, low];
  const ask = (lowFirst ? 0 : 1) ^ (askLow ? 0 : 1);
  return { key, story, plans, X, P: low.c + low.m * X, ask, right3: askLow ? 'xl' : 'xr', order, sig: `${story},${low.c},${low.m},${high.c},${high.m}` };
}
export function make(r, story, key) {
  for (;;) {
    const m1 = ri(r, 2, 10), d = ri(r, 1, 4), X = ri(r, 3, 12), c2 = ri(r, 2, 40);
    const high = { c: c2 + d * X, m: m1 }, low = { c: c2, m: m1 + d };
    const P = high.c + m1 * X;
    if (high.c > 60 || P > 150 || P === X) continue;
    // the options two by two: a row for the amount, a row for the price, each with "before" and "after"
    const sides = shuffle(r, ['l', 'r']);
    const order = shuffle(r, ['x', 'p']).flatMap((k) => sides.map((s) => k + s));
    return card(story, low, high, X, r() < 0.5, r() < 0.5, order, key);
  }
}
// his example: א 10 + 2x, ב 4 + 3x → x = 6, 22 שקלים; א is cheaper after 6
export const FIXED = [(key) => card('net', { c: 4, m: 3 }, { c: 10, m: 2 }, 6, false, false, ['xl', 'xr', 'pl', 'pr'], key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, [2, 1, 1], make, 'tp', FIXED);

export const S = (it) => STORY[it.story];
export const nameOf = (it, i) => `${S(it).plan} ${NAME[i]}`;
export const cost = (it, i, x) => it.plans[i].c + it.plans[i].m * x;
export const planLine = (it, i) => `${nameOf(it, i)}: [[${it.plans[i].c}]] שקלים ועוד [[${it.plans[i].m}]] שקלים ${S(it).per}`;
/** "ב-[[5]] ג'יגה" / "בג'יגה אחת" */
export const inUnits = (it, v) => (v === 1 ? S(it).one : `ב-[[${num(v)}]] ${S(it).units}`);

/* step 1 */
export const rows1 = (it) => [{ name: 'כמות', unit: S(it).units }];
export function msg1(it, v) {
  if (!Number.isInteger(v)) return 'כאן הכמות היא מספר שלם';
  return `${inUnits(it, v)} ${nameOf(it, 0)} עולה [[${num(cost(it, 0, v))}]] שקלים ו${nameOf(it, 1)} עולה [[${num(cost(it, 1, v))}]] שקלים`;
}
export function check1(it, vals) {
  const res = checkBoxes([it.X], vals, (i, v) => msg1(it, v), ['הכמות']);
  if (res.read && res.read[0] < 0) return { missing: [0], note: TEXT.neg };       // a note, not a try
  return res;
}
export const solved1 = (it) => `המחירים שווים ${inUnits(it, it.X)}`;

/* step 2 */
export const rows2 = () => [{ name: 'מחיר', unit: 'שקלים' }];
export function msg2(it, v) {
  if (v === it.X) return 'זו הכמות, ושאלנו על המחיר';
  if (v === 2 * it.P) return `זה המחיר של ${S(it).both} יחד`;
  if (it.plans.some((p) => p.m * it.X === v)) return 'זה המחיר בלי הסכום הקבוע';
  return `הציבו את הכמות שמצאתם באחת האפשרויות: סכום קבוע ועוד מחיר ${S(it).per}`;
}
export const check2 = (it, vals) => checkBoxes([it.P], vals, (i, v) => msg2(it, v), ['המחיר']);
export const solved2 = (it) => `${inUnits(it, it.X)} משלמים [[${it.P}]] שקלים בשתי האפשרויות`;

/* step 3 */
export const ask3 = (it) => `[[x]] הוא ${S(it).count}. מתי ${nameOf(it, it.ask)} ${S(it).cheap}?`;
export const optText = (it, k) => { const v = k[0] === 'x' ? it.X : it.P; return k[1] === 'l' ? `[[x < ${v}]]` : `[[${v} < x]]`; };
export const opts3 = (it) => it.order.map((k) => ({ key: k, text: optText(it, k) }));
export function msg3(it, k) {
  if (k[0] === 'p') return `[[${it.P}]] הוא המחיר, ו-[[x]] הוא הכמות`;
  const x = it.X + (k[1] === 'l' ? -1 : 1), a = it.ask, b = 1 - a;
  return `${inUnits(it, x)} ${nameOf(it, a)} עולה [[${cost(it, a, x)}]] שקלים ו${nameOf(it, b)} רק [[${cost(it, b, x)}]] שקלים, ולכן ${nameOf(it, a)} ${S(it).dear}`;
}
export const why3 = (it) => (it.right3 === 'xl'
  ? `${nameOf(it, it.ask)} ${it.story === 'net' ? 'מתחילה' : 'מתחיל'} מסכום קטן יותר, ולכן ${it.story === 'net' ? 'היא זולה' : 'הוא זול'} לפני נקודת החיתוך`
  : `${nameOf(it, it.ask)} ${it.story === 'net' ? 'מוסיפה' : 'מוסיף'} פחות ${S(it).per}, ולכן ${it.story === 'net' ? 'היא זולה' : 'הוא זול'} אחרי נקודת החיתוך`);
