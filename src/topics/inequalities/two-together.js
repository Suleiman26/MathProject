/* "התחום המשותף" (qtypes ineq-3-1-a), chapter "3. מערכת אי-שוויונות" (plan-tapline.md T2 + Fable review). Two inequalities with
   "וגם", typed; one of them (either place) has a negative number before x. BOTHUP 2 : BOTHDOWN 2 : INTERVAL 1 : EMPTY 1, so every
   option of the last step is right on some cards. The boundaries are whole, −9…9 and at least 2 apart: there is always a whole
   number between them, the witness of the last step's messages. Steps: the two boundary numbers → the sign of each (relOpts)
   → the common part (each ray, the interval between, no solution). His card is dealt once among the first 8.
   Pure logic, no React. Tests: ./two-together.test.mjs */
import { ri, pick, shuffle, bag, deckOf, withFixed, relOpts, relStr, dblStr, holds, holdsOp, isClosed, isLeft, boxes, subMsg, num } from './iq-kit.js';
import { nz, WHOLES } from '../equations-advanced/more-kit.js';
import { poly, term } from '../new/core.js';
import { relAfter, signWrong, signWhy } from './iq-sign.js';

export const TEXT = {
  title: 'התחום המשותף', names: ['אי-שוויון 1', 'אי-שוויון 2'], and: 'וגם',
  label1: '1. הקצוות', ask1: 'פתרו כל אי-שוויון לבד. איזה מספר נמצא בקצה של כל פתרון?',
  labels: ['2. הסימן באי-שוויון 1', '3. הסימן באי-שוויון 2'], askS: 'מה הפתרון של [[%]]?',
  label4: '4. התחום המשותף', ask4: 'אילו מספרים מקיימים את שני האי-שוויונות?', none: 'אין פתרון',
  lesson: '״וגם״ אומר: רק מספרים שמקיימים את שני האי-שוויונות',
};
export const rows1 = TEXT.names.map((name) => ({ name }));

/** one inequality ax + b op c with the boundary n */
function part(a, b, op, n) {
  const c = a * n + b, left = a > 0 ? poly([a, b]) : b === 0 ? term(a, 'x') : `${num(b)} - ${term(-a, 'x')}`;
  return { a, b, op, n, c, neg: a < 0, left, text: `${left} ${op} ${num(c)}`, rel: relAfter(op, a < 0) };
}
/** p, q = [a, b, op, n]; order = the places of the four options */
export function build(key, p, q, order = [0, 1, 2]) {
  const P = [part(...p), part(...q)], [lo, hi] = P[0].n < P[1].n ? P : [P[1], P[0]];
  const up = P.map((x) => !isLeft(x.rel));
  const kind = up[0] && up[1] ? 'BOTHUP' : !up[0] && !up[1] ? 'BOTHDOWN' : isLeft(lo.rel) ? 'EMPTY' : 'INTERVAL';
  const opts = [
    { key: '1', text: `[[${relStr(P[0].rel, P[0].n)}]]` }, { key: '2', text: `[[${relStr(P[1].rel, P[1].n)}]]` },
    { key: 'int', text: `[[${dblStr(lo.n, isClosed(lo.rel), isClosed(hi.rel), hi.n)}]]` },
  ];
  const right4 = { BOTHUP: P[0] === hi ? '1' : '2', BOTHDOWN: P[0] === lo ? '1' : '2', INTERVAL: 'int', EMPTY: 'none' }[kind];
  return { key, kind, P, lo, hi, right4, opts4: [...order.map((i) => opts[i]), { key: 'none', text: TEXT.none }], sig: P.map((x) => x.text).join('|') };
}
const OPS = { up: ['>', '>='], down: ['<', '<='] }, TURN = { up: 'down', down: 'up' };
export function make(r = Math.random, kind = 'BOTHUP', key = 't1') {
  for (;;) {
    const n1 = ri(r, -9, 7), n2 = ri(r, n1 + 2, Math.min(9, n1 + 7)), low = r() < 0.5;      // low: the smaller boundary comes first
    const dirs = { BOTHUP: ['up', 'up'], BOTHDOWN: ['down', 'down'], INTERVAL: ['up', 'down'], EMPTY: ['down', 'up'] }[kind];
    const ends = low ? [[n1, dirs[0]], [n2, dirs[1]]] : [[n2, dirs[1]], [n1, dirs[0]]], negAt = r() < 0.5 ? 0 : 1;
    const ps = ends.map(([n, d], i) => {
      const neg = i === negAt, a = neg ? -ri(r, 1, 4) : ri(r, 2, 5), b = neg ? (r() < 0.4 ? 0 : ri(r, 1, 9)) : nz(r, -9, 9);
      return [a, b, pick(r, OPS[neg ? TURN[d] : d]), n];
    });
    if (ps.some(([a, b, , n]) => Math.abs(a * n + b) > 40)) continue;
    return build(key, ps[0], ps[1], shuffle(r, [0, 1, 2]));
  }
}
export const FIXED = [(key) => build(key, [2, -1, '>', 2], [-1, 0, '<', 5], [0, 2, 1])];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['BOTHUP', 'BOTHDOWN', 'INTERVAL', 'EMPTY'], [2, 2, 1, 1]), make, 't'), FIXED);

