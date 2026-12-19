// qtypes ea-2-1-a "גורם משותף שלילי": node --test src/topics/equations-advanced/neg-factor.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, head, result, check1, msg1, check2, msg2, solved1, lesson, terms } from './neg-factor.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('2000 cards: the shown factoring multiplies back; one greatest negative factor; balances', () => {
  const cs = cards(41, 2000);
  let g1 = 0, qpos = 0, withX = 0;
  for (const it of cs) {
    const [l, r] = result(it).split(' = ');
    for (const x of [-3, -1, 2, 5]) assert.equal(fx(l)(x) + 0, fx(r)(x) + 0, result(it));
    assert.ok(it.E[0] < 0); assert.ok(it.p > 0); assert.equal(gcd(it.p, it.q), 1); assert.equal(gcd(it.E[0], it.E[1]), it.g);
    assert.doesNotMatch(result(it), /(^|[^\d])1x|-1x|-1\(/, result(it));
    if (it.g === 1) g1 += 1; if (it.q > 0) qpos += 1; if (it.withX) withX += 1;
    assert.equal(-it.q > 0, it.E[1] > 0, 'the bracket sign is always the flip of the expression sign');
  }
  assert.ok(g1 / cs.length < 0.14, `g=1 ${g1}`); assert.equal(withX, 1000);
  assert.ok(Math.abs(qpos / cs.length - 0.5) < 0.05, '"ג is always positive" wins about half');
});
test('step 1: only −g; every message true', () => {
  const seen = new Set();
  for (const it of cards(42, 600)) {
    const [A, B] = it.E;
    for (let v = -20; v <= 20; v++) {
      const r = check1(it, [String(v)]);
      assert.equal(r.ok[0], v === -it.g, `${it.expr} v=${v}`);
      if (v === -it.g) continue;
      const m = msg1(it, v); assert.ok(clean(m));
      if (/שלילי, כדי/.test(m)) { seen.add('pos'); assert.ok(v > 0 && A % v === 0 && B % v === 0); }
      else if (/עוד יישאר/.test(m)) { seen.add('small'); assert.ok(v < 0 && gcd(A / v, B / v) > 1); }
      else if (/שלם שלילי/.test(m)) { seen.add('zero'); assert.equal(v, 0); }
      else { seen.add('nodiv'); const [, x, c] = /\[\[(-?\d+)\]\] לא מחלק את \[\[(-?\d+)\]\]/.exec(m); assert.equal(Number(x), v); assert.ok([A, B].includes(Number(c))); assert.notEqual(Number(c) % v, 0); }
    }
    assert.match(msg1(it, 2.5), /שלם שלילי/);
    assert.ok(check1(it, ['']).empty);
    assert.deepEqual(check2(it, [String(it.p), String(it.q).replace('-', '−')]).ok, [true, true]);
    const r2 = check2(it, [String(-it.p), String(-it.q)]); assert.deepEqual(r2.ok, [false, false]);
    assert.match(r2.msgs[0], /מינוס חלקי מינוס/); assert.match(r2.msgs[1], /מתהפך/);
    const m3 = msg2(it, 1, it.q + 100); const mm = /\[\[(.*)\]\] כפול המספר צריך לתת \[\[(.*)\]\]/.exec(m3);
    for (const x of [2, 3]) assert.equal(fx(mm[1])(x) * it.q, fx(mm[2])(x));
    assert.equal(terms(it).length, 2);
    for (const s of [head(it), solved1(it), lesson(it), msg2(it, 0, 99)]) assert.ok(clean(s), s);
    assert.match(head(it), /הגדול ביותר/);
  }
  for (const k of ['pos', 'small', 'zero', 'nodiv']) assert.ok(seen.has(k), k);
});
