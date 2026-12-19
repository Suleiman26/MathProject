/* "מצאו את המספר שבאגף ימין" (qtypes ea-7-2-b), chapter "6 — הכל יחד", unit "מכנה x"; UI ./MissingC.jsx.
   {(x + a)^2|x} = c and one solution x1 is given: step 1 c (substitute x1), step 2 the quadratic
   x^2 + (2a − c)x + a^2 = 0 (Slots, signed boxes), step 3 the other solution x2.
   c = (x1 + a)^2 / x1 is whole iff x1 divides a^2; x2 = a^2 / x1 (product of the roots).
   Cards: |a| ∈ 2..6, x1 | a^2, x1 ≠ ±a (a double root), |c| ≤ 60, |x2| ≤ 36, and (Fable 2026-12-19, MUST) x1 ≠ ±1 and
   x2 ∉ {c, a^2}: there the second solution is a number already typed (box ב = a^2, or c). 46 cards (23 with x1 > 0).
   x1 · x2 = a^2 > 0, so x2 is never ±(2a − c) (the coefficient printed in step 2's solved line), never x1, never ±a.
   c ≠ 0 and x2 ≠ 0 always: nothing is rejected here (the contrast to ea-7-2-a).
   Bag: x1 > 0 3 : x1 < 0 1; the x1 = ±a^2 cards (x2 = ±1) are drawn half as often (blind "1" in step 3: 39% → about 27%). Sulaiman's own card a = 3, x1 = 1 (c = 16, x2 = 9) is dealt once among the first 8 (there
   x2 = a^2: his card is kept as it is, only the deck avoids it).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/missing-c.test.mjs */
import { num, poly, factor, term } from '../new/core.js';
import { pick, bag, deckOf, withFixed, plus, noStop, sqStr, MOVE_SIGN, subMsg, valAt } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'מצאו את המספר שבאגף ימין',
  label1: '1. מציבים', label2: '2. המשוואה הריבועית', label3: '3. הפתרון השני',
  line2: 'מציבים את [[c]], כופלים ב-[[x]] ומעבירים הכול לאגף שמאל:',
  mid: 'האיבר האמצעי הוא פעמיים המכפלה של שני האיברים שבסוגריים',
  free: 'המספר החופשי הוא המספר שבסוגריים בריבוע',
  given: (x1) => `אחד הפתרונות הוא [[x = ${x1}]]`, ask: 'מצאו את [[c]] ואת הפתרון השני',
};

/** every card of the deck: [a, x1] */
export const CARDS = (() => {
  const out = [];
  for (let a = -6; a <= 6; a++) {
    if (Math.abs(a) < 2) continue;
    for (let x1 = -36; x1 <= 36; x1++) {
      if (!x1 || (a * a) % x1 || x1 === a || x1 === -a || Math.abs(x1) === 1) continue;
      const c = (x1 + a) ** 2 / x1, x2 = (a * a) / x1;
      if (Math.abs(c) > 60 || Math.abs(x2) > 36 || x2 === c || x2 === a * a) continue;
      out.push([a, x1]);
    }
  }
  return out;
})();

function build(a, x1, key) {
  const c = (x1 + a) ** 2 / x1, x2 = (a * a) / x1, A = 2 * a - c, B = a * a;
  return {
    key, a, x1, c, x2, A, B, sig: `${a}|${x1}`, kind: x1 > 0 ? 'POS' : 'NEG',
    eq: `{${sqStr(a)}|x} = c`,
    quad: poly([1, A, B]),
  };
}
export function make(r = Math.random, kind = 'POS', key = 'c1') {
  const pool = CARDS.filter(([, v]) => (kind === 'POS' ? v > 0 : v < 0));
  let [a, x1] = pick(r, pool);
  if (Math.abs(x1) === a * a && r() < 0.5) [a, x1] = pick(r, pool); // x2 = ±1 half as often (blind "1" in step 3)
  return build(a, x1, key);
}
export const FIXED = [(key) => build(3, 1, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['POS', 'NEG'], [3, 1]), make, 'c'), FIXED); }

const near = (u, v) => Math.abs(u - v) < 1e-9;

/* step 1: c */
export function msg1(it, v) {
  const { a, x1, c } = it;
  if (!near(v, c)) {
    if (x1 !== 1 && near(v, (x1 + a) ** 2)) return `זה המונה בלבד: מחלקים אותו ב-[[x]], כלומר ב-[[${num(x1)}]]`;
    if (near(v, x1 * x1 + a * a) || near(v, (x1 * x1 + a * a) / x1)) return 'קודם מחברים בתוך הסוגריים ואז מעלים בריבוע';
    if (x1 < 0 && near(v, -c)) return 'שימו לב לסימן: מחלקים במספר שלילי';
  }
  return `מציבים [[x = ${num(x1)}]] בכל מקום שיש [[x]], ומחשבים`;
}
export const check1 = (it, vals) => noStop(checkBoxes([it.c], plus(vals), (i, v) => msg1(it, v), ['מספר c']));
export const solved1 = (it) => `[[c = ${num(it.c)}]]`;

/* step 2: x^2 + אx + ב = 0 */
export const PARTS2 = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
export function msgs2(it, va, vb) {
  const { a, c, A, B } = it;
  const out = [];
  const add = (t) => { if (t && !out.includes(t)) out.push(t); };
  const gen = `פתחו את [[${sqStr(a)}]] והעבירו את [[${term(c, 'x')}]] לאגף שמאל`;
  if (va !== A) {
    if (va === 2 * a) add(`גם [[${num(c)}]] נכפל ב-[[x]]: באגף ימין [[${term(c, 'x')}]]`);
    else if (va === 2 * a + c) add(MOVE_SIGN);
    else if (va === a - c) add(TEXT.mid);
    else add(gen);
  }
  if (vb !== B) {
    if (vb === a * a - c) add(`את [[${num(c)}]] כופלים ב-[[x]]: הוא לא מספר חופשי`);
    else if (vb === 2 * a) add(TEXT.free);
    else add(gen);
  }
  return out;
}
export function check2(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes([it.A, it.B], vs, () => '', ['תיבה א', 'תיבה ב']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [va, vb] = vs.map(readNum);
  return { ok: res.ok, msgs: msgs2(it, va, vb) };
}
export const solved2 = (it) => `[[${it.quad} = 0]]`;

/* step 3: the other solution */
export const Q = (it, x) => valAt([1, it.A, it.B], x);
export function msg3(it, v) {
  if (!Number.isInteger(v)) return 'מחפשים מספר שלם';
  if (v === it.x1) return `[[x = ${num(it.x1)}]] כבר נתון: מחפשים את הפתרון השני`;
  if (v === 0) return '[[x = 0]] מאפס את המכנה, והוא לא פתרון';
  return subMsg(v, Q(it, v), 0, `הביטוי [[${it.quad}]]`);
}
export const check3 = (it, vals) => noStop(checkBoxes([it.x2], plus(vals), (i, v) => msg3(it, v), ['פתרון השני']));
export const solved3 = (it) => `[[x = ${num(it.x2)}]]`;

export function lesson(it) {
  const f = `${factor(-it.x1)}${factor(-it.x2)}`;
  return `מציבים ומקבלים [[c = ${num(it.c)}]], ואז [[${it.quad} = ${f}]], ולכן הפתרון השני הוא [[x = ${num(it.x2)}]]`;
}
