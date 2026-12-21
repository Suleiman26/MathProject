// shared helpers of the inequalities qtypes: node --test src/topics/inequalities/iq-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { RELS, relStr, relOf, isLeft, isClosed, holds, relOpts, dblOpts, inDbl, COMBOS, segAxis, axisNum, firstFixed, boxes, holdsOp, FLIP } from './iq-kit.js';
import { sat, HALVES } from './iq-testkit.mjs';

test('relStr / holds / dblOpts agree with the shown text; final answers use only < and ≤', () => {
  for (let n = -9; n <= 20; n++) for (const k of RELS) {
    const f = sat(relStr(k, n));
    assert.doesNotMatch(relStr(k, n), />/);
    assert.equal(relOf(isLeft(k), isClosed(k)), k);
    for (const x of [...HALVES, n, n + 1]) assert.equal(f(x), holds(k, n, x));
  }
  assert.equal(new Set(relOpts(-3).map((o) => o.text)).size, 4);
  for (let lo = -9; lo <= 6; lo++) for (const o of dblOpts(lo, lo + 4)) {
    const it = { lo, hi: lo + 4, cl: o.key[0] === 'c', ch: o.key[1] === 'c' }, f = sat(o.text);
    for (const x of HALVES) assert.equal(f(x), inDbl(it, x));
  }
  // a guess of one half never helps with the other: every half is in exactly two options
  for (const side of [0, 1]) for (const c of 'co') assert.equal(COMBOS.filter((k) => k[side] === c).length, 2);
  for (const op of Object.keys(FLIP)) for (const [a, b] of [[1, 2], [2, 1], [3, 3]]) assert.equal(holdsOp(a, op, b), holdsOp(b, FLIP[op], a));
});

test('SegLine axis: at most 9 labels, ≥ 33 apart, everything (circle r 9) inside 0…300', () => {
  for (let lo = -9; lo <= 6; lo++) for (let len = 2; len <= 6; len++) {
    const a = segAxis(lo, lo + len);
    assert.ok(a.ticks.length <= 9 && a.step >= 33, `${a.step}`);
    assert.equal(a.ticks[0].v, lo - 1); assert.equal(a.ticks.at(-1).v, lo + len + 1);
    assert.ok(a.ticks[0].x >= 14 && a.ticks.at(-1).x <= 286);
    for (const t of a.ticks) assert.ok(Math.abs(a.at(t.v) - t.x) < 1e-9);
  }
  assert.equal(axisNum(-4), '−4'); assert.equal(axisNum(0), '0');
});

test('firstFixed: his cards first and in order; boxes: one line for equal messages, no full stop after math', () => {
  let n = 0;
  const d = firstFixed(() => ({ sig: `d${Math.floor(n++ / 2)}`, key: `k${n}` }), [(key) => ({ key, sig: 'A' }), (key) => ({ key, sig: 'B' })]);
  const cs = Array.from({ length: 20 }, d);
  assert.deepEqual(cs.slice(0, 2).map((c) => c.sig), ['A', 'B']);
  for (let i = 1; i < 20; i++) assert.notEqual(cs[i].sig, cs[i - 1].sig);
  assert.deepEqual(boxes([1, 2], ['5', '6'], () => 'same', ['a', 'b']).msgs, ['same']);
  assert.ok(boxes([1, 2], ['5', ''], () => 'x', ['קצה השמאלי', 'קצה הימני']).note.includes('הקצה הימני'));
});
