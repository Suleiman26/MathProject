/* qtype qd-0-1-a "זוויות כביטויים": the four angles of a quadrilateral are expressions in x → the equation of the sum 360, x, and then
   the largest and the smallest angle. */
import { pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { quad, withAngles, checkNums, deck, sumLine, noAngle, QUAD, angId } from './qd-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { lin, cell, specs, veilOf, heightFor, grid, calm, fromExpr } from './eq-kit.js';

export const TEXT = {
  title: 'זוויות כביטויים', label1: '1. בונים משוואה ופותרים', label2: '2. מציבים ומשווים',
  lesson: 'סכום ארבע הזוויות במרובע הוא [[360°]], ואחרי שמוצאים את [[x]] מציבים אותו בכל ביטוי',
};
export const H = 200;
const COEFS = [1, 1, 2, 2, 3, 3], PLUS = [10, 20, 30, 40], MINUS = [-10, -20, -30];
/** the angles: [[coefficient, number] × 4] → x, or null */
export function solve(E) { const K = E.reduce((s, e) => s + e[0], 0), C = E.reduce((s, e) => s + e[1], 0), x = (360 - C) / K; return x % 5 === 0 ? { K, C, x } : null; }
function okAngles(a) {
  return a.every((v) => calm(v, 45, 140)) && new Set(a).size === 4 && Math.abs(a[0] + a[1] - 180) > 5 && Math.abs(a[0] + a[3] - 180) > 5;   // no sides that are, or look, parallel
}
const SHAPES = [0.8, 1, 1.3, 1.7].flatMap((ab) => [1, 1.4, 1.8].flatMap((bc) => [-20, -5, 10, 25].map((tilt) => [ab, bc, tilt])));
/** the four places: the expression, then the angle */
export const cellsOf = (E, x) => Object.fromEntries(QUAD.map((n, i) => [n, cell(lin(...E[i]), `${E[i][0] * x + E[i][1]}°`)]));
export const figOf = (E, x, [ab, bc, tilt]) => {
  const [A, B, C, D] = E.map(([k, c]) => k * x + c), f = quad({ A, B, C, D }, { ab, bc, tilt });
  return f && withAngles(f, specs(cellsOf(E, x)));
};
/** easy to read: A and B on the right, A and D on top, no side shorter than a third of the longest, wider than high */
export function readable(f) {
  const [A, B, C, D] = QUAD.map((n) => f.points[n]), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), l = [far(A, B), far(B, C), far(C, D), far(D, A)];
  const xs = [A, B, C, D].map((p) => p[0]), ys = [A, B, C, D].map((p) => p[1]), wide = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys));
  return A[0] > D[0] && B[0] > C[0] && A[1] > B[1] && D[1] > C[1] && Math.min(...l) >= 0.34 * Math.max(...l) && wide >= 1.05 && wide <= 2.2;
}
function drawFig(r, E, x) {
  let n = 0;
  for (const s of shuffle(r, SHAPES)) {
    const f = figOf(E, x, s);
    if (!f || !readable(f) || honestyIssues(f, { allow: f.allow }).length) continue;
    const h = heightFor(f, H);
    if (h) return { fig: f, h };
    if (++n === 3) return null;                                          // a layout is the slow part: rather other numbers
  }
  return null;
}
/** kind 'sign': one angle is "… − 20"; kind 'part': any numbers */
function numbers(r, kind) {
  for (;;) {
    const n0 = ri(r, 1, 2), c = Array(n0).fill(0);
    if (kind === 'sign') c.push(pick(r, MINUS));
    while (c.length < 4) c.push(pick(r, kind === 'sign' || r() < 0.75 ? PLUS : MINUS));
    const cs = shuffle(r, c), E = cs.map((v) => [pick(r, COEFS), v]), s = solve(E);
    if (!s || !okAngles(E.map(([k, v]) => k * s.x + v))) continue;
    const fig = drawFig(r, E, s.x);
    if (fig) return { E, ...s, ...fig };
  }
}
/** his four expressions; his ∢C and ∢D change places, or AB and DC would be parallel with no mark */
export const HIS = [[1, 0], [1, 30], [2, 30], [2, 0]];
export function makeCard(r, kind, key) {
  const his = kind === 'his', q = his ? { E: HIS, ...solve(HIS), fig: figOf(HIS, 50, [1.9, 0.9, 55]), h: 200 } : numbers(r, kind);
  const { E, K, C, x, fig, h } = q, ang = E.map(([k, c]) => k * x + c), max = Math.max(...ang), min = Math.min(...ang), at = (v) => QUAD[ang.indexOf(v)];
  const c = { key, kind, E, x, ang, max, min, fig, h, sig: E.flat().join() };
  // the wrong left side: one angle left out, or one number added that should be taken away
  const signs = E.map((e, i) => i).filter((i) => E[i][1] < 0), i = kind === 'sign' ? pick(r, signs) : ri(r, 0, 3);
  const L2 = kind === 'sign' ? lin(K, C - 2 * E[i][1]) : lin(K - E[i][0], C - E[i][1]);
  c.pick = grid(r, [lin(K, C), L2], [360, 180],
    kind === 'sign' ? `בביטוי של [[∢${QUAD[i]}]] יש מינוס לפני המספר, וכאן חיברו אותו` : 'במשוואה הזאת חיברו רק שלוש זוויות, ובמרובע יש ארבע',
    '[[180°]] הוא הסכום במשולש. כאן יש ארבע זוויות');
  c.equation = c.pick.right; c.solved = `[[x = ${x}]]`;
  c.text = 'זוויות המרובע [[ABCD]] נתונות בציור כביטויים (במעלות). מצאו את הזווית הגדולה ביותר ואת הקטנה ביותר';
  const cells = cellsOf(E, x);
  c.veil = (n) => veilOf(cells, angId, n < 2 ? 'start' : 'end');
  c.known = QUAD.map((m, k) => `∢${m} = ${lin(...E[k])}`);
  c.figLabel = `מרובע ABCD. ${QUAD.map((m) => `זווית ${m}: ${cells[m].say}`).join(', ')}`;
  c.check = checkNums(c, 2, {
    answers: [max, min], names: ['זווית הגדולה', 'זווית הקטנה'],
    msg: (b, v) => {
      const other = ang.indexOf(v), what = b ? 'קטנה' : 'גדולה';
      if (other >= 0) return `זו הזווית [[∢${QUAD[other]}]], ויש זווית ${what} ממנה`;
      if (v === x) return 'זה הערך של [[x]] בלבד. הציבו אותו בביטויים של הזוויות';
      return noAngle(v, 360) || fromExpr(v, x, ...E[ang.indexOf(b ? min : max)], 'הזווית') || 'הציבו את [[x]] בכל אחד מארבעת הביטויים, ואז השוו';
    },
  });
  c.done = `הגדולה ביותר היא [[∢${at(max)} = ${max}°]], והקטנה ביותר היא [[∢${at(min)} = ${min}°]]`;
  c.line = sumLine(ang);
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['part', 'sign'], make: makeCard, prefix: 'ae' });
