/* "מתי הסימן מתהפך?" (qtypes ineq-1-1-d "למה הסימן מתהפך?"), chapter "1. אי-שוויון פשוט".
   Two numbers a < b and one operation on both sides. Step 1: put the two new numbers on the line; then thin lines from the old
   places to the new ones cross exactly when the order turned. Step 2: mark, out of 5 other operations, all that turn the sign.
   (In the idea the points moved by themselves and gave the answer; 2 < 5 times −1 is printed in his lesson, so it never comes.)
   a −4…4, b a + 2…5, neither 0; + 2, 3, 4 · − 3, 5, 6 · × 2, 3, −1, −2, −3; the results stay in −10…10 and are never the same two
   numbers again (−3 < 3 times −1). 60% of the cards turn. Step 2: 1–3 right ones, always a subtraction ("every operation with a
   minus in it" always fails) and a × or ÷ by a positive number, never the operation of step 1.
   Pure logic, no React. Tests: node --test src/topics/inequalities/flip-order.test.mjs */
import { ri, pick, shuffle, bag, deckOf, firstFixed, num } from './iq-kit.js';
import { points } from '../../components/line/line-core.js';

export const TEXT = {
  title: 'מתי הסימן מתהפך?', labels: ['1. המקומות החדשים', '2. מתי הסימן מתהפך?'], ask1: 'סמנו על הציר את שני המספרים החדשים',
  none: 'סמנו לפחות פעולה אחת', lesson: 'הסימן מתהפך רק כשכופלים או מחלקים את שני האגפים במספר שלילי',
};
const br = (k) => (k < 0 ? `(${k})` : `${k}`);
/** an operation: { op: '+' | '-' | '×' | '÷', k } */
export const opText = (o) => `${o.op} ${br(o.k)}`;
export const run = (o, x) => ({ '+': x + o.k, '-': x - o.k, '×': x * o.k, '÷': x / o.k })[o.op] + 0;
export const turns = (o) => (o.op === '×' || o.op === '÷') && o.k < 0;
export const OPS = [...[2, 3, 4].map((k) => ({ op: '+', k })), ...[3, 5, 6].map((k) => ({ op: '-', k })), ...[2, 3, -1, -2, -3].map((k) => ({ op: '×', k }))];
const okCard = (a, b, o) => {
  const [p, q] = [run(o, a), run(o, b)];
  return a && b && Math.abs(p) <= 10 && Math.abs(q) <= 10 && !(p === b && q === a) && !(a === 2 && b === 5 && o.k === -1);
};
export const CARDS = [];
for (let a = -4; a <= 4; a++) for (let b = a + 2; b <= 5; b++) for (const o of OPS) if (okCard(a, b, o)) CARDS.push({ a, b, o });

const TURN = [{ op: '×', k: -1 }, { op: '×', k: -2 }, { op: '×', k: -3 }, { op: '÷', k: -1 }, { op: '÷', k: -2 }];
const KEEP = [...[2, 3, 4, 5].map((k) => ({ op: '+', k })), ...[3, 4, 5, 6].map((k) => ({ op: '-', k })), ...[2, 3].map((k) => ({ op: '×', k })), { op: '÷', k: 2 }];
export function build(key, { a, b, o }, five) {
  const to = [run(o, a), run(o, b)];
  return { key, a, b, o, to, turned: turns(o), five: five.map((q, i) => ({ key: i, ...q, text: `[[${opText(q)}]]` })), sig: `${a}|${b}|${opText(o)}` };
}
export function fiveOf(r, o) {
  const other = (q) => q.op !== o.op || q.k !== o.k;
  const right = shuffle(r, TURN.filter(other)).slice(0, ri(r, 1, 3)), keep = shuffle(r, KEEP.filter(other));
  const must = [keep.find((q) => q.op === '-'), keep.find((q) => q.op === '×' || q.op === '÷')];
  return shuffle(r, [...right, ...must, ...keep.filter((q) => !must.includes(q)).slice(0, 3 - right.length)]);
}
export function make(r = Math.random, kind = 'TURN', key = 'f1') {
  const c = pick(r, CARDS.filter((q) => turns(q.o) === (kind === 'TURN')));
  return build(key, c, fiveOf(r, c.o));
}
export const FIXED = [(key) => build(key, { a: -2, b: 3, o: { op: '×', k: -2 } }, [{ op: '+', k: 4 }, { op: '×', k: -3 }, { op: '-', k: 5 }, { op: '÷', k: -1 }, { op: '×', k: 2 }])];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, ['TURN', 'KEEP'], [3, 2]), make, 'f'), FIXED);

