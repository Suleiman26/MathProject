/* qtypes st-2-4-a "חציון מטבלת שכיחויות": node --test src/topics/statistics/freq-median.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check1, check2, check3, msg1, msg3, ask2, solved1, solved2, solved3, places, STORIES } from './freq-median.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: expand the table into the sorted data list; the median as [num, den] */
const expand = (it) => it.vals.flatMap((v, i) => Array(it.f[i]).fill(v));
const median2 = (xs) => { const n = xs.length; return n % 2 ? [xs[(n - 1) / 2], 1] : [xs[n / 2 - 1] + xs[n / 2], 2]; };
const txt = (med) => (med[1] === 1 ? String(med[0]) : String(med[0] / 2));

test('every number recomputed from the expanded list', () => {
  const r = seeded(17);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const xs = expand(it);
    assert.equal(xs.length, it.n); assert.ok(it.n >= 15 && it.n <= 30);
    assert.ok(it.f.every((x) => x >= 1 && x <= 9)); assert.ok(it.vals.length === 5 || it.vals.length === 6);
    const [mn, md] = median2(xs);
    assert.equal(it.med.n * md, mn * it.med.d);
    if (it.n % 2) assert.deepEqual(it.mids, [(it.n + 1) / 2]); else assert.deepEqual(it.mids, [it.n / 2, it.n / 2 + 1]);
    it.mids.forEach((p, k) => assert.equal(xs[p - 1], it.at[k]));
    const pl = places(it.f); assert.equal(pl[pl.length - 1][1], it.n); assert.equal(pl[0][0], 1);
    assert.deepEqual(check1(it, [String(it.n)]).ok, [true]);
    assert.deepEqual(check2(it, it.mids.map(String)).ok, it.mids.map(() => true));
    if (it.mids.length === 2) assert.deepEqual(check2(it, it.mids.slice().reverse().map(String)).ok, [true, true]);
    assert.deepEqual(check3(it, [txt([mn, md])]).ok, [true]);
    for (const s of [ask2(it), solved1(it), solved2(it), solved3(it), msg1(it, { n: it.vals.length, d: 1 }), msg3(it, { n: it.mids[0], d: 1 }), msg3(it, { n: 999, d: 1 })]) {
      assert.ok(!/undefined|NaN|null|  /.test(s), s);
      assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`);
      assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
    }
  }
});

test('traps: n : 2 for odd, the same place twice, a middle value instead of their mean', () => {
  const r = seeded(5);
  let it; do it = make(r); while (it.n % 2 === 0);
  const c = check2(it, [String(it.n / 2)]); assert.deepEqual(c.ok, [false]); assert.match(c.msgs[0], /אינו מקום/);
  do it = make(r); while (!(it.n % 2 === 0 && it.at[0] !== it.at[1]));
  const d = check2(it, [String(it.mids[0]), String(it.mids[0])]); assert.deepEqual(d.ok, [true, false]);
  assert.match(msg3(it, { n: it.at[0], d: 1 }), /הממוצע/);
  assert.ok(check3(it, ['1.5.']).note); assert.ok(check1(it, ['']).empty);
});

test('anti-guessing: type the mode, type the middle row, odd/even, split rows', () => {
  const r = seeded(29); const T = 6000; let mode = 0, midRow = 0, odd = 0, split = 0, even = 0; const st = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    const m = it.mode[Math.floor(r() * it.mode.length)];
    if (it.med.d === 1 && it.med.n === m) mode++;
    const mr = it.vals[it.midRows[Math.floor(r() * it.midRows.length)]];
    if (it.med.d === 1 && it.med.n === mr) midRow++;
    if (it.n % 2) odd++; else { even++; if (it.at[0] !== it.at[1]) split++; }
    st[it.st.key] = 1;
  }
  console.log('mode', (mode / T).toFixed(3), 'middle-row', (midRow / T).toFixed(3), 'odd', (odd / T).toFixed(3), 'split of even', (split / even).toFixed(3));
  assert.ok(mode / T <= 0.35 && midRow / T <= 0.35);
  assert.ok(Math.abs(odd / T - 0.5) < 0.03);
  assert.ok(split / even >= 0.25);
  assert.equal(Object.keys(st).length, STORIES.length);
});

test('deck: never the same story twice in a row', () => {
  const d = makeDeck(seeded(3)); let last = '';
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.st.key, last); last = it.st.key; }
});

test('review fix: a non-whole place shows "n : 2 = …" only when it is true; one word for the sorted list', () => {
  const r = seeded(5);
  let it; do it = make(r); while (it.n % 2 === 0);
  const half = check2(it, [String(it.n / 2)]).msgs[0];
  assert.ok(half.includes(`${it.n} : 2 = ${it.n / 2}`), half);
  const other = check2(it, [String(it.n / 2 + 1)]).msgs[0];
  assert.ok(!/ : 2 = /.test(other), other); assert.match(other, /מקום הוא מספר שלם/);
  for (let t = 0; t < 300; t++) {
    const x = make(r);
    for (const s of [ask2(x), ...check2(x, x.mids.map(() => '0.5')).msgs, ...check2(x, x.mids.map(() => '99')).msgs, msg3(x, x.mode[0])]) assert.ok(!/בשורה המסודרת|מקום בשורה|באמצע השורה/.test(s), s);
  }
});

test('review fix: a wrong median that is a table value is never called "the place"', () => {
  const r = seeded(9);
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    for (const p of it.mids) if (it.vals.includes(p) && !(p === it.med.n && it.med.d === 1)) assert.ok(!/הוא המקום/.test(msg3(it, { n: p, d: 1 })));
  }
});
