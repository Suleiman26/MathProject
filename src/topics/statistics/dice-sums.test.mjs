/* qtypes st-4-1-c "איזה סכום סביר יותר?": node --test src/topics/statistics/dice-sums.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, ways, solvedLines, reason, why1, wrong1, EQUAL_SHARE } from './dice-sums.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

test('ways: the table count equals 6 − |s − 7| and the 36 cells add up', () => {
  let all = 0;
  for (let s = 2; s <= 12; s++) { assert.equal(ways(s), 6 - Math.abs(s - 7)); all += ways(s); }
  assert.equal(all, 36);
});

test('data + anti-guessing: no fixed choice wins far above a third', () => {
  const r = seeded(51), T = 8000;
  let eq = 0, bigger = 0, first = 0, second = 0;
  for (let t = 0; t < T; t++) {
    const it = make(r);
    assert.notEqual(it.s1, it.s2);
    assert.ok(it.s1 >= 2 && it.s1 <= 12 && it.s2 >= 2 && it.s2 <= 12);
    const w1 = 6 - Math.abs(it.s1 - 7), w2 = 6 - Math.abs(it.s2 - 7);
    assert.equal(it.w1, w1); assert.equal(it.w2, w2);
    assert.equal(it.right, w1 === w2 ? 'eq' : w1 > w2 ? 'a' : 'b');
    if (it.right === 'eq') { eq++; assert.equal(it.s1 + it.s2, 14); }
    if ((it.s1 > it.s2 ? 'a' : 'b') === it.right) bigger++;
    if (it.right === 'a') first++;
    if (it.right === 'b') second++;
  }
  assert.ok(Math.abs(eq / T - EQUAL_SHARE) < 0.03, `eq ${eq / T}`);
  for (const [name, v] of [['bigger', bigger], ['first', first], ['second', second]]) assert.ok(v / T < 0.45, `${name} ${v / T}`);
});

test('checking: equal fractions right; 1/11, 1/36, /12 traps named', () => {
  const r = seeded(52);
  for (let t = 0; t < 2000; t++) {
    const it = make(r);
    assert.deepEqual(check(it, [[String(it.w1), '36'], [String(it.w2), '36']]).ok, [true, true]);
    const g = (w) => { let a = w, b = 36; while (b) [a, b] = [b, a % b]; return a; };
    assert.deepEqual(check(it, [[String(it.w1 / g(it.w1)), String(36 / g(it.w1))], [String(it.w2 * 2), '72']]).ok, [true, true]);
    assert.ok(check(it, [['', ''], ['', '']]).empty);
    if (it.w1 > 1) assert.match(msgFor(it.s1, { n: 1, d: 36 }), /יותר מדרך אחת/);
    assert.match(msgFor(it.s1, { n: 1, d: 11 }), /11/);
    if (it.w2 !== 3) assert.match(msgFor(it.s2, { n: 1, d: 12 }), /36/);
    const ls = solvedLines(it);
    for (const [k, s, w] of [[0, it.s1, it.w1], [1, it.s2, it.w2]]) {
      const m = /סכום \[\[(\d+)\]\]: (?:\[\[(\d+)\]\] משבצות|משבצת אחת)/.exec(ls[k]);
      assert.deepEqual([Number(m[1]), Number(m[2] || 1)], [s, w]);
      const [a, b] = /\{(\d+)\|(\d+)\}/.exec(ls[k]).slice(1).map(Number); assert.deepEqual([a, b], [w, 36]);
    }
    if (it.right !== 'eq') { const win = Number(/סכום \[\[(\d+)\]\] סביר/.exec(ls[2])[1]); assert.equal(win, it.right === 'a' ? it.s1 : it.s2); }
  }
  const d = makeDeck(seeded(53)); let p = d();
  for (let t = 0; t < 100; t++) { const it = d(); assert.ok(!(new Set([it.s1, it.s2, p.s1, p.s2]).size === 2)); p = it; }
});

test('board #218: the reason points at the table and names each sum with its own number of cells, counted here cell by cell', () => {
  const count = (s) => { let c = 0; for (let x = 0; x < 36; x++) if ((x % 6) + 1 + Math.floor(x / 6) + 1 === s) c++; return c; };
  for (let a = 2; a <= 12; a++) for (let b = 2; b <= 12; b++) {
    if (a === b) continue;
    const it = { s1: a, s2: b, w1: count(a), w2: count(b) }, t = reason(it);
    assert.match(t, /^רואים זאת בטבלה/);
    assert.ok(why1(it).endsWith(t) && wrong1(it).endsWith(t));
    assert.ok(!/\]\]\./.test(t), t);
    if (it.w1 === it.w2) {
      assert.match(t, /אותו סיכוי\.$/); assert.ok(t.includes(it.w1 === 1 ? 'במשבצת אחת' : `ב-[[${it.w1}]] משבצות`));
    } else {
      const [hi, wh, lo, wl] = it.w1 > it.w2 ? [a, it.w1, b, it.w2] : [b, it.w2, a, it.w1];
      assert.ok(t.includes(`סכום [[${hi}]] מופיע ב-[[${wh}]] משבצות`), t);
      assert.ok(t.includes(`סכום [[${lo}]] רק ${wl === 1 ? 'במשבצת אחת' : `ב-[[${wl}]] משבצות`}`), t);
      assert.ok(t.endsWith(`ולכן סכום [[${hi}]] סביר יותר.`));
    }
  }
});
