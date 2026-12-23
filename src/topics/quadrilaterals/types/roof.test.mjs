// node --test src/topics/quadrilaterals/types/roof.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { blindTyped } from '../../../components/slide/slide-blind.mjs';
import { angleDeg, layout } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT, PAIRS, TOPS, figure } from './roof.js';
import { textOk, wrongTexts, different, figOk, shows, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(13)); for (let i = 0; i < 1500; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()], pics = [...new Map(cards.map((c) => [`${c.B},${c.C}`, c])).values()];

test('the drawing is the truth: ∢E from the three points, and it is not written before the legs meet', () => {
  for (const c of pics) {
    const P = c.fig.points; assert.ok(Math.abs(angleDeg(P.A, P.E, P.D) - c.E) < 1e-6 && Math.abs(angleDeg(P.B, P.E, P.C) - c.E) < 1e-6); assert.equal(c.E, 180 - c.B - c.C);
    figOk(c.fig, c.h); const before = shows(c.fig, c.veil(false)); assert.ok(!('a:E' in before) && !Object.values(before).includes(`${c.E}°`)); assert.equal(shows(c.fig, c.veil(true))['a:E'], `${c.E}°`);
    const l = layout(c.fig, c.h), e = l.pts.E; assert.ok(e[1] - 14 - 10 >= 0, `no room for E: ${e}`);
  }
});
test('step 3: isosceles, both base angles ask, the angle at the top is written', () => {
  for (const c of uniq) {
    const s = shows(c.fig2, c.veil3(false)); assert.equal(s['a:B'], '?'); assert.equal(s['a:C'], '?'); assert.equal(s['a:E'], `${c.E2}°`); assert.ok(Math.abs(long(c.fig2, 'AB') - long(c.fig2, 'CD')) < 1e-9);
  }
  for (const t of TOPS) { const f = figure((180 - t) / 2, (180 - t) / 2, true); if (f) figOk(f); }
});
test('the messages', () => {
  for (const c of uniq) {
    textOk(c.text, c.done1, c.met, c.ask3, c.done3, TEXT.lesson, TEXT.ask2);
    wrongTexts(c.check1, [c.E], [360 - c.B - c.C, c.B + c.C, c.B, c.C, 180 - c.B, 180 - c.C, 33, 200]);
    wrongTexts(c.check3, [c.b2], [180 - c.E2, c.E2, (360 - c.E2) / 2, 360 - c.E2, c.E2 / 2, 33, 200]);
  }
});
test('many cards, no blind way', (t) => {
  assert.ok(different(cards) >= 120, String(different(cards))); assert.ok(new Set(pics).size >= 20, String(pics.length));
  const a = blindTyped(cards, { 60: () => 60, 'one base angle': (c) => c.B, 'difference': (c) => Math.abs(c.B - c.C), 'half of the sum': (c) => (c.B + c.C) / 2, 70: () => 70, 65: () => 65, 55: () => 55 }, (c) => c.E);
  const b = blindTyped(cards, { 'last answer': (c) => c.E, 'half': (c) => c.E2 / 2, 65: () => 65, 50: () => 50, 'half of 180': () => 90 }, (c) => c.b2);
  t.diagnostic(JSON.stringify([PAIRS.length, a, b])); assert.ok(a[0][1] < 0.2 && b[0][1] < 0.3);
});
