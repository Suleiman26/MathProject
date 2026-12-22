/* "ריבוע ומעגל" (qtypes cir-6-1-b), chapter "6. הכל יחד" (plan-tapline.md T2 + Fable review). TEXT ONLY, no picture.
   ONE a circle inside a square, touching its four sides; TWO two equal circles side by side in a rectangle 2s × s (each touches
   both long sides and one short side). 1 : 1. Half the cards give the side (s even 4…20), half the RADIUS (2…12, the side has to
   be found first): 40 cards. Steps: the area of the square / rectangle → the circle(s) with π → what is left (π ≈ 3.14).
   Step 3 is checked as "square − v is the circle": near() with a negative π part would swap its two bounds.
   Fixed card (his example): a square of side 10. Pure logic, no React. Tests: ./corner-area.test.mjs */
import { bag, deckOf, withFixed, ri, boxes, near, dec, pi, piMsg, readNum } from './circ-kit.js';

export const TEXT = {
  title: 'ריבוע ומעגל',
  labels: {
    ONE: ['1. שטח הריבוע', '2. שטח המעגל', '3. השטח שנשאר'],
    TWO: ['1. שטח המלבן', '2. שטח שני המעגלים יחד', '3. השטח שנשאר'],
  },
  lesson: 'קודם מתכננים: השטח של הצורה הגדולה, פחות מה שנמצא בתוכה',
};
const BIG = { ONE: 'הריבוע', TWO: 'המלבן' }, IN = { ONE: 'המעגל', TWO: 'שני המעגלים' };
const SHORT = { ONE: 'הצלע', TWO: 'הצלע הקצרה' };

/** by = 'S' | 'R' (what the text gives), r = the radius; s = the side, sq = the big area, c = the circles' number before π */
export function card(key, kind, by, r) {
  const n = kind === 'TWO' ? 2 : 1, s = 2 * r;
  return { key, kind, by, r, s, n, sq: n * s * s, c: n * r * r, sig: `${kind}${by}${r}` };
}
const KINDS = ['ONE S', 'ONE R', 'TWO S', 'TWO R'];
export const make = (r, k, key) => { const [kind, by] = k.split(' '); return card(key, kind, by, by === 'S' ? ri(r, 2, 10) : ri(r, 2, 12)); };
export const FIXED = [(key) => card(key, 'ONE', 'S', 5)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS), make, 'ca'), FIXED);

const TOUCH = 'כל מעגל נוגע בשתי הצלעות הארוכות ובצלע קצרה אחת, והמעגלים נוגעים זה בזה';
export function head(it) {
  const { r, s } = it;
  if (it.kind === 'ONE') {
    const q = 'מה השטח שנשאר בפינות, מחוץ למעגל?';
    return it.by === 'S' ? `ריבוע שאורך הצלע שלו [[${s}]] ס"מ, ובתוכו מעגל שנוגע בכל הצלעות. ${q}` : `מעגל שהרדיוס שלו [[${r}]] ס"מ נמצא בתוך ריבוע ונוגע בכל הצלעות שלו. ${q}`;
  }
  const q = `${TOUCH}. מה השטח שנשאר מחוץ למעגלים?`;
  return it.by === 'S' ? `מלבן שאורכי הצלעות שלו [[${2 * s}]] ס"מ ו-[[${s}]] ס"מ, ובתוכו שני מעגלים שווים. ${q}` : `בתוך מלבן יש שני מעגלים שווים. הרדיוס של כל אחד מהם [[${r}]] ס"מ. ${q}`;
}

