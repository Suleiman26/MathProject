/* qtypes lf-7-1-d: node --test src/topics/linear-function/still-line.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIXED, TEXT, lineOf, eqShow, accept, line, ask2, opts2, msg2 } from './still-line.js';
import { drawable } from './more-kit.js';
import * as C from '../../components/eqbox/eq-core.js';
import { seeded, N, good, goodAt, eq, pct, deckOk, lineFromText } from './lf3-testkit.mjs';

test("cards: both lines read from the shown text; the kind is what really happened; both can be drawn", () => {
  const r = seeded(43); const n = {}, y2 = {}, hows = {};
  for (let t = 0; t < N; t++) {
    const it = make(r), a = lineFromText(it.eq), d = lineFromText(it.d.text);
    eq(a.m, it.m); eq(a.b, it.b); eq(d.m, it.d.m); eq(d.b, it.d.b);
    const kind = Math.abs(a.m - d.m) > 1e-9 ? 'slope' : Math.abs(a.b - d.b) > 1e-9 ? 'free' : 'same';
    assert.equal(kind, it.kind); n[kind] = (n[kind] || 0) + 1;
    hows[it.how] = (hows[it.how] || 0) + 1;
    assert.equal(opts2().filter((o) => o.key === kind).length, 1);
    if (it.how === 'freeSign') { eq(d.m, a.m); eq(d.b, -a.b); assert.ok(msg2(it).includes(`המספר החופשי הוא [[${d.b}]] ולא [[${a.b}]]`), msg2(it)); }
    const w = /^[23]y/.test(it.d.text) ? 'ky' : 'y'; (y2[w] ||= {})[kind] = (y2[w][kind] || 0) + 1;
    assert.ok(drawable(it.m, it.b) && drawable(it.d.m, it.d.b), it.d.text);
    good(`[[${it.eq}]]`, ask2(it), msg2(it), line(it), opts2().map((o) => o.text));
  }
  console.log(JSON.stringify(n), JSON.stringify(y2));
  const best = Object.values(y2).reduce((s, o) => s + Math.max(...Object.values(o)), 0);
  console.log(`constant ${pct(Math.max(...Object.values(n)), N).toFixed(1)}%, by the look of her line ${pct(best, N).toFixed(1)}%`);
  for (const k of Object.values(n)) assert.ok(Math.abs(pct(k, N) - 33.3) < 3); assert.ok(pct(best, N) < 40);
  assert.equal(Object.keys(hows).length, 6); for (const k of Object.values(hows)) assert.ok(Math.abs(pct(k, N) - 16.7) < 3);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT));
  assert.equal(FIXED.d.text, 'y - 4x = 3');
});
test('lineOf: every equation EqBox reports on the way is the same line', () => {
  const r = seeded(47);
  for (let t = 0; t < 1500; t++) {
    const it = make(r); let e = C.parseEquation(it.eq).eq;
    const op = (o, num, v) => { const k = C.readOperand(o, String(num), v ? { p: 1, v } : null); const x = C.applyOp(e, o, k); assert.ok(!x.err); e = x.eq; const l = lineOf(C.eqText(e)); eq(l.m, it.m, C.eqText(e)); eq(l.b, it.b); goodAt(26, `[[${eqShow(C.eqText(e))}]]`.replace(/−/g, '-')); };
    const km = it.k * it.m;
    if (t % 3 === 0) { op('+', 5); op('−', 5); }
    if (t % 3 === 1) { op('÷', 2); op('×', 2); }
    op(km > 0 ? '+' : '−', Math.abs(km), 'x'); op('÷', it.k);
    assert.ok(accept(it)(C.resultOf(C.checkGoal(e, 'slope'))));
  }
  assert.equal(lineOf('3 = 5'), null); assert.equal(lineOf('x = 5'), null); assert.equal(lineOf('hello'), null);
  assert.equal(eqShow('2/3y − 4/3x = 1/3'), '{2y|3} − {4x|3} = {1|3}');
});
