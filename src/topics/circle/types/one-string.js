/* "חוט אחד, שתי צורות" (qtypes cir-6-1-e), chapter "6. הכל יחד". One string is a square and then a circle (SQ), or a circle and then a square (CI).
   Step 1: what happens to the area. Steps 2, 3: the area of the shape we have, then of the other one.
   The length is friendly for the CIRCLE: 2 · 3.14 · r with a whole r. The square's side is exact, its area is the "about" side of the pair: rounded
   to a whole number, and the text says so (Fable). r = 2 is out: there the circle's area is the same 12.56 as the length in the question.
   18 cards. First card 62.8. Pure logic, no React. Tests: ./one-string.test.mjs */
import { bag, deckOf, pick, dec, readNum, MORE_DIGITS } from './circ-kit.js';

export const TEXT = {
  title: 'חוט אחד, שתי צורות', label1: '1. מה קורה לשטח?', SQ: 'שטח הריבוע', CI: 'שטח המעגל',
  up: 'השטח גדל', down: 'השטח קטן', same: 'השטח לא משתנה',
  note: 'חשבו עם [[π ≈ 3.14]]', round: 'את השטח עגלו למספר שלם', nearest: 'מעגלים את השטח למספר השלם הקרוב ביותר',
  lesson: 'באותו היקף, המעגל תופס יותר שטח מהריבוע, ומכל צורה אחרת',
};
export const RS = [3, 4, 5, 10, 15, 20, 30, 40, 50];
const r2 = (v) => Math.round(v * 100) / 100;
export function card(key, from, r) {
  const L = r2(6.28 * r), a = r2(L / 4);
  return { key, from, r, L, a, sq: Math.round(a * a), exact: a * a, S: r2(3.14 * r * r), sig: `${from}${r}` };
}
export const make = (r, from, key) => card(key, from, pick(r, RS));
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, ['SQ', 'CI']), make, 'os');
  let last = null;
  return () => {
    let it = last ? deal() : card('first', 'SQ', 10);
    while (last && it.r === last.r) it = deal();
    last = it; return it;
  };
}
const N = (s) => `[[${s}]]`;
export const head = (it) => (it.from === 'SQ' ? `חוט באורך ${N(dec(it.L))} ס"מ מונח בצורת ריבוע` : `חוט באורך ${N(dec(it.L))} ס"מ מונח בצורת מעגל`);

/* step 1 */
export const ask1 = (it) => `מסדרים את אותו חוט מחדש, והפעם בצורת ${it.from === 'SQ' ? 'מעגל' : 'ריבוע'}. מה קורה לשטח שבתוך החוט?`;
export const OPTS1 = ['up', 'down', 'same'].map((key) => ({ key, text: TEXT[key] }));
export const right1 = (it) => (it.from === 'SQ' ? 'up' : 'down');
export const why1 = 'אורך החוט לא השתנה, אבל המעגל תופס יותר שטח מהריבוע. עכשיו נבדוק בחישוב';
export const wrong1 = (k) => (k === 'same' ? 'רק ההיקף נשאר אותו דבר. השטח משתנה, ועכשיו נבדוק בחישוב' : 'באותו היקף המעגל תופס יותר שטח מהריבוע. עכשיו נבדוק בחישוב');

