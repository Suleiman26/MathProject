// qtypes st-1-1-d "מרימים עמודות": node --test src/topics/statistics/raise-bars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, story, ask2, rows2, check2, msg2, solved2, answer2, TEXT, SURVEYS } from './raise-bars.js';
import { checkData, inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

/** the heights, recomputed from what the student sees: the list, or the total and the percents */
const heights = (it) => (it.list ? it.cats.map((c) => it.list.filter((x) => x === c).length) : it.p.map((x) => (x * inMaths(story(it))[0]) / 100));
test('step 1: 2500 cards, one right chart, every message true', () => {
  const x = checkData({
    makeDeck, spec: step1, right: (it, l) => heights(it).every((v, i) => v === l[i]),
    truth(msg, l, it, marks) {
      const H = heights(it), i = it.cats.findIndex((c) => msg.includes(`"${c}"`)), n = inMaths(msg);
      assert.equal(i, H.findIndex((v, k) => v !== l[k])); assert.equal(n[0], l[i]); assert.deepEqual(marks, H.flatMap((v, k) => (v === l[k] ? [] : [k])));
      if (!it.list) { assert.deepEqual(n, [l[i], it.p[i], it.n, l[i]]); assert.notEqual((n[1] * n[2]) / 100, n[3]); }
      else assert.notEqual(H[i], n[0]);
    },
  });
  assert.ok(x.messages > 200);
});
test('step 2: one right number, true messages; the cards', () => {
  const next = makeDeck(seeded(2)), kinds = {}, hit = { f: 0, pct: 0, n: 0 }; const N = 4000;
  for (let t = 0; t < N; t++) {
    const it = next(), H = heights(it), n = H.reduce((s, v) => s + v, 0), c = it.cats[it.at], k = H[it.at]; kinds[`${it.kind}${it.n}`] = (kinds[`${it.kind}${it.n}`] || 0) + 1;
    assert.equal(n, it.n); assert.ok(ask2(it).includes(c)); assert.ok(new Set(it.cats).size === it.cats.length);
    const right = it.kind === 'raw' ? (100 * k) / n : n - k; assert.equal(answer2(it), right); assert.ok(Number.isInteger(right));
    assert.ok(check2(it, [String(right)]).ok[0]); assert.ok(check2(it, ['']).empty); assert.ok(check2(it, ['אבג']).note);
    if (right === k) hit.f += 1; if (it.kind === 'pct' && right === 100 - it.p[it.at]) hit.pct += 1; if (right === 50) hit.n += 1;
    for (const v of [k, n, k / n, 100 - (100 * k) / n, 7, 33, 0]) {
      if (Math.abs(v - right) < 1e-6) continue;
      const r = check2(it, [String(v)]); assert.equal(r.ok[0], false); const m = r.msgs[0]; assert.equal(m, msg2(it, v)); lint(m, { fb: true });
      if (/כן בחרו/.test(m) || /\]\] היא השכיחות\./.test(m)) assert.equal(v, k);
      if (/החלק שלהם/.test(m)) assert.equal(v, (100 * (n - k)) / n);
      if (/מספר כל ה/.test(m)) assert.ok(v === n || !inMaths(m).length);
      assert.ok(!inMaths(m).includes(right), m);
    }
    [story(it), ask2(it), solved2(it), ...rows2(it).map((x) => x.name)].forEach((x) => lint(x));
    const q = inMaths(solved2(it)); assert.equal(q[q.length - 1], right);
  }
  Object.values(kinds).forEach((v) => assert.ok(Math.abs(v / N - 1 / 8) < 0.01)); assert.equal(Object.keys(kinds).length, 8);
  console.log('shortcuts: "the same number"', (hit.f / N).toFixed(3), '"50"', (hit.n / N).toFixed(3)); assert.ok(hit.f / N < 0.1 && hit.n / N < 0.2);
  Object.values(TEXT).flatMap((x) => (typeof x === 'string' ? x : Object.values(x))).forEach((x) => lint(x)); assert.ok(SURVEYS.length >= 20);
});
