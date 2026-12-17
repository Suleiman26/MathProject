/* qtypes st-2-5-e "מכפילים את כולם": node --test src/topics/statistics/mul-all.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check1, msg1, msg2, head, ask1, solved1, goal2, solved2, timesText, mulText, STOPS, AXIS } from './mul-all.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); };

test('every number recomputed from the grades; one slider stop hits the target; all dots on the axis', () => {
  const r = seeded(21);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const hi = Math.max(...it.vals), lo = Math.min(...it.vals);
    assert.equal(it.hi, hi); assert.equal(it.lo, lo); assert.equal(it.R, hi - lo);
    assert.ok(lo >= 1 && it.R >= 3 && it.R <= 8 && [2, 3, 4].includes(it.k));
    // step 1: the range after ×k, computed on the multiplied grades
    const kv = it.vals.map((v) => v * it.k);
    assert.deepEqual(check1(it, [String(Math.max(...kv) - Math.min(...kv))]).ok, [true]);
    // step 2: halves; exactly one stop gives the target, and it is not ×1 or ×k
    const hits = STOPS.filter((s) => { const m = it.vals.map((v) => v * s); return Math.max(...m) - Math.min(...m) === 2 * it.T; });
    assert.deepEqual(hits, [it.m]); assert.ok(it.m !== 2 && it.m !== 2 * it.k);
    assert.ok(hi * 4 <= AXIS);
    // traps never equal the answer
    assert.ok(it.R !== it.R * it.k && it.R + it.k !== it.R * it.k && hi * it.k !== it.R * it.k);
    for (const s of [head(it), ask1(it), solved1(it), goal2(it), solved2(it), msg1(it, { n: it.R, d: 1 }), msg1(it, { n: 1, d: 1 }), ...STOPS.filter((s) => s !== it.m).map((s) => msg2(it, s))]) clean(s);
  }
});

test('texts: halves exact; trap messages; slider direction', () => {
  assert.equal(timesText(7, 3), '10.5'); assert.equal(timesText(6, 3), '9'); assert.equal(mulText(5), '2.5'); assert.equal(mulText(8), '4');
  const it = { vals: [3, 5, 6, 9], lo: 3, hi: 9, R: 6, k: 2, m: 5, T: 15 };
  assert.match(msg1(it, { n: 6, d: 1 }), /בחיבור/); assert.match(msg1(it, { n: 8, d: 1 }), /הוספתם/); assert.match(msg1(it, { n: 18, d: 1 }), /הגבוה החדש/);
  assert.match(msg2(it, 4), /ימינה/); assert.match(msg2(it, 8), /שמאלה/);
});

test('anti-guessing: the answer of step 1 spread; the target stop spread', () => {
  const r = seeded(5); const T = 6000; const ans = {}, stops = {};
  for (let t = 0; t < T; t++) { const it = make(r); ans[it.R * it.k] = (ans[it.R * it.k] || 0) + 1; stops[it.m] = (stops[it.m] || 0) + 1; }
  const top = Math.max(...Object.values(ans)) / T, topS = Math.max(...Object.values(stops)) / T;
  console.log('top step-1 answer share', top.toFixed(3), 'top stop share', topS.toFixed(3), JSON.stringify(stops));
  assert.ok(top < 0.15 && topS < 0.35);
});

test('deck: never the same (k, R) twice in a row', () => {
  const d = makeDeck(seeded(9)); let last = null;
  for (let t = 0; t < 300; t++) { const it = d(); if (last) assert.ok(it.k !== last.k || it.R !== last.R); last = it; }
});
