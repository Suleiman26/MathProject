/* node --test src/topics/equation-solver/barModel.test.mjs  (qtypes es-5-2-d) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, checkBars, checkSum, checkUnit, MAXBARS } from './barModel.js';
import { seeded } from '../new/core.js';

const N = 3000;
const all = (() => { const r = seeded(11); return Array.from({ length: N }, () => make(r)); })();

test('numbers: whole piece, total = piece × pieces ≤ 200, one 1-piece row, rows fit the track', () => {
  for (const ex of all) {
    assert.ok(Number.isInteger(ex.u) && ex.u >= 3 && ex.u <= 25, `u ${ex.u}`);
    assert.equal(ex.total, ex.u * ex.N);
    assert.ok(ex.total <= 200);
    assert.equal(ex.rows.filter((p) => p.bars === 1).length, 1);
    assert.equal(ex.N, ex.rows.reduce((s, p) => s + p.bars, 0));
    for (const p of ex.rows) assert.ok(p.bars >= 1 && p.bars <= MAXBARS);
    assert.equal(new Set(ex.rows.map((p) => p.bars)).size, ex.rows.length);
    assert.equal(ex.rows.length, ex.three ? 3 : 2);
    assert.ok(ex.story.includes(String(ex.total)));
  }
});

test('anti-guessing: row order and story order give nothing away', () => {
  const two = all.filter((e) => !e.three);
  // "k pieces to the person named first, 1 to the other"
  const firstK = two.filter((e) => e.rows.find((p) => p.n === e.first).bars !== 1).length / two.length;
  assert.ok(firstK > 0.4 && firstK < 0.6, `first-named gets k: ${firstK}`);
  const baseFirst = all.filter((e) => e.rows[0].bars === 1).length / N;
  assert.ok(baseFirst < 0.6, `1-piece row first: ${baseFirst}`);
  const three = all.filter((e) => e.three).length / N;
  assert.ok(three > 0.25 && three < 0.35);
});

test('step 1: counts', () => {
  for (const ex of all.slice(0, 500)) {
    const right = ex.rows.map((p) => p.bars);
    assert.ok(checkBars(right, ex).ok);
    const dbl = right.map((c) => c * 2);
    if (dbl.every((c) => c <= MAXBARS)) { const r = checkBars(dbl, ex); assert.ok(!r.ok && r.format); }
    const z = right.map((c, i) => (i === 0 ? 0 : c));
    assert.ok(checkBars(z, ex).format);
    // the counts swapped between two rows: wrong (a real try)
    const sw = [...right].reverse();
    const r = checkBars(sw, ex);
    assert.ok(!r.ok && !r.format && r.msg.length > 10);
    // every row one piece: wrong
    assert.ok(!checkBars(right.map(() => 1), ex).ok);
  }
});

test('step 2 and 3', () => {
  for (const ex of all.slice(0, 500)) {
    assert.ok(checkSum('all', ex).ok);
    for (let i = 0; i < ex.rows.length; i++) assert.ok(!checkSum(i, ex).ok);
    assert.ok(checkUnit(String(ex.u), ex).ok);
    assert.ok(checkUnit(` ${ex.u} `, ex).ok);
    const t = checkUnit(String(ex.total), ex);
    assert.ok(!t.ok && !t.format);
    for (const p of ex.rows) if (p.bars > 1) assert.ok(!checkUnit(String(ex.u * p.bars), ex).ok);
    assert.ok(!checkUnit(String(ex.u + 1), ex).ok);
    assert.ok(checkUnit('', ex).format);
    assert.ok(checkUnit('x', ex).format);
  }
});

test('Hebrew: no full stop right after a math piece; deck never repeats a story', () => {
  for (const ex of all.slice(0, 500)) {
    const msgs = [ex.win, ex.eq, ex.sumAsk, ...ex.each, checkSum(0, ex).msg, checkUnit(String(ex.total), ex).msg, checkUnit('1.5', ex).msg,
      checkBars(ex.rows.map(() => 1), ex).msg];
    for (const m of msgs) assert.ok(!/\]\]\./.test(m), m);
  }
  const d = deck(seeded(3));
  let prev = '';
  for (let i = 0; i < 200; i++) { const ex = d(); assert.notEqual(ex.story, prev); prev = ex.story; }
});
