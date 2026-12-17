/* node --test src/topics/equation-solver/wrongLine.test.mjs  (qtypes es-4-2-c) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, checkLine, checkX, checkV } from './wrongLine.js';
import { seeded } from '../new/core.js';

const N = 3000;
const all = (() => { const r = seeded(42); return Array.from({ length: N }, () => make(r)); })();

/* parse "kx + b = d" / "kx = R" / "x = v" back into numbers, to re-derive each line from the one above */
const nums = (s) => (s.replace(/(^|[^\d])x/g, '$11x').replace(/-x/g, '-1x').match(/-?\d+/g) || []).map(Number);
function lin(s) { // "kx + b = d" → [k, b, d]; "kx = R" → [k, 0, R]; "x = v" → [1, 0, v]
  const [L, R] = s.split(' = ');
  const t = L.replace(/ /g, '').replace(/^x/, '1x').replace(/^-x/, '-1x');
  const m = /^(-?\d+)x([+-]\d+)?$/.exec(t);
  return [Number(m[1]), m[2] ? Number(m[2]) : 0, Number(R)];
}

test('every line shows whole numbers only, and exactly one step line is wrong', () => {
  for (const ex of all) {
    for (const l of ex.lines) for (const v of nums(l.s)) assert.ok(Number.isInteger(v), l.s);
    // re-derive lines 2–4 from the line above using the stated operation
    const wrong = [];
    const [k1, b1, d1] = lin(ex.lines[1].s);
    // line 1 against the equation: same solution set is NOT required (it is the wrong line when it changed it)
    const line1ok = ex.fam === 'F1' ? k1 === ex.a - ex.c && b1 === ex.b && d1 === ex.d : k1 === ex.a && b1 === ex.a * ex.p && d1 === ex.d;
    if (!line1ok) wrong.push(1);
    const [k2, , R2] = lin(ex.lines[2].s);
    if (!(k2 === k1 && R2 === d1 - b1)) wrong.push(2);
    const [, , x3] = lin(ex.lines[3].s);
    if (!(x3 * k2 === R2)) wrong.push(3);
    assert.deepEqual(wrong, [ex.e], `${ex.eq} | ${ex.lines.map((l) => l.s).join(' | ')}`);
    assert.equal(x3, ex.xw);
    assert.notEqual(ex.xw, ex.x0);
    assert.ok(Number.isInteger(ex.x0) && ex.x0 !== 0);
    assert.equal(ex.left(ex.x0), ex.right(ex.x0));
  }
});

test('the wrong line is uniform over lines 2–4; "looks like" shortcuts stay near chance', () => {
  const by = [0, 0, 0, 0];
  let big = 0, last = 0, neg = 0;
  for (const ex of all) {
    by[ex.e] += 1;
    if (ex.e === 3) last += 1;
    // pick the line holding the largest number
    let best = 1, bv = -1;
    for (let i = 1; i <= 3; i++) { const m = Math.max(...nums(ex.lines[i].s).map(Math.abs)); if (m > bv) { bv = m; best = i; } }
    if (best === ex.e) big += 1;
    // pick the last line when its x is negative, else the line with a minus in it (pure "looks like")
    const pick = ex.lines[3].s.includes('-') ? 3 : ex.lines[2].s.includes('-') ? 2 : 1;
    if (pick === ex.e) neg += 1;
  }
  for (let i = 1; i <= 3; i++) assert.ok(by[i] / N > 0.28 && by[i] / N < 0.39, `line ${i}: ${by[i] / N}`);
  assert.equal(by[0], 0);
  assert.ok(big / N < 0.45, `largest number: ${big / N}`);
  assert.ok(last / N < 0.4);
  assert.ok(neg / N < 0.5, `sign shortcut: ${neg / N}`);
});

test('both families and every mistake kind appear', () => {
  const kinds = new Set(all.map((e) => `${e.fam}:${e.e}:${e.kind}`));
  for (const k of ['F1:1:coef', 'F1:2:plus', 'F1:2:flip', 'F1:3:quot', 'F2:1:forgot', 'F2:1:sign', 'F2:2:plus', 'F2:2:flip', 'F2:3:quot']) assert.ok(kinds.has(k), k);
});

test('checks: line, x, substitution value', () => {
  for (const ex of all.slice(0, 300)) {
    for (let i = 1; i <= 3; i++) assert.equal(checkLine(i, ex).ok, i === ex.e);
    assert.ok(checkX(String(ex.x0), ex).ok);
    assert.ok(checkX(`x=${ex.x0}`, ex).ok);
    assert.ok(checkX(String(ex.x0).replace('-', '−'), ex).ok);
    const w = checkX(String(ex.xw), ex);
    assert.ok(!w.ok && !w.format && /לתלמיד/.test(w.msg));
    const o = checkX(String(ex.x0 + 1), ex);
    assert.ok(!o.ok && !o.format);
    assert.ok(checkX('', ex).format);
    assert.ok(checkX('2x', ex).format);
    assert.ok(checkV(String(ex.V), ex).ok);
    assert.ok(!checkV(String(ex.V + 1), ex).ok);
    if (ex.V !== ex.x0) assert.ok(!checkV(String(ex.x0), ex).ok);
  }
});

test('Hebrew: no full stop right after a math piece; a deck never repeats an equation', () => {
  for (const ex of all.slice(0, 400)) {
    for (const t of [ex.win, ex.fix, ex.check, ex.ask3, checkX(String(ex.xw), ex).msg, checkX(String(ex.x0 + 1), ex).msg, checkV('0.5', ex).msg, checkLine(ex.e === 1 ? 2 : 1, ex).msg]) {
      assert.ok(!/\]\]\./.test(t), t);
    }
  }
  const d = deck(seeded(7));
  let prev = null;
  for (let i = 0; i < 200; i++) { const ex = d(); if (prev) assert.notEqual(ex.eq, prev); prev = ex.eq; }
});
