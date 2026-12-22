/* "אותו פתרון?" (qtypes ea-4-2-e "שקולות או לא?"), chapter "4 — לינארית עם מכנה", unit "ביטוי במונה" (batch S3; plan-sort-ideas.md
   + Fable's review). The equation {x - a|b} = c (or x + a) and six others, two boxes: the same solution, another one. The word
   "שקולות" is not in this topic's lesson, so the box says what it means.
   The cards come in five looks, and every look has cards of both boxes, so a look, a sign or a length says nothing:
     LINE   x - a = bc        | x - a = c · x - a = {c|b}                PARTS  {x|b} - {a|b} = c · {x|b} = c + {a|b} | {x|b} - a = c
     X      x = bc + a        | x = bc - a                              ZERO   {x - a|b} - c = 0 | {x - a|b} + c = 0
     TWICE  {2x - 2a|2b} = c  | {2x - a|2b} = c · {2x - 2a|b} = c
   Every wrong card has its own reason: what was done to one side, or to one term, only. Pure logic, no React.
   Tests: node --test src/topics/equations-advanced/same-solution.test.mjs */
import { fracStr } from '../new/core.js';
import { ri, pick, shuffle, gcd, sumQ } from './more-kit.js';
import { roundOf, matchDeck, looksSolve } from './match-kit.js';
import { drawnLen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'אותו פתרון?',
  head: 'המשוואה:',
  label: 'מיון המשוואות',
  ask: 'לאילו משוואות יש אותו פתרון כמו למשוואה שלמעלה?',
  lesson: 'קו השבר הוא כמו סוגריים: כל המונה מתחלק במכנה. וכשכופלים, כופלים את שני האגפים',
};
export const BOXES = [{ id: 'same', title: 'אותו פתרון' }, { id: 'other', title: 'פתרון אחר' }];
export const LOOKS = { LINE: ['line', 'lineC', 'lineD'], PARTS: ['parts', 'moved', 'partsA'], X: ['x', 'xSign'], ZERO: ['zero', 'zeroSign'], TWICE: ['twice', 'twiceX', 'twiceTop'] };
export const SAME = ['line', 'parts', 'moved', 'x', 'zero', 'twice'];
export const lookOf = (form) => Object.keys(LOOKS).find((k) => LOOKS[k].includes(form));

