// node --test src/topics/powers-roots/sort-roots.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeDeck, check, lesson, cands, KS, TEXT } from './sort-roots.js';
import { sq, eqR, chainTrue, textOk, seeded } from './root-eval.mjs';

const N = 4000;
const cards = (() => { const r = seeded(17); return Array.from({ length: N }, () => makeCard(r)); })();
const less = (a, b) => { const x = sq(a), y = sq(b); return x[0] * y[1] < y[0] * x[1]; }; // all values ≥ 0: by squares

test('every k has enough candidates; the shown order is strict by squares', () => {
  for (const k of KS) assert.ok(cands(k).length >= 4, `k=${k}`);
  for (const c of cards) {
    assert.equal(c.items.length, 4);
    assert.equal(c.items.filter((x) => /√/.test(x.s)).length, 3);
    const roots = c.items.filter((x) => x.c);
    assert.equal(new Set(roots.map((x) => x.c)).size, 3); assert.equal(new Set(roots.map((x) => x.n)).size, 3);
    for (const x of roots) assert.ok(x.c >= 2 && ![4, 9, 16, 25].some((q) => x.n % q === 0), x.s);
    for (let j = 0; j < 3; j++) assert.ok(less(c.items[c.order[j]].s, c.items[c.order[j + 1]].s), c.items.map((x) => x.s).join(' '));
    assert.ok(check(c, c.order).ok);
  }
});

test('the whole number is anywhere in the order (about a quarter each)', () => {
  const rank = [0, 0, 0, 0];
  for (const c of cards) rank[c.order.findIndex((i) => !c.items[i].c)]++;
  for (const r of rank) assert.ok(r / N > 0.18 && r / N < 0.32, `rank ${rank}`);
});

test('shortcuts get the full order right near chance (1/24)', () => {
  const rules = {
    coefIntAsCoef: (x) => (x.c ? x.c : x.k),
    coefIntFirst: (x) => (x.c ? x.c : 0),
    coefIntLast: (x) => (x.c ? x.c : 99),
    radicand: (x) => (x.c ? x.n : x.k),
    radicandSq: (x) => (x.c ? x.n : x.v),
    cTimesN: (x) => (x.c ? x.c * x.n : x.k),
    cTimesNsq: (x) => (x.c ? x.c * x.n : x.v),
    cPlusN: (x) => (x.c ? x.c + x.n : x.k),
  };
  for (const [name, f] of Object.entries(rules)) {
    let hit = 0;
    for (const c of cards) {
      const o = c.items.map((_, i) => i).sort((a, b) => f(c.items[a]) - f(c.items[b]) || a - b);
      if (o.every((v, j) => v === c.order[j])) hit++;
    }
    console.log(`# ${name}: ${(100 * hit / N).toFixed(1)}%`);
    assert.ok(hit / N <= 0.12, `${name} ${hit / N}`);
  }
});

test('the deck repeats no order within 10', () => {
  const d = makeDeck(seeded(5)); const last = [];
  for (let i = 0; i < 300; i++) { const c = d(); const k = c.order.map((j) => c.items[j].s).join('<'); assert.ok(!last.includes(k)); last.push(k); if (last.length > 10) last.shift(); }
});

test('messages and lesson: true, clean, no full stop after math', () => {
  const r = seeded(8);
  for (const c of cards.slice(0, 1500)) {
    const slots = [0, 1, 2, 3].sort(() => r() - 0.5);
    for (const tries of [0, 1]) {
      const res = check(c, slots, tries);
      if (res.ok) { assert.deepEqual(slots, c.order); continue; }
      for (const j of res.bad) assert.ok(less(c.items[slots[j + 1]].s, c.items[slots[j]].s));
      // 1st: the idea only (no numbers); from the 2nd: a worked example that is on none of the four cards
      assert.equal(res.msgs.length, tries ? 3 : 1);
      assert.ok(!/\[\[/.test(res.msgs[0]) && /תוך השורש/.test(res.msgs[0]));
      if (tries) {
        const eqs = res.msgs.slice(1).flatMap((m) => [...m.matchAll(/\[\[([^\]]*)\]\]/g)].map((x) => x[1]));
        assert.equal(eqs.length, 3);
        for (const e of eqs) {
          assert.ok(chainTrue(e), e);
          for (const p of e.split(' = ')) for (const x of c.items) { const A = sq(p), B = sq(x.s); assert.ok(A[0] * B[1] !== B[0] * A[1], `${p} is on the card ${x.s}`); }
        }
      }
      for (const m of res.msgs) { textOk(assert, m); assert.ok(!/\]\]\./.test(m), m); }
    }
    const l = lesson(c); textOk(assert, l); assert.ok(!/\]\]\./.test(l));
    for (const [, e] of l.matchAll(/\[\[([^\]]*)\]\]/g)) assert.ok(chainTrue(e), e);
  }
  for (const t of Object.values(TEXT)) if (typeof t === 'string') textOk(assert, t);
});

test('the win banner text has no math (mp-runtime skips a feedback node with more than 40 elements)', () => {
  const t = `${TEXT.win} ${TEXT.rule}`;
  assert.ok(!/\[\[|√/.test(t), t);
  textOk(assert, t);
});
