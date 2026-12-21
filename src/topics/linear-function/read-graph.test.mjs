/* qtypes lf-6-3-g: node --test src/topics/linear-function/read-graph.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIXED, TEXT, SLOPES, wholePts, okAsk, swap1, swap2, intro1, intro2, check1, check2, solved1, solved2 } from './read-graph.js';
import { drawable } from './more-kit.js';
import { seeded, N, good, eq, pct, deckOk } from './lf3-testkit.mjs';

test('cards: asked points on the line, whole, off the axes, never a marked dot; swapped reading never right', () => {
  const r = seeded(3); const ys = {}, xs = {}; let sw1 = 0, sw2 = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    eq(it.m * it.x0 + it.b, it.y0); eq(it.m * it.x1 + it.b, it.y1);
    for (const v of [it.x0, it.y0, it.x1, it.y1]) assert.ok(Number.isInteger(v) && v !== 0 && Math.abs(v) <= 7);
    for (const d of it.dots) { eq(it.m * d.x + it.b, d.y); assert.ok(d.x !== it.x0 && d.x !== it.x1); }
    assert.ok(it.dots[0].x < it.dots[1].x);
    for (const v of [it.x0, it.y0]) assert.ok(v !== it.x1 && v !== it.y1);
    assert.notEqual(swap1(it), it.y0); assert.notEqual(swap2(it), it.x1);
    assert.ok(drawable(it.m, it.b));
    ys[it.y0] = (ys[it.y0] || 0) + 1; xs[it.x1] = (xs[it.x1] || 0) + 1;
    good(intro1(it), intro2(it), solved1(it), solved2(it));
    for (const [chk, right, sw, point] of [[check1, it.y0, swap1(it), (v) => [it.x0, v]], [check2, it.x1, swap2(it), (v) => [v, it.y1]]]) {
      assert.deepEqual(chk(it, [`${right}`]).ok, [true]);
      for (const v of [sw, -right, 0, right + 1, 1 / 3]) {
        if (Math.abs(v - right) < 1e-9) continue;
        const x = chk(it, [`${v}`]); assert.deepEqual(x.ok, [false]); good(x.msgs);
        if (/לא על הישר/.test(x.msgs[0])) { const [a, b] = point(v); assert.ok(Math.abs(it.m * a + it.b - b) > 1e-9); }
        if (/וצריך הפוך/.test(x.msgs[0])) { eq(v, sw); chk === check1 ? sw1++ : sw2++; }
      }
    }
  }
  const top = (o) => Math.max(...Object.values(o));
  console.log(`best constant guess: y ${pct(top(ys), N).toFixed(1)}%, x ${pct(top(xs), N).toFixed(1)}%; swapped message ${sw1}/${sw2}`);
  assert.ok(pct(top(ys), N) < 14 && pct(top(xs), N) < 14 && sw1 > 200 && sw2 > 200);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT));
});
test('enough different lines, and his own card passes his own rules (dots and asked points)', () => {
  let lines = 0;
  for (const m of SLOPES) for (let b = -5; b <= 5; b++) {
    const p = wholePts(m, b);
    if (p.some((P) => p.some((Q) => P !== Q && okAsk(m, b, P, Q)))) lines++;
  }
  console.log(`${lines} lines`); assert.ok(lines >= 60);
  assert.deepEqual([FIXED.y0, FIXED.x1], [5, -1]); assert.ok(okAsk(2, -1, { x: 3, y: 5 }, { x: -1, y: -3 }));
});
