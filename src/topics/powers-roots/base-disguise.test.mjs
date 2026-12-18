// node --test src/topics/powers-roots/base-disguise.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCard, makeDeck, check, fits, line, TEXT, lesson } from './base-disguise.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const val = (s) => evaluate(s, {});
// 500 seeds, 4 cards each
const cards = [];
for (let s = 1; s <= 500; s++) { const r = seeded(s); for (let k = 0; k < 4; k++) cards.push(makeCard(r)); }
const N = cards.length;

test('500 seeds: five different values, every chip equals its row and no other (exact)', () => {
  for (const c of cards) {
    assert.equal(c.items.length, 5); assert.equal(c.rows.length, 5);
    assert.ok(fits(c.items));
    const vs = c.rows.map((r) => val(r.s));
    assert.equal(new Set(vs.map((v) => `${v.n}/${v.d}`)).size, 5, c.rows.map((r) => r.s).join(' '));
    assert.equal(new Set(c.items.map((x) => x.row)).size, 5);
    for (const x of c.items) {
      assert.ok([4, 8, 16].includes(x.b));
      assert.match(x.expr, /^(4|8|16)\^\d+$/);
      for (let j = 0; j < 5; j++) assert.equal(eqQ(val(x.expr), vs[j]), j === x.row, `${x.expr} vs ${c.rows[j].s}`);
    }
    for (const r of c.rows) { assert.match(r.s, /^2\^\d+$/); assert.ok(r.m >= 4 && r.m <= 20); }
    assert.ok(c.rows[4].m - c.rows[0].m <= 16);
    for (const b of [4, 8, 16]) assert.ok(c.items.some((x) => x.b === b), `base ${b} missing`);
    for (let j = 1; j < 5; j++) assert.ok(c.rows[j].m > c.rows[j - 1].m);
  }
});

test('shortcuts stay far from a full card (shown exponent, base × exponent, adding exponents)', () => {
  const rules = {
    shownExp: (x) => x.n,
    baseTimesExp: (x) => x.b * x.n,
    addExp: (x) => x.slip, // the classic slip k + n
    sameExp: (x) => x.n, // 2^n read straight from the chip (the base ignored)
  };
  const byRule = (c, f, direct) => {
    if (direct) { const used = new Set(); return c.items.map((x) => { let best = -1, bd = 1e9; c.rows.forEach((r, j) => { if (used.has(j)) return; const d = Math.abs(r.m - f(x)); if (d < bd) { bd = d; best = j; } }); used.add(best); return best; }); }
    const order = c.items.map((x, i) => i).sort((a, b) => f(c.items[a]) - f(c.items[b]) || a - b);
    const p = []; order.forEach((i, k) => { p[i] = k; }); return p;
  };
  for (const [name, f] of Object.entries(rules)) {
    const direct = name === 'addExp' || name === 'sameExp';
    let full = 0, rows = 0;
    for (const c of cards) { const p = byRule(c, f, direct); const ok = c.items.map((x, i) => p[i] === x.row); rows += ok.filter(Boolean).length; if (ok.every(Boolean)) full++; }
    console.log(`  ${name}: full ${(100 * full / N).toFixed(1)}%  rows ${(100 * rows / (5 * N)).toFixed(1)}% (chance 20%)`);
    assert.ok(full / N < 0.02, `${name} full ${full / N}`);
    assert.ok(rows / (5 * N) < 0.6, `${name} rows ${rows / (5 * N)}`);
  }
  // the order by shown exponent (or base × exponent) is never the right order
  for (const c of cards) for (const f of [rules.shownExp, rules.baseTimesExp]) { const p = byRule(c, f, false); assert.ok(!c.items.every((x, i) => p[i] === x.row)); }
});

test('every card has ≥ 2 slip traps (k + n is another chip\'s row)', () => {
  for (const c of cards) assert.ok(c.items.filter((x) => x.slip !== x.m && c.rows.some((r) => r.m === x.slip)).length >= 2);
});

test('messages: one line per wrong row, true equalities, the wrong row really differs, slip note, no full stop after math', () => {
  const r = seeded(4); let slips = 0;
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
      if (/ולא מחברים/.test(m)) slips++;
    });
    // each chip on its own slip row: the line names the slip
    c.items.forEach((x) => { const j = c.rows.findIndex((row) => row.m === x.slip); if (j >= 0 && j !== x.row) assert.match(line(x, c.rows[j]), /כופלים את המעריכים, ולא מחברים/); });
  }
  assert.ok(slips > 100, `slip lines ${slips}`);
  for (const t of [...Object.values(TEXT).filter((x) => typeof x === 'string'), lesson(), TEXT.wrong(1), TEXT.wrong(3), TEXT.slot('2^10')]) cleanText(assert, t);
  assert.ok(!/\]\]\./.test(lesson()));
  assert.equal(TEXT.slot('2^10'), 'מקום לחזקה ששווה ל-2¹⁰');
});

test('enough different cards: the rules allow a wide pool, and no chip is on more than 2/3 of the cards', () => {
  const sig = new Set(cards.map((c) => c.items.map((x) => x.expr).sort().join('|')));
  const share = (e) => cards.filter((c) => c.items.some((x) => x.expr === e)).length / N;
  console.log(`  different cards in ${N}: ${sig.size}; 16² on ${(100 * share('16^2')).toFixed(0)}%, 16⁴ on ${(100 * share('16^4')).toFixed(0)}%`);
  assert.ok(sig.size > 150, `pool ${sig.size}`);
  for (const e of ['16^2', '16^3', '16^4', '16^5', '8^2', '8^3', '4^2', '4^3']) assert.ok(share(e) < 0.67, `${e} on ${share(e)}`);
});

test('"ולא" and the wrong row are joined by a no-break space', () => {
  const c = cards[0]; const p = c.items.map((x) => x.row); [p[0], p[1]] = [p[1], p[0]];
  for (const m of check(c, p).msgs) assert.match(m, /ולא\u00a0\[\[/);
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
