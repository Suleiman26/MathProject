// node --test src/topics/equations-advanced/sl2-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { onceOnly, firstDeck, seenOf, SEEN2 } from './sl2-kit.js';
import { seeded } from './more-kit.js';
import { SEEN } from '../../components/slide/slide-core.js';

test('the same wrong number again is not a new try; another exercise or step starts clean', () => {
  const mem = new Set(), chk = (v) => (v[0] === '' ? { empty: true } : { ok: [Number(v[0]) === 5], msgs: Number(v[0]) === 5 ? [] : ['לא חמש'] });
  const a = onceOnly(mem, 'e1-1', chk);
  assert.deepEqual(a(['7']), { ok: [false], msgs: ['לא חמש'] }); assert.deepEqual(a([' 7 ']), { missing: [0], note: `${SEEN}: לא חמש` });
  assert.ok(a(['8']).ok); assert.ok(a(['7']).note, 'also after another one'); assert.deepEqual(a(['5']).ok, [true]); assert.deepEqual(a(['5']).ok, [true]); assert.ok(a(['']).empty);
  assert.ok(onceOnly(mem, 'e2-1', chk)(['7']).ok); assert.ok(onceOnly(mem, 'e1-2', chk)(['7']).ok);
  const two = onceOnly(mem, 'e1-3', () => ({ ok: [true, false], msgs: ['ב'] })); two(['1', '2']); assert.deepEqual(two(['1', '2']), { missing: [1], note: `${SEEN2}: ב` });
});
test('the chosen card comes first and never again; no card twice in a row', () => {
  const first = { sig: '1', key: 'first' }, d = firstDeck(first, (r, key) => ({ sig: String(1 + Math.floor(r() * 3)), key }), seeded(3), 'k');
  assert.equal(d(), first); let last = '1'; const keys = new Set(['first']);
  for (let i = 0; i < 300; i++) { const c = d(); assert.notEqual(c.sig, '1'); assert.ok(!keys.has(c.key)); keys.add(c.key); last = c.sig; }
  assert.deepEqual(seenOf({ min: -5, max: 0, start: 0 }, -2), [-2, -1, 0]); assert.deepEqual(seenOf({ stops: [1, 1.5, 3], start: 3 }, 1.5), [1.5, 3]);
});
