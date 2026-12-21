/* "סרט סביב עוגה" (qtypes cir-3-1-g), chapter "3. היקף" (plan-circle-1.md + Fable review).
   Stories (bag 3 : 1 : 2): CAKE (d 16…34 even, a tie of 4…12 cm), CLOTH (lace round a tablecloth, d 80…150 by 10, an
   overlap of 2…6 cm), BED (a fence round a flower bed, r 3, 5 or 6 m: on r = 4 "doubled twice" equals the area; an opening of 1 or 2 m WITHOUT a fence: minus).
   The diameter or the radius is given 1 : 1 (BED: always the radius). Step 1: the circumference (π ≈ 3.14); step 2: the
   whole length. Fixed card (his example): d = 26, tie 5. Pure logic, no React. Tests: ./ribbon.test.mjs */
import { bag, deckOf, withFixed, pick, ri, boxes, near, dec } from './circ-kit.js';

export const TEXT = {
  title: 'סרט סביב עוגה',
  labels: ['1. ההיקף', '2. האורך שצריך'],
  lesson: 'מה שעובר מסביב הוא היקף. אחר כך קוראים שוב: יש מה להוסיף או מה להחסיר?',
};
/** what the story adds (or takes away), in its own words */
export const STORY = {
  CAKE: { unit: 'ס"מ', add: 'הקשירה', around: 'הסרט עובר מסביב, וזה היקף' },
  CLOTH: { unit: 'ס"מ', add: 'החפיפה', around: 'התחרה עוברת מסביב, וזה היקף' },
  BED: { unit: 'מטר', add: 'הפתח', around: 'הגדר עוברת מסביב, וזה היקף' },
};

/** by = 'D' | 'R' (what the text gives), d = the diameter, e = the extra (> 0); sign −1 only for BED */
export function card(key, kind, by, d, e) {
  const sign = kind === 'BED' ? -1 : 1;
  return { key, kind, by, d, e, sign, k: sign * e, sig: `${kind}${by}${d}|${e}` };
}
export function make(r, kind, key) {
  if (kind === 'BED') return card(key, kind, 'R', 2 * pick(r, [3, 5, 6]), ri(r, 1, 2));
  const by = r() < 0.5 ? 'D' : 'R';
  return kind === 'CAKE' ? card(key, kind, by, 2 * ri(r, 8, 17), ri(r, 4, 12)) : card(key, kind, by, 10 * ri(r, 8, 15), ri(r, 2, 6));
}
export const FIXED = [(key) => card(key, 'CAKE', 'D', 26, 5)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['CAKE', 'CLOTH', 'BED'], [3, 1, 2]), make, 'rb'), FIXED);

const size = (it) => `${it.by === 'D' ? 'בקוטר' : 'ברדיוס'} [[${it.by === 'D' ? it.d : it.d / 2}]]`;
export function head(it) {
  if (it.kind === 'CAKE') return `עוגה עגולה ${size(it)} ס"מ. עוטפים אותה בסרט ומוסיפים [[${it.e}]] ס"מ לקשירה. כמה סרט צריך?`;
  if (it.kind === 'CLOTH') return `מפת שולחן עגולה ${size(it)} ס"מ. תופרים תחרה מסביב ומוסיפים [[${it.e}]] ס"מ לחפיפה. כמה תחרה צריך?`;
  return `ערוגה עגולה ${size(it)} מטר. בונים סביבה גדר ומשאירים פתח של ${it.e === 1 ? 'מטר אחד' : `[[${it.e}]] מטר`} בלי גדר. כמה גדר צריך?`;
}

export function msg1(it, v) {
  const { d, k } = it, S = STORY[it.kind];
  if (it.by === 'D' && near(v, 2 * d)) return 'הקוטר כבר שווה לשני רדיוסים: לא כופלים שוב ב-[[2]]';
  if (it.by === 'R' && near(v, d / 2)) return 'שכחתם לכפול ב-[[2]]';
  if (near(v, (d / 2) ** 2)) return `זה השטח. ${S.around}`;
  if (near(v, d, k)) return it.sign > 0 ? 'זה כבר עם התוספת. כאן רק ההיקף' : 'זה כבר בלי הפתח. כאן רק ההיקף';
  if (v === 3 * d) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  if (v === d) return 'שכחתם לכפול ב-[[3.14]]';
  return 'ההיקף הוא הקוטר כפול [[3.14]]';
}
export function msg2(it, v) {
  const { d, k } = it, S = STORY[it.kind];
  if (near(v, d)) return it.sign > 0 ? `עכשיו מוסיפים גם את ${S.add}` : 'עכשיו מחסרים את הפתח';
  if (near(v, d, -k)) return it.sign > 0 ? `את ${S.add} מוסיפים, לא מחסרים` : 'בפתח אין גדר: מחסרים אותו';
  return it.sign > 0 ? `ההיקף שמצאתם, ועוד ${S.add}` : 'ההיקף שמצאתם, פחות הפתח';
}
export const check1 = (it, vals) => boxes([{ dec: it.d }], vals, (i, v) => msg1(it, v), ['ההיקף']);
export const check2 = (it, vals) => boxes([{ dec: it.d, plus: it.k }], vals, (i, v) => msg2(it, v), ['האורך']);
const C = (it) => dec(3.14 * it.d);
export const total = (it) => dec(3.14 * it.d + it.k);
export const solved1 = (it) => `ההיקף הוא [[${C(it)}]] ${STORY[it.kind].unit}`;
/* the calculation and its result as two pieces joined by a word: one piece would be too wide at 320 */
export const solved2 = (it) => `[[${C(it)} ${it.sign > 0 ? '+' : '-'} ${it.e}]], כלומר [[${total(it)}]] ${STORY[it.kind].unit}`;
