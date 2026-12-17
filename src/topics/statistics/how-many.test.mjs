/* qtypes st-4-1-f "כמה הטלות צריך?": node --test src/topics/statistics/how-many.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, answerOf, above, approx, checkN, solvedLines, story, lesson, readout, readGuess, guessLine, N, TARGETS } from './how-many.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: count all 6^n sequences (n ≤ 8) / exact rational with plain BigInt complement */
function brute(a, n) { let hit = 0; const tot = 6 ** n; for (let x = 0; x < tot; x++) { let y = x, ok = false; for (let k = 0; k < n; k++) { if (y % 6 < a) ok = true; y = Math.floor(y / 6); } if (ok) hit++; } return [hit, tot]; }
const gt = ([h, t], tn, td) => BigInt(h) * BigInt(td) > BigInt(tn) * BigInt(t);
function ans2(a, tn, td) { for (let n = 1; ; n++) { const t = 6n ** BigInt(n); const h = t - BigInt(6 - a) ** BigInt(n); if (BigInt(td) * h > BigInt(tn) * t) return n; } }

test('answers: known values, brute force for small n, BigInt complement for all', () => {
  const want = { '1|1/2': 4, '1|3/4': 8, '1|9/10': 13, '2|1/2': 2, '2|3/4': 4, '2|9/10': 6 };
  for (const a of [1, 2]) for (const [tn, td] of TARGETS) {
    const n = answerOf(a, tn, td);
    assert.equal(n, want[`${a}|${tn}/${td}`]);
    assert.equal(n, ans2(a, tn, td));
    assert.ok(n <= N);
    for (let k = 1; k <= Math.min(N, 7); k++) assert.equal(above(a, k, tn, td), gt(brute(a, k), tn, td), `a${a} n${k}`);
  }
});

test('shown decimals: right rounding, never 1, never equal to the target, on the right side of it', () => {
  for (const a of [1, 2]) for (const [tn, td] of TARGETS) for (let n = 1; n <= N; n++) {
    const s = approx(a, n, tn, td);
    assert.match(s, /^0\.\d{2,6}$/);
    const exact = 1 - ((6 - a) / 6) ** n;
    const k = s.length - 2;
    assert.ok(Math.abs(Number(s) - exact) <= 0.5 / 10 ** k + 1e-12, `${s} vs ${exact}`);
    assert.notEqual(Number(s), tn / td);
    assert.equal(Number(s) > tn / td, above(a, n, tn, td), `side a${a} n${n} ${tn}/${td} ${s}`);
  }
  assert.equal(approx(1, 4, 1, 2), '0.52');
  assert.equal(approx(1, 3, 1, 2), '0.42');
});

test('slider check: only the answer; below / above messages; shortcuts near chance', () => {
  const r = seeded(61);
  const T = 6000;
  let four = 0, half = 0, mult = 0;
  const seen = new Set();
  for (let t = 0; t < T; t++) {
    const it = make(r);
    seen.add(`${it.a}|${it.tn}/${it.td}`);
    if (it.a === 2) assert.ok(it.faces[0] < it.faces[1] && it.faces[1] <= 6);
    for (let n = 1; n <= N; n++) {
      const c = checkN(it, n);
      assert.equal(c.ok, n === it.ans);
      if (!c.ok) assert.match(c.msg, n < it.ans ? /צריך יותר/ : /נסו פחות/);
    }
    if (it.ans === 4) four++;
    if (it.ans === Math.round(6 / it.a / 2)) half++;
    if (it.ans === Math.round(6 / it.a * it.tn / it.td)) mult++;
  }
  assert.equal(seen.size, 6);
  for (const [name, v] of [['always 4', four], ['half of 1/p', half], ['1/p times target', mult]]) assert.ok(v / T < 0.36, `${name} ${v / T}`);
});

test('deck: never the same card twice in a row; guesses read', () => {
  const next = makeDeck(seeded(62));
  let prev = '';
  for (let t = 0; t < 2000; t++) { const it = next(); const s = `${it.a}|${it.tn}/${it.td}`; assert.notEqual(s, prev); prev = s; }
  assert.equal(readGuess(' 3 '), 3); assert.equal(readGuess('0'), null); assert.equal(readGuess('51'), null);
  assert.equal(readGuess('2.5'), null); assert.equal(readGuess('abc'), null); assert.equal(readGuess(''), null);
});

test('texts: clean, [[ ]] balanced, no full stop right after a math piece', () => {
  const r = seeded(63);
  for (let t = 0; t < 300; t++) {
    const it = make(r);
    const texts = [story(it), lesson(it), guessLine(1), guessLine(7), ...solvedLines(it, it.ans), ...solvedLines(it, 1), ...solvedLines(it, 14)];
    for (let n = 1; n <= N; n++) { texts.push(readout(it, n)); const c = checkN(it, n); if (!c.ok) texts.push(c.msg); }
    for (const s of texts) {
      assert.ok(!/undefined|NaN|null/.test(s), s);
      assert.ok(!/ {2}/.test(s), s);
      assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
      assert.ok(!/\]\]\./.test(s), `full stop after math: ${s}`);
    }
  }
});
