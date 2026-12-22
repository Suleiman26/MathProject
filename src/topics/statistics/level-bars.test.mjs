// qtypes st-2-3-e "מיישרים עמודות": node --test src/topics/statistics/level-bars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, story, check1, check2, check3, ask3, solved1, solved2, solved3, overText, TEXT, CARDS, EXTRA } from './level-bars.js';
import { inMaths, lint, seeded } from '../../components/data/data-testkit.mjs';

const sum = (l) => l.reduce((s, v) => s + v, 0);
test('4000 cards: three right numbers from the text, true messages, shortcuts', () => {
  assert.equal(CARDS.length, 1176); const next = makeDeck(seeded(4)), kinds = {}, hit = { plus1: 0, same: 0, five: 0, three: 0 }; const N = 4000; let last = '';
  for (let t = 0; t < N; t++) {
    const it = next(); assert.notEqual(it.sig, last); last = it.sig; kinds[it.x] = (kinds[it.x] || 0) + 1;
    const h = inMaths(story(it)), m = sum(h) / 4, k = sum(h.map((v) => Math.abs(v - m))) / 2, f = inMaths(ask3(it))[0], m5 = (sum(h) + f) / 5;
    assert.equal(h.length, 4); assert.ok(Number.isInteger(m) && Number.isInteger(m5) && f >= 1 && k >= 3 && k <= 6 && Math.max(...h) <= 9);
    if (m5 === m + 1) hit.plus1 += 1; if (m5 === m) hit.same += 1; if (m === 5) hit.five += 1; if (k === 4) hit.three += 1;
    const go = (check, right, tries, truth) => {
      assert.ok(check(it, [String(right)]).ok[0]);
      for (const v of tries) { if (Math.abs(v - right) < 1e-6) continue; const r = check(it, [String(v)]); assert.equal(r.ok[0], false); lint(r.msgs[0], { fb: true }); truth(r.msgs[0], v); assert.ok(!inMaths(r.msgs[0]).includes(right) || (right === k && /מעל הגובה/.test(r.msgs[0])) || /\[\[[45]\]\] (ה)?עמודות|לא \[\[[24]\]\]/.test(r.msgs[0]), r.msgs[0]); }
    };
    go(check1, m, [sum(h), Math.max(...h), Math.min(...h), 1, 2.5, 20], (s, v) => { if (/מספר כל/.test(s)) assert.equal(v, sum(h)); if (/הגבוהה/.test(s)) assert.equal(v, Math.max(...h)); if (/הנמוכה/.test(s)) assert.equal(v, Math.min(...h)); });
    go(check2, k, [2 * k, h.filter((v) => v > m).length, m, 1, 11], (s, v) => { if (/פעמיים/.test(s)) assert.equal(v, 2 * k); if (/מספר העמודות/.test(s)) assert.equal(v, h.filter((x) => x > m).length); });
    go(check3, m5, [sum(h) + f, (m + f) / 2, (sum(h) + f) / 4, m, f, 30], (s, v) => {
      if (/מספר כל/.test(s)) assert.equal(v, sum(h) + f); if (/לא \[\[2\]\]/.test(s)) assert.equal(v, (m + f) / 2); if (/לא \[\[4\]\]/.test(s)) assert.equal(v * 4, sum(h) + f);
      if (/גבוהה מהאחרות/.test(s)) assert.ok(v === m && f > m); if (/נמוכה מהאחרות/.test(s)) assert.ok(v === m && f < m);
    });
    [story(it), ask3(it), solved1(it), solved2(it), solved3(it), overText(it, k), overText(it, k + 2)].forEach((x) => lint(x));
    assert.ok(!/אפשר גם/.test(overText(it, k))); assert.deepEqual(inMaths(overText(it, k + 2)), [m, k + 2, k]);
    const q = inMaths(solved2(it)); assert.equal(q[q.length - 1], k); assert.equal(sum(q.slice(1, q.length > 2 ? -1 : undefined)), k);
  }
  EXTRA.forEach((x) => assert.ok(Math.abs(kinds[x] / N - 0.25) < 0.01));
  console.log('step 3 "one more"', (hit.plus1 / N).toFixed(3), '"the same"', (hit.same / N).toFixed(3), '· step 1 "5"', (hit.five / N).toFixed(3), '· step 2 "4"', (hit.three / N).toFixed(3));
  assert.ok(hit.plus1 / N < 0.3); Object.values(TEXT).flat().forEach((x) => lint(x));
});
