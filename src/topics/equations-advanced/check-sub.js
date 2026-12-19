/* "בדיקה בהצבה" (qtypes ea-1-1-c), chapter "1 — חוק הפילוג המורחב", group "תרגול". A product (x + a)(x + b) or
   (px + a)(x + b) and an expansion of it, right in exactly half the cards. Step 1 (num): put x = x0 in both, type the
   two values. Step 2 (choice): the expansion is נכונה / שגויה. Wrong expansions are real mistakes (constant sign
   flipped; middle term a − b; middle term missing; on px-cards the middle term only p·b), and every wrong card has
   E(x0) ≠ P(x0), so the check always decides. x0 ∈ {2, 3, −1, −2} (negative in 1/4), never zeroes a factor.
   Pure logic, no React. UI: ./CheckSub.jsx. Tests: node --test src/topics/equations-advanced/check-sub.test.mjs */
import { sum, num, poly } from '../new/core.js';
import { ri, nz, pick, wpick, bag, deckOf, mulPoly, valAt, par } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';

export const TEXT = { title: 'בדיקה בהצבה', ask1: 'האם השוויון נכון?', label1: '1. מציבים בשני הביטויים', label2: '2. מה מסיקים?', ask2: 'הפתיחה…' };
/* one round of 14: 7 right (3 plain, 2 with a = −b, 2 px-cards), 7 wrong (5 plain, 2 px-cards) */
const KINDS = ['r1', 'r0', 'rp', 'w1', 'wp'];
const WEIGHTS = [3, 2, 2, 5, 2];
const X0 = [[2, 3], [3, 3], [-1, 1], [-2, 1]];

const prodText = (p, a, b) => `(${sum([[p, 'x'], [a, '']])})(${sum([[1, 'x'], [b, '']])})`;

export function make(r = Math.random, kind = 'r1', key = 'c1') {
  for (let t = 0; t < 500; t++) {
    const p = kind === 'rp' || kind === 'wp' ? ri(r, 2, 3) : 1;
    const a = nz(r, -9, 9);
    const b = kind === 'r0' ? -a : nz(r, -9, 9, p === 1 ? [-a] : []);
    const x0 = wpick(r, X0);
    const P1 = p * x0 + a, P2 = x0 + b;
    if (P1 === 0 || P2 === 0) continue;
    const truth = mulPoly([p, a], [1, b]); // [p, pb + a, ab]
    let shown = truth.slice(), mistake = null;
    if (kind[0] === 'w') {
      mistake = p === 1 ? pick(r, ['const', 'diff', 'miss']) : pick(r, ['const', 'onlypb', 'miss']);
      if (mistake === 'const') shown = [p, truth[1], -truth[2]];
      if (mistake === 'diff') shown = [p, a - b, truth[2]];
      if (mistake === 'onlypb') shown = [p, p * b, truth[2]];
      if (mistake === 'miss') shown = [p, 0, truth[2]];
      if (shown.every((v, i) => v === truth[i])) continue;
      if (valAt(shown, x0) === valAt(truth, x0)) continue;
    }
    const P = P1 * P2, E = valAt(shown, x0);
    return {
      key, kind, p, a, b, x0, truth, shown, mistake, right: kind[0] === 'r', P1, P2, P, E,
      prod: prodText(p, a, b), exp: poly(shown), good: poly(truth),
      sig: `${p}|${a}|${b}`,
    };
  }
  throw new Error('check-sub: no card');
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, KINDS, WEIGHTS), make, 'c'); }

export const head = (it) => `האם [[${it.prod} = ${it.exp}]]?`;
export const put = (it) => `הציבו [[x = ${num(it.x0)}]] בשני הביטויים`;
export const rows = [{ name: 'במכפלה' }, { name: 'בפתיחה' }];
const NAMES = ['מכפלה', 'פתיחה'];

const x0s = (it) => par(it.x0);
/** the two brackets with x0 put in: "2 + 3" / "2 * (-2) + 3" */
export const brackets = (it) => [
  `${it.p === 1 ? num(it.x0) : `${it.p} * ${x0s(it)}`} ${it.a < 0 ? '-' : '+'} ${Math.abs(it.a)}`,
  `${num(it.x0)} ${it.b < 0 ? '-' : '+'} ${Math.abs(it.b)}`,
];
/** each term of the shown expansion at x0: [p·x0², m·x0, c] (zeros left out by sum) */
export const termVals = (it) => [it.shown[0] * it.x0 * it.x0, it.shown[1] * it.x0, it.shown[2]];
/** the value typed when (−2)² is taken as −4 */
export const sqSlip = (it) => it.E - 2 * it.shown[0] * it.x0 * it.x0;

export function msgFor(it, i, v) {
  if (i === 0) { const [b1, b2] = brackets(it); return `חשבו כל סוגריים לבד: [[${b1}]] וגם [[${b2}]], ואז כפלו`; }
  if (it.x0 < 0 && v === sqSlip(it)) return `[[(${num(it.x0)})^2 = ${it.x0 * it.x0}]]: ריבוע של מספר שלילי הוא חיובי`;
  return `הציבו [[x = ${num(it.x0)}]] בכל איבר של [[${it.exp}]], ואז חשבו`;
}
export const check = (it, vals) => checkBoxes([it.P, it.E], vals, (i, v) => msgFor(it, i, v), NAMES);
export const solvedLines = (it) => [
  `במכפלה: [[${num(it.P1)} * ${par(it.P2)} = ${num(it.P)}]]`,
  `בפתיחה: [[${sum(termVals(it).map((v) => [v, '']))} = ${num(it.E)}]]`,
];
export const OPTS = [{ key: 'yes', text: 'נכונה' }, { key: 'no', text: 'שגויה' }];
export const rightKey = (it) => (it.right ? 'yes' : 'no');
export const wrong2 = (it) => (it.right
  ? 'יצא אותו מספר בשני הביטויים, ולא נמצאה טעות'
  : `יצאו מספרים שונים, [[${num(it.P)} != ${num(it.E)}]], ולכן הפתיחה שגויה`);
export const why2 = (it) => (it.right
  ? 'יצא אותו מספר בשני הביטויים'
  : `יצאו מספרים שונים, [[${num(it.P)} != ${num(it.E)}]], ולכן הפתיחה שגויה`);
export const lesson = (it) => (it.right
  ? 'הפתיחה נכונה. שימו לב: הצבה אחת יכולה לגלות טעות, אבל לא להוכיח שאין טעות'
  : `הפתיחה הנכונה: [[${it.prod} = ${it.good}]]`);
