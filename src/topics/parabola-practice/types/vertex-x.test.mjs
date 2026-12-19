// node --test src/topics/parabola-practice/types/vertex-x.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { vxMsg, vxCheck, yOf } from './vertex-x.js';
import { elCount } from './pp-kit.js';

const cards = [];
for (const a of [1, -1, 2, -2]) for (let h = -5; h <= 5; h++) if (h) for (const c of [-9, 0, 7]) cards.push({ a, h, b: -2 * a * h, c });
const nums = (s) => [...s.matchAll(/-?\d+(\.\d+)?/g)].map((m) => m[0]);

test('the right h is accepted (also as "−3" and "3.0"); empty / text give no try', () => {
  for (const q of cards) {
    assert.deepEqual(vxCheck(q, [String(q.h).replace('-', '−')]).ok, [true]);
    assert.deepEqual(vxCheck(q, [`${q.h}.0`]).ok, [true]);
    assert.ok(vxCheck(q, ['']).empty);
    assert.ok(vxCheck(q, ['x']).note);
  }
});

test('line 1 is true for every wrong t in −12…12 and for decimals: the two values really differ and are the real y', () => {
  for (const q of cards) for (const t of [...Array.from({ length: 25 }, (_, i) => i - 12), 4.1, -2.5, q.h + 0.3]) {
    if (t === q.h) continue;
    const m = vxMsg(q, t);
    const m1 = m[0].match(/אבל שם \[\[(.+?)\]\] ו-\[\[(.+?)\]\]/);
    assert.ok(m1, m[0]);
    assert.equal(Number(m1[1]), Math.round(yOf(q, t - 1) * 1000) / 1000);
    assert.equal(Number(m1[2]), Math.round(yOf(q, t + 1) * 1000) / 1000);
    assert.notEqual(m1[1], m1[2]);
    for (const n of nums(m.join(' '))) assert.ok(!/\.\d{4,}/.test(n), n);   // no float noise
    for (const ln of m) assert.ok(elCount(ln, 1) + 1 <= 40, ln);
    assert.ok(!/\.\s*$/.test(m.join('')));
  }
});

test('line 2 only for its kind (t = −h, t = 2h), never both', () => {
  for (const q of cards) {
    const neg = vxMsg(q, -q.h), dbl = vxMsg(q, 2 * q.h), other = vxMsg(q, q.h + 1);
    assert.equal(neg.length, 2); assert.match(neg[1], /למינוס/);
    assert.equal(dbl.length, 2); assert.match(dbl[1], /2a/);
    assert.equal(other.length, q.h + 1 === -q.h || q.h + 1 === 2 * q.h ? 2 : 1);
  }
});

test('a decimal right next to h: one plain line (the two values would print the same)', () => {
  const q = { a: 1, h: 2, b: -4, c: 0 };
  assert.deepEqual(vxMsg(q, 2.0001), ['כאן ה-[[x]] של הקודקוד הוא מספר שלם']);
});
