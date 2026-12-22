// qtypes st-1-1-e "האחוזים זזים": node --test src/topics/statistics/moving-percents.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, story, ask1, ask2, check2, solved2, TEXT, CARDS, MAX } from './moving-percents.js';
import { checkData, inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

const sum = (l) => l.reduce((s, v) => s + v, 0);
test('step 1: one height only gives the percent, messages true, no percent in them', () => {
  checkData({
    makeDeck, spec: step1, n: 2500,
    right(it, l) { const [t] = inMaths(ask1(it)), i = it.cats.findIndex((c) => ask1(it).includes(`"${c}"`)); return 100 * l[i] === t * sum(l); },
    says: (it) => [`[[${it.to + it.b + it.c}]] ${it.who}`],   // the new total
    truth(msg, l, it) {
      const [n, v] = inMaths(msg); assert.equal(n, sum(l)); assert.equal(v, l[it.ia]); assert.ok(!msg.includes('%'));
      if (/גם הסך הכול גדל/.test(msg)) assert.equal(100 * v, it.t * sum(it.f)); assert.ok(n > sum(it.f));
    },
  });
});
test('step 2 and the cards', () => {
  const next = makeDeck(seeded(6)), at = {}, slip = { n: 0, same: 0 }; const N = 4000;
  for (let t = 0; t < N; t++) {
    const it = next(), n0 = sum(it.f), n1 = n0 - it.a + it.to; at[it.t] = (at[it.t] || 0) + 1;
    [it.a, it.b, it.c].forEach((v) => assert.equal((100 * v) % n0, 0)); [it.to, it.b, it.c].forEach((v) => assert.equal((100 * v) % n1, 0));
    const right = (100 * it.b) / n1, was = (100 * it.b) / n0; assert.ok(was > right && it.to + 2 <= MAX);
    assert.ok(ask2(it).includes(`"${it.cats[it.ib]}"`)); assert.equal(it.f[it.ib], it.b); assert.deepEqual(inMaths(ask2(it)), [was]);
    assert.ok(check2(it, [String(right)]).ok[0]);
    for (const v of [was, it.b, n1, 100 - it.t, 1, 99]) {
      if (v === right) continue;
      const m = check2(it, [String(v)]).msgs[0]; lint(m, { fb: true }); assert.ok(!inMaths(m).includes(right));
      if (/לא השתנתה/.test(m)) assert.equal(v, was); if (/הוא הגובה/.test(m)) assert.equal(v, it.b);
    }
    if (Number.isInteger((it.t * n0) / 100) && (it.t * n0) / 100 > it.a) slip.n += 1; if (right === 100 - it.t) slip.same += 1;
    [story(it), solved2(it)].forEach((x) => lint(x)); assert.deepEqual(inMaths(solved2(it)), [it.b, n1, right, was]);
  }
  console.log('cards', CARDS.length, 'targets', at, 'the old-total slip is possible on', (slip.n / N).toFixed(2), '"100 − t"', (slip.same / N).toFixed(3));
  assert.ok(slip.same === 0); Object.values(TEXT).forEach((x) => lint(x));
});
