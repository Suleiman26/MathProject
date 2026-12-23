// node --test src/topics/pythagoras/types/screen-size.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';
import { checkMove, sceneErrors } from '../../../components/slide/live-pic-testkit.mjs';
import { blindSlide, blindTyped } from '../../../components/slide/slide-blind.mjs';
import { makeDeck, TEXT, TARGETS, picOf } from './screen-size.js';

const cards = []; { const d = makeDeck(seeded(15)); for (let i = 0; i < 3000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig},${c.from},${c.to}`, c])).values()];
const pic2 = (c) => picOf(c.t, c.from, c.to);
const nums = (s) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

test('step 1: one right width; every message tells a true width, height and diagonal', () => {
  const spec = (c) => ({ ...c.slide, line: undefined, pic: c.draw, other: { ...c, draw: (n) => pic2(c)({ ...n, goal: c.goal + 1 }) }, says: `[[${c.t[0] * c.goal}]]`,
    truth: (v, msg) => { const [w, h, d] = nums(msg); return w * c.t[1] === h * c.t[0] && w === v * c.t[0] && w * w + h * h === d * d && d !== c.D && (!/מהסכום/.test(msg) || w + h === c.D); } });
  const o = checkSlide({ makeDeck: () => makeDeck(seeded(16)), spec, n: 1500 }); assert.ok(o.places >= 10);
});
test('the picture: the screen in its ratio, both numbers true, never the diagonal; nothing jumps or touches', () => {
  for (const c of uniq) {
    checkMove((v) => c.draw({ v: Math.round(v), at: v }), c.vals, c.sig);
    for (const v of c.vals) {
      const s = c.draw({ v }), [p, q, r] = s.fills[0].pts; assert.ok(Math.abs((q[0] - p[0]) * c.t[1] - (r[1] - q[1]) * c.t[0]) < 1e-6);
      assert.deepEqual(s.texts.map((t) => t.t), [String(v * c.t[0]), String(v * c.t[1])]); assert.deepEqual(sceneErrors(c.draw({ v, over: true })), []);
    }
    for (const over of [false, true]) { const s = c.still(over); assert.deepEqual(sceneErrors(s), [], `${c.sig} still ${over}`); assert.equal(s.texts.some((t) => t.t === String(c.d2)), over); }
  }
});
test('step 2: the messages', () => {
  for (const c of uniq) {
    for (const t of [c.text, c.ask2, c.slide.solved, TEXT.lesson, ...c.done2.map((x) => `[[${x}]]`)]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(c.check2([String(c.d2)]).ok, [true]);
    for (const v of [0, c.given, c.other, c.given + c.other, c.d2 ** 2, c.given * c.other, 1, c.d2 + 1]) if (v !== c.d2) { const m = c.msg2(v); assert.deepEqual(lintW(m), [], m); assert.ok(!nums(m).includes(c.d2) || c.t.includes(c.d2), m); }
  }
});
test('many cards, no blind way', (t) => {
  assert.ok(new Set(cards.map((c) => c.sig)).size >= 200);
  const a = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.goal], start: c.start })));
  const b = blindTyped(cards, { given: (c) => c.given, 'given + 10': (c) => c.given + 10, sum: (c) => c.given + c.other, 'last diagonal': (c) => c.D }, (c) => c.d2);
  t.diagnostic(JSON.stringify([TARGETS, a, b])); assert.ok(a.rate < 0.36);
});
