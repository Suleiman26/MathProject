/* qtypes st-2-3-d "נקודת האיזון": node --test src/topics/statistics/balance-point.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, sides, sideText, msg, solved, head, tilt, LO, HI, lesson } from './balance-point.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); };
/* independent: the moment about p by brute force, one weight at a time (signed) */
const moment = (vals, p) => { let m = 0; for (const v of vals) m += v - p; return m; };

test('every number recomputed: exactly one balance position, it is the mean; the shown sums', () => {
  const r = seeded(23);
  for (let t = 0; t < 6000; t++) {
    const it = make(r);
    assert.ok([3, 4, 5].includes(it.n) && it.vals.length === it.n);
    assert.ok(it.vals.every((v) => Number.isInteger(v) && v >= LO && v <= HI));
    const bal = [];
    for (let p = LO; p <= HI; p++) {
      const s = sides(it.vals, p);
      let L = 0, R = 0;
      it.vals.forEach((v) => { if (v < p) L += p - v; if (v > p) R += v - p; });
      assert.equal(s.L, L); assert.equal(s.R, R);
      assert.equal(s.R - s.L, moment(it.vals, p));
      if (L === R) bal.push(p);
      if (p !== it.mean) { const m = msg(it, p); clean(m); assert.ok(m.includes(`[[${L}]]`) && m.includes(`[[${R}]]`)); assert.ok(m.includes(L > R ? 'שמאלה' : 'ימינה')); }
      const a = tilt(it, p); assert.ok(Math.abs(a) <= 9 && Math.sign(a) === Math.sign(R - L));
    }
    assert.deepEqual(bal, [it.mean]);
    let tot = 0; for (const v of it.vals) tot += v;
    assert.equal(tot, it.mean * it.n, 'mean = sum : n');
    assert.ok(Math.abs(it.p0 - it.mean) >= 3);
    assert.ok(it.vals[it.n - 1] - it.vals[0] >= 5);
    assert.ok(new Set(it.vals).size >= it.n - 1);
    const sv = solved(it); clean(sv);
    assert.ok(sv.includes(`(${it.vals.join(' + ')}) : ${it.n} = ${it.mean}`));
    clean(head(it));
  }
  assert.equal(sideText([3, 1]), '3 + 1 = 4'); assert.equal(sideText([4]), '4'); assert.equal(sideText([]), '0');
  clean(lesson);
});

test('the example of the idea: 2, 4, 9 balances at 5 (left 3 and 1, right 4)', () => {
  const it = { vals: [2, 4, 9], n: 3, mean: 5 };
  const s = sides(it.vals, 5);
  assert.deepEqual(s.left, [3, 1]); assert.deepEqual(s.right, [4]);
  assert.equal(solved(it), 'הקרש מתאזן ב-[[5]]: משמאל [[3 + 1 = 4]] ומימין [[4]], וזה בדיוק הממוצע [[(2 + 4 + 9) : 3 = 5]]');
});

test('shortcuts stay near chance: middle of the span, the median, the middle of the line, the start', () => {
  const r = seeded(5);
  const N = 20000;
  let mid = 0, med = 0, five = 0, onW = 0, start = 0;
  const means = {};
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const s = it.vals;
    if (s[0] + s[it.n - 1] === 2 * it.mean) mid++;
    const m2 = it.n % 2 ? 2 * s[(it.n - 1) / 2] : s[it.n / 2 - 1] + s[it.n / 2];
    if (m2 === 2 * it.mean) med++;
    if (it.mean === 5) five++;
    if (s.includes(it.mean)) onW++;
    if (it.p0 === it.mean) start++;
    means[it.mean] = (means[it.mean] || 0) + 1;
  }
  console.log('midrange', mid / N, 'median', (med / N).toFixed(3), 'mean=5', (five / N).toFixed(3), 'on a weight', (onW / N).toFixed(3), 'means', JSON.stringify(means));
  assert.equal(mid, 0); assert.equal(start, 0);
  assert.ok(med / N < 0.15, `median ${med / N}`);
  assert.ok(five / N < 0.25, `mean 5 ${five / N}`);
  assert.ok(onW / N < 0.25, `on a weight ${onW / N}`);
});

test('deck: no same data within 8 cards', () => {
  const d = makeDeck(seeded(9));
  const ids = []; for (let t = 0; t < 400; t++) ids.push(d().vals.join(','));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j <= i + 8 && j < ids.length; j++) assert.notEqual(ids[i], ids[j]);
});
