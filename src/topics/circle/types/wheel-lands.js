/* "איפה הגלגל נוחת?" (qtypes cir-3-1-f), chapter "3. היקף" (plan-numline.md NL2 + Fable review).
   A wheel stands on 0 of a number line, a red mark at the bottom. Step 1: the flag goes where the mark touches the line again after a
   whole turn (2πr). Step 2, one of three: HALF a turn (the mark is on TOP then, so the question is where the wheel stands) · TWO
   turns · a wheel with TWICE the radius.
   Radius 1, 1.5, 2, 2.5, 3 (or the diameter is given); axis 0…20, steps of 0.5. Right = less than 0.5 away (always exactly two places);
   TWO and TWICE = within 1, because a student who doubles an accepted 6 gets 12 (12.56 is right). Bag HALF 2 : TWO 1 : TWICE 1.
   After the step the wheel rolls and the exact place (3.14) is written, so an accepted 6 never teaches π = 3. First card: r = 1.
   Pure logic, no React. Tests: ./wheel-lands.test.mjs */
import { bag, deckOf, pick, dec } from './circ-kit.js';
import { points } from '../../../components/line/line-core.js';

export const MIN = 0, MAX = 20, STEP = 0.5;
export const TEXT = {
  title: 'איפה הגלגל נוחת?', labels: ['1. סיבוב שלם', '2. ועכשיו?'], hint: 'לחיצה: דגל · גרירה: הזזה', note: 'שימו את הדגל על הציר',
  lesson: 'בסיבוב שלם הגלגל מתקדם בדיוק את ההיקף שלו: קצת יותר מ-[[3]] קטרים',
};
export const place = (turns, r) => 2 * 3.14 * r * turns;
export function build(key, kind, r, diam) {
  const two = kind === 'TWICE' ? { r: 2 * r, turns: 1 } : { r, turns: kind === 'HALF' ? 0.5 : 2 };
  return { key, kind, r, diam, one: { r, turns: 1, at: place(1, r), near: 0.5 }, two: { ...two, at: place(two.turns, two.r), near: kind === 'HALF' ? 0.5 : 1 }, sig: `${kind}|${r}|${diam}` };
}
export const make = (rnd = Math.random, kind = 'HALF', key = 'w1') => build(key, kind, pick(rnd, kind === 'HALF' ? [1, 1.5, 2, 2, 2.5, 2.5, 3, 3] : [1, 1.5]), rnd() < 0.4);
export const FIRST = build('first', 'HALF', 1, false);
/** the first card is his own numbers; it does not come back */
export function makeDeck(rnd = Math.random) {
  const again = (q, kind, key) => { let it = make(q, kind, key); while (it.sig === FIRST.sig) it = make(q, kind, key); return it; };
  const deck = deckOf(rnd, bag(rnd, ['HALF', 'TWO', 'TWICE'], [2, 1, 1]), again, 'w');
  let n = 0;
  return () => { n += 1; return n === 1 ? FIRST : deck(); };
}
export const right = (g, v) => Math.abs(v - g.at) < g.near + (g.near === 1 ? 1e-9 : 0);

