/* "זה פתרון?" (qtypes ineq-2-2-a), chapter "2. ציר מספרים". An inequality a + bx rel c and five numbers (one is a half): mark
   every number that solves it, by substituting. NEG (b −1, −2, −4, written 5 - 2x >= 1) 2 : POS (b 2, 4, written 2x + 5 < 9) 1,
   all four signs evenly. v = the number where both sides are equal; the numbers are v, v ± 0.5, two on one side and one on
   the other (Fable: which side has two is drawn, 50 / 50). Always 1–4 solutions.
   Pure logic, no React. Tests: ./is-solution.test.mjs */
import { ri, pick, bag, deckOf, withFixed, holdsOp, relStr, FLIP, num } from './iq-kit.js';

export const TEXT = { title: 'זה פתרון?', label: 'אילו מספרים הם פתרון?', ask: 'הציבו כל מספר במקום [[x]], וסמנו את כל הפתרונות' };
export const OPS = ['<', '<=', '>', '>='];
const KINDS = ['NEG', 'POS'].flatMap((k) => OPS.map((o) => `${k} ${o}`));

const REL = { '<': 'lt', '<=': 'le', '>': 'gt', '>=': 'ge' };
function build(key, a, b, v, op, xs) {
  const c = a + b * v;
  const bx = Math.abs(b) === 1 ? 'x' : `${Math.abs(b)}x`;
  const it = { key, a, b, c, v, op, xs, text: b < 0 ? `${a} - ${bx} ${op} ${num(c)}` : `${bx} + ${a} ${op} ${num(c)}` };
  it.sols = xs.filter((x) => holdsOp(a + b * x, op, c));
  it.final = relStr(REL[b < 0 ? FLIP[op] : op], v);
  it.sig = `${it.text}|${xs.join()}`;
  return it;
}
export function make(r = Math.random, kind = 'NEG >=', key = 'z1') {
  const [side, op] = kind.split(' ');
  for (;;) {
    const a = ri(r, 1, 9), b = pick(r, side === 'NEG' ? [-1, -2, -4] : [2, 4]), v = ri(r, -4, 5);
    if (Math.abs(a + b * v) > 25) continue;
    const s = r() < 0.5 ? 1 : -1;               // the side with two numbers
    const xs = [v + s * ri(r, 3, 5), v + s * ri(r, 1, 2), v, v - s * ri(r, 2, 4), v + (r() < 0.5 ? 0.5 : -0.5)].sort((p, q) => p - q);
    return build(key, a, b, v, op, xs);
  }
}
export const FIXED = [(key) => build(key, 5, -2, 2, '>=', [-3, 0, 2, 2.5, 4])];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, [2, 2, 2, 2, 1, 1, 1, 1]), make, 'z'), FIXED);

export const valueAt = (it, x) => it.a + it.b * x;
/** marked: ascending numbers → { ok } | { msg, bad? } (one thing at a time) */
export function check(it, marked) {
  const extra = marked.filter((x) => !it.sols.includes(x)), miss = it.sols.filter((x) => !marked.includes(x));
  if (extra.length) {
    const x = extra[0], y = num(valueAt(it, x));
    return { bad: x, msg: `כאשר [[x = ${num(x)}]] אגף שמאל שווה [[${y}]], ו-[[${y} ${it.op} ${num(it.c)}]] לא נכון` };
  }
  if (!miss.length) return { ok: true };
  if (miss.length === 1 && miss[0] === it.v) return { msg: `בדקו גם את המקרה של שוויון: הסימן [[${it.op}]] כולל אותו` };
  return { msg: 'יש עוד פתרונות: הציבו גם את המספרים שלא סימנתם' };
}
export const solved = (it) => (it.sols.length === 1 ? `הפתרון היחיד ברשימה: [[${num(it.sols[0])}]]` : `הפתרונות ברשימה: [[${it.sols.map(num).join(', ')}]]`);
export const lesson = (it) => `לאי-שוויון יש הרבה פתרונות, וברשימה היו רק חלק מהם. הפתרון כולו: [[${it.final}]]`;
