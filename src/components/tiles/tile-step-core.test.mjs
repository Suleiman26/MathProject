import test from 'node:test';
import assert from 'node:assert/strict';
import { slotIds, full, anyOrder, waysOf, judge, bagOf, deckOf } from './tile-step-core.js';
import { rng, lintText } from './tile-step-testkit.mjs';

const it = { slots: 2, need: 1, goal: 7, tiles: [1, 2, 3, 5, 6].map((n) => ({ v: n, n })) };
const rules = {
  right: (ts, c) => ts[0].n + ts[1].n === c.goal, same: anyOrder, dup: 'dup', hit: () => 'hit', miss: () => 'miss',
  near: (ts) => (ts.some((t) => t.n === 6) ? 'near' : null),
};
test('slotIds: the tile number of every slot', () => {
  assert.deepEqual(slotIds([null, 1, null, 0, null], 2), [3, 1]);
  assert.equal(full(slotIds([null, 1, null, null, null], 2)), false);
});
test('waysOf: each way once, the near ones left out', () => {
  assert.deepEqual(waysOf(it, rules).map((w) => w.key), ['1,3']);
});
test('judge: new, dup in any order, near, bad', () => {
  assert.equal(judge(it, rules, [1, 3], []).kind, 'new');
  assert.equal(judge(it, rules, [3, 1], ['1,3']).kind, 'dup');
  assert.equal(judge(it, rules, [0, 4], []).kind, 'near');
  assert.equal(judge(it, rules, [0, 1], []).kind, 'bad');
});
test('bag keeps the shares; the deck does not repeat a card', () => {
  const r = rng(3), next = bagOf(['a', 'a', 'b'], r);
  const got = Array.from({ length: 300 }, next);
  assert.equal(got.filter((x) => x === 'b').length, 100);
  let n = 0;
  const deal = deckOf([0], () => ({ sig: Math.floor(r() * 30), n: n++ }), r);
  const sigs = Array.from({ length: 500 }, () => deal().sig);
  sigs.forEach((s, i) => assert.ok(!sigs.slice(Math.max(0, i - 8), i).includes(s)));
});
test('the lint catches what it should', () => {
  ['[[1x]] א', '[[x]] [[y]]', '[[x]].', 'x^2 א', '[[x^12]] א', '[[x · x · x · x · x · x]]'].forEach((t) => assert.throws(() => lintText(t), undefined, t));
  lintText('יוצא [[x^{12}]], ולא [[11x^2]]');
});
