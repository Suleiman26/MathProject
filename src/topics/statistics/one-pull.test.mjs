/* qtypes st-2-3-f "נתון אחד מושך": node --test src/topics/statistics/one-pull.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, dec, meanOf, msg1, msg2, check2, head, goalLine, solved1, solved2, ask2, MAX, plotMax } from './one-pull.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: the mean in thousandths, by whole-number arithmetic only (n divides 1000·sum for n = 4, 5, 8) */
const milli = (xs) => { const s = xs.reduce((a, b) => a + b, 0) * 1000; assert.equal(s % xs.length, 0); return s / xs.length; };

test('every number recomputed: x gives the target exactly and is the only slider value that does; the rise', () => {
  const r = seeded(17);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    assert.ok([4, 5, 8].includes(it.n)); assert.equal(it.fixed.length, it.n - 1);
    assert.equal(milli([...it.fixed, it.x]), it.T * 1000);
    let hits = 0; for (let y = 0; y <= MAX; y++) if (milli([...it.fixed, y]) === it.T * 1000) hits++;
    assert.equal(hits, 1);
    assert.ok(it.x >= 14 && it.x <= 54 && it.x + it.R <= MAX && it.x > it.T);
    const rise = milli([...it.fixed, it.x + it.R]) - milli([...it.fixed, it.x]);
    assert.equal(rise * it.d.d, 1000 * it.d.n, 'rise = d');
    assert.deepEqual(check2(it, [dec(it.d)]).ok, [true]);
    // the shown mean text equals the exact mean
    const y = it.x0, m = meanOf(it.fixed, y);
    assert.equal(Math.round(Number(dec(m)) * 1000), milli([...it.fixed, y]));
    for (const s of [head(it), goalLine(it), solved1(it), solved2(it), ask2(it), msg1(it, it.x0), msg2(it, { n: it.R, d: 1 }), msg2(it, { n: 7, d: 1 })]) {
      assert.ok(!/undefined|NaN|null|  /.test(s), s);
      assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`);
    }
  }
});

test('traps: typing the rise, dividing by n − 1, the new mean; slider messages point the right way', () => {
  const r = seeded(5); const it = make(r);
  assert.match(msg2(it, { n: it.R, d: 1 }), /הסכום/);
  assert.match(msg2(it, { n: it.R, d: it.n - 1 }), /כולל/);
  assert.match(msg1(it, 0), /למעלה/); assert.match(msg1(it, 60), /למטה/);
  assert.ok(check2(it, ['1.5.1']).note); assert.deepEqual(check2(it, ['1/2']).ok, undefined);
  assert.equal(dec({ n: 57, d: 8 }), '7.125'); assert.equal(dec({ n: 10, d: 1 }), '10');
});

test('anti-guessing: "type 1", "type the rise : 5", "type the rise"', () => {
  const r = seeded(29); const T = 6000; let one = 0, five = 0, rise = 0; const ns = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    if (it.d.n === it.d.d) one++;
    if (it.R * it.d.d === 5 * it.d.n) five++;
    if (it.R * it.d.d === it.d.n) rise++;
    ns[it.n] = (ns[it.n] || 0) + 1;
  }
  console.log('type-1', (one / T).toFixed(3), 'rise:5', (five / T).toFixed(3), 'ns', JSON.stringify(ns));
  assert.ok(one / T <= 0.25 && five / T <= 0.3 && rise === 0);
});

test('deck: never the same (n, answer) twice in a row', () => {
  const d = makeDeck(seeded(3)); let last = null;
  for (let t = 0; t < 200; t++) { const it = d(); if (last) assert.ok(it.n !== last.n || it.d.n * last.d.d !== last.d.n * it.d.d); last = it; }
});

test('review fix: the chart is scaled to the card (both answers and the target fit; never the whole 0–60 for small cards)', () => {
  const r = seeded(13); let small = 0; const T = 3000;
  for (let t = 0; t < T; t++) {
    const it = make(r); const P = plotMax(it);
    assert.ok(P <= MAX && P % 10 === 0 && it.x + it.R <= P && 2 * it.T <= P && Math.max(...it.fixed) <= P);
    if (P < MAX) small++;
  }
  assert.ok(small / T > 0.3, `scaled cards ${small}`);
});
