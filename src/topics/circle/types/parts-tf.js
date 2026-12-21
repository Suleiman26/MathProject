/* "נכון או לא נכון" on the parts of a circle (qtypes cir-1-1-a), chapter "1. היכרות" (plan-circle-1.md + Fable review).
   Three claims a card out of 18 (8 true, 10 false), at most one of each group, so no reason gives away another claim.
   True claims per card from the bag 0, 1, 1, 1, 2, 2, 2, 3. Fixed card: his three claims in his order (the one card with
   two "chord" claims; the first reason does not mention the centre). One reason per claim, shown after either answer.
   Pure logic, no React. Tests: ./parts-tf.test.mjs */
import { bag, deckOf, withFixed, shuffle } from './circ-kit.js';

export const TEXT = {
  title: 'נכון או לא נכון',
  labels: ['1. המשפט הראשון', '2. המשפט השני', '3. המשפט השלישי'],
  lesson: 'כל קוטר הוא מיתר, אבל לא כל מיתר הוא קוטר',
};
export const OPTS = [{ key: 'T', text: 'נכון' }, { key: 'F', text: 'לא נכון' }];

export const CLAIMS = [
  { id: 'c1', g: 'chord', ok: true, t: 'כל קוטר הוא מיתר', why: 'הקוטר מחבר שתי נקודות על המעגל, וזה בדיוק מיתר' },
  { id: 'c2', g: 'chord', ok: true, t: 'מיתר שעובר במרכז הוא קוטר', why: 'כך מוגדר קוטר: הוא מחבר שתי נקודות על המעגל ועובר במרכז' },
  { id: 'c3', g: 'chord', ok: false, t: 'כל מיתר עובר במרכז', why: 'רק מיתר מיוחד עובר במרכז: הקוטר' },
  { id: 'c4', g: 'chord', ok: false, t: 'כל מיתר הוא קוטר', why: 'מיתר הוא קוטר רק כשהוא עובר במרכז' },
  { id: 'l1', g: 'longest', ok: true, t: 'הקוטר הוא המיתר הארוך ביותר', why: 'ככל שהמיתר קרוב יותר למרכז הוא ארוך יותר, והקוטר עובר בו' },
  { id: 'l2', g: 'longest', ok: false, t: 'כל המיתרים במעגל שווים באורכם', why: 'יש מיתרים קצרים ויש ארוכים: ליד המרכז המיתר ארוך יותר' },
  { id: 'd1', g: 'length', ok: true, t: 'הקוטר ארוך פי 2 מהרדיוס', why: 'הקוטר מורכב משני רדיוסים: [[d = 2r]]' },
  { id: 'd2', g: 'length', ok: false, t: 'הרדיוס ארוך פי 2 מהקוטר', why: 'להפך, הקוטר מורכב משני רדיוסים: [[d = 2r]]' },
  { id: 't1', g: 'tangent', ok: true, t: 'למשיק ולמעגל יש נקודה משותפת אחת בלבד', why: 'משיק רק נוגע במעגל, ולא נכנס לתוכו' },
  { id: 't2', g: 'tangent', ok: false, t: 'המשיק עובר במרכז המעגל', why: 'משיק רק נוגע במעגל מבחוץ, ולא נכנס לתוכו' },
  { id: 't3', g: 'tangent', ok: false, t: 'המשיק חותך את המעגל בשתי נקודות', why: 'משיק נוגע במעגל בנקודה אחת' },
  { id: 'e1', g: 'ends', ok: true, t: 'שני הקצוות של כל מיתר נמצאים על המעגל', why: 'כך מוגדר מיתר: קטע שמחבר שתי נקודות על המעגל' },
  { id: 'e2', g: 'ends', ok: false, t: 'הרדיוס הוא מיתר', why: 'קצה אחד של הרדיוס הוא המרכז, והוא לא על המעגל' },
  { id: 'e3', g: 'ends', ok: false, t: 'המרכז הוא נקודה על המעגל', why: 'המעגל הוא הקו שמסביב, והמרכז נמצא בפנים' },
  { id: 'a1', g: 'arc', ok: true, t: 'הגזרה היא שטח שכלוא בין שני רדיוסים וקשת', why: 'כמו פרוסת פיצה: שני צדדים ישרים, שהם רדיוסים, וקשת' },
  { id: 'a2', g: 'arc', ok: false, t: 'הקשת היא קטע ישר', why: 'הקשת היא חלק מקו המעגל, והוא מתעגל' },
  { id: 'r1', g: 'radii', ok: true, t: 'כל הרדיוסים במעגל שווים זה לזה', why: 'המרכז נמצא במרחק שווה מכל הנקודות של המעגל' },
  { id: 'm1', g: 'many', ok: false, t: 'במעגל יש רק קוטר אחד', why: 'דרך המרכז אפשר להעביר כמה קטרים שרוצים' },
];
const byId = (id) => CLAIMS.find((c) => c.id === id);

export function card(key, claims) {
  return { key, claims, n: claims.filter((c) => c.ok).length, sig: claims.map((c) => c.id).join() };
}
/** n = how many of the three are true */
export function make(r, n, key) {
  for (;;) {
    const T = shuffle(r, CLAIMS.filter((c) => c.ok)), F = shuffle(r, CLAIMS.filter((c) => !c.ok));
    const got = [], used = new Set();
    const take = (from, k) => { for (const c of from) { if (!k) break; if (used.has(c.g)) continue; used.add(c.g); got.push(c); k -= 1; } return !k; };
    if (take(T, n) && take(F, 3 - n)) return card(key, shuffle(r, got));
  }
}
export const FIXED = [(key) => card(key, ['c1', 'c3', 'l1'].map(byId))];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, [0, 1, 2, 3], [1, 3, 3, 1]), make, 'tf'), FIXED);
export const right = (c) => (c.ok ? 'T' : 'F');