export const head = (it) => `גלגל עם ${it.diam ? `קוטר [[${dec(2 * it.r)}]]` : `רדיוס [[${dec(it.r)}]]`} עומד על [[0]], והסימן האדום נוגע בציר`;
export const ask1 = 'הגלגל מתגלגל ימינה סיבוב שלם. איפה הסימן האדום נוגע שוב בציר? שימו שם את הדגל, בקירוב של חצי';
export const ask2 = {
  HALF: 'חוזרים ל-[[0]], והגלגל מתגלגל רק חצי סיבוב. עכשיו הסימן למעלה. איפה הגלגל עומד?',
  TWO: 'חוזרים ל-[[0]], והגלגל מתגלגל שני סיבובים שלמים. איפה הוא עומד?',
  TWICE: 'גלגל אחר, עם רדיוס גדול פי [[2]], מתגלגל מ-[[0]] סיבוב שלם. איפה הסימן שלו נוגע בציר?',
};
const V = (v) => `[[${dec(v)}]]`;
export function msg1(it, v) {
  const { r } = it;
  if (v === 2 * r) return `${V(v)} הוא הקוטר, וההיקף גדול ממנו פי [[3]] ועוד קצת`;
  if (v === r) return `${V(v)} הוא הרדיוס. כמה רדיוסים יש בהיקף?`;
  if (v === 6 * r) return `${V(v)} הם בדיוק שלושה קטרים, וההיקף הוא שלושה קטרים ועוד קצת`;
  if (it.kind !== 'HALF' && Math.abs(v - 3.14 * r) < 0.5) return `ב-${V(v)} הגלגל עשה רק בערך חצי סיבוב`;   // on a HALF card this is the answer of step 2
  if (r !== 1 && Math.abs(v - 3.14 * r * r) < 0.5 && Math.abs(r - 2) > 0.1) return 'זה שייך לשטח. בהיקף אין ריבוע';
  return v < it.one.at ? `ב-${V(v)} הגלגל עוד לא סיים סיבוב שלם` : `לפני ${V(v)} הגלגל כבר סיים סיבוב שלם`;
}
export function msg2(it, v) {
  const one = Math.abs(v - it.one.at) < 0.5;
  if (it.kind === 'HALF') return one ? `ב-${V(v)} הגלגל כבר עשה סיבוב שלם` : v < it.two.at ? `ב-${V(v)} הגלגל עוד לא השלים חצי סיבוב` : `ב-${V(v)} הגלגל עשה יותר מחצי סיבוב`;
  if (it.kind === 'TWO') return one ? `ב-${V(v)} הגלגל סיים רק סיבוב אחד` : v < it.two.at ? `ב-${V(v)} הגלגל עוד לא סיים שני סיבובים` : `לפני ${V(v)} הגלגל כבר סיים שני סיבובים`;
  if (one) return `${V(v)} מתאים לגלגל הקטן. ההיקף של הגלגל הגדול ארוך יותר`;
  return v < it.two.at ? `ב-${V(v)} הגלגל הגדול עוד לא סיים סיבוב` : `לפני ${V(v)} הגלגל הגדול כבר סיים סיבוב`;
}
const check = (g, msg) => (val) => { const v = val.ends[0].v; return right(g, v) ? { ok: true } : { msg: msg(v), mark: { x: v } }; };
const snap = (x) => Math.round(x / STEP) * STEP;
const spec = (g) => ({ min: MIN, max: MAX, step: STEP, ends: 1, dots: 'full', parts: 'none', nudge: true, x0: 40, x1: 266, room: 24, pin: 'flag', hint: TEXT.hint, notes: { point: TEXT.note }, answer: points(snap(g.at)) });
const oneTurn = (r) => `[[3.14 * ${dec(2 * r)} = ${dec(place(1, r))}]]`;
export const solved1 = (it) => `${it.diam ? '' : `הקוטר הוא ${V(2 * it.r)}, ולכן `}ההיקף הוא בערך ${oneTurn(it.r)}`;
export const solved2 = (it) => ({
  HALF: `חצי מההיקף: בערך [[${dec(it.one.at)} : 2 = ${dec(it.two.at)}]]`, TWO: `פעמיים ההיקף: בערך [[2 * ${dec(it.one.at)} = ${dec(it.two.at)}]]`,
  TWICE: `הקוטר של הגלגל הגדול הוא ${V(4 * it.r)}, וההיקף בערך ${oneTurn(2 * it.r)}`,
})[it.kind];
export const spec1 = (it) => ({ ...spec(it.one), label: TEXT.labels[0], ask: ask1, check: check(it.one, (v) => msg1(it, v)), solved: solved1(it) });
export const spec2 = (it) => ({ ...spec(it.two), label: TEXT.labels[1], ask: ask2[it.kind], check: check(it.two, (v) => msg2(it, v)), solved: solved2(it) });
