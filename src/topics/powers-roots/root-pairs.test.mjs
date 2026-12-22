import test from 'node:test';
import assert from 'node:assert/strict';
import { NUMBERS, TILES, card, makeDeck, splitRules, pairRules, TEXT, check3, solved, lesson } from './root-pairs.js';
import { rng, lintText } from '../../components/tiles/tile-step-testkit.mjs';
import { walk, blindRun } from '../../components/tiles/move-testkit.mjs';

const CARDS = 3000;
const pieces = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
const sum = (a) => a.reduce((x, y) => x + y, 0), mul = (a) => a.reduce((x, y) => x * y, 1);
/** the biggest square that divides n (his own way), counted by itself */
const byHand = (n) => { let c = 1; for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) c = k; return [c, n / (c * c)]; };

test('the 45 numbers; every order of moves on each; every typed answer', () => {
  assert.equal(NUMBERS.length, 45);
  assert.equal(NUMBERS.filter((n) => card(n).out.length === 2).length, 12);
  assert.ok(NUMBERS.every((n) => card(n).out.length <= 2));
  for (const n of NUMBERS) {
    const it = card(n);
    assert.deepEqual([it.c, it.r], byHand(n)); assert.equal(mul(it.fs), n); assert.ok(it.r > 1 && it.fs.every((f) => TILES.includes(f)));
    const a = walk(splitRules, it, (m, s, [id]) => {
      const [t, k] = pieces(m).map(Number);
      assert.equal(t, +id.slice(1)); assert.equal(k, s.rest); assert.ok(k % t !== 0);
    }, (v) => assert.equal(mul(v.line.filter((p) => p.look !== 'op').map((p) => +p.math)), n));
    assert.deepEqual(a.end, it.fs);
    const b = walk(pairRules, it, (m, s, ids) => {
      if (ids === 'finish') { assert.ok(new Set(s.fs.map((f) => f.v)).size < s.fs.length); return; }
      const vs = ids.map((id) => s.fs.find((f) => `f${f.k}` === id).v).sort((x, y) => x - y);
      assert.deepEqual(pieces(m).map(Number), vs); assert.notEqual(vs[0], vs[1]);
    }, (v) => { // outside² · inside is always the number
      const o = v.line.filter((p) => p.look === 'out').map((p) => +p.math), i = v.line.find((p) => p.root).root.filter((p) => p.tap).map((p) => +p.math);
      assert.equal(mul(o) ** 2 * mul(i), n); assert.ok(i.length <= 5);
    });
    assert.deepEqual(b.end, { out: it.out, left: it.left });
    let yellow = 0;
    for (let c = -1; c <= 60; c++) for (let r = 0; r <= 305; r++) {
      const x = check3(it, [String(c), String(r)]);
      if (c === it.c && r === it.r) { assert.deepEqual(x.ok, [true, true]); continue; }
      if (c > 0 && r > 0 && c * c * r === n) { assert.equal(x.note, TEXT.more); yellow += 1; continue; }
      assert.deepEqual(x.ok, [c === it.c, r === it.r]); assert.ok(x.msgs.length >= 1 && x.msgs.length <= 2);
      for (const m of x.msgs) {
        lintText(m);
        for (const p of pieces(m)) {
          assert.ok(!p.includes('√'));
          if (p.includes('^')) { const [, u, w, t] = /^(\d+)\^2 · (\d+) = (\d+)$/.exec(p).map(Number); assert.ok(u === c && w === r && t === c * c * r && t !== n); }
          else if (p.includes('+')) { const [q, t] = p.split(' = '); assert.equal(sum(q.split(' + ').map(Number)), +t); assert.ok(+t === c || +t === r); }
        }
        if (/שיצאו/.test(m)) assert.ok(it.out.includes(c) && c !== it.c);
        if (/שנשארו/.test(m)) assert.ok(it.left.includes(r) && r !== it.r);
        if (/ולא שניים/.test(m)) assert.ok(c === it.c ** 2 && c !== it.c);
      }
    }
    assert.ok(yellow >= 1);
    assert.ok(check3(it, ['', '']).empty); lintText(check3(it, ['', '2']).note); lintText(check3(it, ['2.5', 'a']).note);
    assert.equal(check3(it, ['2.5', String(it.r)]).ok[0], false);
    [TEXT.step1(it).ask, TEXT.step2.ask, TEXT.line3(it), TEXT.more, solved(it), lesson(it)].forEach(lintText);
  }
});
test(`${CARDS} dealt cards: shares and rates`, () => {
  const r = rng(33), deal = makeDeck(r);
  let two = 0, b1 = 0, b2 = 0, all0 = 0, p1 = 0, p2 = 0, all3 = 0; const by = { 1: [0, 0], 2: [0, 0] }; const top = new Map();
  for (let i = 0; i < CARDS; i++) {
    const it = deal(); if (it.out.length === 2) two += 1;
    const x = blindRun(splitRules, it, r), y = blindRun(pairRules, it, r);
    if (!x) b1 += 1; if (!y) b2 += 1; if (!x && !y) all0 += 1; if (x < 3) p1 += 1; if (y < 3) p2 += 1; if (x < 3 && y < 3) all3 += 1; const q = by[it.out.length]; q[0] += 1; if (y < 3) q[1] += 1;
    const k = `${it.c}√${it.r}`; top.set(k, (top.get(k) || 0) + 1);
  }
  assert.equal(two, CARDS / 2);
  const guess = Math.max(...top.values()) / CARDS;
  assert.ok(all0 / CARDS < 0.1 && guess < 0.1);
  console.log('pr-4-2-f blind, no mistake: split', b1 / CARDS, '· pairs', b2 / CARDS, '· both', all0 / CARDS, '| under 3 mistakes: split', p1 / CARDS, '· pairs', p2 / CARDS, '(one pair', by[1][1] / by[1][0], 'two', by[2][1] / by[2][0], ') · both', all3 / CARDS, '| best fixed answer', guess);
});
