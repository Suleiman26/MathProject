/* "פס שמחולק" (qtypes ea-4-1-e), chapter "4 — לינארית עם מכנה", tab "תרגול נוסף"; UI ./PartBar.jsx.
   x/a + b = c with a bar of length x. Step 1: into how many equal parts is it divided (the bar splits, one part and the
   piece b lie under it and make c); step 2: the length of one part (every part shows it); step 3: x. Typed, not dragged,
   and only "+" (plan-tiles.md, Fable 2026-12-22: a bar cannot show a negative piece honestly).
   a 2..6 (each once in five cards), b 1..9, one part 2..9, c ≤ 15, x ≤ 40; a, b, c and the part are all different where a
   wrong message must know which one was typed (b ≠ a, c ≠ a, part ≠ a, part ≠ b, x ≠ b, x ≠ c).
   Pure logic, no React. Tests: node --test --test-concurrency=2 src/topics/equations-advanced/part-bar.test.mjs */
import { pick, deckOf, bag, slotBoxes, subMsg, sumQ, POS_WHOLE } from './more-kit.js';

export const TEXT = {
  title: 'פס שמחולק', label1: '1. מחלקים את הפס', label2: '2. חלק אחד', label3: '3. כל הפס',
  row1: 'מספר החלקים', row2: 'חלק אחד', row3: 'x =',
  ask1: 'לפי המשוואה, לכמה חלקים שווים מחלקים את הפס שאורכו [[x]]?',
  ask3: 'מה האורך של כל הפס?',
};
export const CARDS = [2, 3, 4, 5, 6].flatMap((a) => [2, 3, 4, 5, 6, 7, 8, 9].flatMap((part) => [1, 2, 3, 4, 5, 6, 7, 8, 9]
  .map((b) => ({ a, b, part, c: part + b, x: a * part }))))
  .filter((k) => k.c <= 15 && k.x <= 40 && k.part !== k.a && k.b !== k.part && k.b !== k.a && k.c !== k.a && k.c !== k.x && k.b !== k.x);

export function make(r = Math.random, a = 3, key = 'b1') {
  const k = pick(r, CARDS.filter((q) => q.a === a));
  return { ...k, key, sig: `${k.a}|${k.b}|${k.c}`, frac: `{x|${k.a}}`, eq: `{x|${k.a}} + ${k.b} = ${k.c}` };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, [2, 3, 4, 5, 6]), make, 'b');
export const ask2 = (it) => `מה האורך של חלק אחד, אם יחד עם [[${it.b}]] יוצא [[${it.c}]]?`;

const N = (s) => `[[${s}]]`;
const whole = (v) => Number.isInteger(v) && v > 0;
export function msg1(it, v) {
  if (!whole(v)) return POS_WHOLE;
  if (v === it.b) return `${N(v)} הוא מה שמוסיפים, לא מספר החלקים`;
  if (v === it.c) return `${N(v)} הוא מה שיוצא בסוף, לא מספר החלקים`;
  return `מספר החלקים כתוב במכנה, ושם לא כתוב ${N(v)}`;
}
export function msg2(it, v) {
  if (!whole(v)) return POS_WHOLE;
  if (v === it.c) return `${N(v)} הוא החלק יחד עם ${N(it.b)}`;
  if (v === it.c + it.b) return `צריך להחסיר ${N(it.b)}, לא להוסיף`;
  return `${N(`${v} + ${it.b} = ${v + it.b}`)}, ולא ${N(it.c)}`;
}
export function msg3(it, v) {
  if (!whole(v)) return POS_WHOLE;
  if (v === it.part) return `זה חלק אחד. ב-${N('x')} יש ${N(it.a)} חלקים`;
  if (v === it.a + it.part) return `${N(it.a)} חלקים שווים: כופלים, לא מחברים`;
  if (v === it.a * it.c) return `${N(it.c)} כולל גם את ${N(it.b)}, והוא לא חלק מהפס`;
  return subMsg(v, sumQ([[v, it.a], [it.b, 1]]), it.c);
}
const one = (ans, vals, msg, name) => slotBoxes([ans], vals, ([v]) => [msg(v)], [name]);
export const check1 = (it, vals) => one(it.a, vals, (v) => msg1(it, v), TEXT.row1);
export const check2 = (it, vals) => one(it.part, vals, (v) => msg2(it, v), 'אורך של חלק אחד');
export const check3 = (it, vals) => one(it.x, vals, (v) => msg3(it, v), 'אורך של הפס');
export const solved1 = (it) => `${N(it.a)} חלקים שווים, וכל חלק הוא ${N(it.frac)}`;
export const solved2 = (it) => N(`${it.frac} = ${it.c} - ${it.b} = ${it.part}`);
export const solved3 = (it) => N(`x = ${it.a} · ${it.part} = ${it.x}`);
export const lesson = (it) => `${N(it.frac)} הוא חלק אחד מתוך ${N(it.a)}, ולכן ${N('x')} גדול ממנו פי ${N(it.a)}`;
/** what the picture says, for a screen reader; done = how many steps are over */
export const picLabel = (it, done) => (done === 0 ? 'פס אחד שלם, אורכו x'
  : `פס שאורכו ${done > 2 ? it.x : 'x'}, מחולק ל-${it.a} חלקים שווים${done > 1 ? `, אורך כל חלק ${it.part}` : ''}. מתחתיו חלק אחד ועוד ${it.b}, יחד ${it.c}`);
