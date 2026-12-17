/* node --test src/topics/powers-roots/factor-grid.test.mjs
   "מלבן של גורמים" (qtypes pr-2-3-d): every readout and message read back by the independent exact reader
   (./pow-eval.mjs, BigInt), the rows/columns words against the sliders, the deck, and how much guessing wins. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { CARDS, MIN, MAX, NEED, pairsOf, check, okLine, lesson, question, readout, sub, makeDeck, keyOf, slotSub, TEXT } from './factor-grid.js';

const chainOk = (m, vars = {}) => { const p = m.split('=').map((s) => evaluate(s, vars)); return p.every((v) => eqQ(v, p[0])); };
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);

test('cards: at least four rectangles each, the question is true for every pair', () => {
  for (const it of CARDS) {
    const ps = pairsOf(it);
    assert.ok(ps.length >= NEED, `${it.base} ${it.t}`);
    cleanText(assert, question(it));
    const q = maths(question(it)).at(-1);
    for (const [a, b] of ps) assert.ok(chainOk(q, { a, b }), q);
  }
});

test('every slider position: readout exact (BigInt), right exactly when (Bᵃ)ᵇ = B^T, messages true and about these sliders', () => {
  const traps = new Set();
  for (const it of CARDS) {
    const T = evaluate(`${it.base}^{${it.t}}`, {});
    for (let a = MIN; a <= MAX; a++) for (let r = MIN; r <= MAX; r++) {
      const [x, y] = readout(it, a, r);
      assert.ok(chainOk(`${x} ${y}`));
      const truth = eqQ(evaluate(x, {}), T);
      const s = sub(it, a, r);
      cleanText(assert, s);
      assert.ok(s.startsWith(`[[${r}]] שורות של [[${a}]] גורמים`));
      for (const w of [0, 1]) {
        const res = check(it, a, r, [], w);
        assert.equal(!!res.ok, truth);
        if (res.ok) continue;
        traps.add(res.trap);
        cleanText(assert, res.msg);
        for (const m of maths(res.msg)) assert.ok(chainOk(m), m);
        assert.ok(res.msg.includes(`[[${r}]] שורות של [[${a}]] גורמים`));
        if (w >= 1 && res.trap !== 'add') assert.ok(res.msg.includes(`שהמכפלה שלהם ${it.t}`));
      }
    }
  }
  assert.deepEqual([...traps].sort(), ['add', 'high', 'low']);
});

test('found pairs: notes for repeats, the 4th ends the card; ok lines and the lesson true', () => {
  for (const it of CARDS) {
    const found = [];
    for (const [a, r] of pairsOf(it).slice(0, NEED)) {
      const res = check(it, a, r, found.map(([p, q]) => keyOf(p, q)));
      assert.ok(res.ok);
      const t = okLine(it, a, r, res.left);
      cleanText(assert, t);
      for (const m of maths(t)) assert.ok(chainOk(m), m);
      found.push([a, r]);
      assert.ok(check(it, a, r, found.map(([p, q]) => keyOf(p, q))).dup);
      assert.ok(chainOk(slotSub(it, a, r)));
    }
    assert.equal(check(it, ...found[NEED - 1], found.slice(0, NEED - 1).map(([p, q]) => keyOf(p, q))).left, 0);
    const l = lesson(it, found);
    cleanText(assert, l);
    for (const m of maths(l)) assert.ok(chainOk(m, { a: 3, b: 4 }), m);
    assert.ok(TEXT.win && TEXT.dup);
  }
});

test('guessing: a random rectangle wins ≤ 6%; "a + b = T" never wins', () => {
  let hit = 0, all = 0;
  for (const it of CARDS) for (let a = MIN; a <= MAX; a++) for (let r = MIN; r <= MAX; r++) {
    all++;
    if (check(it, a, r).ok) hit++;
    if (a + r === it.t) assert.ok(!check(it, a, r).ok);
  }
  assert.ok(hit / all <= 0.06, `${hit}/${all}`);
});

test('deck: the idea first (2, 12), every card in a round, never again within 8', () => {
  const d = makeDeck(seeded(3), { idea: true });
  const f = d();
  assert.equal(`${f.base}:${f.t}`, '2:12');
  const ids = [];
  for (let i = 0; i < 200; i++) { const c = d(); ids.push(`${c.base}:${c.t}`); }
  for (let i = 0; i < ids.length; i++) for (let j = Math.max(0, i - 8); j < i; j++) assert.notEqual(ids[i], ids[j]);
  assert.equal(new Set(ids).size, CARDS.length);
});
