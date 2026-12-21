/* qtypes lf-7-1-a: node --test src/topics/linear-function/frac-slope.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, card, okCard, deck, FIXED, TEXT, accept, line, check2, solved2 } from './frac-slope.js';
import * as C from '../../components/eqbox/eq-core.js';
import { seeded, N, good, eq, deckOk, lineFromText } from './lf3-testkit.mjs';

const solve = (it, first) => {   // the EqBox way: move the x term, divide by B (or the other way round)
  let e = C.parseEquation(it.eq).eq;
  const op = (o, num, v) => { const k = C.readOperand(o, String(num), v ? { p: 1, v } : null); const r = C.applyOp(e, o, k.k || k); assert.ok(!r.err, `${it.eq} ${o}${num}${v || ''} ${JSON.stringify(r.err)}`); e = r.eq; };
  const move = () => op(it.A > 0 ? '−' : '+', Math.abs(it.A), 'x'), div = () => op('÷', String(it.B));
  if (first) { move(); div(); } else { div(); const [n, d] = [it.A, it.B], s = n * d > 0; op(s ? '−' : '+', `${Math.abs(n)}/${Math.abs(d)}`, 'x'); }
  return C.resultOf(C.checkGoal(e, 'slope'));
};
test('all cards: the shown equation is the line, EqBox reaches y = mx + b both ways, the fraction is never whole', () => {
  let n = 0;
  for (let A = -5; A <= 5; A++) for (let B = -5; B <= 5; B++) for (let b = -5; b <= 5; b++) {
    if (!A || Math.abs(B) < 2 || !b || !okCard(A, B, b)) continue;
    n++;
    const it = card(A, B, b), l = lineFromText(it.eq);
    eq(l.m, it.n / it.d); eq(l.b, it.b); assert.ok(it.n % it.d !== 0 && Math.abs(it.C) <= 20);
    for (const first of [true, false]) { const r = solve(it, first); assert.ok(accept(it)(r), `${it.eq} ${JSON.stringify(r)}`); }
    good(`[[${it.eq}]]`, line(it), solved2(it));
    assert.ok(!accept(it)({ kind: 'none' }));
  }
  console.log(`${n} equations`); assert.ok(n > 250);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT));
  assert.equal(line(FIXED), '[[y = -{2x|3} + 2]]');
});
test('step 2: equal fractions right, every message true', () => {
  const r = seeded(41); const hit = new Set();
  for (let t = 0; t < N; t++) {
    const it = make(r), b = `${it.b}`, m = [`${it.n}`, `${it.d}`];
    for (const f of [m, [`${2 * it.n}`, `${2 * it.d}`], [`${-it.n}`, `${-it.d}`]]) assert.deepEqual(check2(it, [f, b]).ok, [true, true]);
    const say = (f, x = b) => { const c = check2(it, [f.map(String), String(x)]); assert.ok(!c.ok.every(Boolean)); good(c.msgs); c.msgs.forEach((s) => hit.add(s.replace(/\[\[.*?\]\]/g, '#'))); return c.msgs[0]; };
    assert.match(say([it.b, 1]), /המספר החופשי/);
    assert.match(say([-it.n, it.d]), it.n < 0 ? /המינוס/ : /חיובי/);
    if (Math.abs(it.n) !== 1 || Math.abs(it.b) !== it.d) assert.match(say([it.d, it.n]), /התחלפו/);
    say([it.n + 7 * it.d, it.d]);
    assert.match(say(m, -it.b), /הסימן/); assert.match(say(m, it.C), /לחלק/); say(m, it.b + 11);
    assert.ok(check2(it, [m, '']).note && check2(it, [[it.n, 0], b]).note);
    eq(it.B * it.b, it.C);
  }
  assert.ok(hit.size >= 8, [...hit].join('\n'));
});
