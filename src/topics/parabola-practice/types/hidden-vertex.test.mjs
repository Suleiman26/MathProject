// node --test src/topics/parabola-practice/types/hidden-vertex.test.mjs   (qtypes pp-4-1-a)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, TEXT, step1, check2, solved2 } from './hidden-vertex.js';
import { rng } from './pp-kit.js';
import { checkGraph, deckOk, lintAll, msgsOk, pts } from './graph-types.testkit.mjs';

/** the parabola through three of the drawn points; every drawn point lies on it */
function through(l) {
  const [[x1, y1], [x2, y2], [x3, y3]] = [l[3], l[30], l[70]], s = (y2 - y1) / (x2 - x1), a = ((y3 - y1) / (x3 - x1) - s) / (x3 - x2), f = (x) => Math.round((y1 + (x - x1) * s + a * (x - x1) * (x - x2)) * 1e6) / 1e6;
  for (const [x, y] of l) assert.ok(Math.abs(f(x) - y) < 1e-5);
  return f;
}
test('step 1: only the vertex of the drawn curve; every message true', () => {
  const out = checkGraph({
    n: 1200, makeDeck: () => makeDeck(rng(4)),
    spec: (it) => {
      const p = step1(it), f = through(p.given[0].pts), up = f(100) > f(0) && f(-100) > f(0);          // from the drawn curve alone
      const top = (q) => f(q[0]) === q[1] && [0.01, -0.01].every((e) => (f(q[0] + e) > q[1]) === up && f(q[0] + e) !== q[1]);
      return {
        p, right: ([q]) => top(q), says: [`(${it.h}, ${it.k})`],
        truth: (m, q) => {
          assert.equal(pts(m)[0].join(), q.join());
          if (/לא נמצאת על הפרבולה/.test(m)) return Math.abs(f(q[0]) - q[1]) > 1e-9;
          const e = /מימין/.test(m) ? 0.01 : -0.01; return f(q[0]) === q[1] && (/לרדת/.test(m) ? f(q[0] + e) < q[1] : f(q[0] + e) > q[1]);
        },
      };
    },
  });
  console.log('pp-4-1-a', JSON.stringify(out)); assert.ok(out.cards > 200 && out.bestConstant < 10);
});
test('step 2: reading the vertex', () => {
  const r = rng(8);
  for (let t = 0; t < 1500; t++) {
    const it = make(r), { h, k } = it; assert.ok(h && k && h !== k);
    assert.deepEqual(check2(it, [String(h), String(k)]).ok, [true, true]);
    assert.match(check2(it, [String(k), String(h)]).msgs.join(), /החליפו מקום/);
    for (const [x, y] of [[-h, k], [h, -k], [h + 1, k], [h, k - 1], [-h, -k], [0, 0]]) {
      const res = check2(it, [String(x), String(y)]); msgsOk(res); assert.deepEqual(res.ok, [x === h, y === k]);
      const all = res.msgs.join(' '); if (/מימין/.test(all)) assert.ok(h > 0); if (/משמאל /.test(all)) assert.ok(h < 0); if (/מעל /.test(all)) assert.ok(k > 0); if (/מתחת/.test(all)) assert.ok(k < 0);
    }
    lintAll([solved2(it)]);
  }
  lintAll(Object.values(TEXT)); deckOk(makeDeck, rng, FIXED[0]('x').sig);
});
