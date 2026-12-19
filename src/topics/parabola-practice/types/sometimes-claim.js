/* "תמיד, לפעמים, אף פעם" (qtypes pp-1-1-c), chapter "1. השפעת מקדמים". We know only the signs of a and c (b is any
   number). The claim "הפרבולה חותכת את ציר x" (claim X; the plan's V+ / V− / Y claims wait for Sulaiman).
   Step 1: תמיד / לפעמים / אף פעם (with claim X alone "אף פעם" is never right, so step 1 is really 2 answers, 50%,
   until Sulaiman answers about the other claims). Step 2: the right reason (3 options). Pure logic. Tests: ./sometimes-claim.test.mjs
   The cells (a, c signs): a·c < 0 → תמיד (y = ax^2 + bx + c has (0, c) on the side the parabola opens away from);
   a·c > 0 → לפעמים (b moves the vertex sideways and changes its height too, along y = c − ax^2: x^2 + 4x + 1 crosses,
   x^2 + 1 does not).
   Reasons (every wrong one is false in its cell; none says the verdict word):
     must(o, s)  "פתוחה כלפי o ועוברת ב-(0, c) ש-s לציר x, ולכן חייבת לחצות אותו": true iff a·c < 0 (head's signs)
     all(o, s)   same opening words, false end "ולכן כל הפרבולה s לציר x": always false
     moves       "b מזיז את הקודקוד הצידה וגם משנה את הגובה שלו, ולכן יש b ש… ויש b ש…": true iff a·c > 0
     opens       "b קובע לאן הפרבולה פתוחה, ולכן יש b ש… ויש b ש…": always false (same end as moves)
     sideways    "b מזיז את הקודקוד רק ימינה או שמאלה, ולכן הגובה שלו נשאר c": always false (Sulaiman's task 4 belief)
     anyOpen(o)  "כל פרבולה שפתוחה כלפי o חותכת את ציר x" (short / long): plainly false, a general claim (x^2 + 1)
   Composition (Fable review MUST 2: no surface win once the verdict is known):
     תמיד card:    must ✓, all, anyOpen (both distractors in a short or a long wording, 50/50)
     לפעמים card:  moves ✓, opens (short / long), and sideways or must or all (⅓ each)
   Tests: "לפעמים → an option about b" ≈ 48%, "תמיד → the head's signs" ≈ 50%, "the option whose ending fits the
   verdict" 50%, longest ≈ 37%, shortest ≈ 13%, middle length ≈ 50%. */
import { pt, pick, shuffle, deckOf } from './pp-kit.js';

export const TEXT = {
  title: 'תמיד, לפעמים, אף פעם',
  label1: 'תמיד, לפעמים או אף פעם', label2: 'הנימוק', ask2: 'בחרו את הנימוק הנכון:',
  claim: 'הפרבולה חותכת את ציר [[x]]',
  lesson: 'מהסימנים של [[a]] ו-[[c]] לבד אפשר לפעמים לדעת בוודאות, ולפעמים התשובה תלויה ב-[[b]]',
};
export const VERDICTS = [{ key: 'always', text: 'תמיד' }, { key: 'some', text: 'לפעמים' }, { key: 'never', text: 'אף פעם' }];
/* checked witnesses (test): yes = crosses the x-axis, no = does not; v = the vertex of "yes" */
export const WITNESS = {
  1: { yes: [1, 4, 1], no: [1, 0, 1], v: [-2, -3] },       // a > 0, c > 0
  '-1': { yes: [-1, 4, -1], no: [-1, 0, -1], v: [2, 3] },  // a < 0, c < 0
};

const sgn = (v, name) => (v > 0 ? `0 < ${name}` : `${name} < 0`);
const openW = (sa) => (sa > 0 ? 'כלפי מעלה' : 'כלפי מטה');
const sideW = (sc) => (sc > 0 ? 'מעל' : 'מתחת');
const both = 'יש [[b]] שבשבילו היא חותכת את ציר [[x]] ויש [[b]] שבשבילו לא';

