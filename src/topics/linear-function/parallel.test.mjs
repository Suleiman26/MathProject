/* qtypes lf-8-1-b: node --test src/topics/linear-function/parallel.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIXED, TEXT, head, check1, solved1, check2, solved2 } from './parallel.js';
import { seeded, N, good, lineFromText, eq, pct, deckOk } from './lf3-testkit.mjs';

test('cards: the shown line is the line, the point is on the new one and not on the given one', () => {
  const r = seeded(5); const n = { plain: 0, flip: 0, left: 0 }; let first = 0, copyB = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r); n[it.form]++;
    const l = lineFromText(it.line); eq(l.m, it.m); eq(l.b, it.b0);
    eq(it.m * it.x + it.b, it.y); assert.notEqual(it.m * it.x + it.b0, it.y);
    assert.ok(it.b && it.b !== it.b0 && it.b !== it.y && Math.abs(it.b0) !== Math.abs(it.m));
    good(head(it), solved1(it), solved2(it));
    const nums = it.line.replace(/- (\d)/g, '-$1').match(/-?\d+/g).map(Number);
    if (nums[0] === it.m) first++;
    if (it.b === it.b0) copyB++;
  }
  console.log(`forms ${JSON.stringify(n)}; step 1 "copy the first number" ${pct(first, N).toFixed(1)}%`);
  assert.ok(pct(first, N) < 55); assert.equal(copyB, 0);
  deckOk(deck, FIXED, seeded); good(Object.values(TEXT));
});
test('every message is true for its card, never the answer', () => {
  const r = seeded(11); const hit = {};
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check1(it, [`${it.m}`]).ok, [true]); assert.deepEqual(check2(it, [`${it.b}`]).ok, [true]);
    for (const v of [it.b0, -it.m, it.m + 7]) { const x = check1(it, [`${v}`]); assert.deepEqual(x.ok, [false]); good(x.msgs); }
    if (it.form === 'left') assert.match(check1(it, [`${-it.m}`]).msgs[0], /מתהפך/);
    for (const v of [it.b0, it.y, it.y + it.m * it.x, -it.b, 0, 2.5, 1 / 3]) {
      if (Math.abs(v - it.b) < 1e-9) continue;
      const x = check2(it, [`${v}`]); assert.deepEqual(x.ok, [false]); good(x.msgs);
      const g = /y = (-?[\d.]+)\]\] ולא \[\[(-?\d+)/.exec(x.msgs[0]);
      if (g) { eq(Number(g[1]), it.m * it.x + v); assert.notEqual(Number(g[1]), it.y); eq(Number(g[2]), it.y); hit.v = (hit.v || 0) + 1; }
    }
  }
  assert.ok(hit.v > N);
});
