// node --test src/topics/quadrilaterals/types/top-side.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkSlide } from '../../../components/slide/slide-testkit.mjs';
import { checkMove, sceneErrors } from '../../../components/slide/live-pic-testkit.mjs';
import { blindSlide, blindTyped } from '../../../components/slide/slide-blind.mjs';
import { makeDeck, TEXT } from './top-side.js';
import { textOk, wrongTexts, different, figOk, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(8)); for (let i = 0; i < 1500; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.b},${c.h},${c.lo},${c.hi}`, c])).values()];
const nums = (s) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const drawn = (s, b) => { const [A, B, C, D] = s.fills[0].pts, u = (B[0] - C[0]) / b, l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / u; return { per: l(A, B) + l(B, C) + l(C, D) + l(D, A), h: (C[1] - D[1]) / u, top: l(A, D), left: (D[0] - C[0]) / u }; };

test('step 1: one right place, and the perimeter of a message is the drawn one', () => {
  const spec = (c) => ({ ...c.slide, line: undefined, pic: c.draw, other: c, says: 'מלבן',
    truth: (v, msg) => { const n = nums(msg), d = drawn(c.draw({ v }), c.b); return n[0] === v && Math.abs(n[1] - d.per) <= 0.0501 && /בערך/.test(msg) === (Math.abs(n[1] - d.per) > 1e-6) && d.per > drawn(c.draw({ v: c.answer }), c.b).per + 0.01; } });
  const o = checkSlide({ makeDeck: () => makeDeck(seeded(9)), spec, n: 500 }); assert.ok(o.places >= 11);
});
test('the picture: base, height and top never change; perimeter and area are not in it while the step is open; nothing jumps or touches', () => {
  for (const c of uniq) {
    checkMove((v) => c.draw({ v: Math.round(v), at: v }), c.vals, c.sig);
    for (const v of c.vals) {
      const s = c.draw({ v }), d = drawn(s, c.b); assert.ok(Math.abs(d.h - c.h) < 1e-6 && Math.abs(d.top - c.b) < 1e-6);
      assert.deepEqual(s.texts.filter((t) => t.k === 'value').map((t) => t.t), [String(c.b), String(c.h)]);
      assert.deepEqual(sceneErrors(c.draw({ v, over: true })), []);
    }
    assert.ok(Math.abs(drawn(c.draw({ v: c.answer }), c.b).left) < 1e-9);
  }
});
test('step 2: true in both directions, the right option in every place', () => {
  const at = [0, 0, 0, 0], keys = {};
  for (const c of cards) {
    at[c.opts.findIndex((o) => o.key === c.right)] += 1 / cards.length; keys[c.right] = (keys[c.right] || 0) + 1 / cards.length;
    const away = c.per(c.answer + 2) > c.per(c.answer + 1); assert.ok(away); assert.equal(c.right, /מחזירים/.test(c.ask2) ? 'k' : 'g');
    textOk(c.ask2, c.why, c.opts.map((o) => o.text), c.opts.filter((o) => o.key !== c.right).map((o) => c.wrong(o.key)));
  }
  at.forEach((x) => assert.ok(Math.abs(x - 0.25) < 0.05, String(at))); assert.ok(keys.k > 0.4 && keys.g > 0.4);
});
test('step 3: the drawing is true, the messages are true', () => {
  for (const c of cards) {
    const q = c.push; figOk(q.fig, c.h3); assert.equal(c.S, q.b * q.h); const u = long(q.fig, 'BC') / q.b; assert.ok(Math.abs(long(q.fig, 'AB') / u - q.s) < 1e-6);
    textOk(c.text, c.ask3, c.done3, c.slide.solved, TEXT.lesson);
    wrongTexts(c.check3, [c.S], [q.b * q.s, 2 * (q.b + q.s), 2 * (q.b + q.h), c.S / 2, q.b + q.h, 3].filter((v) => v !== c.S));
  }
});
test('many cards, no blind way', (t) => {
  assert.ok(different(cards) >= 300);
  const a = blindSlide(cards.map((c) => ({ vals: c.vals, answers: [c.answer], start: c.start })));
  const b = blindTyped(cards, { 'base · slanted': (c) => c.push.b * c.push.s, perimeter: (c) => 2 * (c.push.b + c.push.h), 'last area': (c) => c.b * c.h }, (c) => c.S);
  t.diagnostic(JSON.stringify([a, b])); assert.ok(a.rate < 0.36); assert.ok(b[0][1] < 0.1);
});
