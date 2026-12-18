/* qtypes st-2-2-g "שכיח מדיאגרמת נקודות": node --test src/topics/statistics/dot-mode.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check1, check2, msg1, msg2, question, solved1, solved2, STORIES } from './dot-mode.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const raw = (it) => it.vals.flatMap((v, i) => Array(it.f[i]).fill(v)); // the data list the dots stand for
const tests = { more: (v, k) => v > k, atleast: (v, k) => v >= k, less: (v, k) => v < k, atmost: (v, k) => v <= k };

test('every number recomputed from the raw data list', () => {
  const r = seeded(17);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const data = raw(it);
    assert.equal(data.length, it.n); assert.ok(it.n >= 12 && it.n <= 20);
    const c = new Map(); for (const v of data) c.set(v, (c.get(v) || 0) + 1);
    const e = [...c.entries()].sort((a, b) => b[1] - a[1]);
    assert.equal(e[0][0], it.mode); assert.ok(e[0][1] > e[1][1], 'single mode');
    assert.equal(e[0][1], it.m); assert.ok(it.m <= 8);
    assert.equal(data.filter((v) => tests[it.kind](v, it.k)).length, it.ans);
    assert.ok(it.k > it.st.lo && it.k < it.st.hi && data.includes(it.k));
    assert.ok(it.ans > 0 && it.ans < it.n);
    assert.deepEqual(check1(it, [String(it.mode)]).ok, [true]);
    assert.deepEqual(check2(it, [String(it.ans)]).ok, [true]);
    for (const s of [question(it), solved1(it), solved2(it), msg1(it, it.m), msg1(it, it.vals[0] === it.mode ? it.vals[1] : it.vals[0]), msg2(it, it.n), msg2(it, it.ans + 1)]) {
      assert.ok(!/undefined|NaN|null|  /.test(s), s);
      assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`);
      assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
    }
  }
});

test('traps name the mistake', () => {
  const r = seeded(5);
  let it; do it = make(r); while (it.kind !== 'more');
  const atleast = raw(it).filter((v) => v >= it.k).length;
  assert.match(msg2(it, atleast), /לא כולל/);
  assert.match(msg2(it, it.n), /כל הנקודות/);
  if (it.m !== it.mode) assert.match(msg1(it, it.m), /מספר הנקודות/);
  assert.ok(check1(it, ['2.5']).note); assert.ok(check2(it, ['']).empty);
});

test('anti-guessing: middle of the axis, dot count = value, every story and kind', () => {
  const r = seeded(29); const T = 6000; let mid = 0, same = 0; const kinds = {}, st = {}, pos = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    const L = it.vals.length;
    const mids = L % 2 ? [it.vals[(L - 1) / 2]] : [it.vals[L / 2 - 1], it.vals[L / 2]];
    if (mids[Math.floor(r() * mids.length)] === it.mode) mid++;
    if (it.m === it.mode) same++;
    kinds[it.kind] = 1; st[it.st.key] = 1; pos[it.mi] = (pos[it.mi] || 0) + 1;
  }
  console.log('middle-of-axis', (mid / T).toFixed(3), 'count=value', (same / T).toFixed(3));
  assert.ok(mid / T <= 0.25, `middle ${mid / T}`);
  assert.ok(same / T <= 0.15, `same ${same / T}`);
  assert.equal(Object.keys(kinds).length, 4); assert.equal(Object.keys(st).length, STORIES.length);
  for (const c of Object.values(pos)) assert.ok(c / T <= 0.3, `position ${c / T}`);
});

test('deck: never the same story twice in a row', () => {
  const d = makeDeck(seeded(3)); let last = '';
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.st.key, last); last = it.st.key; }
});

test('review fix: boundary messages never say "the dots above k" (reads as "greater than k")', () => {
  const r = seeded(31);
  for (let t = 0; t < 3000; t++) {
    const it = make(r);
    for (let v = 0; v <= it.n; v++) { const m = msg2(it, v); assert.ok(!/שמעל|שמעליו/.test(m), m); assert.ok(!/undefined/.test(m), m); }
  }
});
