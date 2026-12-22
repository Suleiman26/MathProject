// node --test src/topics/quadrilaterals/types/past-side.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { angleDeg } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT, H } from './past-side.js';
import { shows, figOk, textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(9)); for (let i = 0; i < 2000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];

test('the truth from the drawing: only the outside angle is written, beside the side that goes on', () => {
  for (const c of uniq) {
    const s = shows(c.fig, c.veil(0)), P = c.fig.points, out = parseInt(s[`a:out:${c.side}`], 10), [p, V] = c.side;
    assert.equal(Object.keys(s).length, 2); assert.equal(s[`a:${V}`], '?');
    assert.ok(Math.abs(angleDeg(P[p], P[V], P[`_${c.side}`]) - 180) < 1e-4, 'straight on');
    const o = ['A', 'B', 'C', 'D'], opp = o[(o.indexOf(V) + 2) % 4], want = c.rest.map((n) => (n === opp ? 180 - out : out));
    assert.deepEqual(c.check1([String(180 - out)]).ok, [true]); assert.deepEqual(c.check2(want.map(String)).ok, [true, true, true]);
    assert.match(c.text, new RegExp(`${out}°`)); figOk(c.fig, H);
  }
});
test('messages', () => {
  for (const c of uniq) {
    const { out, inner } = c;
    textOk(c.text, c.done1, TEXT.lesson);
    wrongTexts(c.check1, [inner], [out, 360 - out, 90, 0, 180, 33, 200], [out]);
    for (const [i, , t] of wrongTexts(c.check2, c.rest.map((n) => c.ang[n]), [out, inner, 90, 0, 200, 33], [out, inner])) if (/ל-\[\[∢/.test(t)) assert.equal(/נגדית/.test(t), c.rest[i] === c.opp);
  }
});
test('the deck: four places equally often, 72 cards', () => {
  const n = {}; cards.forEach((c, i) => { n[c.side] = (n[c.side] || 0) + 1; if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  for (const k of ['AB', 'BA', 'CD', 'DC']) assert.ok(Math.abs(n[k] - 500) <= 1); assert.equal(different(cards), 72);
});
