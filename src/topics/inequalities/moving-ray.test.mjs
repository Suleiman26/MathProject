// node --test src/topics/inequalities/moving-ray.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, POOL, MAX, TEXT, spec, pic, ask1, ask2, given, withA, edgeOf, windowOf, solved1, opts2, right2, why2, wrong2, lesson } from './moving-ray.js';
import { sat, clean, noDashMinus, cardsOf, noRepeat, near, seeded } from './iq-testkit.mjs';
import { checkSlide, lint } from '../../components/slide/slide-testkit.mjs';

const N = 3000, cards = cardsOf(makeDeck)(7, N);
const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** the edge of a shown inequality with numbers only, by trying halves */
const HALF = Array.from({ length: 121 }, (_, i) => -30 + i / 2);
function edge(text) {
  const f = sat(text), on = HALF.map((x) => f(x)), i = on.findIndex((v, k) => k && v !== on[k - 1]);
  const left = on[0], closed = left ? null : f(HALF[i]);
  return { left, lo: HALF[i - 1], hi: HALF[i], closed };
}
test('step 1: one right place of 19, the ray of a check is the ray of the shown inequality, nothing leaks', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(seeded(3)), n: N,
    spec: (it) => ({
      ...spec(it), says: `a = ${it.a} `, other: { ...it, a: it.a === MAX ? -MAX : it.a + 1 },
      truth: (v, m) => { const [a, e, w] = maths(m); return a === `a = ${v}` && it.p * Number(e) + v === it.n && Number(w) === it.e && Number(e) !== it.e; },
    }),
  });
  console.log('ineq-2-2-e', JSON.stringify(out), POOL.length); assert.equal(out.places, 19); assert.ok(POOL.length > 100);
  for (const it of cards) {
    assert.ok(maths(ask1(it))[0] === given(it) && it.a !== 0 && Math.abs(it.start - it.a) >= 3);
    const w = windowOf(it); assert.ok(w.max - w.min <= 20);
    for (let a = -MAX; a <= MAX; a++) {
      const p = pic(it, { v: 0, tested: a, over: false }), r = p.was.ray, x = r.ends[0].v, f = sat(withA(it, a).replace(' + 0', ''));
      assert.ok(x >= w.min + 1 && x <= w.max - 1, 'the ray stays in the drawing'); assert.equal(p.ray, null);
      assert.equal(f(x), r.ends[0].full); assert.equal(f(x - 1), r.on[0]); assert.equal(f(x + 1), r.on[1]);
    }
    const g = edge(withA(it, it.a)), h = sat(maths(solved1(it))[1]), f = sat(withA(it, it.a)); assert.ok(g.lo <= it.e && it.e <= g.hi);
    for (const x of HALF) assert.equal(f(x), h(x), solved1(it));
  }
});
test('step 2: four different options, one right, recomputed from the text', () => {
  const said = {};
  for (const it of cards) {
    const q = ask2(it), d = Number(maths(q)[1]) * (/גדל/.test(q) ? 1 : -1); assert.equal(d, it.d); assert.ok(Math.abs(it.a + d) <= MAX);
    const move = edgeOf(it, it.a + d) - it.e, o = opts2(it); assert.equal(new Set(o.map((x) => x.text)).size, 4);
    const good = o.filter((x) => (/שמאלה/.test(x.text) ? -1 : 1) * Number(maths(x.text)[0]) === move); assert.equal(good.length, 1); assert.equal(good[0].key, right2(it));
    said[right2(it)] = (said[right2(it)] || 0) + 1; const k = o.findIndex((x) => x.key === right2(it)); said[`place ${k}`] = (said[`place ${k}`] || 0) + 1;
    for (const m of [why2(it), wrong2(it)]) { const [a, e] = maths(m); assert.equal(it.p * Number(e) + Number(a.slice(4)), it.n); }
    const all = [ask1(it), q, solved1(it), why2(it), wrong2(it), lesson(it), ...o.map((x) => x.text)]; clean(all); noDashMinus(all); all.forEach((s) => lint(s));
  }
  const rates = Object.fromEntries(Object.entries(said).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('ineq-2-2-e step 2', JSON.stringify(rates));
  for (const v of Object.values(rates)) assert.ok(v < 0.3, JSON.stringify(rates));
  near(cards.filter((c) => c.p === 1).length / N, 0.5, 0.03, '"by the change of a"'); near(cards.filter((c) => c.d > 0).length / N, 0.5, 0.03, 'left');
});
test('his card first, no card twice in a row', () => {
  noRepeat(cards); const it = makeDeck(seeded(1))(); assert.equal(given(it), 'x + a < 3'); assert.deepEqual([it.e, it.a], [5, -2]);
  assert.equal(solved1(it), 'הפתרון של [[x - 2 < 3]] הוא [[x < 5]]'); Object.values(TEXT).forEach((s) => lint(s));
  for (const op of ['<', '<=', '>', '>=']) near(cards.filter((c) => c.op === op).length / N, 0.25, 0.03, op);
});
