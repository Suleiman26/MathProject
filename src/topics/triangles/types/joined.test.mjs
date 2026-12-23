// node --test --test-concurrency=2 src/topics/triangles/types/joined.test.mjs   (batch A5: tri-3-11-c)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues, layout, snugH, textErrors } from '../../../components/geo/geo-core.js';
import { about, angle, deckRules, len, lint, nums, passes, refused, sample, share } from './tri-testkit.mjs';
import { blind } from './a2-testkit.mjs';
import { H, KINDS, TEXT, makeDeck } from './joined.js';

const D = (fig, a, b) => Math.hypot(fig.points[a][0] - fig.points[b][0], fig.points[a][1] - fig.points[b][1]);
test('3-11-c: angles and perimeter read back from the drawing', () => {
  const cards = sample(makeDeck, seeded(21), 500), hs = {};
  console.log('3-11-c different cards', deckRules(cards, 400, (c) => c.k));
  for (const c of cards) {
    const f = c.fig; assert.equal(c.l.length, 4);
    f.sides.forEach((s) => { assert.equal(s.ticks, 1); assert.ok(Math.abs(D(f, s.a, s.b) - 1) < 1e-6, 'a marked side is one unit'); });
    const order = c.l, real = Object.fromEntries(order.map((v, i) => [v, Math.round(angle(f, v, order[(i + 3) % 4], order[(i + 1) % 4]) * 1e4) / 1e4]));
    assert.deepEqual(c.parts.map((p) => p.answer), c.parts.map((p) => real[p.name[1]])); assert.equal(c.parts.reduce((n, p) => n + p.answer, 0), 360);
    assert.equal(f.sides.length, 2 * c.k + 1);
    const around = order.reduce((n, v, i) => n + len(f, v + order[(i + 1) % 4]), 0); assert.equal(c.P, Math.round(around * 1e6) / 1e6 * c.s);
    for (const g of [c.fig, c.fig2]) {
      for (const h of [H, snugH(g)]) { const L = layout(g, { H: h }); assert.deepEqual([...L.errors, ...textErrors(L)], [], `${c.k} ${h}`); } hs[c.k] = Math.max(hs[c.k] || 0, snugH(g));
      // the angle of a corner where two triangles meet is meant to run over the line that splits it (one arc); all sides that look equal are marked
      assert.deepEqual(honestyIssues(g).filter((m) => !/split/i.test(m) && !/≈/.test(m)), []);
    }
    assert.ok(!f.sides.some((s) => s.value)); assert.equal(c.fig2.sides.filter((s) => s.value).length, 1); assert.equal(+c.fig2.sides.find((s) => s.value).value, c.s);
    [c.text, c.text2, c.ask2, c.solved, TEXT.lesson].forEach((x) => lint(x));
    for (const p of c.parts) for (const v of [0, 30, 60, 90, 120, 180, 240]) if (v !== p.answer) { const m = p.msg(v, {}); lint(m); assert.ok(!nums(m).includes(p.answer), m); }
    assert.ok(passes(c.check([String(c.P)])));
    for (const v of new Set([0, 1, c.s, 3 * c.k * c.s, (2 * c.k + 1) * c.s, 4 * c.s, c.k * c.s, c.P + 1])) if (v !== c.P) refused(c.check([String(v)])).forEach((m) => assert.ok(!nums(m).includes(c.P) , m));
  }
  console.log('drawing heights', JSON.stringify(hs));
  KINDS.forEach((k) => about(share(cards, (c) => c.k === k), 1 / 3)); about(share(cards, (c) => c.parts[0].answer === 60), 0.5, 0.06);
  blind('3-11-c', cards, (c) => c.parts.map((p) => p.answer).join(), { '60,120 in turn': () => '60,120,60,120', '120,60 in turn': () => '120,60,120,60', '60,60,120,120': () => '60,60,120,120' }, 0.4);
  blind('3-11-c perimeter', cards, (c) => c.P, { 'four sides': (c) => 4 * c.s, 'all sides': (c) => 3 * c.k * c.s }, 0.4);
});
