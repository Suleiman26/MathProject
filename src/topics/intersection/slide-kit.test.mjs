// node --test src/topics/intersection/slide-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { countOf, holds, options, rangeMsg, COUNT } from './slide-kit.js';
import { seeded } from '../linear-function/lf3-testkit.mjs';
import { noSubset } from '../../components/slide/slide-testkit.mjs';

test('the ranges: one right, no wrong one is a part of it, every counter-example is in the range and has a common point', () => {
  const r = seeded(3), ks = Array.from({ length: 101 }, (_, i) => i - 50);
  for (let L = -6; L <= 6; L++) for (const none of [-1, 1]) for (let o = -9; o <= 9; o++) {
    if ((o - L) * -none <= 0) continue;                                       // the other number lies on the side with two points
    const it = { ...options(r, 'k', L, none, o), limit: L, none, letter: 'k' }, n = countOf(L, none), right = it.opts.find((x) => x.key === it.right);
    assert.equal(new Set(it.opts.map((x) => x.text)).size, 4); ks.forEach((k) => assert.equal(holds(right.dir, right.n)(k), n(k) === 0));
    noSubset(holds(right.dir, right.n), it.opts.filter((x) => x !== right).map((x) => holds(x.dir, x.n)), ks);
    for (const x of it.opts) if (x !== right) {
      const m = rangeMsg({ ...it, count: (k) => `${k}: ${COUNT[n(k)]}` }, x.key), k = Number(/k = (-?\d+)/.exec(m)[1]);
      assert.ok(holds(x.dir, x.n)(k) && n(k) > 0 && m.includes(`${k}: ${COUNT[n(k)]}`), m);
    }
  }
});
