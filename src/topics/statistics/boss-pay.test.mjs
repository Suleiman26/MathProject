/* qtypes st-2-4-b "המשכורת של המנהל": node --test src/topics/statistics/boss-pay.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, story, meanLine, medianLine, optLabel, whyRight, whyWrong, below, middle, TEXT } from './boss-pay.js';
import { readNum, th } from './num-check.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
// independent: the median by peeling off the smallest and the largest
function peel(xs) {
  const rest = [...xs];
  while (rest.length > 2) { rest.splice(rest.indexOf(Math.min(...rest)), 1); rest.splice(rest.indexOf(Math.max(...rest)), 1); }
  return rest.length === 2 ? (rest[0] + rest[1]) / 2 : rest[0];
}

test('data: realistic, whole mean above every worker, median recomputed, middle of the list is a trap', () => {
  const r = seeded(1);
  const ns = { 5: 0, 6: 0, 7: 0 };
  for (let t = 0; t < 3000; t++) {
    const it = make(r);
    const pays = it.people.map((p) => p.pay);
    ns[it.n]++;
    assert.equal(pays.length, it.n);
    assert.equal(it.people.filter((p) => p.boss).length, 1);
    const workers = it.people.filter((p) => !p.boss).map((p) => p.pay);
    assert.ok(workers.every((w) => w >= 5500 && w <= 9500 && w % 500 === 0));
    assert.equal(new Set(workers).size, workers.length);
    assert.ok(it.top >= 28000 && it.top <= 48000);
    let s = 0; for (const p of pays) s += p;
    assert.equal(s, it.sum);
    assert.ok(Number.isInteger(s / it.n));
    assert.equal(it.mean, s / it.n);
    assert.ok(workers.every((w) => w < it.mean), 'only the top salary is above the mean');
    assert.equal(below(it), it.n - 1);
    assert.equal(it.median, peel(pays));
    assert.ok(it.median * 1.3 <= it.mean, 'the median is far below the mean');
    const n = it.n, mid = n % 2 ? pays[(n - 1) / 2] : (pays[n / 2 - 1] + pays[n / 2]) / 2;
    assert.notEqual(mid, it.median, 'the middle of the unsorted list is not the median');
    assert.deepEqual(it.sorted, [...pays].sort((a, b) => a - b));
    assert.deepEqual(middle(n).map((i) => it.sorted[i]).reduce((a, b) => a + b, 0) / middle(n).length, it.median);
  }
  assert.ok(Object.values(ns).every((c) => c > 400), JSON.stringify(ns));
});

test('checking: right answers in any writing, every trap has its own message, notes are not counted', () => {
  const r = seeded(2);
  for (let t = 0; t < 1000; t++) {
    const it = make(r);
    assert.deepEqual(check(it, [String(it.mean), String(it.median)]).ok, [true, true]);
    assert.deepEqual(check(it, [th(it.mean), `${th(it.median)} ₪`]).ok, [true, true]);
    assert.ok(check(it, ['', '']).empty);
    assert.ok(check(it, [String(it.mean), '']).note.includes('החציון'));
    assert.ok(check(it, ['abc', String(it.median)]).note.includes('מספר'));
    const sumR = check(it, [String(it.sum), String(it.median)]);
    assert.deepEqual(sumR.ok, [false, true]);
    assert.match(sumR.msgs[0], /סכום המשכורות/);
    assert.match(msgFor(it, 0, it.median), /הוא החציון/);
    const noTop = (it.sum - it.top) / (it.n - 1);
    if (noTop !== it.median) assert.match(msgFor(it, 0, noTop), /שכחתם/);
    assert.match(msgFor(it, 1, it.mean), /הוא הממוצע/);
    const pays = it.people.map((p) => p.pay), n = it.n;
    const mid = n % 2 ? pays[(n - 1) / 2] : (pays[n / 2 - 1] + pays[n / 2]) / 2;
    if (mid !== it.mean) assert.match(msgFor(it, 1, mid), /קודם מסדרים/);
    if (n % 2 === 0) {
      const a = it.sorted[n / 2 - 1];
      if (a !== mid && a !== it.mean) assert.match(msgFor(it, 1, a), /מספר זוגי/);
    }
  }
  assert.equal(readNum('13,400'), 13400);
  assert.equal(readNum('7250'), 7250);
  assert.equal(readNum('7,5'), 7.5);
});

test('texts: math right, clean', () => {
  const d = makeDeck(seeded(3));
  let prev = null;
  for (let t = 0; t < 1500; t++) {
    const it = d();
    assert.notEqual(it.place, prev, 'no place twice in a row');
    prev = it.place;
    const ml = meanLine(it).replace(/,(?=\d{3})/g, '').replace(/\u00a0/g, ' ');
    const m = /\[\[(\d+) : (\d+) = (\d+)\]\]/.exec(ml);
    assert.ok(m && Number(m[1]) / Number(m[2]) === Number(m[3]), ml);
    const dl = medianLine(it).replace(/,(?=\d{3})/g, '').replace(/\u00a0/g, ' ');
    const e = /\(\s*(\d+) \+ (\d+)\) : 2 = ([\d.]+)/.exec(dl);
    if (it.n % 2 === 0) assert.ok(e && (Number(e[1]) + Number(e[2])) / 2 === Number(e[3]) && Number(e[3]) === it.median, dl);
    else assert.ok(dl.includes(`[[${it.median}]]`), dl);
    const all = [story(it), meanLine(it), medianLine(it), optLabel(it, 'mean'), optLabel(it, 'median'), whyRight(it), whyWrong(it),
      msgFor(it, 0, 1), msgFor(it, 1, 1), msgFor(it, 0, it.sum), msgFor(it, 1, it.mean)];
    for (const s of all) {
      assert.ok(!/undefined|NaN|null|Infinity/.test(s), s);
      assert.ok(!/ {2}/.test(s), s);
      assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
    }
    assert.deepEqual([...it.opts].sort(), ['mean', 'median']);
  }
  assert.ok(Object.values(TEXT).every((x) => typeof x === 'string' && x.length));
});

test('step 2 option order is random (the place of the right answer is no cue)', () => {
  const d = makeDeck(seeded(4));
  let first = 0;
  for (let t = 0; t < 2000; t++) if (d().opts[0] === 'median') first++;
  assert.ok(first > 900 && first < 1100, `median first ${first}`);
});
