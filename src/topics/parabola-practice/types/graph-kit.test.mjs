// node --test src/topics/parabola-practice/types/graph-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { around, cutMsg, once, twinMsg, xWindow } from './graph-kit.js';

test('windows: 0 and every point inside by 1, the middle is never the axis', () => {
  assert.deepEqual(around([5, -4], 9, true), [-5, 6]); assert.deepEqual(around([2], 9, true), [-1, 8]); assert.deepEqual(around([2], 9, false), [-6, 3]);
  for (const h of [-3, -2, -1, 1, 2, 3]) { const [a, b] = xWindow(h, [2 * h]); assert.equal(b - a, 10); assert.notEqual((a + b) / 2, h); assert.ok(a <= Math.min(0, 2 * h) - 1 && b >= Math.max(0, 2 * h) + 1); }
});
test('messages: the plan\'s own examples', () => {
  assert.equal(twinMsg([[2, -3]], 1, [-2, -3]), 'מ-[[(2, -3)]] עד הציר יש יחידה אחת, ומ-[[(-2, -3)]] עד הציר יש [[3]] יחידות');
  assert.match(twinMsg([[2, -3]], 1, [1, -3]), /על הציר עצמו/); assert.match(twinMsg([[2, -3]], 1, [5, -3]), /באותו צד/); assert.match(twinMsg([[2, -3]], 1, [0, 2]), /באותו גובה/);
  assert.match(cutMsg({ b: -4 }, [3, 0]), /ה-\[\[y\]\] הוא \[\[0\]\]/); assert.match(cutMsg({ b: -4 }, [0, -4]), /המקדם של/);
});
test('the same wrong numbers again are a note, not a try; another card or other numbers are a try', () => {
  const store = {}, check = ([v]) => (v === '3' ? { ok: [true], msgs: [] } : v ? { ok: [false], msgs: ['לא'] } : { empty: true });
  const a = once(store, 'k1', check, true);
  assert.deepEqual(a(['2']).ok, [false]); const n = a([' 2']); assert.ok(n.note.includes('כבר בדקתם') && n.note.endsWith('לא')); assert.deepEqual(n.missing, [0]);
  assert.deepEqual(a(['4']).ok, [false]); assert.ok(a(['2']).note); assert.deepEqual(a(['3']).ok, [true]); assert.ok(a(['']).empty);
  assert.deepEqual(once(store, 'k2', check)(['2']).ok, [false]);
});
