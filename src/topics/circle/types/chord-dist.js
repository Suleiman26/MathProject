/* "מיתר ומרחק מהמרכז" (qtypes cir-6-1-a), chapter "6. הכל יחד" (plan-circle-2.md + Fable review). TEXT ONLY, no picture.
   The chord and its distance from the centre are given. Step 1: half the chord (a warm-up); step 2: the radius
   (Pythagoras: the radius is the hypotenuse); step 3: the circumference and the area with π.
   16 cards: 8 triples, each leg once as the distance, dealt from a bag. Fixed card (his example): chord 16, distance 6.
   Pure logic, no React. Tests: ./chord-dist.test.mjs */
import { bag, deckOf, withFixed, boxes, piMsg, pi } from './circ-kit.js';

export const TEXT = {
  title: 'מיתר ומרחק מהמרכז',
  labels: ['1. חצי המיתר', '2. הרדיוס', '3. ההיקף והשטח'],
  why: ['המרחק נמדד באנך מהמרכז למיתר. שני הרדיוסים לקצות המיתר שווים, ולכן האנך חוצה את המיתר', 'הרדיוס הוא היתר במשולש ישר זווית. הניצבים הם חצי המיתר והמרחק'],
  rows: ['חצי המיתר', 'הרדיוס', 'ההיקף', 'השטח'],
  lesson: 'האנך מהמרכז חוצה את המיתר, ואז משפט פיתגורס נותן את הרדיוס',
};
export const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26]];
/** a = half the chord, h = the distance, r = the radius */
export const card = (key, a, h, r) => ({ key, a, h, r, chord: 2 * a, sig: `${2 * a}|${h}` });
export const ALL = TRIPLES.flatMap(([x, y, r]) => [[x, y, r], [y, x, r]]);
export const FIXED = [(key) => card(key, 8, 6, 10)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ALL), (r2, [a, h, c], key) => card(key, a, h, c), 'cd'), FIXED);

export const head = (it) => `מיתר באורך [[${it.chord}]] ס"מ נמצא במרחק [[${it.h}]] ס"מ מהמרכז. מצאו את הרדיוס, את ההיקף ואת השטח`;

export function msg1(it, v) {
  if (v === it.chord) return 'זה המיתר כולו';
  if (v === it.h) return 'זה המרחק מהמרכז, לא חצי המיתר';
  return 'מחלקים את אורך המיתר ב-[[2]]';
}
const isRoot = (v, sq) => sq > 0 && Math.abs(v - Math.sqrt(sq)) < 0.06;
export function msg2(it, v) {
  const { a, h, r, chord } = it, diff = Math.abs(a * a - h * h);
  if (v === r * r) return 'זה [[r^2]], וצריך עוד להוציא שורש';
  if (v === 2 * r) return 'זה הקוטר, לא הרדיוס';   // before the sums: on 3-4-5 the chord + the distance is 10 too
  if (v === a + h && v === diff) return 'הרדיוס הוא היתר: [[r^2]] הוא סכום הריבועים של הניצבים';   // 3-4-5: 7 is 3 + 4 and also 16 - 9
  if (v === a + h || v === chord + h) return 'לא מחברים את הצלעות: מחברים את הריבועים שלהן';
  if (v === diff || isRoot(v, diff)) return 'הרדיוס הוא היתר, ולכן מחברים את הריבועים';
  if (isRoot(v, chord * chord + h * h)) return 'הניצב הוא חצי המיתר, לא המיתר כולו';
  if (v <= Math.max(a, h)) return 'היתר ארוך מכל אחד מהניצבים';
  return `לפי משפט פיתגורס [[r^2 = ${a}^2 + ${h}^2]]`;
}
export function msg3(it, i, v, nums) {
  const { r } = it;
  if (nums[0] === r * r && nums[1] === 2 * r) return 'התחלפו ההיקף והשטח';
  return piMsg(v, r, i ? 'S' : 'C') || (i ? 'השטח הוא [[πr^2]]' : 'ההיקף הוא [[2πr]]');
}
export const check1 = (it, vals) => boxes([{ num: it.a }], vals, (i, v) => msg1(it, v), ['חצי המיתר']);
export const check2 = (it, vals) => boxes([{ num: it.r }], vals, (i, v) => msg2(it, v), ['הרדיוס']);
export const check3 = (it, vals) => boxes([{ pi: 2 * it.r }, { pi: it.r * it.r }], vals, (i, v, nums) => msg3(it, i, v, nums), ['ההיקף', 'השטח']);
export const solved1 = (it) => `חצי המיתר: [[${it.chord} : 2 = ${it.a}]] ס"מ`;
export const solved2 = (it) => `[[${it.a}^2 + ${it.h}^2 = ${it.r * it.r}]], ולכן הרדיוס [[${it.r}]] ס"מ`;
export const solved3 = (it) => `ההיקף: [[${pi(2 * it.r)}]] ס"מ, השטח: [[${pi(it.r * it.r)}]] סמ"ר`;
