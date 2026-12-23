/* qtype qd-6-1-g "זוויות הדלתון כביטויים": ∢T, ∢B and ∢R of a kite are expressions in x and ∢L is only a "?": the student has to know that
   it equals ∢R → the equation of the sum 360, x, and then ∢T and ∢L. */
import { kite, withAngles, checkNums, deck, sumLine, noAngle, draw, angId } from './qd-kit.js';
import { readable } from './kite-head.js';
import { layout } from '../../../components/geo/geo-core.js';
import { lin, cell, specs, veilOf, heightFor, grid, calm, fromExpr } from './eq-kit.js';

export const TEXT = {
  title: 'זוויות הדלתון כביטויים', label1: '1. בונים משוואה ופותרים', label2: '2. שתי הזוויות',
  lesson: 'שתי זוויות הצד של הדלתון (בין הצלעות הלא\u2011שוות) שוות, ולכן הביטוי של זווית הצד נכנס לסכום [[360°]] פעמיים',
};
/** the three places: the expression, then the angle */
export const cellsOf = ({ a, p, b, c, q, x }) => ({ T: cell(lin(a, p), `${a * x + p}°`), B: cell(lin(b), `${b * x}°`), R: cell(lin(c, q), `${c * x + q}°`) });
export const figOf = (y) => withAngles(kite({ T: y.a * y.x + y.p, B: y.b * y.x }), { ...specs(cellsOf(y)), L: { expr: `${y.c * y.x + y.q}°` } });
/** every kite: ∢T = ax + p, ∢B = bx, ∢R = cx + q. up = with ∢T counted twice the numbers are bigger than in the right sum */
export const LIST = [];
for (const a of [1, 2, 3]) for (const b of [1, 2]) for (const c of [1, 2, 3]) for (let p = -30; p <= 40; p += 5) for (let q = -30; q <= 40; q += 5) {
  const K = a + b + 2 * c, x = (360 - p - 2 * q) / K, T = a * x + p, B = b * x, R = c * x + q;
  if (!Number.isInteger(x) || !calm(T, 40, 130) || !calm(B, 30, 110) || !calm(R, 70, 140) || Math.abs(T - B) < 20 || T === R || B === R || !readable(T, B)) continue;
  LIST.push({ a, p, b, c, q, x, up: a + Math.abs(2 * p + q) > c + Math.abs(p + 2 * q) });
}
/** the numbers of the two side angles stand level with each other, and never so near that they read as one */
function apart(fig, H) {
  const L = layout(fig, { H }), [r, l] = ['R', 'L'].map((n) => L.texts.find((t) => t.for === angId(n)));
  return Math.abs(r.y - l.y) < 16 && r.x - l.x - (r.w + l.w) / 2 >= 7;
}
const heights = new Map();
/** 0 = this kite has no clean drawing (kept: the same kite is asked for again and again) */
export function heightOf(y) {
  if (!heights.has(y)) { const f = figOf(y); heights.set(y, [240, 288].map((max) => heightFor(f, max)).find((h) => h && apart(f, h)) || 0); }
  return heights.get(y);
}
export const HIS = { a: 2, p: 0, b: 1, c: 3, q: 0, x: 40 };
export function makeCard(r, kind, key) {
  const y = kind === 'his' ? HIS : draw(r, kind === 'twin' ? LIST.filter((z) => z.up) : LIST, heightOf), { a, p, b, c: k, q, x } = y;
  const T = a * x + p, B = b * x, R = k * x + q;
  const c = { key, kind, ...y, T, B, R, fig: figOf(y), sig: [a, p, b, k, q].join() };
  c.h = heightOf(y);
  // the wrong left side: ∢L left out, or ∢L taken as equal to ∢T
  const twin = kind === 'twin';
  c.pick = grid(r, [lin(a + b + 2 * k, p + 2 * q), twin ? lin(2 * a + b + k, 2 * p + q) : lin(a + b + k, p + q)], [360, 180],
    twin ? 'כאן חישבו את [[∢L]] כאילו היא שווה ל-[[∢T]], אבל [[∢L]] היא זווית צד' : 'בסכום הזה יש רק שלוש זוויות. חסרה [[∢L]]',
    '[[180°]] הוא הסכום במשולש. בדלתון יש ארבע זוויות');
  c.equation = c.pick.right; c.solved = `[[x = ${x}]]`;
  c.text = 'בציור שלוש מזוויות הדלתון [[TRBL]] נתונות כביטויים (במעלות). מצאו את [[∢T]] ואת [[∢L]]';
  const cells = cellsOf(y);
  c.veil = (n) => (n < 2 ? { ...veilOf(cells, angId, 'start'), [angId('L')]: n ? 'ask' : 'wait' } : { ...veilOf(cells, angId, 'end'), [angId('L')]: 'found' });
  c.known = [`∢T = ${lin(a, p)}`, `∢B = ${lin(b)}`, `∢R = ${lin(k, q)}`];
  c.figLabel = `דלתון TRBL. זווית T: ${cells.T.say}, זווית B: ${cells.B.say}, זווית R: ${cells.R.say}. הצלעות TR ו-TL שוות, והצלעות RB ו-BL שוות`;
  c.check = checkNums(c, 2, {
    answers: [T, R], names: ['זווית [[T]]', 'זווית [[L]]'],
    msg: (i, v) => {
      if (i && v === T) return '[[∢L]] היא זווית צד: היא שווה ל-[[∢R]]';
      if (i && v === 180 - R) return '[[∢L]] ו-[[∢R]] שוות, הן לא משלימות ל-[[180°]]';
      if (!i && v === R) return 'זו זווית צד. [[∢T]] היא זווית הראש';
      if (v === B) return `זו [[∢B]], ומחפשים את [[∢${i ? 'L' : 'T'}]]`;
      if (noAngle(v)) return 'בדלתון הזה כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]';
      return fromExpr(v, x, ...(i ? [k, q] : [a, p]), `[[∢${i ? 'R' : 'T'}]]`) || (i ? '[[∢L]] שווה ל-[[∢R]]: הציבו את [[x]] בביטוי של [[∢R]]' : 'הציבו את [[x]] בביטוי של [[∢T]]');
    },
  });
  c.done = `[[∢T = ${T}°]], וזוויות הצד [[∢R]] ו-[[∢L]] הן [[${R}°]] כל אחת`;
  c.line = sumLine([T, R, B, R]);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['once', 'twin'], make: makeCard, prefix: 'ke' });
