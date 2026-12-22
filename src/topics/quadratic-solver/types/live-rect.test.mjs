// node --test src/topics/quadratic-solver/types/live-rect.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, PAIRS, TEXT, story, spec, lenOf, areaOf, maxOf, ask1, ask2, opts2, wrong2, why2, solved1, lesson, line } from './live-rect.js';
import { deal, okText, share, near, noRepeat, keysUnique, sidesOf, scan, seeded } from './qs-testkit.mjs';
import { checkSlide, lint } from '../../../components/slide/slide-testkit.mjs';

const N = 3000, cards = deal(makeDeck, 9, N);
const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** the length of a width, read from the shown story */
const fromStory = (it) => { const [n, S] = maths(story(it)).map(Number); return { S, len: /היקף/.test(story(it)) ? (w) => n / 2 - w : (w) => w + n }; };
test('step 1: one right width, true messages, the open screen hides the area', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(seeded(6)), n: N,
    spec: (it) => ({
      ...spec(it), says: `רוחב ${it.w} `, other: { ...it, w: it.w + 1, S: it.S + 1 },
      truth: (v, m) => { const [w, l, a, S] = maths(m).map(Number), g = fromStory(it); return w === v && l === g.len(v) && a === w * l && S === it.S && a !== S; },
    }),
  });
  console.log('qs-6-1-d', JSON.stringify(out), PAIRS.MORE.length, PAIRS.ROUND.length); assert.ok(out.places >= 10); assert.equal(PAIRS.ROUND.length, 49);
  for (const it of cards) {
    const g = fromStory(it), all = Array.from({ length: it.max }, (_, i) => i + 1); assert.deepEqual(all.filter((w) => w * g.len(w) === g.S), [it.w]);
    assert.ok(all.every((w) => g.len(w) > w), 'the width is the shorter side'); assert.ok(Math.abs(it.start - it.w) >= 2);
    for (const w of all) { const p = spec(it).pic({ v: w, tested: null, over: false }); assert.ok(p.l <= p.box[0] && p.w <= p.box[1]); assert.ok(!/=/.test(line(it, w, false))); }
    assert.equal(maxOf(it.kind, it.n), it.max); assert.equal(areaOf(it, it.w), it.S);
  }
});
test('step 2: exactly one equation has the found width as a solution', () => {
  const kinds = {};
  for (const it of cards) {
    const o = opts2(it); assert.equal(new Set(o.map((x) => x.text)).size, 4);
    const right = o.filter((x) => scan(maths(x.text)[0]).includes(it.w)); assert.deepEqual(right.map((x) => x.key), ['OK']);
    const other = scan(maths(right[0].text)[0]).filter((x) => x !== it.w); assert.ok(other.every((x) => x <= 0 || (it.kind === 'ROUND' && x === lenOf(it, it.w))), 'the other solution is no second width');
    for (const x of o.filter((y) => y.key !== 'OK')) {
      const m = wrong2(it, x.key), last = maths(m).pop(), [L] = sidesOf(maths(x.text)[0]), v = Number(last.split(' = ')[1]);
      assert.equal(L(it.w), v); assert.notEqual(v, it.S); const [l2] = sidesOf(last); assert.equal(l2(0), v, last); okText(m, true); lint(m, { fb: true });
    }
    kinds[it.order.indexOf('OK')] = (kinds[it.order.indexOf('OK')] || 0) + 1;
    [story(it), ask1, ask2, solved1(it), why2(it), lesson(it), ...o.map((x) => x.text)].forEach((s) => { okText(s, true); lint(s); });
  }
  for (const v of Object.values(kinds)) near(v / N, 0.25, 0.04, 'place'); near(share(cards, (c) => c.kind === 'MORE'), 0.5);
  console.log('qs-6-1-d step 2 "the bracket with a plus"', share(cards, (c) => c.kind === 'MORE').toFixed(3));
});
test('his card first, order', () => {
  noRepeat(cards); keysUnique(cards); const it = makeDeck(seeded(1))(); assert.deepEqual([it.kind, it.n, it.w, it.S], ['MORE', 3, 5, 40]);
  assert.equal(wrong2(it, 'LESS'), '[[x]] הוא הרוחב, והאורך גדול ממנו, לא קטן ממנו: כש-[[x = 5]] יוצא [[5 * 2 = 10]]'); Object.values(TEXT).forEach((s) => lint(s));
});