/* the two area steps, in the order of the card */
export const order = (it) => (it.from === 'SQ' ? ['SQ', 'CI'] : ['CI', 'SQ']);
export const rows = (kind) => [{ name: kind === 'SQ' ? 'הצלע' : 'הרדיוס', unit: 'ס"מ' }, { name: 'השטח', unit: 'סמ"ר' }];
export const ask = (it, kind) => (kind === 'SQ' ? `ריבוע שההיקף שלו ${N(dec(it.L))} ס"מ. ${TEXT.round}` : `מעגל שההיקף שלו ${N(dec(it.L))} ס"מ. ${TEXT.note}`);
const about = (v, w, part) => Math.abs(v - w) <= w * part + 1e-9;
/** the radius from 3.14, 3.1416 or the calculator's π; the area from any of them too */
export const okBox = (it, kind, i, v) => (kind === 'SQ' ? (i ? Math.abs(v - it.exact) <= 0.5 : Math.abs(v - it.a) < 1e-9) : i ? about(v, it.S, 0.0012) : about(v, it.r, 0.0012));
export function msg(it, kind, i, v) {
  if (kind === 'SQ') {
    if (!i) return v === r2(it.L / 2) ? 'חילקתם את החוט לשתי צלעות. לריבוע יש ארבע' : `ההיקף של הריבוע הוא ארבע צלעות שוות, וביחד הן ${N(dec(it.L))} ס"מ`;
    if (v === it.L) return 'זה אורך החוט, כלומר ההיקף. כאן מחפשים שטח';
    if (v === r2(2 * it.a)) return 'זה פעמיים הצלע. השטח הוא צלע כפול צלע';
    return 'השטח הוא צלע כפול צלע';
  }
  if (!i) {
    if (about(v, 2 * it.r, 0.002)) return 'זה הקוטר. הרדיוס הוא חצי ממנו';
    if (v === it.a) return 'זו הצלע של הריבוע. במעגל מחפשים את הרדיוס';
    return `ההיקף של מעגל הוא ${N('2 * 3.14 * r')}, וכאן הוא ${N(dec(it.L))} ס"מ`;
  }
  if (v === it.L) return 'זה אורך החוט, כלומר ההיקף. בשטח מעלים את הרדיוס בריבוע';
  if (v === it.r * it.r) return 'שכחתם לכפול ב-[[3.14]]';
  if (about(v, 4 * it.S, 0.002)) return 'זה יוצא עם הקוטר. בנוסחה יש את הרדיוס';
  if (about(v, (3.14 * it.r) ** 2, 0.001)) return 'רק את הרדיוס מעלים בריבוע, לא את [[3.14]]';
  return 'שטח המעגל הוא [[πr^2]]';
}
const NAMES = { SQ: ['הצלע', 'השטח'], CI: ['הרדיוס', 'השטח'] };
const num = (s) => { const t = String(s ?? '').trim(); return readNum(/^\d+,\d{1,2}$/.test(t) ? t.replace(',', '.') : t); };
export function check(it, kind, vals) {
  if (vals.every((v) => !String(v ?? '').trim())) return { empty: true };
  const v = vals.map(num), off = v.findIndex((x) => x === null);
  if (off >= 0) return { missing: [off], note: String(vals[off] ?? '').trim() ? `ליד ${NAMES[kind][off]} כתבו מספר בלבד` : `השלימו גם את ${NAMES[kind][off]}` };
  const ok = v.map((x, i) => okBox(it, kind, i, x)), exact = kind === 'SQ' ? [it.a, it.exact] : [it.r, it.S];
  /* a number that was only cut or rounded too early: a note, not a try (when nothing else is wrong) */
  const short = v.map((x, i) => !ok[i] && !(kind === 'CI' && !i) && [1, 10].some((d) => x === Math.round(exact[i] * d) / d || x === Math.floor(exact[i] * d) / d));
  const word = (i) => (kind === 'SQ' && i ? TEXT.nearest : MORE_DIGITS);
  if (ok.some((x) => !x) && ok.every((x, i) => x || short[i])) return { missing: [short.indexOf(true)], note: word(short.indexOf(true)) };
  return { ok, msgs: ok.map((x, i) => (x ? null : short[i] ? word(i) : msg(it, kind, i, v[i]))).filter(Boolean) };
}
export const solved = (it, kind) => (kind === 'SQ'
  ? [`הצלע: ${N(`${dec(it.L)} : 4 = ${dec(it.a)}`)} ס"מ`, `השטח: בערך ${N(it.sq)} סמ"ר`]
  : [`הרדיוס: ${N(`${dec(it.L)} : 6.28 = ${it.r}`)} ס"מ`, `השטח: ${N(`3.14 * ${it.r * it.r} = ${dec(it.S)}`)} סמ"ר`]);
export const lesson = (it) => `${TEXT.lesson}. כאן: במעגל ${N(dec(it.S))} סמ"ר, ובריבוע בערך ${N(it.sq)} סמ"ר`;
