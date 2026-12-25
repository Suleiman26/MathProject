// node --test src/topics/powers-roots/exp-balance-core.test.mjs  (the exponent balance of pr-3-6-d "משקולות ובלונים")
import test from 'node:test';
import assert from 'node:assert/strict';
import { onceEach, panShift, signedSum, tiltDeg, SAME } from './exp-balance-core.js';

test('core: signed sums, the beam tilts toward the heavier pan, capped at 12°', () => {
  assert.equal(signedSum([3, 5, -2]), '3 + 5 − 2');
  assert.equal(signedSum([-5, 8]), '−5 + 8');
  assert.equal(signedSum([2, -6]), '2 − 6');
  assert.equal(tiltDeg(0), 0);
  assert.ok(tiltDeg(3) < 0 && tiltDeg(-3) > 0); // left heavier → left end down (counter-clockwise)
  assert.equal(Math.abs(tiltDeg(40)), 12);
  for (let d = 1; d < 20; d++) assert.ok(Math.abs(tiltDeg(d + 1)) >= Math.abs(tiltDeg(d)));
  const sh = panShift(tiltDeg(4));
  assert.ok(sh.L > 0 && sh.R < 0, 'the heavier left pan goes down (positive y)');
});

test('onceEach: the same wrong value twice in a row is a note, not a second try; a new card starts clean', () => {
  const judge = (c, v) => (v === c.ans ? { ok: true } : { ok: false, msg: 'x' });
  const chk = onceEach(judge);
  const a = { key: 'a', ans: 3 }, b = { key: 'b', ans: 4 };
  assert.equal(chk(a)(5).msg, 'x');
  assert.deepEqual(chk(a)(5), { empty: true, note: SAME });
  assert.equal(chk(a)(6).msg, 'x');
  assert.deepEqual(chk(a)(3), { ok: true });
  assert.equal(chk(b)(6).msg, 'x');
});
