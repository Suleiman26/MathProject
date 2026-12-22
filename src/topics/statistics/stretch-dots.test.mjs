// qtypes st-2-5-d "מותחים נתונים": node --test src/topics/statistics/stretch-dots.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, story, ask1, ask2, rows2, check2, solved1, solved2, facts, TEXT, CARDS } from './stretch-dots.js';
import { checkData, inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

const sum = (l) => l.reduce((s, v) => s + v, 0), range = (l) => Math.max(...l) - Math.min(...l);
test('step 1: any list with the range of the text and the old mean passes, no other; the message says what the list gives', () => {
  const x = checkData({
    makeDeck, spec: step1, tries: 40, right: (it, l) => range(l) === inMaths(ask1(it))[0] && sum(l) === sum(inMaths(story(it))),
    truth(msg, l, it) { const n = inMaths(msg), m0 = sum(it.x) / 5, m = sum(l) / 5; assert.equal(n[0], range(l)); assert.equal(/לא השתנה/.test(msg), m === m0); if (m === m0) assert.equal(n.length, 1); else { assert.equal(n.length, 2); assert.ok(Math.abs(n[1] - m) < 1e-9); assert.ok(/השתנה ל-/.test(msg)); assert.equal(/אבל/.test(msg), range(l) === it.R); } },   // the old mean is never told
  });
  assert.ok(x.wrong > 1e4);
});
test('step 2 from the text: only the smallest goes down; two cards of three with the second largest', () => {
  const next = makeDeck(seeded(7)), N = 4000; let once = 0, b = 0, dbl = 0, one = 0;
  for (let t = 0; t < N; t++) {
    const it = next(); assert.ok(range(it.x) + it.g === it.R && Number.isInteger(sum(it.x) / 5));
    const [u, v = 0] = inMaths(ask2(it)); if (v) b += 1; assert.ok(v < u);
    // a real list: the same change done to it
    const l = [20, 30, 40, 50, 60], w = [20 - u - v, 30, 40, 50 + v, 60 + u]; assert.equal(sum(l), sum(w)); const right = [l[0] - w[0], range(w) - range(l)];
    assert.ok(check2(it, right.map(String)).ok.every(Boolean)); if (right[1] === 2 * right[0]) dbl += 1; if (right[0] === u) one += 1;
    for (const tr of [[u, u], [u + v, u + v], [2 * (u + v), 2 * (u + v)], [-u - v, 0], [99, 2 * u], [v || 9, v || 9]]) {
      const r = check2(it, tr.map(String)); if (r.ok.every(Boolean)) continue; assert.equal(r.msgs.length, r.ok.filter((x) => !x).length);
      r.msgs.forEach((m) => { lint(m, { fb: true }); if (/השני בגודלו/.test(m)) assert.ok(v > 0); if (/פעם אחת/.test(m)) { assert.ok(v > 0 && tr[1] === 2 * (u + v)); assert.deepEqual(inMaths(m), [u]); once += 1; } });
    }
    [story(it), ask1(it), ask2(it), solved2(it), solved1(it, it.x, true), ...rows2.map((x) => x.name)].forEach((x) => lint(x));
    const q = inMaths(solved2(it)); assert.equal(q[q.length - 1], right[1]); assert.ok(q.includes(right[0])); lint(facts(it, it.x).mean);
  }
  console.log('cards', CARDS.length, 'both rise', (b / N).toFixed(3), '"the double"', (dbl / N).toFixed(3), '"the same number"', (one / N).toFixed(3)); assert.ok(dbl / N < 0.4); assert.ok(once > 1000);
  Object.values(TEXT).flat().forEach((x) => lint(x));
});
