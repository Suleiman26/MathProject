/* qtypes st-3-1-g "הסתברות מטבלת סקר": node --test src/topics/statistics/survey-prob.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, msgTotal, table, solvedLines, answers, asks, rowsOf, story, TEXT } from './survey-prob.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const red = (n, d) => { let a = n, b = d; while (b) [a, b] = [b, a % b]; return [n / a, d / a]; };
const cells = (it) => table(it).rows.map((row) => Number(row[1].replace(/[[\]]/g, '')));

test('data: the table adds up, answers recomputed from the table itself', () => {
  const r = seeded(21), Ks = { 3: 0, 4: 0 };
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    Ks[it.K]++;
    const fig = table(it), cnt = cells(it);
    assert.ok(it.N >= 20 && it.N <= 36);
    assert.equal(new Set(cnt).size, cnt.length);
    assert.ok(cnt.every((c) => c >= 2));
    const of = (name) => cnt[fig.rows.findIndex((row) => row[0] === name)];
    assert.equal(new Set([it.A, it.B, it.C]).size, 3);
    const [tot, [n1, d1], [n2, d2]] = answers(it);
    assert.equal(tot, cnt.reduce((s, v) => s + v, 0));
    assert.equal(n1, of(it.A)); assert.equal(d1, tot);
    assert.equal(n2, of(it.B) + of(it.C)); assert.equal(d2, tot);
    assert.ok(n1 * it.K !== it.N && n2 * it.K !== 2 * it.N, 'the "1/K" traps are never right');
  }
  assert.ok(Ks[3] > 1000 && Ks[4] > 2000, JSON.stringify(Ks));
});

test('board #216: one question at a time, and the total is not given before it is asked', () => {
  const r = seeded(25);
  for (let t = 0; t < 2000; t++) {
    const it = make(r);
    assert.equal(asks(it).length, 3); assert.equal(TEXT.labels.length, 3); assert.equal(solvedLines(it).length, 3);
    for (const [k, q] of asks(it).entries()) { assert.equal((q.match(/\?/g) || []).length, 1, q); assert.equal(rowsOf(it, k).length, 1); }
    const before = [story(it), asks(it)[0], ...table(it).head, ...table(it).rows.flat()].join(' ');
    for (const m of before.matchAll(/\d+/g)) assert.notEqual(Number(m[0]), it.N, before);
    for (let v = 1; v <= 60; v++) {
      const c = check(it, 0, [String(v)]);
      if (v === it.N) { assert.deepEqual(c.ok, [true]); continue; }
      assert.deepEqual(c.ok, [false]);
      assert.equal(c.msgs.length, 1);
      assert.ok(!c.msgs[0].includes(`[[${it.N}]]`), 'the hint does not give the total');
      const i = it.counts.indexOf(v);
      if (/הוא רק מספר/.test(c.msgs[0])) assert.ok(i >= 0 && c.msgs[0].includes(it.cats[i]));
      if (/מספר התשובות/.test(c.msgs[0])) assert.equal(v, it.K);
    }
    assert.ok(check(it, 0, ['']).empty); assert.match(check(it, 0, ['abc']).note, /מספר בלבד/);
    assert.match(msgTotal(it, it.N + 1), /חברו/);
  }
});

test('checking: any equal fraction is right; traps named; notes not counted', () => {
  const r = seeded(22);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const [, a, b] = answers(it);
    for (const [k, [n, d]] of [[1, a], [2, b]]) {
      const [p, q] = red(n, d);
      for (const f of [[n, d], [p, q], [p * 2, q * 2]]) assert.deepEqual(check(it, k, [f.map(String)]).ok, [true]);
      assert.ok(check(it, k, [['', '']]).empty);
      assert.match(check(it, k, [[String(n), '']]).note, /השלימו/);
      assert.match(check(it, k, [[String(n), '0']]).note, /שלמים/);
      for (let x = 0; x <= 12; x++) for (let y = 1; y <= 40; y += 3) assert.equal(check(it, k, [[String(x), String(y)]]).ok[0], x * d === n * y);
    }
    assert.match(msgFor(it, 0, { n: 1, d: it.K }), /תשובות/);
    assert.match(msgFor(it, 0, { n: it.cA, d: it.N - it.cA }), /לא רק/);
    assert.match(msgFor(it, 0, { n: it.N, d: it.cA }), /הפכתם/);
    assert.match(msgFor(it, 1, { n: it.cB, d: it.N }), /שתי הקבוצות/);
    assert.match(msgFor(it, 1, { n: 2, d: it.K }), /אין אותו סיכוי/);
  }
});

test('solved lines: the shown sums and fractions are the right ones', () => {
  const r = seeded(23);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const [[l0], [l1], [l2]] = solvedLines(it);
    const sum = /\[\[([\d + ]+) = (\d+)\]\]/.exec(l0);
    assert.deepEqual(sum[1].split(' + ').map(Number), cells(it));
    assert.equal(Number(sum[2]), cells(it).reduce((s, v) => s + v, 0));
    const f1 = /\{(\d+)\|(\d+)\}/.exec(l1).slice(1).map(Number);
    assert.deepEqual(f1, [it.cA, it.N]);
    const s = /\[\[(\d+) \+ (\d+) = (\d+)\]\]/.exec(l2).slice(1).map(Number);
    assert.equal(s[0] + s[1], s[2]); assert.equal(s[2], it.cB + it.cC);
    for (const m of [...l1.matchAll(/\{(\d+)\|(\d+)\} = \{(\d+)\|(\d+)\}/g), ...l2.matchAll(/\{(\d+)\|(\d+)\} = \{(\d+)\|(\d+)\}/g)]) {
      const [a, b, c, d] = m.slice(1).map(Number); assert.equal(a * d, b * c); assert.deepEqual(red(a, b), [c, d]);
    }
  }
  const d = makeDeck(seeded(24)); let p = d();
  for (let t = 0; t < 100; t++) { const it = d(); assert.notEqual(it.ctx, p.ctx); p = it; }
});
