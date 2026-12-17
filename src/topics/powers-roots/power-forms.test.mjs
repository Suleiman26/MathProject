/* node --test src/topics/powers-roots/power-forms.test.mjs
   "חזקה, כפל ומילים" (qtypes pr-1-1-f): every set is fair and inside chapter 1's numbers; every card is the same
   number as its power (chains evaluated, words read back); every one of the 36 placements gets a true message
   and only the right one passes; every set has a swapped pair; piles never in the rows' order; no repeat in a row. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, EXP, IDEA, makeDeck, fair, check, chain, word, val, solvedMath, lesson } from './power-forms.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const RB = Object.fromEntries(Object.entries(BASE).map(([k, v]) => [v, Number(k)]));
const RE = Object.fromEntries(Object.entries(EXP).map(([k, v]) => [v, Number(k)]));
const readWord = (w) => { const [b, e] = w.split(' '); return [RB[b], RE[e]]; };
const evChain = (c) => c.split(' · ').reduce((p, x) => p * BigInt(x), 1n);
const ev = (m) => { const p = m.split(' = ').map((x) => { if (x.includes('^')) { const [a, n] = x.split('^').map(BigInt); return a ** n; } if (x.includes('·')) return evChain(x); return BigInt(x.replace(/,/g, '')); }); return p.every((x) => x === p[0]) ? p[0] : null; };
const items = [];
for (let s = 1; s <= 60; s++) { const d = makeDeck(seeded(s), { idea: s % 3 === 0 }); for (let i = 0; i < 40; i++) items.push(d()); }
const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const placeOf = (pc, pw_) => ({ c0: pc[0], c1: pc[1], c2: pc[2], w0: pw_[0], w1: pw_[1], w2: pw_[2] });

test('every set: fair, bases 2–9, exponents 2–6, cards equal their power, the idea first', () => {
  assert.ok(fair(IDEA));
  assert.deepEqual(makeDeck(seeded(3), { idea: true })().ps, IDEA);
  for (const it of items) {
    assert.ok(fair(it.ps), JSON.stringify(it.ps));
    for (const [a, n] of it.ps) {
      assert.ok(a >= 2 && a <= 9 && n >= 2 && n <= 6);
      assert.equal(evChain(chain(a, n)), BigInt(a) ** BigInt(n));
      assert.equal(chain(a, n).split(' · ').length, n);
      assert.deepEqual(readWord(word(a, n)), [a, n]);
      assert.equal(ev(solvedMath(a, n)), BigInt(a) ** BigInt(n));
    }
    assert.notDeepEqual(it.chains, [0, 1, 2]); assert.notDeepEqual(it.words, [0, 1, 2]);
    assert.deepEqual(it.chains.slice().sort(), [0, 1, 2]); assert.deepEqual(it.words.slice().sort(), [0, 1, 2]);
  }
});

test('all 36 placements: only the right one passes; every message is true', () => {
  for (const it of items.slice(0, 400)) {
    for (const pc of perms) for (const pw_ of perms) {
      const r = check(it, placeOf(pc, pw_));
      const right = pc.every((j, i) => j === i) && pw_.every((j, i) => j === i);
      assert.equal(!!r.ok, right);
      if (right) { assert.ok(!r.err && !r.warn); continue; }
      assert.ok(r.err && !r.warn);
      // every [[…]] with "=" is a true equation
      for (const m of [...r.err.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1])) if (m.includes('=')) assert.notEqual(ev(m), null, m);
      // the card it names really sits next to the power it names, and is not that power's
      const m = /^את (?:\[\[(.*?)\]\]|״(.*?)״) שמתם ליד \[\[(\d)\^(\d)\]\]/.exec(r.err);
      assert.ok(m, r.err);
      const i = it.ps.findIndex(([a, n]) => a === Number(m[3]) && n === Number(m[4]));
      const kind = m[1] ? 'c' : 'w';
      const j = kind === 'c' ? pc[i] : pw_[i];
      assert.notEqual(j, i);
      if (kind === 'c') { assert.equal(m[1], chain(...it.ps[j])); assert.ok(pc.every((x, y) => x === y) || r.err); }
      else { assert.equal(m[2], word(...it.ps[j])); assert.ok(pc.every((x, y) => x === y), 'chains are checked before words'); }
      const [a, n] = it.ps[i], [b, k] = it.ps[j];
      if (r.err.includes('בעצמו')) assert.ok(b === n && k === a && r.err.includes(`כופלים את ${a} בעצמו ${n} פעמים`));
      if (r.err.includes('ספרו כמה פעמים')) assert.equal(b, a);
      if (r.err.includes('קוראים קודם')) assert.ok(b === n && k === a);
      assert.ok(!/\]\]\.\s*\[\[/.test(r.err) && !/ {2}|\s[,.:?!]/.test(r.err), r.err);
    }
    assert.ok(check(it, { c0: 0, c1: 1, w0: 0, w1: 1, w2: 2 }).warn);
  }
});

test('anti-guessing: every set has a swapped pair; matching by digits alone is wrong', () => {
  for (const it of items) {
    const sw = it.ps.filter(([a, n]) => it.ps.some(([b, k]) => b === n && k === a && a !== n));
    assert.equal(sw.length, 2);
    // the swapped chains placed the other way round never pass
    const i = it.ps.indexOf(sw[0]), j = it.ps.indexOf(sw[1]);
    const pc = [0, 1, 2]; pc[i] = j; pc[j] = i;
    const r = check(it, placeOf(pc, [0, 1, 2]));
    assert.ok(r.err && r.err.includes('בעצמו'));
  }
});

test('deck: never the same set twice in a row; lesson true', () => {
  for (let s = 1; s <= 30; s++) {
    const d = makeDeck(seeded(s)); let last = '';
    for (let i = 0; i < 50; i++) { const k = d().ps.map(([a, n]) => `${a}^${n}`).sort().join(','); assert.notEqual(k, last); last = k; }
  }
  for (const it of items.slice(0, 300)) {
    const L = lesson(it);
    const eqs = [...L.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]).filter((m) => m.includes('='));
    assert.equal(eqs.length, 2);
    for (const m of eqs) assert.notEqual(ev(m), null, m);
  }
  assert.ok(lesson({ ps: IDEA }).includes('[[5^3 = 125]] ו-[[3^5 = 243]]'));
  assert.equal(val(9, 6), 531441);
});
