// qtypes ix-1-1-c "נקודה עם שברים": node --test src/topics/intersection/frac-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEquation, applyOp, readOperand, simplifyPicked, checkGoal, resultOf } from '../../components/eqbox/eq-core.js';
import { eqSolved } from '../../components/geo/steps-core.js';
import { makeDeck, FIXED, TEXT, head, equation, solved1, check2, msg2, solved2, graphOf } from './frac-point.js';
import { cards, deckRules, fx, ok, pc, pieces, yOf } from './more-testkit.mjs';

const N = 4000, cs = cards(makeDeck, 51, N);
const X = { p: 1, v: 'x' };
/** the student's way in EqBox: x terms to the left, numbers to the right, join like terms, ÷ the coefficient */
function solveInBox(it) {
  let eq = parseEquation(equation(it)).eq;
  const op = (o, n, chip = null) => { const k = readOperand(o, String(n), chip); const r = applyOp(eq, o, k); assert.ok(!r.err, `${equation(it)} ${o}${n}: ${r.msg}`); eq = r.eq; };
  const join = () => { for (const s of ['left', 'right']) if (eq[s].length > 1) { const r = simplifyPicked(eq, eq[s].map((t) => t.id)); assert.ok(r && !r.err, r && r.msg); eq = r.eq; } };
  op(it.m2 < 0 ? '+' : '−', Math.abs(it.m2), X); op(it.b1 < 0 ? '+' : '−', Math.abs(it.b1)); join();
  if (it.m1 - it.m2 !== 1) op('÷', it.m1 - it.m2);
  const g = checkGoal(eq, 'value'); assert.ok(g, equation(it));
  return resultOf(g);
}

test('4000 cards: the shown lines meet at (x, y); EqBox reaches x; ranges; fixed card', () => {
  const den = {}; const seen = new Set();
  for (const it of cs) {
    const x = it.x.n / it.x.d, y = it.y.n / it.y.d, near = (a, b) => Math.abs(a - b) < 1e-9;
    seen.add(it.sig); den[it.x.d] = (den[it.x.d] || 0) + 1;
    const [t1, t2] = pieces(head(it));
    assert.ok(near(yOf(t1)(x), y) && near(yOf(t2)(x), y), head(it));
    assert.ok(it.x.d >= 2 && it.x.d <= 5 && it.y.d >= 2 && Math.abs(x) <= 4 && Math.abs(y) <= 6 && !near(x, y));
    assert.ok(near(fx(pieces(solved1(it))[0].split(' = ')[1])(0), x));
    const pt = pieces(solved2(it))[0]; const [px, py] = pt.slice(1, -1).split(', '); assert.ok(near(fx(px)(0), x) && near(fx(py)(0), y), pt);
    for (const k of [1, 2, -1]) assert.deepEqual(check2(it, [[String(k * it.y.n), String(k * it.y.d)]]).ok, [true]);
    for (const t of [head(it), TEXT.ask1, TEXT.intro2, TEXT.caption, TEXT.lesson, solved1(it), solved2(it)]) ok(t);
    const g = graphOf(it); assert.ok(g.x[0] < x - 1 && g.x[1] > x + 1 && g.y[0] < y - 1 && g.y[1] > y + 1);
  }
  for (const it of cs.slice(0, 1500)) assert.ok(eqSolved(solveInBox(it), it.x), equation(it));
  console.log(`  ix-1-1-c: denominators ${JSON.stringify(den)}, different cards in 4000: ${seen.size}`);
  deckRules(makeDeck, [FIXED[0]('k').sig]);
});

test('messages: true for the card, one line, no answer in them', () => {
  const same = (v, a) => v[0] * a.d === a.n * v[1];
  for (const it of cs.slice(0, 2000)) {
    const tries = [[it.x.n, it.x.d], [-it.y.n, it.y.d], [it.m1 * it.x.n, it.x.d], [it.m2 * it.x.n, it.x.d], [it.y.d, it.y.n], [7, 1], [it.y.n + 1, it.y.d]];
    for (const v of tries) {
      if (!v[1] || same(v, it.y)) continue;
      const r = check2(it, [v.map(String)]); assert.deepEqual(r.ok, [false]); assert.equal(r.msgs.length, 1); const t = r.msgs[0]; ok(t);
      if (/^זה ה/.test(t)) assert.ok(same(v, it.x));
      if (/הסימן/.test(t)) assert.ok(same([-v[0], v[1]], it.y));
      if (/אל תשכחו/.test(t)) assert.ok([it.m1, it.m2].some((m) => same(v, { n: m * it.x.n, d: it.x.d })));
      assert.doesNotMatch(t, /\d/);
    }
    assert.ok(check2(it, [['', '']]).empty); for (const v of [['1', ''], ['1', '0'], ['a', '2']]) { const { note } = check2(it, [v]); assert.ok(note); ok(note); assert.doesNotMatch(note, /\.$/); }
  }
  assert.match(msg2(cs[0], { n: 77, d: 1 }), /הציבו שוב/); void pc;
});
