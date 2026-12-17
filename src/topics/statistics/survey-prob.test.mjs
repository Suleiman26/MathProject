/* qtypes st-3-1-g "הסתברות מטבלת סקר": node --test src/topics/statistics/survey-prob.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, table, solvedLines, answers } from './survey-prob.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const red = (n, d) => { let a = n, b = d; while (b) [a, b] = [b, a % b]; return [n / a, d / a]; };

test('data: the table adds up, answers recomputed from the table itself', () => {
  const r = seeded(21), Ks = { 3: 0, 4: 0 };
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    Ks[it.K]++;
    const fig = table(it);
    const cnt = fig.rows.map((row) => Number(row[1].replace(/[[\]]/g, '')));
    assert.equal(cnt.reduce((s, v) => s + v, 0), it.N);
    assert.ok(it.N >= 20 && it.N <= 36);
    assert.equal(new Set(cnt).size, cnt.length);
    assert.ok(cnt.every((c) => c >= 2));
    const of = (name) => cnt[fig.rows.findIndex((row) => row[0] === name)];
    assert.equal(new Set([it.A, it.B, it.C]).size, 3);
    const [[n1, d1], [n2, d2]] = answers(it);
    assert.equal(n1, of(it.A)); assert.equal(d1, it.N);
    assert.equal(n2, of(it.B) + of(it.C)); assert.equal(d2, it.N);
    assert.ok(n1 * it.K !== it.N && n2 * it.K !== 2 * it.N, 'the "1/K" traps are never right');
  }
  assert.ok(Ks[3] > 1000 && Ks[4] > 2000, JSON.stringify(Ks));
});

test('checking: any equal fraction is right; traps named; notes not counted', () => {
  const r = seeded(22);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const [[n1, d1], [n2, d2]] = answers(it);
    assert.deepEqual(check(it, [[String(n1), String(d1)], [String(n2), String(d2)]]).ok, [true, true]);
    const r1 = red(n1, d1), r2 = red(n2, d2);
    assert.deepEqual(check(it, [r1.map(String), [String(r2[0] * 2), String(r2[1] * 2)]]).ok, [true, true]);
    assert.ok(check(it, [['', ''], ['', '']]).empty);
    assert.match(check(it, [[String(n1), ''], ['', '']]).note, /השלימו/);
    assert.match(check(it, [[String(n1), '0'], ['1', '2']]).note, /שלמים/);
    assert.match(msgFor(it, 0, { n: 1, d: it.K }), /תשובות/);
    assert.match(msgFor(it, 0, { n: it.cA, d: it.N - it.cA }), /לא רק/);
    assert.match(msgFor(it, 0, { n: it.N, d: it.cA }), /הפכתם/);
    assert.match(msgFor(it, 1, { n: it.cB, d: it.N }), /שתי הקבוצות/);
    assert.match(msgFor(it, 1, { n: 2, d: it.K }), /אין אותו סיכוי/);
    assert.equal(check(it, [['1', String(it.K)], ['1', '2']]).msgs.length, check(it, [['1', String(it.K)], ['1', '2']]).ok.filter((x) => !x).length);
  }
});

test('solved lines: the shown fractions are the right ones', () => {
  const r = seeded(23);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const [l1, l2] = solvedLines(it);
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
