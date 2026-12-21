// node --test src/topics/circle/types/more-turns.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, check1, check2, checkDeg, msg1, msg2, msgDeg, solved1, solved2, solvedDeg } from './more-turns.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(45), 3000);
const N = [['ארבעה סיבובים', 4], ['שלושה סיבובים', 3], ['שני סיבובים', 2], ['סיבוב', 1]], P = [['ושלושה רבעים', 0.75], ['וחצי', 0.5], ['ורבע', 0.25]];
const turnsOf = (h) => { const w = h.replace('סיבובים אלה', '').replace('סיבוב של', ''); return N.find(([t]) => w.includes(t))[1] + P.find(([t]) => w.includes(t))[1]; };
test('right answers, from the shown text', () => {
  deckRules(makeDeck, seeded, 2);
  for (const it of cards) {
    if (it.kind === 'TURN') {
      const d = parseInt(maths(head(it))[0], 10);
      assert.ok(d > 360 && d % 360 !== 0);
      assert.ok(passes(check1(it, [String(Math.floor(d / 360)), `${d % 360}°`]))); assert.ok(passes(check2(it, [String(d / 360)])));
    } else assert.ok(passes(checkDeg(it, [String(360 * turnsOf(head(it)))])), head(it));
    if (it.story === 'SKATE') assert.ok([540, 900].includes(it.deg));
  }
});
test('messages are true', () => {
  for (const it of cards) {
    if (it.kind === 'TURN') {
      const z = check1(it, [String(it.whole + 1), String(it.left + 360)]);
      assert.deepEqual(z.ok, [false, false]); assert.match(z.msgs[0], new RegExp(`כבר \\[\\[${360 * (it.whole + 1)}°`)); assert.ok(360 * (it.whole + 1) > it.deg);
      if (it.left + 360 <= it.deg) assert.match(z.msgs[1], /עוד סיבוב/);
      assert.match(msg1(it, 0, it.turns), /השלמים/); assert.match(msg1(it, 1, it.deg), /עוד סיבוב/);
      assert.match(msg2(it, it.whole), new RegExp(`${it.left}°`)); assert.match(msg2(it, it.deg / 180), /לא \[\[180/);
      assert.notEqual(it.deg / 180, it.whole);
    } else {
      const v = [360 * it.whole, 100 * it.turns, 180 * it.turns]; assert.equal(new Set([...v, it.deg]).size, 4);
      assert.match(msgDeg(it, v[0]), /השלמים/); assert.match(msgDeg(it, v[1]), /100/); assert.match(msgDeg(it, v[2]), /180/);
    }
  }
});
test('texts', () => {
  Object.values(TEXT.lesson).forEach((s) => lint(s));
  for (const it of cards) {
    [head(it), ...(it.kind === 'TURN' ? [solved1(it), solved2(it)] : [solvedDeg(it)])].forEach((s) => lint(s));
    const m = [0, 1, 2, 3, 1.5, it.whole, it.turns, it.deg, 5000, it.deg / 180, 100 * it.turns, 360 * it.whole].flatMap((v) => [msg1(it, 0, v), msg1(it, 1, v), msg2(it, v), msgDeg(it, v)]);
    m.forEach((s) => { lint(s, { fb: true }); noStop(s); });
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'TURN'), 0.5); [90, 180, 270].forEach((d) => about(share(cards, (it) => it.left === d), 1 / 3));
  console.log(`cir-2-1-g: best guess for the degrees left 0.333, skateboard ${share(cards, (it) => it.story === 'SKATE').toFixed(3)}`);
});
