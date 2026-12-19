// qtypes ea-6-4-a "הפרש ריבועים עם מקדם": node --test src/topics/equations-advanced/frac-roots.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, PAIRS, TEXT, PARTS1, line1, check1, msgs1, solved1, check2, msg2, solved2, lesson } from './frac-roots.js';
import { fx, lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 2, 5, 7];

test('2000 cards: the factoring holds, the fractions solve the SHOWN equation, never whole, kinds 3:1, fixed cards', () => {
  assert.equal(PAIRS.length, 30);
  const cs = cards(71, 2000); let split = 0;
  for (const it of cs) {
    if (it.kind === 'SPLIT') split += 1;
    const [L, R] = it.eq.split(' = ');
    const filled = PARTS1.map((p) => (p === 'א' ? it.m : p === 'ב' ? it.n : p)).join('');
    for (const x of XS) assert.equal(fx(`${L} - (${R})`)(x), fx(filled)(x), filled);
    for (const s of [1, -1]) { const x = (s * it.n) / it.m; assert.ok(Math.abs(fx(L)(x) - fx(R)(x)) < 1e-9); }
    assert.equal(it.m * it.m * it.n * it.n, it.M * it.N); // m²·(n/m)² = n²
    assert.ok(it.n % it.m !== 0);
    // right fractions: reduced, unreduced, minus in the denominator
    for (const [a, b] of [[[it.n, it.m], [-it.n, it.m]], [[2 * it.n, 2 * it.m], [it.n, -it.m]], [[-3 * it.n, -3 * it.m], [-5 * it.n, 5 * it.m]]]) {
      assert.ok(check2(it, [a.map(String), b.map(String)]).ok.every(Boolean));
    }
    assert.ok(check1(it, [String(it.m), `+${it.n}`]).ok.every(Boolean));
    for (const t of [`[[${it.eq}]]`, line1(it), TEXT.hint2, solved1(it), solved2(it), lesson(it)]) assert.deepEqual(lint(t), [], t);
    const lp = pieces(lesson(it)); const [l, r] = lp[0].split(' = '); for (const x of XS) assert.equal(fx(l)(x), fx(r)(x));
    for (const p of lp.slice(1)) { const x = fx(p.slice(4))(0); assert.ok(Math.abs(fx(L)(x) - fx(R)(x)) < 1e-9, p); }
  }
  assert.ok(Math.abs(split / 2000 - 0.25) < 0.03, String(split));
  for (let seed = 1; seed < 80; seed++) { const c8 = cards(seed, 8); assert.ok(c8.some((it) => it.eq === '4x^2 - 25 = 0') && c8.some((it) => it.eq === '9x^2 - 4 = 0')); }
});

test('messages: true for their card, the message fraction is never the right one', () => {
  for (const it of cards(72, 1500)) {
    for (let va = -6; va <= 30; va++) for (let vb = -3; vb <= 150; vb += 7) {
      if (va === it.m && vb === it.n) continue;
      const ms = msgs1(it, va, vb); assert.ok(ms.length >= 1);
      for (const t of ms) assert.deepEqual(lint(t), [], t);
      if (/בא מ-/.test(ms[0])) assert.ok(va === it.n && vb === it.m);
    }
    for (const t of msgs1(it, it.M, it.N)) assert.deepEqual(lint(t), [], t);
    if (it.n > 1) assert.ok(msgs1(it, it.m, it.N)[0].includes(`[[${it.N}]]`));
    for (let i = 0; i < 2; i++) for (let p = -15; p <= 15; p++) for (let q = 1; q <= 25; q += 2) {
      const right = (i ? -1 : 1) * it.n * q === p * it.m;
      if (right) continue;
      const t = msg2(it, i, { n: p, d: q }); assert.deepEqual(lint(t), [], t);
      if (/הפוך/.test(t)) assert.equal(Math.abs(p) * it.n, it.m * q);
      if (/x\^2/.test(t)) assert.equal(Math.abs(p) * it.m * it.m, it.n * it.n * q);
      if (/מכפלה/.test(t)) { const [a, b] = pieces(t).slice(2); assert.equal(fx(a.split(' = ')[0])(it.n / it.m), 0); assert.equal(fx(b.split(' = ')[0])(-it.n / it.m), 0); }
    }
    const sw = check2(it, [[String(-it.n), String(it.m)], [String(it.n), String(it.m)]]);
    assert.deepEqual(sw.msgs, ['בתיבה הזו הפתרון החיובי', 'בתיבה הזו הפתרון השלילי']);
  }
  console.log('  ea-6-4-a: x = ±ב/א from step 1 is the math itself; rows in a fixed order (positive first); 30 (m, n) pairs, never whole');
});