/** v: a distractor's short (0) or long (1) wording, so the right reason is not found by its length */
export function reasonText(k, sa, sc, v = 0) {
  const base = `פתוחה ${openW(sa)} ועוברת ב-[[(0, c)]] ש${sideW(sc)} לציר [[x]]`;
  switch (k) {
    case 'must': return `${base}, ולכן חייבת לחצות אותו`;
    case 'all': return v ? `${base}, ולכן כל הפרבולה נמצאת ${sideW(sc)} לציר [[x]]` : `${base}, ולכן כולה ${sideW(sc)} לציר`;
    case 'moves': return `[[b]] מזיז את הקודקוד הצידה וגם משנה את הגובה שלו, ולכן ${both}`;
    case 'opens': return v ? `[[b]] קובע אם הפרבולה תהיה פתוחה כלפי מעלה או כלפי מטה, ולכן ${both}` : `[[b]] קובע לאן הפרבולה פתוחה, ולכן ${both}`;
    case 'sideways': return '[[b]] מזיז את הקודקוד רק ימינה או שמאלה, ולכן הגובה שלו נשאר [[c]]';
    case 'anyOpen': return v
      ? `הענפים של פרבולה שפתוחה ${openW(sa)} ${sa > 0 ? 'עולים' : 'יורדים'} בלי סוף, ולכן כל פרבולה כזאת חותכת את ציר [[x]]`
      : `כל פרבולה שפתוחה ${openW(sa)} חותכת את ציר [[x]]`;
    default: throw new Error(k);
  }
}

export function make(r = Math.random, key = 's1') {
  const verdict = r() < 0.5 ? 'always' : 'some';
  const sa = r() < 0.5 ? 1 : -1;
  const sc = verdict === 'always' ? -sa : sa;
  const keys = verdict === 'always' ? ['must', 'all', 'anyOpen'] : ['moves', 'opens', pick(r, ['sideways', 'must', 'all'])];
  const opts = shuffle(r, keys.map((k) => { const v = r() < 0.5 ? 1 : 0; return { key: k, v, text: reasonText(k, sa, sc, v) }; }));
  return { key, sa, sc, verdict, right2: verdict === 'always' ? 'must' : 'moves', opts, sig: `${sa}|${sc}|${keys[2]}|${opts.map((o) => o.v).join('')}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 's');

export const head = (it) => `על הפרבולה [[y = ax^2 + bx + c]] יודעים רק ש-[[${sgn(it.sa, 'a')}]] וגם [[${sgn(it.sc, 'c')}]], והמספר [[b]] יכול להיות כל מספר`;
const q = (a, b, c) => `${a < 0 ? '-' : ''}x^2${b ? ` + ${b}x` : ''} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
const yes = (it) => q(...WITNESS[it.sa].yes);
const no = (it) => q(...WITNESS[it.sa].no);

/** step 1, a wrong verdict */
export function wrong1(it, said) {
  // never the text of a step-2 option (it would hand over the reason)
  if (it.verdict === 'always') return 'בכל [[b]] שתבחרו היא חותכת את ציר [[x]], ובשלב הבא בוחרים למה';
  return said === 'always'
    ? `לא תמיד: למשל [[y = ${no(it)}]] לא חותכת את ציר [[x]]`
    : `לפעמים כן: למשל [[y = ${yes(it)}]] חותכת אותו`;
}
export function why2(it) {
  if (it.verdict === 'some') return `למשל [[y = ${yes(it)}]] חותכת את ציר [[x]], ו-[[y = ${no(it)}]] לא`;
  return it.sa > 0
    ? 'בכל [[b]] הנקודה הנמוכה ביותר לא מעל [[(0, c)]], ולכן היא מתחת לציר [[x]]'
    : 'בכל [[b]] הנקודה הגבוהה ביותר לא מתחת ל-[[(0, c)]], ולכן היא מעל לציר [[x]]';
}
/** step 2, a wrong reason (one line) */
export function wrong2(it, said) {
  const W = WITNESS[it.sa];
  switch (said) {
    case 'all':
      if (it.verdict === 'always') return it.sa > 0
        ? 'פרבולה שפתוחה כלפי מעלה עולה בסוף מעל כל קו, ולכן היא לא כולה מתחת לציר [[x]]'
        : 'פרבולה שפתוחה כלפי מטה יורדת בסוף מתחת לכל קו, ולכן היא לא כולה מעל לציר [[x]]';
      return `לא בהכרח: [[y = ${yes(it)}]] עוברת ב-[[${pt(0, W.yes[2])}]] וחותכת את ציר [[x]]`;
    case 'must': return `לא חייבת: [[y = ${no(it)}]] עוברת ב-[[${pt(0, W.no[2])}]] ולא חותכת את ציר [[x]]`;
    case 'sideways': return `[[b]] משנה גם את הגובה: ב-[[y = ${q(...W.yes)}]] הקודקוד הוא [[${pt(...W.v)}]], לא בגובה [[${W.yes[2]}]]`;
    case 'anyOpen': return `פתיחה ${openW(it.sa)} לבד לא מספיקה: [[y = ${q(it.sa, 0, it.sa)}]] לא חותכת את ציר [[x]]`;
    case 'opens': return '[[b]] לא משנה את כיוון הפתיחה: את זה קובע רק הסימן של [[a]]';
    default: return '';
  }
}
