// node --test src/topics/quadrilaterals/types/fixed-string.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';
import { checkMove, sceneErrors } from '../../../components/slide/live-pic-testkit.mjs';
import { blindSlide, blindTyped } from '../../../components/slide/slide-blind.mjs';
import { makeDeck, TEXT } from './fixed-string.js';
import { textOk, wrongTexts, different } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(3)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig},${c.a},${c.b}`, c])).values()];
const nums = (s) => [...s.matchAll(/\d+/g)].map((m) => Number(m[0]));

test('the first card: a string of 24, the answer 6, then 13 · 13 is not asked before 24 is solved', () => { const c = cards[0]; assert.deepEqual([c.P, c.answer, c.start], [24, 6, 10]); assert.notEqual(c.P2, c.P); });
test('step 1: one right place; every message is true and tells length, width and area of the checked place', () => {
  const spec = (c) => ({ ...c.slide, solved: c.slide.solved, pic: c.draw, other: c, says: `${c.answer * c.answer}`, line: undefined,
    truth: (v, msg) => { const [l, w, area] = nums(msg); return l === v && 2 * (l + w) === c.P && area === l * w && c.vals.some((x) => x * (c.P / 2 - x) > area); } });
  const later = () => { const d = makeDeck(seeded(4)); d(); return d; };      // the first card (24) has 9 places: a tenth would put 6 in the middle
  const out = checkSlide({ makeDeck: later, spec, n: 1500 }); assert.ok(out.places >= 10 && out.cards >= 60, JSON.stringify(out));
  const c = cards[0], s = spec(c); assert.equal(c.vals.length, 9); assert.deepEqual(c.vals.filter((v) => s.check(v).ok), [6]); for (const v of c.vals) if (v !== 6) assert.ok(s.truth(v, s.check(v).msg));
});
test('the picture: width and height are the two numbers in one scale; the area is never in it; nothing jumps, nothing touches', () => {
  for (const c of uniq) {
    checkMove((v) => c.draw({ v: Math.round(v), at: v }), c.vals, c.sig);
    for (const v of c.vals) {
      const s = c.draw({ v, tested: c.start }), [bl, br, tr] = s.fills[0].pts, u = (br[0] - bl[0]) / v;
      assert.ok(Math.abs((br[1] - tr[1]) / u - (c.P / 2 - v)) < 1e-6); assert.deepEqual(s.texts.map((t) => t.t), [String(v), String(c.P / 2 - v)]);
      assert.deepEqual(sceneErrors(s).filter((e) => !/a was line/.test(e)), [], c.sig); assert.ok(u * Math.min(v, c.P / 2 - v) >= 6, 'a rectangle too thin to see');
      assert.equal(s.h, c.draw({ v, over: true }).h);
    }
  }
});
test('step 2: the messages', () => {
  for (const c of uniq) {
    textOk(c.text, c.ask2, c.done2, TEXT.lesson, c.slide.solved, c.vals.map(c.area)); assert.equal(c.big, (c.P2 / 4) ** 2);
    wrongTexts(c.check2, [c.big], [c.s2, c.P2, (c.P2 / 2) ** 2, 1, c.big - 1, c.big + 1, c.P2 / 2]);
  }
});
test('many cards, no blind way', (t) => {
  assert.ok(different(cards) >= 60);
  const a = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.answer], start: c.start })));
  const b = blindTyped(cards, { 'last area': (c) => c.answer ** 2, string: (c) => c.P2, 'half · half': (c) => (c.P2 / 2) ** 2 }, (c) => c.big);
  t.diagnostic(JSON.stringify([a, b])); assert.ok(a.rate < 0.36); assert.ok(b[0][1] < 0.1);
});
