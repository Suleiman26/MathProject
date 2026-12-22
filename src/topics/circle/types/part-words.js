/* "איזה חלק מתואר?" (qtypes cir-1-1-f), chapter "1. היכרות", tab "תרגול נוסף" (batch M2; plan-match.md + Fable's review).
   Boxes = four of six small unnamed drawings (radius, diameter, a chord that misses the centre, tangent, arc, sector); cards =
   five descriptions out of twelve, two per part, each true for ONE of the six only. Wording: the chapter's own definitions
   (`defs` in ../Topic.jsx) and live cir-1-1-a. A reason says what in the chosen drawing does not fit the words; it never names
   the right part. The names appear on the cards only at the end. Pure logic, no React. Tests: ./part-words.test.mjs */
import { shuffle, ri } from './circ-kit.js';
import { splitBoxes, firstThen, MATCH_NOTE } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'איזה חלק מתואר?', label: 'לכל תיאור הציור שלו', ask: 'איזה ציור מתאים לכל תיאור?', hint: MATCH_NOTE,
  lesson: 'קוראים את כל התיאור: האם זה קו ישר, קו עקום או שטח, איפה הקצוות שלו, והאם הוא עובר במרכז',
};
export const PARTS = { rad: 'רדיוס', dia: 'קוטר', cho: 'מיתר', tan: 'משיק', arc: 'קשת', sec: 'גזרה' };
export const IDS = Object.keys(PARTS);
export const WORDS = {
  rad: ['קטע מהמרכז לנקודה על המעגל', 'שני קטעים כאלה, זה בהמשך זה, הם קוטר'],
  dia: ['מיתר שעובר במרכז', 'המיתר הארוך ביותר במעגל'],
  cho: ['מיתר שלא עובר במרכז', 'קטע בין שתי נקודות על המעגל, קצר מהקוטר'],
  tan: ['ישר שנוגע במעגל בנקודה אחת בלבד', 'ישר שנוגע במעגל, בזווית ישרה לרדיוס'],
  arc: ['חלק מקו המעגל בין שתי נקודות', 'חלק מההיקף של המעגל'],
  sec: ['השטח שבין שני רדיוסים לקשת', 'חלק מהשטח של העיגול, כמו פרוסת פיצה'],
};
const NO = { sec: 'בציור שבחרתם מסומן שטח, לא קו', arc: 'הקו בציור שבחרתם עקום, לא ישר', tan: 'הקו בציור שבחרתם ממשיך אל מחוץ למעגל' };
const ONE_END = 'בציור שבחרתם רק קצה אחד של הקטע נמצא על המעגל', INSIDE = 'הקטע בציור שבחרתם לא יוצא מהמעגל';
/** REASON[part][i][said]: what in the drawing `said` does not fit description i of `part` */
export function reason(part, i, said) {
  if (part === 'sec') return 'בציור שבחרתם מסומן קו, לא שטח';
  if (said === 'sec') return NO.sec;
  if (part === 'arc') return 'הקו בציור שבחרתם ישר, והוא לא חלק מההיקף';
  if (said === 'arc') return NO.arc;
  if (part === 'tan') return INSIDE;
  if (said === 'tan') return NO.tan;
  if (part === 'rad') return i === 0 ? 'הקטע בציור שבחרתם לא מתחיל במרכז' : said === 'dia' ? 'שני קטעים כמו בציור שבחרתם ארוכים מהקוטר' : 'הקטע בציור שבחרתם לא מגיע למרכז';
  if (said === 'rad') return ONE_END;
  if (part === 'dia') return i === 0 ? 'הקטע בציור שבחרתם לא עובר במרכז' : 'במעגל שבציור אפשר לצייר מיתר ארוך יותר';
  return i === 0 ? 'הקטע בציור שבחרתם כן עובר במרכז' : 'הקטע בציור שבחרתם לא קצר מהקוטר';
}
const card = ([part, i], k) => ({ id: `k${k}`, box: part, i, text: WORDS[part][i], note: PARTS[part] });
const round = (parts, turn, list) => ({ parts, turn, cards: list.map(card), sig: `${[...parts].sort().join()}|${list.map((v) => v.join('')).sort().join()}` });
export function make(r = Math.random) {
  for (;;) {
    const parts = shuffle(r, IDS).slice(0, 4);
    if (parts.filter((p) => ['rad', 'dia', 'cho'].includes(p)).length < 2) continue;      // at least two straight segments to tell apart
    const n = splitBoxes(r, parts, 5, { three: 0 });
    return round(parts, 45 * ri(r, 0, 7), shuffle(r, parts.flatMap((p) => shuffle(r, [0, 1]).slice(0, n[p]).map((i) => [p, i]))));
  }
}
export const FIRST = [round(['cho', 'dia', 'tan', 'sec'], 0, [['dia', 0], ['tan', 0], ['cho', 1], ['sec', 0], ['dia', 1]])];
export const why = (c, said) => `״${c.text}״: ${reason(c.box, c.i, said)}`;
export const spec = (it) => ({ cards: it.cards, boxes: it.parts.map((p) => ({ id: p, title: `ציור של ${PARTS[p]}` })), why, layout: 'stack' });
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return firstThen(FIRST, () => { let it; do { it = make(r); } while (it.sig === last); last = it.sig; return { ...it, key: `c${++n}` }; });
}
/* the drawing, in a square of 72: centre 36, 36, radius 26 (angles in degrees, counterclockwise from the right) */
export const C = 36, R = 26;
export const pt = (a, r = R) => [C + r * Math.cos((a * Math.PI) / 180), C - r * Math.sin((a * Math.PI) / 180)];
