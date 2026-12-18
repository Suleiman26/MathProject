// node --test src/topics/powers-roots/match-expr.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeDeck, check, fits, mono, plain, TEXT, lesson } from './match-expr.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const VALS = [[2n, 3n], [3n, 5n], [5n, 2n]];
const at = (c, a, b) => ({ [c.v]: a, [c.w]: b });
const N = 3000;
const cards = (() => { const r = seeded(7); return Array.from({ length: N }, () => makeCard(r)); })();

test('every expression equals its result and no other result (exact, three letter sets)', () => {
  for (const c of cards) {
    assert.equal(c.items.length, 5); assert.equal(c.rows.length, 5);
    assert.ok(fits(c.items));
    assert.equal(new Set(c.items.map((x) => x.row)).size, 5);
    for (const x of c.items) {
      for (let r = 0; r < 5; r++) {
        // equal at all three letter sets ⇔ r is its row (different monomials differ at one of them)
        const same = VALS.every(([a, b]) => eqQ(evaluate(x.expr, at(c, a, b)), evaluate(c.rows[r].s, at(c, a, b))));
        assert.equal(same, r === x.row, `${x.expr} vs ${c.rows[r].s}`);
      }
    }
  }
});

test('card shape: 5 kinds, one more two-letter expression than two-letter results, close results', () => {
  let twoRes2 = 0;
  for (const c of cards) {
    assert.equal(new Set(c.items.map((x) => x.kind)).size, 5);
    const twoExpr = c.items.filter((x) => x.expr.includes(c.w)).length;
    const twoRows = c.rows.filter((x) => x.b).length;
    assert.equal(twoExpr, twoRows + 1, c.items.map((x) => x.expr).join(' , '));
    if (twoRows === 2) twoRes2++;
    const ones = c.rows.filter((x) => !x.b).map((x) => x.a);
    assert.ok(Math.max(...ones) - Math.min(...ones) <= 4);
  }
  const share = twoRes2 / N;
  assert.ok(share > 0.3 && share < 0.7, `two two-letter results ${share}`);
});

test('the deck repeats no card within 10 and is quick', () => {
  const d = makeDeck(seeded(3)); const last = [];
  const t0 = Date.now();
  for (let i = 0; i < 400; i++) {
    const k = d().items.map((x) => x.expr).sort().join('|');
    assert.ok(!last.includes(k)); last.push(k); if (last.length > 10) last.shift();
  }
  assert.ok(Date.now() - t0 < 4000, `slow: ${Date.now() - t0}ms`);
});

/* shortcuts: a rule of thumb picks a row for each expression; full card right must stay near 0, one row near chance */
const nums = (s) => [...s.matchAll(/\^\{?(-?\d+)\}?/g)].map((m) => Math.abs(Number(m[1])));
function byRule(c, f) {
  // greedy: each expression to the free row of the same letter count nearest to f(expr)
  const used = new Set(); const pick = [];
  for (const x of c.items) {
    const two = x.expr.includes(c.w);
    let best = null, bd = Infinity;
    c.rows.forEach((r, i) => { if (used.has(i)) return; const d = Math.abs(f(x.expr) - r.a) + (two === !!r.b ? 0 : 0.5); if (d < bd) { bd = d; best = i; } });
    used.add(best); pick.push(best);
  }
  return pick;
}
test('shortcuts stay near chance (sum / product of shown exponents, letters)', () => {
  const rules = {
    sum: (s) => nums(s).reduce((a, b) => a + b, 0),
    prod: (s) => nums(s).reduce((a, b) => a * b, 1),
    biggest: (s) => Math.max(...nums(s)),
  };
  for (const [name, f] of Object.entries(rules)) {
    let full = 0, rows = 0;
    for (const c of cards) { const p = byRule(c, f); const ok = c.items.map((x, i) => p[i] === x.row); rows += ok.filter(Boolean).length; if (ok.every(Boolean)) full++; }
    const fr = full / N, rr = rows / (5 * N);
    assert.ok(fr < 0.05, `${name} full ${fr}`);
    assert.ok(rr < 0.45, `${name} rows ${rr}`);
    console.log(`  ${name}: full ${(fr * 100).toFixed(1)}%  rows ${(rr * 100).toFixed(1)}% (chance 20%)`);
  }
  // letters: a two-letter result guessed among the two-letter expressions
  let hit = 0, tot = 0;
  const r = seeded(5);
  for (const c of cards) {
    const twoE = c.items.filter((x) => x.expr.includes(c.w));
    c.rows.forEach((row, i) => { if (!row.b) return; tot++; if (twoE[Math.floor(r() * twoE.length)].row === i) hit++; });
  }
  console.log(`  letters: ${(100 * hit / tot).toFixed(1)}%`);
  assert.ok(hit / tot <= 0.55, `letters ${hit / tot}`);
  let random = 0; const rr = seeded(9);
  for (const c of cards) { const p = [0, 1, 2, 3, 4].sort(() => rr() - 0.5); if (c.items.every((x, i) => p[i] === x.row)) random++; }
  assert.ok(random / N < 0.03);
});

