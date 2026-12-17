/* qtypes st-2-3-a "קודם מנחשים, אחר כך מחשבים": node --test src/topics/statistics/guess-mean.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, story, story2, why1, wrong1, solvedLines, lesson, medianOf } from './guess-mean.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const sum = (a) => a.reduce((s, v) => s + v, 0);

test('every number recomputed: given mean, new mean (whole, exact), direction', () => {
  const r = seeded(9);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    assert.equal(sum(it.list), it.n * it.m, 'given mean');
    assert.equal(it.list.length, it.n);
    const s2 = sum(it.list) + it.x;
    assert.equal(s2 % (it.n + 1), 0, 'new mean whole');
    assert.equal(s2 / (it.n + 1), it.mean2);
    assert.equal(it.dir, it.mean2 > it.m ? 'up' : it.mean2 < it.m ? 'down' : 'same');
    assert.ok(it.list.every((v) => v >= 30 && v <= 100) && it.x >= 35 && it.x <= 100);
    assert.deepEqual(check(it, [String(it.mean2)]).ok, [true]);
    if (it.j) assert.deepEqual(check(it, [String(it.m)]).ok, [false]);
    const all = [story(it), story2(it), why1(it), wrong1(it), ...solvedLines(it), lesson(it)];
    for (const s of all) { assert.ok(!/undefined|NaN|  |\]\] \[\[/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); }
    assert.ok(solvedLines(it)[2].includes(`${s2} : ${it.n + 1} = ${it.mean2}`.replace(/ /g, ' ')));
  }
});

test('traps get their own messages', () => {
  const r = seeded(4); let it; do it = make(r); while (!it.j || (it.n * it.m + it.x) % it.n === 0);
  assert.match(msgFor(it, { n: it.m, d: 1 }), /כן משתנה/);
  const g = it.n * it.m + it.x; assert.match(msgFor(it, { n: g, d: it.n }), /מחלקים ב-/);
  assert.match(msgFor(it, { n: g, d: 1 }), /הסכום/);
  assert.ok(check(it, ['x']).note);
});

test('anti-guessing: each direction about a third; median and range cues stay far from sure', () => {
  const r = seeded(21); const T = 6000; const d = { up: 0, down: 0, same: 0 };
  let byMedian = 0, inside = 0, byLast = 0;
  for (let t = 0; t < T; t++) {
    const it = make(r); d[it.dir]++;
    const med = medianOf(it.list);
    const g = it.x > med ? 'up' : it.x < med ? 'down' : 'same';
    if (g === it.dir) byMedian++;
    if (it.x > Math.min(...it.list) && it.x < Math.max(...it.list)) inside++;
    const l = it.list[it.list.length - 1]; if ((it.x > l ? 'up' : 'down') === it.dir) byLast++;
  }
  for (const k of Object.keys(d)) assert.ok(Math.abs(d[k] / T - 1 / 3) < 0.03, JSON.stringify(d));
  assert.ok(byMedian / T < 0.42, `median cue ${byMedian / T}`);
  assert.ok(inside / T > 0.45, `inside ${inside / T}`);
  assert.ok(byLast / T < 0.5, `last ${byLast / T}`);
});

test('deck: never the same student twice in a row', () => {
  const d = makeDeck(seeded(2)); let last = '';
  for (let t = 0; t < 300; t++) { const it = d(); assert.notEqual(it.who, last); last = it.who; }
});
