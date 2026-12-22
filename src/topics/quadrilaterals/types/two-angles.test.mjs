// node --test src/topics/quadrilaterals/types/two-angles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, H, POOL } from './two-angles.js';
import { shows, figOk, textOk, wrongTexts, different, measure } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: A + B = 180 and C + D = 180, from the two angles that are written', () => {
  for (const c of cards) {
    const s = shows(c.fig, c.veil(0)), got = Object.entries(s).filter(([, t]) => t !== '?').map(([k, t]) => [k.slice(2), parseInt(t, 10)]);
    assert.equal(got.length, 2);
    const mate = { A: 'B', B: 'A', C: 'D', D: 'C' }, all = Object.fromEntries(got.flatMap(([n, v]) => [[n, v], [mate[n], 180 - v]]));
    assert.equal(Object.keys(all).length, 4, 'one at each leg');
    assert.deepEqual(c.check(c.miss.map((n) => String(all[n]))).ok, [true, true]);
    assert.equal(c.mate, mate[c.ask]); assert.ok(got.some(([n]) => n === c.ask));
    assert.equal(new Set(c.opts.map((o) => o.key)).size, 3); assert.ok(!c.opts.some((o) => o.key === c.ask));
    assert.equal(c.line, `${all.A} + ${all.B} + ${all.C} + ${all.D} = 360`);
    assert.ok(all.A !== all.C && all.A + all.C !== 180);
  }
  for (const c of uniq) { figOk(c.fig, H); const P = c.fig.points; assert.ok(Math.abs(P.A[1] - P.D[1]) < 1e-9 && Math.abs(measure(c.fig, 'A') - c.ang.A) < 1e-6); }
});
test('step 1: the right answer is in every place and is every letter; the wrong texts are true', () => {
  const at = [0, 0, 0], letter = {};
  for (const c of cards) {
    at[c.opts.findIndex((o) => o.key === c.mate)] += 1 / cards.length; letter[c.mate] = (letter[c.mate] || 0) + 1 / cards.length;
    for (const o of c.opts) if (o.key !== c.mate) { const t = c.wrong1(o.key); textOk(t); assert.equal(/אותו בסיס/.test(t), ['AD', 'BC'].includes([c.ask, o.key].sort().join(''))); }
    textOk(c.ask1, c.why1);
  }
  for (const a of [...at, ]) assert.ok(Math.abs(a - 1 / 3) < 0.03, String(at)); for (const l of Object.values(letter)) assert.ok(Math.abs(l - 0.25) < 0.01);
});
test('messages: clean, true, no answer in them', () => {
  for (const c of uniq) {
    textOk(c.text, c.done, TEXT.lesson);
    const g = c.given.map((n) => c.ang[n]), a = c.miss.map((n) => c.ang[n]);
    for (const [i, v, t] of wrongTexts(c.check, a, [...g, ...a, a[0] + a[1], 360 - g[0], 360 - g[1], 90, 0, 180, 200, 33], g)) {
      if (/השוק השנייה/.test(t)) assert.equal(v, a[1 - i]);
      if (/לא שוות$/.test(t) && !/בסיס/.test(t)) assert.equal(v, 180 - a[i]);
      if (/החסרות יחד/.test(t)) assert.equal(v, a[0] + a[1]);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), 2 * POOL().length); assert.ok(POOL().length >= 80); });