export function msg1(it, v) {
  const { r, s, n } = it;
  if (v === (n + 1) * 2 * s) return `זה ההיקף של ${BIG[it.kind]}. כאן מחפשים שטח`;
  if (n === 2 && v === s * s) return 'זה רק חצי מהמלבן: הצלע הארוכה שווה לשני קטרים';
  if (it.by === 'R') return n === 1 ? 'הצלע שווה לקוטר, ושטח הריבוע הוא צלע כפול צלע' : 'הצלע הקצרה שווה לקוטר, והצלע הארוכה שווה לשני קטרים';
  return n === 1 ? 'שטח הריבוע הוא צלע כפול צלע' : 'שטח המלבן הוא אורך כפול רוחב';
}
export function msg2(it, v) {
  const { r, s, n } = it;
  if (n === 2 && v === r * r) return 'זה מעגל אחד, ויש שני מעגלים';
  if (v === s * s || v === n * s * s) return it.by === 'S' ? `הקוטר שווה ל${SHORT[it.kind].slice(1)}, והרדיוס הוא חצי ממנה` : `הרדיוס הוא [[${r}]], לא הקוטר`;
  if (v === n * 2 * r) return n === 1 ? piMsg(v, r, 'S') : 'זה ההיקף של שני המעגלים. בשטח מעלים את הרדיוס בריבוע';
  if (v === r) return 'צריך את הרדיוס בריבוע';
  return n === 1 ? 'שטח המעגל הוא [[πr^2]]' : 'שטח של מעגל אחד הוא [[πr^2]], ויש שני מעגלים';
}
/** v = the typed area that is left */
export function msg3(it, v) {
  const { sq, c, kind } = it;
  if (near(v, c)) return `זה השטח של ${IN[kind]}. מחסרים אותו מהשטח של ${BIG[kind]}`;
  if (near(v, c, sq)) return 'מחסרים, לא מחברים';
  if (v === sq - c) return 'שכחתם לכפול ב-[[3.14]]';
  if (v === sq - 3 * c) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  if (near(v, sq - c)) return `רק את השטח של ${IN[kind]} כופלים ב-[[3.14]]`;
  return `השטח של ${BIG[kind]} פחות השטח של ${IN[kind]}`;
}
const NAMES = { ONE: ['שטח הריבוע', 'שטח המעגל'], TWO: ['שטח המלבן', 'שטח המעגלים'] };
export const check1 = (it, vals) => boxes([{ num: it.sq }], vals, (i, v) => msg1(it, v), [NAMES[it.kind][0]]);
export const check2 = (it, vals) => boxes([{ pi: it.c }], vals, (i, v) => msg2(it, v), [NAMES[it.kind][1]]);
const r6 = (x) => Math.round(x * 1e6) / 1e6;
export function check3(it, vals) {
  const v = readNum(String(vals[0] ?? '').replace(',', '.'));      // never a thousands comma: the answer is under 250
  return boxes([{ dec: it.c }], [v === null ? vals[0] : r6(it.sq - v).toFixed(6)], (i, w) => msg3(it, r6(it.sq - w)), ['השטח שנשאר']);
}
const C = (it) => dec(3.14 * it.c);
export const left = (it) => dec(it.sq - 3.14 * it.c);
export function solved1(it) {
  const { s, r, n, sq } = it;
  if (n === 1) return it.by === 'S' ? `שטח הריבוע: [[${s} * ${s} = ${sq}]] סמ"ר` : `הצלע: [[2 * ${r} = ${s}]] ס"מ, ושטח הריבוע: [[${s} * ${s} = ${sq}]] סמ"ר`;
  return it.by === 'S' ? `שטח המלבן: [[${2 * s} * ${s} = ${sq}]] סמ"ר` : `הצלעות: [[${2 * s}]] ס"מ ו-[[${s}]] ס"מ, ושטח המלבן: [[${2 * s} * ${s} = ${sq}]] סמ"ר`;
}
export function solved2(it) {
  const { r, n, c } = it, R = it.by === 'S' ? `הרדיוס: [[${r}]] ס"מ, ` : '';
  return n === 1 ? `${R}${R ? 'ו' : ''}שטח המעגל: [[${pi(c)}]] סמ"ר` : `${R}${R ? 'ו' : ''}שטח מעגל אחד: [[${pi(r * r)}]] סמ"ר, ושניהם יחד: [[${pi(c)}]] סמ"ר`;
}
export const solved3 = (it) => `[[${it.sq} - ${C(it)}]], כלומר [[${left(it)}]] סמ"ר`;