/** s = the sign before a in the numerator: 1 → x + a, -1 → x - a */
export const eqOf = ({ a, b, c, s }) => `{x ${s < 0 ? '-' : '+'} ${a}|${b}} = ${c}`;
export function card(form, it) {
  const { a, b, c, s } = it, S = s < 0 ? '-' : '+', T = s < 0 ? '+' : '-', bc = b * c, sol = [bc - s * a, 1];
  const [math, v = sol] = {
    line: [`x ${S} ${a} = ${bc}`],
    lineC: [`x ${S} ${a} = ${c}`, [c - s * a, 1]],
    lineD: [`x ${S} ${a} = {${c}|${b}}`, [c - s * a * b, b]],
    parts: [`{x|${b}} ${S} {${a}|${b}} = ${c}`],
    moved: [`{x|${b}} = ${c} ${T} {${a}|${b}}`],
    partsA: [`{x|${b}} ${S} ${a} = ${c}`, [b * (c - s * a), 1]],
    x: [`x = ${bc} ${T} ${a}`],
    xSign: [`x = ${bc} ${S} ${a}`, [bc + s * a, 1]],
    zero: [`{x ${S} ${a}|${b}} - ${c} = 0`],
    zeroSign: [`{x ${S} ${a}|${b}} + ${c} = 0`, [-bc - s * a, 1]],
    twice: [`{2x ${S} ${2 * a}|${2 * b}} = ${c}`],
    twiceX: [`{2x ${S} ${a}|${2 * b}} = ${c}`, [2 * bc - s * a, 2]],
    twiceTop: [`{2x ${S} ${2 * a}|${b}} = ${c}`, [bc - 2 * s * a, 2]],
  }[form];
  const [n, d] = sumQ([v]);
  return { ...it, form, box: SAME.includes(form) ? 'same' : 'other', math, sol: [n, d], note: `[[x = ${fracStr(n, d)}]]` };
}
const SPLITS = [3, 3, 3, 2, 4];                                        // cards in the first box
/** drawn twice as often, so that the right cards are not the longer ones */
const OFTEN = ['x', 'partsA', 'zeroSign', 'twiceX', 'twiceTop'];
const LOOK_ALONE = [(t) => /\|/.test(t), (t) => /-/.test(t), (t) => drawnLen(t) > 9, (t) => drawnLen(t) > 10];
export function make(r = Math.random) {
  for (;;) {
    const it = { a: ri(r, 1, 9), b: ri(r, 2, 5), c: ri(r, 2, 6), s: r() < 0.6 ? -1 : 1 };
    // the solution is not 0, and {a|b}, {c|b} do not reduce (a whole number there would be another exercise)
    if (it.b * it.c === it.s * it.a || gcd(it.a, it.b) > 1 || gcd(it.c, it.b) > 1) continue;
    const n = pick(r, SPLITS), all = [...new Set(shuffle(r, [...Object.values(LOOKS).flat(), ...OFTEN]))];
    const forms = [...all.filter((f) => SAME.includes(f)).slice(0, n), ...all.filter((f) => !SAME.includes(f)).slice(0, 6 - n)];
    const cards = forms.map((f) => card(f, it)), looks = forms.map(lookOf);
    // at least one look stands on the table in both boxes, and the bar as brackets (his point) is always there
    if (!Object.keys(LOOKS).some((k) => cards.some((c, i) => looks[i] === k && c.box === 'same') && cards.some((c, i) => looks[i] === k && c.box === 'other'))) continue;
    if (!looks.includes('PARTS') || new Set(cards.map((c) => c.math)).size < 6) continue;
    if (looksSolve(LOOK_ALONE, cards, 'same')) continue;
    return roundOf(r, { ...it, eq: eqOf(it) }, cards);
  }
}
/** Sulaiman's four and two more */
const HIS = { a: 2, b: 3, c: 4, s: -1 };
export const FIRST = [roundOf(null, { ...HIS, eq: eqOf(HIS) }, ['line', 'lineC', 'partsA', 'parts', 'xSign', 'twice'].map((f) => card(f, HIS)))];

export function why(q) {
  const { a, b, c, form } = q;
  const bar = `קו השבר הוא כמו סוגריים: גם [[x]] וגם [[${a}]] מתחלקים ב-[[${b}]]`;
  return {
    line: `כפלו ב-[[${b}]] את שני האגפים של המשוואה שלמעלה`,
    lineC: `כשכופלים ב-[[${b}]] כופלים את שני האגפים, וכאן רק אגף שמאל נכפל`,
    lineD: `כדי לבטל מכנה [[${b}]] כופלים את שני האגפים ב-[[${b}]], וכאן אגף ימין חולק ב-[[${b}]]`,
    parts: bar,
    moved: `${bar}, ואחר כך אפשר להעביר איבר לאגף השני ולהפוך את הסימן שלו`,
    partsA: `קו השבר הוא כמו סוגריים: כל המונה מתחלק ב-[[${b}]], וכאן רק [[x]] מתחלק`,
    x: `כפלו ב-[[${b}]] את שני האגפים של המשוואה שלמעלה, ואחר כך העבירו את [[${a}]] לאגף השני`,
    xSign: `[[${a}]] עבר לאגף השני, והסימן שלו לא התהפך`,
    zero: `כאן [[${c}]] עבר לאגף השני, והסימן שלו התהפך`,
    zeroSign: `[[${c}]] עבר לאגף השני, והסימן שלו לא התהפך`,
    twice: 'בדקו: האם אפשר לצמצם את השבר ב-[[2]]?',
    twiceX: `המכנה נכפל ב-[[2]], אבל במונה רק [[x]] נכפל ב-[[2]]`,
    twiceTop: 'המונה נכפל ב-[[2]], והמכנה לא',
  }[form];
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
