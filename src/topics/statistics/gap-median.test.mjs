/* qtypes st-2-4-c "הנתון החסר והחציון": node --test src/topics/statistics/gap-median.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, given, solvedLine, lesson, ODD_SHARE } from './gap-median.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: the median of the full list as a fraction [num, den] */
const median2 = (xs) => { const n = xs.length; return n % 2 ? [xs[(n - 1) / 2], 1] : [xs[n / 2 - 1] + xs[n / 2], 2]; };

test('every number recomputed: the given median is the full list\'s; the missing value is the only one that fits', () => {
  const r = seeded(17);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const full = it.shown.map((v) => (v === null ? it.x : v));
    assert.ok(full.every((v, i) => i === 0 || full[i - 1] < v), 'sorted, all different');
    const [mn, md] = median2(full);
    assert.equal(it.med.n * md, mn * it.med.d, 'median');
    assert.equal(it.shown.filter((v) => v === null).length, 1);
    // unique: no other whole value in the gap's range gives the same median
    const lo = it.gap ? full[it.gap - 1] + 1 : 0, hi = it.gap < it.n - 1 ? full[it.gap + 1] - 1 : 200;
    for (let y = lo; y <= hi; y++) {
      if (y === it.x) continue;
      const f2 = full.slice(); f2[it.gap] = y; const [a, b] = median2(f2);
      assert.notEqual(a * it.med.d, it.med.n * b, 'unique');
    }
    if (it.n % 2 === 0) assert.ok(it.gap === it.n / 2 - 1 || it.gap === it.n / 2);
    else assert.equal(it.gap, (it.n - 1) / 2);
    assert.deepEqual(check(it, [String(it.x)]).ok, [true]);
    for (const s of [given(it), solvedLine(it), lesson(it)]) { assert.ok(!/undefined|NaN|null|  |\]\] \[\[/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); }
  }
});

test('traps: typing the median (even count), twice the median, out of order', () => {
  const r = seeded(5); let it; do it = make(r); while (it.other === null);
  assert.match(msgFor(it, it.med), /זוגי/);
  assert.match(msgFor(it, { n: 2 * it.med.n, d: it.med.d }), /הסכום/);
  assert.ok(check(it, ['8.5.1']).note);
  assert.deepEqual(check(it, [String(it.x) + '.0']).ok, [true]);
});

test('anti-guessing: "type the median" wins only the odd ones (≈ 20%); half medians appear', () => {
  const r = seeded(29); const T = 6000; let medWins = 0, half = 0;
  for (let t = 0; t < T; t++) { const it = make(r); if (it.med.d === 1 && it.med.n === it.x) medWins++; if (it.med.d === 2) half++; }
  assert.ok(Math.abs(medWins / T - ODD_SHARE) < 0.03, `median wins ${medWins / T}`);
  assert.ok(half / T > 0.25, `half ${half / T}`);
});

test('deck: never the same story twice in a row', () => {
  const d = makeDeck(seeded(3)); let last = '';
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.story, last); last = it.story; }
});
