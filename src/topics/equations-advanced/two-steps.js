/* "שני צעדים" (qtypes ea-4-2-d), chapter "4 — לינארית עם מכנה", unit "ביטוי במונה"; UI ./TwoSteps.jsx.
   {ax + b|d} = c, x whole, 1..12 either sign. Step 1 which first step is handy: divide every term of the numerator, or
   multiply both sides (./MethodStep.jsx: multiplying also works on a DIV card, so it gets a note and is not counted, Fable
   2026-12-21; dividing on a MUL card is a real error). Step 2 that step, step 3 x.
   Kinds (bag DIV 1 : MUL 1):
     DIV {dx + db|d} = c   d 2..6, b ±1..6: dividing takes two steps, multiplying three;
     MUL {ax + b|d} = c    d does not divide a (2..7); d divides b in 1/3 of them (a trap); the fraction cannot be reduced.
   Typed boxes, not EqBox: the tool refuses to split a fraction term by term (plan §1).
   His own card {2x + 6|2} = 7 is dealt once among the first 8. Shortcut (test): first tap blind 50%; "always multiply
   first" is never a counted error (that is the rule above), it only gets the note on half the cards.
   Pure logic. Tests: node --test src/topics/equations-advanced/two-steps.test.mjs */
import { num, poly, term } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, gcd, slotBoxes, oneX, subMsg, sumQ } from './more-kit.js';

export const TEXT = {
  title: 'שני צעדים או שלושה?', head: 'פתרו את המשוואה',
  label1: '1. בוחרים דרך', ask1: 'מה הצעד הנוח כאן?', label2: '2. הצעד הראשון', label3: '3. הפתרון',
  sign: 'הסימן של המספר נשאר', whole: 'הפתרון כאן הוא מספר שלם',
};
export const KINDS = ['DIV', 'MUL'];

function build(kind, a, b, d, c, key) {
  return {
    key, kind, a, b, d, c, x: (c * d - b) / a, ans2: kind === 'DIV' ? b / d : c * d, sig: `${a}|${b}|${d}|${c}`,
    ax: term(a, 'x'), eq: `{${poly([a, b])}|${d}} = ${num(c)}`,
    parts2: kind === 'DIV' ? ['x + ', 'א', ` = ${num(c)}`] : [`${poly([a, b])} = `, 'א'],
    line: kind === 'DIV' ? `${poly([1, b / d])} = ${num(c)}` : `${poly([a, b])} = ${num(c * d)}`,
  };
}
export function make(r = Math.random, kind = 'DIV|-', key = 't1') {
  const [k, trap] = kind.split('|');
  for (let t = 0; t < 3000; t++) {
    const d = ri(r, 2, 6), c = nz(r, -12, 12);
    let a, b;
    if (k === 'DIV') { a = d; b = d * nz(r, -6, 6); } else {
      a = ri(r, 2, 7); b = nz(r, -12, 12);
      if (a % d === 0 || (b % d === 0) !== (trap === 'trap') || gcd(gcd(a, b), d) > 1) continue;
    }
    const x = (c * d - b) / a;
    if (!Number.isInteger(x) || x === 0 || Math.abs(x) > 12) continue;
    return build(k, a, b, d, c, key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build('DIV', 2, 6, 2, 7, key)];
export function makeDeck(r = Math.random) {
  const nk = bag(r, KINDS), nt = bag(r, ['trap', 'no'], [1, 2]);
  return withFixed(r, deckOf(r, () => { const k = nk(); return `${k}|${k === 'MUL' ? nt() : '-'}`; }, make, 't'), FIXED);
}

/* step 1 */
export const ways1 = (it) => [{ key: 'DIV', text: `לחלק כל איבר במונה ב-[[${it.d}]]` }, { key: 'MUL', text: `לכפול את שני האגפים ב-[[${it.d}]]` }];
export function verdict1(it, way) {
  if (it.kind === 'DIV') {
    return way === 'DIV' ? { best: `שני האיברים במונה מתחלקים ב-[[${it.d}]], ולכן מספיקים שני צעדים` }
      : { also: `גם כך מגיעים לפתרון, אבל בשלושה צעדים. כאן שני האיברים במונה מתחלקים ב-[[${it.d}]]` };
  }
  const why = `[[${it.ax}]] לא מתחלק ב-[[${it.d}]] בלי שבר`;
  return way === 'MUL' ? { best: `${why}, ולכן נוח לכפול` } : { no: why };
}
/* step 2: DIV x + א = c, MUL ax + b = א */
export const line2 = (it) => (it.kind === 'DIV' ? `מחלקים כל איבר במונה ב-[[${it.d}]]:` : `כופלים את שני האגפים ב-[[${it.d}]]:`);
export function msg2(it, v) {
  if (it.kind === 'MUL') return v === it.c ? `גם את אגף ימין כופלים ב-[[${it.d}]]` : `כופלים את [[${num(it.c)}]] ב-[[${it.d}]]`;
  if (v === -it.ans2) return TEXT.sign;
  return v === it.b ? `גם את [[${num(it.b)}]] מחלקים ב-[[${it.d}]]` : `מחלקים את [[${num(it.b)}]] ב-[[${it.d}]]`;
}
export const check2 = (it, vals) => slotBoxes([it.ans2], vals, ([v]) => [msg2(it, v)]);
export const solved2 = (it) => `[[${it.line}]]`;
/* step 3: the value of the card's own fraction */
export const leftAt = (it, v) => sumQ([[it.a * v + it.b, it.d]]);
export const check3 = (it, vals) => oneX(it.x, vals, (v) => (Number.isInteger(v) ? subMsg(v, leftAt(it, v), it.c) : TEXT.whole));
export const solved3 = (it) => `[[x = ${num(it.x)}]]`;
export const lesson = (it) => (it.kind === 'DIV'
  ? `מחלקים כל איבר ב-[[${it.d}]] ומקבלים [[${it.line}]], ואז ${solved3(it)}, שני צעדים במקום שלושה`
  : `[[${it.ax}]] לא מתחלק ב-[[${it.d}]] בלי שבר, ולכן כופלים ומקבלים [[${it.line}]], ומכאן ${solved3(it)}`);