/* step 1 */
export function msg1(it, i, v) {
  const p = it.P[i];
  if (!Number.isInteger(v)) return WHOLES;
  return subMsg(v, p.a * v + p.b, p.c, `הביטוי [[${p.left}]]`);
}
export const check1 = (it, vals) => boxes(it.P.map((p) => p.n), vals, (i, v) => msg1(it, i, v), ['קצה של אי-שוויון 1', 'קצה של אי-שוויון 2']);
export const solved1 = (it) => `הקצה הראשון [[${num(it.P[0].n)}]], והשני [[${num(it.P[1].n)}]]`;
/* steps 2, 3 */
export const askS = (it, i) => TEXT.askS.replace('%', it.P[i].text);
export const optsS = (it, i) => relOpts(it.P[i].n);
export const wrongS = (it, i, said) => signWrong(it.P[i], said);
export const whyS = (it, i) => signWhy(it.P[i]);
/* step 4 */
export const both = (it, x) => it.P.filter((p) => holds(p.rel, p.n, x)).length;
export const inOpt = (it, key, x) => (key === 'none' ? false : key === 'int'
  ? holdsOp(it.lo.n, isClosed(it.lo.rel) ? '<=' : '<', x) && holdsOp(x, isClosed(it.hi.rel) ? '<=' : '<', it.hi.n)
  : holds(it.P[key - 1].rel, it.P[key - 1].n, x));
export function wrong4(it, said) {
  const xs = [Math.floor((it.lo.n + it.hi.n) / 2), it.hi.n + 2, it.lo.n - 2];     // never a boundary: at least 2 apart
  const ray = it.right4 === '1' || it.right4 === '2';
  if (said === 'none' || (said === 'int' && ray)) {
    const x = xs.find((t) => both(it, t) === 2 && !inOpt(it, said, t));
    return `[[${num(x)}]] מקיים את שני האי-שוויונות, והוא לא בתשובה שבחרתם`;
  }
  const x = xs.find((t) => inOpt(it, said, t) && both(it, t) < 2);
  return both(it, x) ? `[[${num(x)}]] נמצא בתשובה שבחרתם, אבל הוא מקיים רק אי-שוויון אחד מהשניים` : `[[${num(x)}]] נמצא בתשובה שבחרתם, אבל הוא לא מקיים אף אחד מהאי-שוויונות`;
}
export function why4(it) {
  const a = `[[${num(it.lo.n)}]]`, b = `[[${num(it.hi.n)}]]`;
  return {
    BOTHUP: `כל מספר שגדול מהמספר ${b} גדול גם מהמספר ${a}`, BOTHDOWN: `כל מספר שקטן מהמספר ${a} קטן גם מהמספר ${b}`,
    INTERVAL: `רק מספרים בין ${a} לבין ${b} מקיימים את שני האי-שוויונות`, EMPTY: `אין מספר שגם קטן מהמספר ${a} וגם גדול מהמספר ${b}`,
  }[it.kind];
}
