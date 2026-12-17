/* qtypes st-2-5-a "שתי כיתות, אותו ממוצע": node --test src/topics/statistics/same-mean.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, story, solvedLines, why2, wrong2, lesson, rows } from './same-mean.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

test('every number recomputed: the same mean (exact), the two ranges, the tighter group', () => {
  const r = seeded(19);
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    for (const xs of it.lists) {
      assert.equal(xs.reduce((s, v) => s + v, 0), it.m * xs.length, 'mean exact');
      assert.ok(xs.length >= 5 && xs.length <= 7 && new Set(xs).size === xs.length);
      assert.ok(xs.every((v) => v >= 40 && v <= 100));
      const s = [...xs].sort((a, b) => a - b);
      assert.notEqual(Math.abs(xs[xs.length - 1] - xs[0]), s[s.length - 1] - s[0], 'last − first is not the range');
    }
    const rg = it.lists.map((xs) => { const s = [...xs].sort((a, b) => a - b); return s[s.length - 1] - s[0]; });
    assert.deepEqual(it.ranges, rg);
    assert.equal(it.tight, rg[0] < rg[1] ? 0 : 1);
    assert.ok(rg[1 - it.tight] >= 2.5 * rg[it.tight]);
    assert.deepEqual(check(it, rg.map(String)).ok, [true, true]);
    assert.deepEqual(check(it, [String(rg[1]), String(rg[0])]).ok, [false, false]);
    const all = [story(it), ...solvedLines(it), why2(it), wrong2(it, 'same'), wrong2(it, 'g0'), lesson(), ...it.opts.map((o) => o.text), ...rows(it).map((x) => x.name)];
    for (const s of all) { assert.ok(!/undefined|NaN|  |\]\] \[\[/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); }
  }
});

test('traps: last − first, the biggest score, the other range, the mean', () => {
  const it = make(seeded(2));
  const xs = it.lists[0], hi = Math.max(...xs);
  assert.match(msgFor(it, 0, { n: Math.abs(xs[xs.length - 1] - xs[0]), d: 1 }), /לא מסודרים/);
  assert.match(msgFor(it, 0, { n: hi, d: 1 }), /הגבוה/);
  const c = check(it, ['', '5']); assert.ok(c.note);
});

test('anti-guessing: the tighter group is the first / second half the time each', () => {
  const r = seeded(37); const T = 4000; let a = 0, shorter = 0;
  for (let t = 0; t < T; t++) { const it = make(r); if (it.tight === 0) a++; if ((it.lists[0].length < it.lists[1].length ? 0 : it.lists[0].length > it.lists[1].length ? 1 : -1) === it.tight) shorter++; }
  assert.ok(Math.abs(a / T - 0.5) < 0.03, `${a / T}`);
  assert.ok(shorter / T < 0.4, `shorter list cue ${shorter / T}`);
});

test('deck: never the same pair of names twice in a row', () => {
  const d = makeDeck(seeded(4)); let last = '';
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.names[0], last); last = it.names[0]; }
});
