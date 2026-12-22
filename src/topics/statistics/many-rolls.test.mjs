// qtypes st-3-1-d "אלף הטלות": node --test src/topics/statistics/many-rolls.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, card, TEXT, EVENTS, SIZES, OPTS, story, draw, hits, check, msg, solved, right, why, lesson, chartNote, total, results } from './many-rolls.js';
import { seeded } from '../equations-advanced/more-kit.js';
import { lintW, pieces } from '../equations-advanced/more-testkit.mjs';

const fine = (t) => assert.deepEqual(lintW(t), [], t);
const ok = (r) => !!r.ok && r.ok.every(Boolean);
const S = String;
/** the event read from the Hebrew */
function faces(text) {
  const D = [1, 2, 3, 4, 5, 6];
  if (/זוגי$/.test(text)) return D.filter((x) => x % 2 === 0);
  const n = pieces(text).map(Number);
  if (/גדול/.test(text)) return D.filter((x) => x > n[0]);
  return D.filter((x) => n.includes(x));
}
/** all the rolls give one face: the counts at the two ends */
const only = (f) => () => (f - 0.5) / 6;

test('2500 cards: the rolls add up and only grow, k/n from the table and the text, true messages', () => {
  const r = seeded(9), next = makeDeck(seeded(4)), seen = {}, say = {}; let last = null, dist = 0;
  for (let t = 0; t < 2500; t++) {
    const it = next(); assert.notEqual(it.sig, last); last = it.sig; seen[it.ev] = (seen[it.ev] || 0) + 1;
    const F = faces(story(it)); assert.deepEqual(F, EVENTS[it.ev].faces);
    // step 3: the one option equal to the share of the faces
    assert.deepEqual(OPTS.filter((o) => { const [a, b] = o.key.split('/').map(Number); return a * 6 === b * F.length; }).map((o) => o.key), [right(it)]);
    const src = t % 25 === 0 ? only(F[0]) : t % 25 === 1 ? only([1, 2, 3, 4, 5, 6].find((x) => !F.includes(x))) : r;
    let c = null; const sets = [];
    for (const n of SIZES) {
      const was = c; c = draw(c, n, src); sets.push(c);
      assert.equal(c.reduce((s, v) => s + v, 0), n); if (was) was.forEach((v, i) => assert.ok(c[i] >= v));
      const k = F.reduce((s, f) => s + c[f - 1], 0); assert.equal(hits(it, c), k);
      if (t % 25 === 0) assert.equal(k, n); if (t % 25 === 1) assert.equal(k, 0);
      if (n === 1000) { if (t % 25 > 1) dist += Math.abs(k / n - F.length / 6); continue; }
      assert.ok(ok(check(it, c, n, [[S(k), S(n)]]))); assert.ok(ok(check(it, c, n, [[S(2 * k), S(2 * n)]]))); assert.ok(ok(check(it, c, n, [[S(k / n), '']])));
      if (k === 0 || k === n) assert.ok(ok(check(it, c, n, [[S(k / n), '1']])));
      const tries = [[k, 10], [n, k], [n - k, n], [k, n - k], [k + 1, n], [1, 7], F.length === 3 ? [1, 2] : [F.length, 6]];
      for (const [a, b] of tries) {
        if (b === 0) { assert.match(check(it, c, n, [[S(a), '0']]).note, /0/); continue; }
        const res = check(it, c, n, [[S(a), S(b)]]); if (a * n === b * k) { assert.ok(ok(res)); continue; }
        assert.deepEqual(res.ok, [false]); const m = res.msgs[0]; fine(m); say[m.replace(/\d+/g, '#')] = 1;
        if (/עכשיו/.test(m)) assert.ok(n === 100 && b === 10); if (/לא מתאימות/.test(m)) assert.equal(a * n, b * (n - k)); if (/הפוך/.test(m)) assert.ok(a === n && b === k);
        if (/גם את אלה/.test(m)) assert.ok(a === k && b === n - k);
        assert.ok(!m.includes('הסתברות'));   // step 3 stays open
      }
      fine(solved(it, c, n)); const q = pieces(solved(it, c, n)); assert.deepEqual(q, [S(k), S(n), `{${k}|${n}}`]);
    }
    for (const x of results(it, sets)) { assert.ok(x.text.length <= 5, x.text); assert.ok(Math.abs(Number(x.text) * x.n - Math.round(Number(x.text) * x.n)) < 1e-9); }
    [story(it), why(it), lesson(it)].forEach(fine);
    for (const s of [why(it), lesson(it), chartNote]) assert.doesNotMatch(s, /קרוב יותר|קרובה יותר|מקודם/);
  }
  Object.values(seen).forEach((n) => assert.ok(Math.abs(n / 2500 - 0.25) < 0.02));   // a blind guess in step 3: 25%
  assert.ok(dist / 2500 < 0.016); assert.equal(Object.keys(say).length, 5);
  [...Object.values(TEXT).flat(), chartNote, total(10)].forEach(fine);
});
test('notes, not tries', () => {
  const it = card('a', 'even'), c = [1, 2, 2, 1, 3, 1];
  assert.ok(check(it, c, 10, [['', '']]).empty); assert.match(check(it, c, 10, [['', '10']]).note, /המונה/); assert.match(check(it, c, 10, [['4', '']]).note, /המכנה/);
  assert.match(check(it, c, 10, [['4.5', '10']]).note, /שלמים/); assert.ok(ok(check(it, c, 10, [['0.4', '']]))); assert.ok(ok(check(it, c, 10, [['2', '5']])));
  assert.equal(check(it, c, 10, [['0.5', '']]).ok[0], false);
  // a lone "1" = the denominator was forgotten, unless every roll fits
  assert.match(check(card('b', 'six'), c, 10, [['1', '']]).note, /המכנה/); assert.ok(ok(check(it, [0, 10, 0, 0, 0, 0], 10, [['1', '']])));
});
