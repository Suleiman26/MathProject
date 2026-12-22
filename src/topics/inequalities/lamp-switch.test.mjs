// node --test src/topics/inequalities/lamp-switch.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, POOL, STOPS, TEXT, given, head, line, lit, pic, walk, sliders, ask1, ask2, check1, msg1, solved1, opts2, wrong2, why2, lesson, asNumber } from './lamp-switch.js';
import { sat, clean, noDashMinus, cardsOf, noRepeat, near, seeded } from './iq-testkit.mjs';
import { checkLook, lint, noSubset } from '../../components/slide/slide-testkit.mjs';

const N = 3000, cards = cardsOf(makeDeck)(11, N);
const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
const FINE = Array.from({ length: 4001 }, (_, i) => (i - 2000) / 100);
const solves = (it) => { const f = sat(given(it)); return (x) => f(x); };
test('the lamp tells the truth, the slider never stands on the boundary', () => {
  const out = checkLook({
    makeDeck: () => makeDeck(seeded(2)), n: N,
    spec: (it) => ({
      sliders: sliders(it), needs: ['which side is lit'],
      shows: (v) => [{ q: `lamp at ${v}`, value: lit(it, v) }],
      asks: [{ q: `boundary ${it.q}`, value: it.q }, { q: 'which side is lit', value: it.rel }],
    }),
  });
  console.log('ineq-1-1-e', JSON.stringify(out), POOL.length); assert.ok(out.cards > 300);
  for (const it of cards) {
    const f = solves(it); assert.ok(!Number.isInteger(it.q) && Math.abs(it.q) < 4);
    for (const x of STOPS) { assert.equal(lit(it, x), f(x)); const l = line(it, x); assert.equal(sat(`${l.a} ${l.hot} ${l.b}`.replace(/\((-\d+)\)/, '$1').replace(/(-?\d+) \* (-?\d+)/, (_, p, q) => p * q))(0), f(x)); }
    const w = walk(null, it), p = pic(it, w, false, false); assert.equal(p.dots.length, 1); assert.equal(p.edge, null); assert.equal(p.ray, null);
    assert.equal(STOPS.filter((x) => lit(it, x)).length > 1 && STOPS.filter((x) => !lit(it, x)).length > 1, true);
  }
  const it = cards[5], w = walk(walk(null, it), it, -6), z = walk(w, it, 6); assert.equal(pic(it, z, false, false).dots.length, 13); assert.equal(walk(z, cards[6]).key, cards[6].key);
});
test('step 1: only the exact boundary, also as a fraction; every message true', () => {
  let middle = 0;
  for (const it of cards) {
    const n = it.c - it.b, ok = (s) => { const r = check1(it, [s]); return !!r.ok && r.ok[0]; };
    assert.ok(ok(String(it.q)) && ok(String(it.q).replace('.', ',')) && ok(`${n}/${it.a}`) && ok(`${-n}/${-it.a}`), String(it.q));
    if (Math.abs(Math.floor(it.q) + 0.5 - it.q) < 1e-9) middle += 1;
    for (const v of [Math.floor(it.q), Math.ceil(it.q), Math.floor(it.q) + 0.5, -it.q, n, it.c, it.c / it.a, it.b / it.a, 1.33, 0.1234, 500, 0].map((x) => x + 0)) {
      if (Math.abs(v - it.q) < 1e-9) continue;
      const r = check1(it, [String(v)]); assert.deepEqual(r.ok, [false]); const m = msg1(it, v), g = maths(m); lint(m, { fb: true });
      if (g.length === 3) { assert.ok(Math.abs(it.a * Number(g[0].slice(4)) + it.b - Number(g[1])) < 1e-9); assert.equal(Number(g[0].slice(4)), v); }
      assert.equal(Number(g[g.length - 1]), it.c); assert.ok(!g.includes(`x = ${it.q}`));
    }
  }
  console.log('ineq-1-1-e "the middle"', (middle / N).toFixed(3)); assert.ok(middle / N < 0.2);
  assert.equal(asNumber('7/5'), '1.4'); assert.equal(asNumber('−7/5'), '-1.4'); assert.equal(asNumber('7/0'), '7/0'); assert.equal(asNumber('1.4'), '1.4');
});
test('step 2: four options, one right, the four signs mixed', () => {
  const said = {}, sameSign = { n: 0 };
  for (const it of cards) {
    const f = solves(it), o = opts2(it), good = o.filter((x) => { const h = sat(x.text); return [...FINE, it.q].every((v) => h(v) === f(v)); });
    assert.equal(good.length, 1); assert.equal(good[0].key, it.rel); said[it.rel] = (said[it.rel] || 0) + 1;
    if ({ '<': 'lt', '<=': 'le', '>': 'gt', '>=': 'ge' }[it.op] === it.rel) sameSign.n += 1;
    for (const x of o.filter((y) => y.key !== it.rel)) {
      const m = wrong2(it, x.key); lint(m.replace('\n', ', '), { fb: true }); const h = sat(x.text), w = /כש-\[\[x = (-?\d+)\]\] הנורה כבויה/.exec(m);
      if (w) assert.ok(!f(Number(w[1])) && h(Number(w[1])), m); if (/לא פתרון/.test(m)) assert.ok(!f(it.q)); if (/גם \[\[/.test(m)) assert.ok(f(it.q)); assert.ok(m);
    }
    if (it.rel === 'le' || it.rel === 'lt') assert.match(why2(it), /משמאל/); else assert.match(why2(it), /מימין/);
    const all = [head, ask1, ask2, solved1(it), why2(it), lesson(it), ...o.map((x) => x.text)]; clean(all.map((s) => s.replace('\n', ', '))); noDashMinus(all); all.forEach((s) => lint(s));
  }
  console.log('ineq-1-1-e step 2', JSON.stringify(said), 'the given sign kept', sameSign.n / N);
  for (const v of Object.values(said)) near(v / N, 0.25, 0.04, 'the four answers'); near(sameSign.n / N, 0.5, 0.04, 'the given sign kept');
  noSubset((x) => x < 1.4, [(x) => x > 1.4, (x) => x >= 1.4], FINE);
});
test('first card, order', () => {
  noRepeat(cards); const it = makeDeck(seeded(1))(); assert.equal(given(it), '5x + 3 < 10'); assert.equal(it.q, 1.4); assert.equal(it.rel, 'lt');
  assert.match(wrong2(it, 'gt'), /x = 2\]\] הנורה כבויה/); Object.values(TEXT).forEach((s) => lint(s));
});
