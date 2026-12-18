// node --test src/topics/powers-roots/split-base.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeDeck, check, fits, line, BASES, TEXT, lesson } from './split-base.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const val = (s) => evaluate(s, {});
const key = (v) => `${v.n}/${v.d}`;
// 500 seeds, 4 cards each
const cards = [];
for (let s = 1; s <= 500; s++) { const r = seeded(s); for (let k = 0; k < 4; k++) cards.push(makeCard(r)); }
const N = cards.length;

test('the splits are right: f · g = b, two different factors, small one first', () => {
  for (const B of BASES) for (const [f, g] of B.pairs) { assert.equal(f * g, B.b); assert.ok(f >= 2 && f < g); }
});

test('500 seeds: five different values, every chip equals its row and no other (exact)', () => {
  for (const c of cards) {
    assert.equal(c.items.length, 5); assert.equal(c.rows.length, 5);
    assert.ok(fits(c.items));
    const vs = c.rows.map((r) => val(r.s));
    assert.equal(new Set(vs.map(key)).size, 5, c.rows.map((r) => r.s).join(' , '));
    assert.equal(new Set(c.items.map((x) => x.row)).size, 5);
    for (const x of c.items) {
      for (let j = 0; j < 5; j++) assert.equal(eqQ(val(x.expr), vs[j]), j === x.row, `${x.expr} vs ${c.rows[j].s}`);
    }
    for (const r of c.rows) assert.match(r.s, /^\d+\^\d · \d+\^\d$/);
  }
});

test('near misses: the exponent alone never decides, two same-exponent rows share a factor', () => {
  let sameBase = 0, twoWays = 0;
  for (const c of cards) {
    const ns = c.rows.map((r) => r.n);
    for (const n of ns) assert.ok(ns.filter((k) => k === n).length >= 2, ns.join(','));
    const share = c.rows.some((a, i) => c.rows.some((b, j) => j > i && a.n === b.n && [a.f, a.g].some((f) => f === b.f || f === b.g)));
    assert.ok(share);
    if (new Set(c.items.map((x) => x.b)).size < 5) sameBase++;
    if (c.rows.some((a, i) => c.rows.some((b, j) => j > i && a.f * a.g === b.f * b.g && a.f !== b.f))) twoWays++;
  }
  console.log(`  same base twice: ${(100 * sameBase / N).toFixed(0)}%  one base split two ways: ${(100 * twoWays / N).toFixed(0)}%`);
  assert.equal(sameBase, N);
});

test('shortcuts stay far from a full card (exponent only, any shared factor)', () => {
  const r = seeded(9);
  let fullE = 0, rowsE = 0, fullF = 0, rowsF = 0;
  for (const c of cards) {
    // exponent only: a random row with the same exponent (each row once)
    const used = new Set();
    const pE = c.items.map((x) => { const opts = c.rows.map((_, j) => j).filter((j) => !used.has(j) && c.rows[j].n === x.n); const j = opts.length ? opts[Math.floor(r() * opts.length)] : c.rows.findIndex((_, k) => !used.has(k)); used.add(j); return j; });
    const okE = c.items.map((x, i) => pE[i] === x.row); rowsE += okE.filter(Boolean).length; if (okE.every(Boolean)) fullE++;
    // factors only (exponent ignored): a random row whose factors multiply to the base
    const used2 = new Set();
    const pF = c.items.map((x) => { const opts = c.rows.map((_, j) => j).filter((j) => !used2.has(j) && c.rows[j].f * c.rows[j].g === x.b); const j = opts.length ? opts[Math.floor(r() * opts.length)] : c.rows.findIndex((_, k) => !used2.has(k)); used2.add(j); return j; });
    const okF = c.items.map((x, i) => pF[i] === x.row); rowsF += okF.filter(Boolean).length; if (okF.every(Boolean)) fullF++;
  }
  console.log(`  exponent only: full ${(100 * fullE / N).toFixed(1)}% rows ${(100 * rowsE / (5 * N)).toFixed(1)}%;  factors only: full ${(100 * fullF / N).toFixed(1)}% rows ${(100 * rowsF / (5 * N)).toFixed(1)}%`);
  assert.ok(fullE / N < 0.15, `exponent only ${fullE / N}`);
  assert.ok(fullF / N < 0.55, `factors only ${fullF / N}`);
});

test('messages: one line per wrong row, true equalities, the wrong row really differs, no full stop after math', () => {
  const r = seeded(4); let notes = 0;
  for (const c of cards) {
    const right = c.items.map((x) => x.row);
    assert.deepEqual(check(c, right).ok, [true, true, true, true, true]);
    assert.equal(check(c, right).msgs.length, 0);
    const p = [0, 1, 2, 3, 4].sort(() => r() - 0.5);
    const res = check(c, p);
    assert.equal(res.msgs.length, res.ok.filter((x) => !x).length);
    res.msgs.forEach((m) => {
      cleanText(assert, m);
      assert.ok(!/\]\]\./.test(m), `full stop after math: ${m}`);
      const [eq, wrong] = [...m.matchAll(/\[\[([^\]]*)\]\]/g)].map((x) => x[1]);
      const parts = eq.split(' = ');
      assert.equal(parts.length, 3);
      for (const q of parts.slice(1)) assert.ok(eqQ(val(parts[0]), val(q)), eq);
      assert.ok(!eqQ(val(parts[0]), val(wrong)), `${eq} vs ${wrong}`);
      if (/כל גורם מקבל/.test(m)) notes++;
    });
    // a chip on a row with the right factors but another exponent: the note
    c.items.forEach((x) => c.rows.forEach((row, j) => { if (j !== x.row && row.f * row.g === x.b) assert.match(line(x, row), /כל גורם מקבל את המעריך של החזקה כולה/); }));
  }
  assert.ok(notes > 30, `notes ${notes}`);
  for (const t of [...Object.values(TEXT).filter((x) => typeof x === 'string'), lesson(), TEXT.wrong(1), TEXT.wrong(4), TEXT.slot('2^3 · 5^3')]) cleanText(assert, t);
  assert.ok(!/\]\]\./.test(lesson()));
  assert.equal(TEXT.slot('2^3 · 5^3'), 'מקום לחזקה ששווה ל-2³ · 5³');
});

test('the deck repeats no card within 10 and is quick', () => {
  const d = makeDeck(seeded(3)); const last = [];
  const t0 = Date.now();
  for (let k = 0; k < 300; k++) {
    const c = d(); const sig = c.items.map((x) => x.expr).sort().join('|');
    assert.ok(!last.includes(sig)); last.push(sig); if (last.length > 10) last.shift();
  }
  assert.ok(Date.now() - t0 < 3000);
});
