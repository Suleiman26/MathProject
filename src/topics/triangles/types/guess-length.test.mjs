// node --test src/topics/triangles/types/guess-length.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lint, deckRules, sample, nums, figOk, passes, share } from './tri-testkit.mjs';
import { apart, span } from './b5-kit.js';
import { blindSlide, rulesOf } from './b5-testkit.mjs';
import { CARDS, STEP, TEXT, answer1, farLine, judge, makeDeck, windowsOf } from './guess-length.js';

const cards = sample(makeDeck, seeded(4), 4000), places = (c) => span(c.min, c.max, STEP);
/** can g be the missing side of ANY right triangle with the longest side opposite the right angle and the three sides closing? (from the text) */
const read = (c) => { const v = nums(c.text); return c.kind === 'hyp' ? { legs: v } : { leg: v[0], hyp: v[1] }; };
test('a guess: counted wrong, a note, or accepted, all from the numbers of the text', () => {
  for (const c of cards) {
    const t = read(c); let ok = 0;
    for (const g of places(c)) {
      const r = judge(c, g), can = t.legs ? g > Math.max(...t.legs) && g < t.legs[0] + t.legs[1] : g < t.hyp && g + t.leg > t.hyp; assert.equal(!!r.ok, can); ok += can ? 1 : 0;
      if (can) { lint(farLine(c, g)); if (g !== c.ans) assert.deepEqual(nums(farLine(c, g)), [Math.abs(g - c.ans)]); continue; }
      const text = r.empty ? r.note : r.msg; lint(text); if (!r.empty) assert.equal(r.mark.x, g);
      assert.equal(!!r.empty, t.legs ? g >= t.legs[0] + t.legs[1] : g + t.leg <= t.hyp);
      if (t.legs || g + t.leg !== c.ans) assert.ok(!nums(text).includes(c.ans), text);
      if (/קצר מהניצב/.test(text)) assert.ok(g < nums(text)[1]); if (/ארוך מהיתר/.test(text) && !r.empty) assert.ok(g > nums(text)[1]);
    }
    assert.ok(ok > 0 && judge(c, c.ans).ok && judge(c, c.sample).ok && c.sample !== c.ans && c.sample >= c.min && c.sample <= c.max); assert.equal(answer1(c).ends[0].v, c.sample);
  }
});
test('cards: the numbers fit Pythagoras, the drawing is honest, the axis has wrong places', () => {
  for (const c of CARDS) { assert.equal(c.a ** 2 + c.b ** 2, c.c ** 2); assert.ok(windowsOf(c).length, JSON.stringify(c)); }
  const seen = new Set();
  for (const c of cards) {
    const t = read(c); assert.equal(c.ans ** 2, t.legs ? t.legs[0] ** 2 + t.legs[1] ** 2 : t.hyp ** 2 - t.leg ** 2);
    assert.ok(apart(c.min, c.max, c.ans, 0.12) && c.max - c.min <= 24 && c.min >= 0);
    const k = JSON.stringify(c.fig); if (seen.has(k)) continue; seen.add(k);
    [c.text, c.ask1, c.solved1, ...c.solved2].forEach((x) => lint(x)); assert.ok(!nums(c.text + c.ask1).includes(c.ans));
    figOk(c.fig, { shown: t.legs ? c.fig.sides.filter((s) => s.value).map((s) => s.a + s.b) : [], at: c.sig });
  }
  lint(TEXT.lesson);
});
test('step 2', () => {
  for (const c of cards.slice(0, 400)) for (let v = -1; v <= 60; v += 0.5) {
    const r = c.check2([String(v)]); if (v === c.ans) { assert.ok(passes(r)); continue; }
    lint(r.msgs[0]); if (!/בתחום הצבוע/.test(r.msgs[0])) assert.ok(!nums(r.msgs[0]).includes(c.ans), r.msgs[0]); else assert.ok(v <= c.lo || v >= c.hi);
  }
});
test('the deck and the blind rates', () => {
  const n = deckRules(cards, CARDS.length);
  const rate = (f) => (cards.reduce((s, c) => s + f(c), 0) / cards.length * 100).toFixed(0), P = (c) => places(c);
  console.log(`cards ${n}; a guess anywhere is accepted ${rate((c) => P(c).filter((g) => judge(c, g).ok).length / P(c).length)}%, a yellow note ${rate((c) => P(c).filter((g) => judge(c, g).empty).length / P(c).length)}%, wrong ${rate((c) => P(c).filter((g) => judge(c, g).msg).length / P(c).length)}%; the middle of the axis ${rate((c) => (judge(c, (c.min + c.max) / 2).ok ? 1 : 0))}%; possible part of the axis per card ${Math.min(...cards.map((c) => P(c).filter((g) => judge(c, g).ok).length / P(c).length)).toFixed(2)}-${Math.max(...cards.map((c) => P(c).filter((g) => judge(c, g).ok).length / P(c).length)).toFixed(2)}`);
  console.log('exact guess', blindSlide(cards.map((c) => ({ vals: P(c), answers: [c.ans], start: null }))));
  console.log('step 2', JSON.stringify(rulesOf(cards, (c) => c.ans, { 'middle of the coloured range': (c) => (c.lo + c.hi) / 2, 'one more than the longer leg': (c) => c.lo + 1, 'one less than the hypotenuse': (c) => c.hi - 1, 'two more than the longer leg': (c) => c.lo + 2, 'two less': (c) => c.hi - 2 })));
  assert.ok(share(cards, (c) => c.kind === 'hyp') > 0.3);
});
