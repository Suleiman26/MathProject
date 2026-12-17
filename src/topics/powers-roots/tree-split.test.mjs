/* node --test src/topics/powers-roots/tree-split.test.mjs
   "עץ מתפצל" (qtypes pr-1-1-e): every target has exactly three ways; every message is checked against the numbers it
   names; a right tree never gets a message; the same way twice never counts; the deck never repeats a target. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BMIN, BMAX, KMIN, KMAX, TARGETS, IDEA, makeDeck, waysOf, leaves, check, lesson, liveLine, numText, drawnLevels, DRAW_MAX,
} from './tree-split.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const BIGN = (a, k) => BigInt(a) ** BigInt(k);

test('every target: exactly three ways, all right, exponent ≥ 2', () => {
  for (const t of TARGETS) {
    const w = waysOf(t);
    assert.equal(w.length, 3, `target ${t}`);
    for (const [a, k] of w) { assert.equal(BIGN(a, k), BigInt(t)); assert.ok(k >= 2); }
  }
  assert.ok(TARGETS.includes(IDEA));
  assert.ok(leaves(BMAX, KMAX) < Number.MAX_SAFE_INTEGER);
});

test('every slider position: the message is true, a right one never gets an error', () => {
  for (const t of TARGETS) {
    const it = { t, ways: waysOf(t) };
    for (let a = BMIN; a <= BMAX; a++) for (let k = KMIN; k <= KMAX; k++) {
      const n = BIGN(a, k);
      const r = check(it, a, k, []);
      if (n === BigInt(t)) { assert.ok(r.ok && !r.err && !r.warn); continue; }
      assert.ok(r.err && !r.ok, `${a}^${k} for ${t}`);
      const N = n > 999999n ? 'יותר ממיליון' : Number(n).toLocaleString('en-US');
      assert.ok(r.err.includes(`יש ${N} עלים`), r.err);
      assert.ok(!/\]\]\.\s*\[\[/.test(r.err), 'no full stop between two math pieces');
      if (r.err.includes(' · ')) assert.equal(a * k, t);
      if (r.err.startsWith('פיצול ל-')) assert.ok(it.ways.some(([x]) => x === a));
      if (/^(\d+ פיצולים מתאימים|פיצול אחד מתאים)/.test(r.err)) assert.ok(it.ways.some(([, y]) => y === k));
      if (r.err.includes('פחות מ-')) assert.ok(n < BigInt(t));
      if (r.err.includes('יותר מ-')) assert.ok(n > BigInt(t));
    }
  }
});

test('anti-guessing: the same way twice is a note, not a second way; three different ways end it', () => {
  for (const t of TARGETS) {
    const it = { t, ways: waysOf(t) };
    const found = [];
    for (const [a, k] of it.ways) {
      const r = check(it, a, k, found);
      assert.ok(r.ok);
      assert.equal(r.done, found.length === 2);
      found.push([a, k]);
      const again = check(it, a, k, found);
      assert.ok(again.warn && !again.ok && !again.err);
    }
  }
});

test('deck: the first visit opens with 64, never the same target twice in a row, all targets come', () => {
  for (let s = 1; s <= 40; s++) {
    const d = makeDeck(seeded(s), { idea: s % 2 === 0 });
    let last = null; const seen = new Set();
    for (let i = 0; i < 60; i++) {
      const it = d();
      if (i === 0 && s % 2 === 0) assert.equal(it.t, IDEA);
      assert.notEqual(it.t, last); last = it.t; seen.add(it.t);
      assert.equal(it.ways.length, 3);
    }
    assert.equal(seen.size, TARGETS.length);
  }
});

test('live line, closing line, drawing', () => {
  assert.equal(liveLine(4, 3), '[[4^3 = 64]] עלים');
  assert.equal(liveLine(9, 7), '[[9^7]]: יותר ממיליון עלים');
  assert.equal(numText(65536), '65,536');
  for (const t of TARGETS) {
    const L = lesson({ t, ways: waysOf(t) });
    const m = /^\[\[(.*)\]\]:/.exec(L)[1].split(' = ');
    assert.equal(Number(m.pop()), t);
    for (const p of m) { const [a, k] = p.split('^').map(Number); assert.equal(leaves(a, k), t); }
  }
  for (let a = BMIN; a <= BMAX; a++) for (let k = KMIN; k <= KMAX; k++) {
    const L = drawnLevels(a, k);
    assert.ok(L >= 1 && L <= k && leaves(a, L) <= DRAW_MAX);
    if (L < k) assert.ok(leaves(a, L + 1) > DRAW_MAX);
  }
});
