/* node --test src/topics/powers-roots/pass-thousand.test.mjs
   "מתי עוברים את האלף?" (qtypes pr-1-2-e): every answer, every message read back by an independent evaluator
   (must be true, never on a right answer), the deck's rules, and how much a guess can win. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASES, NMAX, answerOf, makeDeck, check, lesson, guessLine, readGuess, question, readout, TEXT,
} from './pass-thousand.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const ev = (s) => { const [a, e] = s.trim().split('^'); if (!/^\d+$/.test(a) || (e !== undefined && !/^\d+$/.test(e))) throw new Error(`bad ${s}`); return e === undefined ? BigInt(a) : BigInt(a) ** BigInt(e); };
const chain = (m) => { const p = m.split(' = ').map(ev); return p.every((x) => x === p[0]) ? p[0] : null; };
function claims(t) {
  const errs = [];
  for (const m of [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1])) if (m.includes('n') ? !/^\d+\^n$/.test(m) : chain(m) === null) errs.push(`false ${m}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] (?:עדיין )?קטן מ-1000/g)) if (!(chain(m[1]) < 1000n)) errs.push(`not < 1000 ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] (?:אכן |כבר )?גדול מ-1000/g)) if (!(chain(m[1]) > 1000n)) errs.push(`not > 1000 ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] (?:בדיוק|שווה ל-1000)/g)) if (chain(m[1]) !== 1000n) errs.push(`not 1000 ${m[0]}`);
  if (/\]\]\.\s*\[\[/.test(t)) errs.push(`full stop between two math pieces: ${t}`);
  if (/ {2}|\s[,.:?!]/.test(t)) errs.push(`spacing: ${t}`);
  return errs;
}

test('answers: the first exponent past 1000, inside the slider, as the idea says (2 → 10, 3 → 7)', () => {
  const want = { 2: 10, 3: 7, 4: 5, 5: 5, 6: 4, 7: 4, 10: 4 };
  for (const b of BASES) {
    const N = answerOf(b);
    assert.equal(N, want[b]);
    assert.ok(N >= 1 && N <= NMAX);
    assert.ok(BigInt(b) ** BigInt(N) > 1000n && BigInt(b) ** BigInt(N - 1) <= 1000n);
    assert.equal(chain(readout({ b }, N)), BigInt(b) ** BigInt(N));
    assert.deepEqual(claims(question({ b })), []);
    assert.deepEqual(claims(lesson({ b })), [], lesson({ b }));
    for (let g = 1; g <= 20; g++) {
      const t = guessLine({ b }, g);
      assert.deepEqual(claims(t), []);
      if (g === N) assert.ok(t.includes('בדיוק'));
      else assert.ok(t.includes(g < N ? 'רק במעריך' : 'כבר במעריך'));
    }
  }
});

test('slider checks: right only at the answer; every message true; traps as named', () => {
  const seen = new Set();
  for (const b of BASES) {
    const N = answerOf(b);
    for (let n = 1; n <= NMAX; n++) {
      for (const w of [0, 1, 2]) {
        const r = check({ b }, n, w);
        if (n === N) { assert.ok(r.ok && !r.msg); continue; }
        assert.ok(r.msg && !r.ok);
        seen.add(r.trap);
        assert.deepEqual(claims(r.msg), [], r.msg);
        if (r.trap === 'high') assert.ok(n > N);
        if (r.trap === 'low') assert.ok(n < N);
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['exact', 'high', 'low']);
  assert.equal(check({ b: 10 }, 3).trap, 'exact');
});

test('guess box: notes, not tries', () => {
  assert.deepEqual(readGuess(''), { empty: true });
  assert.equal(readGuess('2.5').note, TEXT.noteInt);
  assert.equal(readGuess('0').note, TEXT.notePos);
  assert.equal(readGuess('-3').note, TEXT.notePos);
  assert.equal(readGuess(' 8').v, 8);
  assert.equal(readGuess('‏12').v, 12);
});

test('deck: 2 then 3 on the first visit; never the same base twice in a row; every base in each round', () => {
  for (let s = 1; s <= 60; s++) {
    const idea = s % 2 === 0;
    const d = makeDeck(seeded(s), { idea });
    const got = [];
    for (let i = 0; i < 70; i++) got.push(d().b);
    if (idea) assert.deepEqual(got.slice(0, 2), [2, 3]);
    for (let i = 1; i < got.length; i++) assert.notEqual(got[i], got[i - 1], `seed ${s} at ${i}`);
    assert.equal(new Set(got).size, BASES.length);
  }
});

test('anti-guessing: a blind slider try wins 1 in 10; a fixed answer at most 3 of 7 bases', () => {
  const by = {};
  for (const b of BASES) by[answerOf(b)] = (by[answerOf(b)] || 0) + 1;
  assert.ok(Math.max(...Object.values(by)) <= 3);
  assert.equal(NMAX, 10);
});
