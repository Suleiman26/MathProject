// node --test src/topics/quadratic-solver/types/qs-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { slip, solBoxes, putMsg, DEC2, roots, twoBoxes, fac, prod, FAR, TWICE, WHOLE } from './qs-kit.js';

test('slip: one slip → its text, none or two different ones → neutral', () => {
  assert.equal(slip([[5, 'a'], [7, 'b']], 5, 'n'), 'a');
  assert.equal(slip([[5, 'a'], [5, 'b']], 5, 'n'), 'n');
  assert.equal(slip([[5, 'a'], [5, 'a']], 5, 'n'), 'a');
  assert.equal(slip([[5, 'a']], 6, 'n'), 'n');
});
test('solBoxes / roots: order-free, decimals, twice, far, blank note without a full stop after math', () => {
  const val = (x) => 2 * x * x - 5 * x;
  assert.deepEqual(solBoxes([0, 2.5], ['2.5', '0'], val, 0).ok, [true, true]);
  assert.deepEqual(solBoxes([0, 2.5], ['2.5', '2.5'], val, 0).msgs, [TWICE]);
  assert.match(solBoxes([0, 2.5], ['0', '3'], val, 0).msgs[0], /\[\[3\]\], לא \[\[0\]\]/);
  assert.equal(solBoxes([0, 2.5], ['0', '99999'], val, 0).msgs[0], FAR);
  assert.equal(roots([1, 4], ['1', '2.5'], val, 0).msgs[0], WHOLE);
  assert.match(roots([1, 4], ['1', ''], val, 0).note, /השלימו גם את הפתרון השני/);
});
test('solBoxes: x on both sides, long decimals never shown rounded, one box', () => {
  const L = (x) => 2 * x * x, R = (x) => 7 * x;
  assert.equal(solBoxes([0, 3.5], ['0', '3'], L, R).msgs[0], 'עם [[x = 3]] אגף שמאל [[18]] ואגף ימין [[21]]');
  assert.equal(solBoxes([0, 3.5], ['0', '1.234'], L, R).msgs[0], DEC2);
  assert.match(putMsg(1.23, L, 4), /שני האגפים לא שווים/); assert.match(putMsg(1.5, L, 4), /שווה \[\[4\.5\]\], לא \[\[4\]\]/);
  assert.match(solBoxes([3], ['א'], L, 18).note, /של הפתרון כתבו/);
});
test('twoBoxes, fac, prod', () => {
  assert.deepEqual(twoBoxes([1, 2], ['+1', '3'], ['א', 'ב'], (n, ok) => [String(n[1]), String(ok[0])]), { ok: [true, false], msgs: ['3', 'true'] });
  assert.equal(fac(-6, 2), '(2x - 6)'); assert.equal(fac(0), 'x'); assert.equal(prod(-3, 0), 'x(x - 3)'); assert.equal(prod(2, -5), '(x + 2)(x - 5)');
});
