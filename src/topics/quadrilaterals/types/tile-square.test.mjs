// node --test src/topics/quadrilaterals/types/tile-square.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';
import { makeDeck, OTHERS, SQUARES, TEXT, W, H1, PAD, pic1, pic2, size2 } from './tile-square.js';
import { textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(44)); for (let i = 0; i < 6000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.lo, c])).values()];

test('step 1: the slider step (shared rules)', () => {
  const spec = (c) => ({
    sliders: c.sliders, pic: (v) => pic1(c, v), check: c.checkS, answer: c.s, solved: c.solved1, says: [`${c.s} ·`], other: { ...c, s: c.s + 1 },
    truth: (v, msg) => { const nums = [...msg.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])); return /לא מלאה/.test(msg) ? c.n % v !== 0 && (nums[1] ?? 1) === c.n % v : nums[0] * nums[1] === c.n && nums[0] !== nums[1]; },
  });
  console.log(checkSlide({ makeDeck: () => makeDeck(seeded(7)), spec, n: 1500 }));
});
test('the tiles: as many as the text says, all on whole places, none twice, inside the picture', () => {
  for (const c of uniq) {
    const seen = (at) => new Set(at.map((p) => p.map((x) => x.toFixed(3)).join())).size;
    for (let v = c.lo; v <= c.hi; v++) {
      const p = pic1(c, { v, over: false }); assert.equal(p.at.length, c.n); assert.equal(seen(p.at), c.n); assert.ok(p.u >= 11, `${p.u}px a tile`);
      for (const [x, y] of p.at) assert.ok(x >= PAD - 1e-6 && x + p.u <= W - PAD + 1e-6 && y >= 0 && y + p.u <= H1 - PAD + 1e-6);
    }
    for (const over of [false, true]) {
      const t = pic2(c, over), { u: TILE, H: H2 } = size2(c); assert.ok(TILE >= 18); assert.equal(t.length, c.n2); assert.equal(seen(t.map((x) => x.at)), c.n2); for (const { at: [x, y] } of t) assert.ok(x >= 4 && x + TILE <= W - 4 && y >= 0 && y + TILE <= H2, `${c.n2}: ${x},${y}`);
      if (!over) continue;
      const sq = t.filter((x) => !x.out).map((x) => x.at), xs = sq.map((p) => p[0]), ys = sq.map((p) => p[1]);
      assert.equal(sq.length, c.m ** 2); assert.equal(t.length - sq.length, c.k); assert.equal(Math.max(...xs) - Math.min(...xs), (c.m - 1) * TILE); assert.equal(Math.max(...ys) - Math.min(...ys), (c.m - 1) * TILE);
      assert.ok(Math.max(...t.filter((x) => x.out).map((x) => x.at[0])) + TILE <= Math.min(...xs) - TILE + 1e-6, 'the tiles left out stand apart');
    }
  }
});
test('step 2: truth, messages', () => {
  for (const c of uniq) {
    const n = Number(c.ask2.match(/\d+/)[0]); let m = 0; while ((m + 1) ** 2 <= n) m += 1; const k = n - m * m;
    assert.ok(k >= 2); assert.deepEqual(c.check2([String(m), String(k)]).ok, [true, true]);
    for (const [i, v, t] of wrongTexts(c.check2, [m, k], [m + 1, m - 1, n / 2, n, 0, n - m, m * m, (m + 1) ** 2 - n, 77], [n, (m + 1) ** 2, (m - 1) ** 2, n * n, (n / 2) ** 2, m * m, 77 * 77, (n - m) ** 2, m ** 4, ((m + 1) ** 2 - n) ** 2, k])) {
      if (/חילקתם/.test(t)) assert.ok(i === 0 && v === n / 2); if (/צריך/.test(t)) assert.ok(v * v > n && t.includes(`[[${v * v}]]`)); if (/גדול יותר/.test(t)) assert.ok(v < m); if (/שורה אחת/.test(t)) assert.equal(v, n - m); if (/הבא/.test(t)) assert.equal(v, (m + 1) ** 2 - n);
    }
    textOk(c.ask1, c.ask2, c.solved1, c.done2);
  }
  textOk(TEXT.lesson);
});
test('cards and guesses', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(SQUARES.length * OTHERS.length, 294); assert.ok(different(cards) > 200);
  const top = (f) => { const n = {}; for (const c of cards) n[f(c)] = (n[f(c)] || 0) + 1; return Math.max(...Object.values(n)) / cards.length; };
  const out = { place: top((c) => c.s - c.lo), number: top((c) => c.s), pair: top((c) => `${c.m},${c.k}`), same: cards.filter((c) => c.k === c.m).length / cards.length };
  console.log('cards', different(cards), out); assert.ok(out.place < 0.5 && out.pair < 0.1);
});