export const head = (it) => ({
  '+': `מוסיפים [[${it.o.k}]] לשני האגפים`, '-': `מחסרים [[${it.o.k}]] משני האגפים`, '×': `כופלים את שני האגפים ב-[[${br(it.o.k)}]]`,
})[it.o.op];

/** step 1: the message is about the number whose new place is missing, and says how to get there, never where it is */
export function check(it, val) {
  const said = val.ends.map((e) => e.v), i = it.to.findIndex((t) => !said.includes(t));
  if (i < 0) return { ok: true };
  const x = i ? it.b : it.a, { op, k } = it.o, far = Math.abs(k);
  const how = op === '+' ? `הולכים [[${k}]] צעדים ימינה` : op === '-' ? `הולכים [[${k}]] צעדים שמאלה`
    : said.includes(-it.to[i]) ? `[[${num(x)}]] כפול [[${br(k)}]] הוא מספר ${it.to[i] < 0 ? 'שלילי' : 'חיובי'}`
      : `${k < 0 ? 'עוברים לצד השני של [[0]], והמרחק' : 'נשארים באותו צד, והמרחק'} מ-[[0]] ${far === 1 ? 'לא משתנה' : `גדל פי [[${far}]]`}`;
  return { msg: `המקום החדש של [[${num(x)}]] חסר: ${how}`, mark: { x, above: true } };
}
export const spec1 = (it) => ({
  label: TEXT.labels[0], ask: TEXT.ask1, min: -10, max: 10, ends: 2, need: 2, dots: 'full', parts: 'none', nudge: true, color: '#7c3aed',
  above: [it.a, it.b], to: it.to, answer: points(...it.to), check: (v) => check(it, v),
  solved: `[[${it.a} < ${it.b}]] הפך ל-[[${it.to[0]} ${it.turned ? '>' : '<'} ${it.to[1]}]], ${it.turned ? 'והסימן התהפך' : 'והסימן נשאר'}`.replace('ל-[[-', 'לאי-השוויון [[-'),
});

/** step 2 */
export const ask2 = (it) => `מתחילים שוב מ-[[${it.a} < ${it.b}]]`.replace('מ-[[-', 'מאי-השוויון [[-') + ', ועושים פעולה אחת על שני האגפים. סמנו את כל הפעולות שהופכות את הסימן';
export const right2 = (it) => it.five.filter(turns).map((q) => q.key);
export function check2(it, marked) {
  const off = it.five.find((q) => marked.includes(q.key) && !turns(q));
  if (off) {
    const k = `[[${off.k}]]`;
    return { bad: off.key, msg: { '+': `אחרי חיבור ${k} שתי הנקודות זזות יחד ימינה, והסדר נשאר`, '-': `אחרי חיסור ${k} שתי הנקודות זזות יחד שמאלה, והסדר נשאר`, '×': `אחרי כפל ב-${k} הגדול מבין השניים נשאר הגדול`, '÷': `אחרי חילוק ב-${k} הגדול מבין השניים נשאר הגדול` }[off.op] };
  }
  const miss = it.five.find((q) => turns(q) && !marked.includes(q.key));
  if (!miss) return { ok: true };
  return { bad: null, msg: `חסר עוד סימון. בדקו את [[${opText(miss)}]]: במקום [[${it.a}, ${it.b}]] מקבלים [[${num(run(miss, it.a))}, ${num(run(miss, it.b))}]]` };
}
export const solved2 = (it) => `הופכות את הסימן: ${it.five.filter(turns).map((q) => q.text).join(', ')}`;