test('messages: one line per wrong row, clean, no full stop right after math, every equality true', () => {
  const r = seeded(4); let slips = 0;
  for (const c of cards.slice(0, 800)) {
    const right = c.items.map((x) => x.row);
    assert.deepEqual(check(c, right).ok, [true, true, true, true, true]);
    assert.equal(check(c, right).msgs.length, 0);
    const p = [0, 1, 2, 3, 4].sort(() => r() - 0.5);
    const res = check(c, p);
    assert.equal(res.msgs.length, res.ok.filter((x) => !x).length);
    for (const m of res.msgs) {
      cleanText(assert, m);
      assert.ok(!/\]\]\./.test(m), `full stop after math: ${m}`);
      if (/ולא (מחברים|כופלים|מחלקים)/.test(m)) slips++;
      for (const [, e] of m.matchAll(/\[\[([^\]]*=[^\]]*)\]\]/g)) {
        const [L, R] = e.split(' = ');
        for (const [a, b] of VALS) assert.ok(eqQ(evaluate(L, at(c, a, b)), evaluate(R, at(c, a, b))), e);
      }
    }
  }
  assert.ok(slips > 50, `targeted slip lines ${slips}`);
  for (const t of [...Object.values(TEXT).filter((x) => typeof x === 'string'), lesson()]) cleanText(assert, t);
  assert.equal(plain('x^{-2} · x^12y^3'), 'x⁻² · x¹²y³');
  assert.equal(mono('x', 'y', 6, 1), 'x^6y');
});

test('a row marked wrong is really unequal (the screen shows ≠ there), and every slip gets its "ולא …" line', () => {
  const r = seeded(21); const slipKinds = new Set();
  for (const c of cards.slice(0, 1500)) {
    const p = [0, 1, 2, 3, 4].sort(() => r() - 0.5);
    const res = check(c, p);
    c.items.forEach((x, i) => {
      if (res.ok[i]) return;
      const R = c.rows[p[i]].s;
      assert.ok(VALS.some(([a, b]) => !eqQ(evaluate(x.expr, at(c, a, b)), evaluate(R, at(c, a, b)))), `${x.expr} vs ${R}`);
    });
    // each item on its own classic slip (when that result is on the card): the line says what not to do
    c.items.forEach((x, i) => {
      const j = c.rows.findIndex((row) => x.slip && row.a === x.slip.a && row.b === x.slip.b);
      if (j < 0 || j === x.row || x.why === 'NG' || x.why === 'CW') return;
      const q = c.items.map((y) => y.row); const o = q.indexOf(j); q[o] = x.row; q[i] = j;
      const line = check(c, q).msgs.find((m) => m.startsWith(`[[${x.expr}]]`));
      assert.ok(/ולא/.test(line), line);
      slipKinds.add(x.why);
    });
  }
  for (const k of ['PP', 'MS', 'PD', 'WM']) assert.ok(slipKinds.has(k), `slip kind ${k} never seen`);
});
