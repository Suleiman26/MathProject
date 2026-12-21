/* "היקף או שטח?" (qtypes cir-4-1-f), chapter "4. שטח" (sort plan 2026-12-21). Step 1: six situations, two boxes. Step 2:
   the length and the area of ONE object of this round, with π (sorting words alone is thin).
   Every round holds the two cards of one object (a pool: its fence / its cover), so "I know the object" decides nothing;
   2–4 of the six are a length; at most one card says "סביב"; at least one length card has no word of "around" in it.
   Only situations with one answer: each names a line or a full surface. Pure logic, no React. Tests: ./perimeter-area.test.mjs */
import { deckOf, pick, shuffle, ri, boxes, piMsg, pi } from './circ-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מה מחשבים?',
  labels: ['1. מיון המצבים', '2. חישוב'],
  ask: 'מה צריך לחשב בכל מצב?',
  lesson: 'מה שעובר מסביב הוא אורך, ולכן היקף. מה שמכסה או ממלא הוא שטח',
};
export const BOXES = [{ id: 'C', title: 'היקף' }, { id: 'S', title: 'שטח' }];
const L = 'זה אורך, ולכן היקף', A = 'זה שטח';
/** [text, object, why] */
export const POOL = {
  C: [
    ['גדר סביב בריכה עגולה', 'pool', `הגדר עומדת על הקו שמסביב לבריכה: ${L}`],
    ['תחרה לשפת מפה עגולה', 'cloth', `התחרה תפורה לאורך השפה של המפה: ${L}`],
    ['גומי לאורך שפת שולחן עגול', 'table', `הגומי מודבק לאורך השפה של השולחן: ${L}`],
    ['מסגרת לחלון עגול', 'window', `המסגרת עוברת על הקו שמסביב לחלון: ${L}`],
    ['מסגרת למראה עגולה', 'mirror', `המסגרת עוברת על הקו שמסביב למראה: ${L}`],
    ['סרט סביב עוגה עגולה', 'cake', `הסרט עובר מסביב לעוגה: ${L}`],
    ['הקפה אחת בריצה סביב אגם עגול', 'lake', `רצים לאורך הקו שמסביב לאגם: ${L}`],
    ['כמה מתקדם גלגל בסיבוב אחד', 'wheel', `בסיבוב אחד הגלגל מתקדם בדיוק את אורך הקו שמסביב לו: ${L}`],
    ['חוט שכרוך פעם אחת על צנצנת', 'jar', `החוט עובר פעם אחת מסביב לצנצנת: ${L}`],
  ],
  S: [
    ['יריעה שמכסה בריכה עגולה', 'pool', `היריעה מכסה את כל מה שבתוך הבריכה: ${A}`],
    ['בד למפה עגולה', 'cloth', `הבד הוא כל המפה, לא רק השפה שלה: ${A}`],
    ['זכוכית שמכסה שולחן עגול', 'table', `הזכוכית מכסה את כל השולחן: ${A}`],
    ['זכוכית לחלון עגול', 'window', `הזכוכית ממלאת את כל מה שבתוך המסגרת: ${A}`],
    ['דשא לכיכר עגולה', 'square', `הדשא מכסה את כל מה שבתוך הכיכר: ${A}`],
    ['צבע למכסה עגול', 'lid', `הצבע מכסה את כל המכסה: ${A}`],
    ['רוטב על כל הפיצה', 'pizza', `הרוטב מכסה את כל הפיצה: ${A}`],
    ['אריחים לרצפה עגולה', 'floor', `האריחים מכסים את כל הרצפה: ${A}`],
    ['כמה רצפה מכסה שטיח עגול', 'rug', `השטיח מכסה את כל מה שמתחתיו: ${A}`],
  ],
};
/** step 2: the object of the round's pair */
const CM = ['ס"מ', 'סמ"ר'];
export const OBJ = {
  pool: { of: 'הבריכה', c: 'גדר', s: 'יריעה', u: ['מטרים', 'מ"ר'], r: [3, 4, 5, 6, 7, 8, 9, 10] },
  cloth: { of: 'המפה', c: 'תחרה', s: 'בד', u: CM, r: [40, 50, 60, 70, 80, 90] },
  table: { of: 'השולחן', c: 'גומי', s: 'זכוכית', u: CM, r: [30, 40, 50, 60, 70] },
  window: { of: 'החלון', c: 'מסגרת', s: 'זכוכית', u: CM, r: [20, 30, 40, 50] },
};
const AROUND = /סביב|לאורך|שפת/;
const at = (box, text) => { const [t, obj, w] = POOL[box].find((x) => x[0] === text); return { text: t, obj, w, box }; };

function round(key, obj, r, cards) {
  return { key, obj, r, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: `${obj}${r}|${cards.map((c) => c.text).sort().join('|')}` };
}
export function make(r, _kind, key) {
  const objs = Object.keys(OBJ);
  for (;;) {
    const obj = pick(r, objs), k = ri(r, 2, 4);
    const of = (box, n) => { const all = POOL[box].map((x) => at(box, x[0])); return [...all.filter((c) => c.obj === obj), ...shuffle(r, all.filter((c) => c.obj !== obj)).slice(0, n - 1)]; };
    const C = of('C', k);
    if (C.filter((c) => /סביב/.test(c.text)).length > 1 || C.every((c) => AROUND.test(c.text))) continue;
    return round(key, obj, pick(r, OBJ[obj].r), shuffle(r, [...C, ...of('S', 6 - k)]));
  }
}
/** Sulaiman's five situations, plus the cover of the same pool */
export const FIRST = [round('first', 'pool', 5, [
  at('C', 'גדר סביב בריכה עגולה'), at('S', 'דשא לכיכר עגולה'), at('C', 'מסגרת למראה עגולה'), at('S', 'צבע למכסה עגול'), at('C', 'תחרה לשפת מפה עגולה'), at('S', 'יריעה שמכסה בריכה עגולה'),
])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(r, () => null, make, 'pa'));

export const why = (c) => c.w;
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });

/* step 2 */
export const ask2 = (it) => { const o = OBJ[it.obj]; return `הרדיוס של ${o.of} הוא [[${it.r}]] ${o.u[0]}. כמה ${o.c} צריך, וכמה ${o.s}?`; };
export const rowNames = (it) => { const o = OBJ[it.obj]; return [`ה${o.c}`, `ה${o.s}`]; };
export function msg(it, i, v) {
  return piMsg(v, it.r, i ? 'S' : 'C') || (i ? 'השטח הוא [[π]] כפול הרדיוס בריבוע' : 'ההיקף הוא [[2π]] כפול הרדיוס');
}
export const answers = (it) => [2 * it.r, it.r * it.r];
export const check = (it, vals) => boxes(answers(it).map((c) => ({ pi: c })), vals, (i, v) => msg(it, i, v), rowNames(it));
export const solved = (it) => { const [c, s] = answers(it), n = rowNames(it), { u } = OBJ[it.obj]; return `${n[0]}: [[${pi(c)}]] ${u[0]}, ${n[1]}: [[${pi(s)}]] ${u[1]}`; };
