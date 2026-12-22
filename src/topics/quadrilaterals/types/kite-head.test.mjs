// node --test src/topics/quadrilaterals/types/kite-head.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT, H, POOL } from './kite-head.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: only T and B are written; R = L = (360 − T − B) / 2; the ticks are the sides that are equal', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), T = parseInt(s['a:T'], 10), B = parseInt(s['a:B'], 10);
    assert.equal(s['a:R'], '?'); assert.equal(s['a:L'], '?');
    assert.deepEqual(c.check([String((360 - T - B) / 2)]).ok, [true]);
    assert.equal(c.line, `${T} + ${c.x} + ${B} + ${c.x} = 360`); figOk(c.fig, H);
    assert.ok(c.x !== T && c.x !== B);
  }
});
test('step 1 and the messages', () => {
  const at = [0, 0, 0];
  for (const c of cards) { at[c.opts.findIndex((o) => o.key === c.mate)] += 1 / cards.length; assert.deepEqual([c.ask, c.mate].sort(), ['L', 'R']); }
  for (const a of at) assert.ok(Math.abs(a - 1 / 3) < 0.03, String(at));
  for (const c of uniq) {
    textOk(c.text, c.ask1, c.why1, c.done, TEXT.lesson, c.opts.filter((o) => 'TB'.includes(o.key)).map((o) => c.wrong1(o.key)));
    const { T, B, x } = c;
    for (const [, v, t] of wrongTexts(c.check, [x], [T, B, 2 * x, T + B, (T + B) / 2, 180 - T, 180 - B, 180 - T - B, (180 - T - B) / 2, 360 - T, 360 - B, 90, 0, 33, 200], [T, B])) {
      if (/שתי הזוויות יחד/.test(t)) assert.equal(v, 360 - T - B);
      if (/משלימות זו את זו/.test(t)) assert.ok(T + B !== 180 && T + x !== 180 && B + x !== 180 && 2 * x !== 180, `${T} ${B} ${x}`);
    }
  }
});
test('many cards', () => { cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); assert.equal(different(cards), POOL().length); assert.ok(POOL().length >= 40); });
