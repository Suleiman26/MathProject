// node --test src/topics/statistics/once-check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { onceCheck, SEEN } from './once-check.js';

test('the same wrong answer is a note, another one a new try, the right one passes, cards and steps are apart', () => {
  const a = {}, b = {}, chk = (v) => (v[0] === '' ? { empty: true } : { ok: [Number(v[0]) === 4], msgs: Number(v[0]) === 4 ? [] : [`no ${v[0]}`] });
  assert.deepEqual(onceCheck(a, 's', ['5'], chk), { ok: [false], msgs: ['no 5'] });
  assert.deepEqual(onceCheck(a, 's', ['5'], chk), { missing: [0], note: `${SEEN}. no 5` });
  assert.ok(onceCheck(a, 's', [' 5.0 '], chk).note);
  assert.ok(onceCheck(a, 's', ['6'], chk).ok); assert.ok(onceCheck(a, 't', ['5'], chk).ok); assert.ok(onceCheck(b, 's', ['5'], chk).ok);
  for (let i = 0; i < 2; i++) { assert.deepEqual(onceCheck(a, 's', ['4'], chk).ok, [true]); assert.ok(onceCheck(a, 's', [''], chk).empty); }
  for (const msgs of [undefined, []]) { const f = () => ({ ok: [false], msgs }), c = {}; onceCheck(c, 's', ['1'], f); assert.equal(onceCheck(c, 's', ['1'], f).note, SEEN); }
});

test('a fraction row is [n, d]: 5/20 and 5/2 are two different answers, 5/20 twice is one', () => {
  const c = {}, chk = () => ({ ok: [false], msgs: ['no'] });
  assert.ok(onceCheck(c, 's', [['5', '20']], chk).ok); assert.ok(onceCheck(c, 's', [['5', '2']], chk).ok);
  assert.ok(onceCheck(c, 's', [['5', '20']], chk).note);
});
