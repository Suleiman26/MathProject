/* "בונים מערכת" (qtypes ineq-3-1-e "שתי קרניים שקופות"), chapter "3. מערכת אי-שוויונות" (plan-numline.md NL2 + Fable review).
   Two rows on one axis, in each the student puts an end, its circle and a side, so that the common part is the one asked for.
   Step 1: a range, e.g. −1 < x <= 4. Step 2, from the same drawing: only one number (1 of 2 cards) or no solution (1 of 2).
   Either row may hold either range; "no solution" has many right drawings, all accepted. Ends −5…5 on the axis −6…6, the asked
   range 2 or more wide, the single number −4…4 and never an end of step 1. First card: his −1 < x <= 4, then x = 3.
   Pure logic, no React. Tests: ./build-system.test.mjs */
import { ri, pick, bag, deckOf, firstFixed, dblStr, num } from './iq-kit.js';
import { ray, pair, points, has, BTN } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'בונים מערכת', labels: { RANGE: '1. תחום', ONE: '2. מספר אחד בלבד', NONE: '2. בלי פתרון' },
  head: 'בונים שני תחומים, אחד בכל שורה. החלק המשותף הוא כל מה שצבוע בשתי השורות',
  lesson: {
    ONE: 'החלק המשותף הוא מספר אחד כששני הקצוות באותו מקום, שני העיגולים מלאים והתחומים בכיוונים הפוכים',
    NONE: 'אין פתרון כשאין אף מספר שצבוע בשתי השורות',
  },
};
export function build(key, kind, lo, cl, ch, hi, one) {
  return { key, kind, lo, cl, ch, hi, one, goal: dblStr(lo, cl, ch, hi), sig: `${kind}|${dblStr(lo, cl, ch, hi)}|${one}` };
}
export function make(r = Math.random, kind = 'ONE', key = 'b1') {
  const lo = ri(r, -5, 2), hi = ri(r, lo + 2, 5), all = [];
  for (let v = -4; v <= 4; v++) if (v !== lo && v !== hi) all.push(v);
  return build(key, kind, lo, r() < 0.5, r() < 0.5, hi, kind === 'ONE' ? pick(r, all) : null);
}
export const FIXED = [(key) => build(key, 'ONE', -1, false, true, 4, 3)];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, ['ONE', 'NONE'], [1, 1]), make, 'b'), FIXED);

const N = (v) => `[[${num(v)}]]`;
/** w = a number on which the common part and the goal disagree; ok = what the goal wants, in words */
export function say(it, step, w, rows) {
  if (w.said) {
    if (step === 1) return `המספר ${N(w.x)} צבוע בשתי השורות, אבל הוא לא מקיים את [[${it.goal}]]`;
    return it.kind === 'ONE' ? `גם המספר ${N(w.x)} צבוע בשתי השורות` : `המספר ${N(w.x)} צבוע בשתי השורות, ולכן יש פתרון`;
  }
  const i = has(rows[0], w.x) ? 1 : 0, ring = rows[i].ends[0].v === w.x;
  return `${step === 1 ? `המספר ${N(w.x)} מקיים את [[${it.goal}]]` : `המספר ${N(w.x)} צריך להיות צבוע בשתי השורות`}, אבל ${ring ? `העיגול עליו בשורה [[${i + 1}]] ריק` : `בשורה [[${i + 1}]] הוא לא צבוע`}`;
}
const SPAN = { min: -6, max: 6 };
export const answer1 = (it) => [ray(it.lo, false, it.cl), ray(it.hi, true, it.ch)];
export const answer2 = (it) => (it.kind === 'ONE' ? [ray(it.one, false, true), ray(it.one, true, true)] : [ray(it.lo, true, false), ray(it.hi, false, false)]);
export const truth2 = (it) => (it.kind === 'ONE' ? points(it.one) : BTN.none);
export const spec1 = (it) => ({ ...SPAN, label: TEXT.labels.RANGE, ask: `סמנו בשתי השורות, כך שהחלק המשותף יהיה [[${it.goal}]]`, truth: pair(it.lo, it.cl, it.ch, it.hi, true), answer: answer1(it), say: (w, rows) => say(it, 1, w, rows), solved: `החלק המשותף: [[${it.goal}]]` });
export const spec2 = (it) => ({
  ...SPAN, label: TEXT.labels[it.kind], truth: truth2(it), answer: answer2(it), say: (w, rows) => say(it, 2, w, rows),
  ask: it.kind === 'ONE' ? `עכשיו שנו את הסימון, כך שהחלק המשותף יהיה רק המספר ${N(it.one)}` : 'עכשיו שנו את הסימון, כך שלא יהיה אף מספר משותף',
  solved: it.kind === 'ONE' ? `החלק המשותף: [[x = ${num(it.one)}]]` : 'אין פתרון: אף מספר לא צבוע בשתי השורות',
});
export const lesson = (it) => TEXT.lesson[it.kind];
