/* "כמה פתרונות יש?" (qtypes qs-3-1-e, chip "בלי לפתור"), chapter "3. בידוד x²" (batch S3; plan-sort-ideas.md + Fable's review).
   Six equations with x^2 and a number, three boxes: two solutions, one, none. Every card is x^2 = n in disguise, n = k², 0
   or -k² (k = 1..9), in one of these forms (c, d: other numbers):
     bare  x^2 = n         plus  x^2 + c = c + n      minus  x^2 - c = n - c      flip  c - x^2 = c - n
     coef  ax^2 + an = 0   (a = 1..4)                  neg    -x^2 = -n
   So the sign of the number on the right, a plus or a minus on the left and "= 0" say nothing: x^2 - 20 = -11 has two solutions,
   5 - x^2 = 9 has none (the test prints the rates). The live qs-3-1-a isolates ONE equation in the equation tool and then asks
   how many; here nothing is written down and six are compared.
   A reason stops at the isolated line and asks back; it never says how many (Fable). Pure logic, no React.
   Tests: node --test src/topics/quadratic-solver/types/no-solving.test.mjs */
import { num, ri, pick, shuffle } from './qs-kit.js';
import { signed, term } from '../../new/core.js';
import { roundOf, matchDeck } from '../../equations-advanced/match-kit.js';
import { MATCH_NOTE } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'כמה פתרונות יש?',
  label: 'מיון המשוואות',
  ask: 'כמה פתרונות יש לכל משוואה? מיינו בלי לפתור עד הסוף',
  hint: MATCH_NOTE,
  lesson: 'קודם מבודדים. אם [[x^2]] שווה למספר חיובי יש שני פתרונות, אם הוא שווה [[0]] יש פתרון אחד, ואם הוא שווה למספר שלילי אין פתרון',
};
export const BOXES = [{ id: 'two', title: 'שני פתרונות' }, { id: 'one', title: 'פתרון אחד' }, { id: 'none', title: 'אין פתרון' }];
export const FORMS = ['bare', 'plus', 'minus', 'flip', 'coef', 'neg'];

/** a card: x^2 = n written in a form; c = the extra number, a = the coefficient */
export function card(form, n, { c = 0, a = 1 } = {}) {
  const math = {
    bare: `x^2 = ${num(n)}`,
    plus: `x^2 + ${c} = ${num(c + n)}`,
    minus: `x^2 - ${c} = ${num(n - c)}`,
    flip: `${c} - x^2 = ${num(c - n)}`,
    coef: n ? `${term(a, 'x^2')} ${signed(-a * n)} = 0` : `${term(a, 'x^2')} = 0`,
    neg: `-x^2 = ${num(-n)}`,
  }[form];
  const k = Math.sqrt(Math.abs(n)), done = form === 'bare';
  const note = !done ? `[[x^2 = ${num(n)}]]` : n > 0 ? `[[${k}]] וגם [[-${k}]]` : n === 0 ? '[[x = 0]]' : 'ריבוע אף פעם לא שלילי';
  return { box: n > 0 ? 'two' : n === 0 ? 'one' : 'none', form, n, math, note };
}
/** the forms a box may use (0 = -0: no "-x^2 = 0") */
const USE = { two: FORMS, one: ['plus', 'minus', 'flip', 'coef'], none: FORMS };
const WEIGHT = { bare: 1, plus: 2, minus: 2, flip: 2, coef: 2, neg: 1 };
function draw(r, box, taken) {
  const bagged = USE[box].filter((f) => !taken.includes(f)).flatMap((f) => Array(WEIGHT[f]).fill(f)), form = pick(r, bagged);
  const k = ri(r, 1, form === 'coef' ? 5 : 9), n = box === 'one' ? 0 : box === 'two' ? k * k : -k * k;
  for (;;) {
    const c = ri(r, 1, form === 'flip' && n > 0 ? 90 : 30), a = n ? ri(r, 1, 4) : ri(r, 2, 9);
    // not = 0 again (that is the form coef), not a number that repeats the square
    if (['plus', 'minus', 'flip'].includes(form) && (c + n === 0 || c === n)) continue;
    return card(form, n, { c, a });
  }
}
/** cards per box: a box may stay empty (about 1 round in 5) */
const SPLITS = [[2, 2, 2], [2, 2, 2], [2, 2, 2], [3, 1, 2], [2, 1, 3], [1, 2, 3], [3, 2, 1], [3, 1, 2], [2, 1, 3], [3, 0, 3], [2, 0, 4], [4, 0, 2]];
/** looks that must never sort a whole round (only possible with no "one solution" card) */
const LOOKS = [(t) => !/\+/.test(t), (t) => t.match(/(?<!\^)\d+/g).some((v) => +v && Number.isInteger(Math.sqrt(+v)))];
const negRight = (c) => /= -/.test(c.math);
export function make(r = Math.random) {
  for (;;) {
    const split = pick(r, SPLITS);
    const cards = BOXES.flatMap(({ id }, b) => { const out = []; while (out.length < split[b]) out.push(draw(r, id, out.map((c) => c.form))); return out; });
    if (new Set(cards.map((c) => c.math)).size < 6) continue;
    // in every round "a minus on the right = none" and "a plus number on the right = two" fail at least once
    if (!cards.some((c) => negRight(c) && c.box !== 'none') || !cards.some((c) => c.box === 'none' && !negRight(c))) continue;
    if (LOOKS.some((f) => cards.every((c) => c.box === (f(c.math) ? 'two' : 'none')))) continue;
    return roundOf(r, {}, cards);
  }
}
/** Sulaiman's six */
export const FIRST = [roundOf(null, {}, [card('bare', 9), card('coef', 0, { a: 3 }), card('bare', -4), card('coef', 4, { a: 2 }), card('coef', -1), { ...card('bare', 0) }])];

const ASK = {
  two: (c) => `חפשו מספרים שהריבוע שלהם [[${c.n}]], גם בין המספרים השליליים`,
  one: () => 'חפשו מספרים שהריבוע שלהם [[0]]',
  none: () => 'חשבו: האם ריבוע של מספר יכול להיות שלילי?',
};
export const why = (c) => (c.form === 'bare' ? ASK[c.box](c) : `אחרי שמבודדים מקבלים [[x^2 = ${num(c.n)}]]\n${ASK[c.box](c)}`);
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
export const makeDeck = (r = Math.random) => matchDeck(FIRST, make, r);
