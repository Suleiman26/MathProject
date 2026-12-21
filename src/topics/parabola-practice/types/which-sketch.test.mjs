// node --test src/topics/parabola-practice/types/which-sketch.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, TEXT, facts, head, wrongCount, whyCount, wrongSketch, whySketch, shape } from './which-sketch.js';
import { rng } from './pp-kit.js';
import { lint, near } from './pp-5.testkit.mjs';

const N = 4000, r = rng(611);
const cards = Array.from({ length: N }, (_, i) => make(r, `q${i}`));
const share = (f) => cards.filter(f).length / N;

test('cards: the count by the signs; four different sketches, one right, a strict 2×2', () => {
  for (const it of cards) {
    const a = it.up ? 1 : -1, D = -4 * a * it.k;                       // y = a(x − h)² + k
    assert.equal(it.count, D > 0 ? 2 : D === 0 ? 1 : 0);
    assert.equal(it.opts.length, 4); assert.equal(new Set(it.opts.map((o) => o.key)).size, 4); assert.equal(new Set(it.opts.map((o) => o.name)).size, 4);
    const fits = it.opts.filter((o) => o.up === it.up && o.sx === Math.sign(it.h) && o.sy === Math.sign(it.k));
    assert.equal(fits.length, 1); assert.equal(fits[0].key, it.right);
    const varying = ['up', 'sx', 'sy'].filter((f) => new Set(it.opts.map((o) => o[f])).size === 2);
    assert.equal(varying.length, 2);
    for (const f of varying) assert.equal(it.opts.filter((o) => o[f] === it.opts[0][f]).length, 2);
    if (it.k === 0) assert.deepEqual(varying, ['up', 'sx']);
  }
});
test('drawings: inside the box, the vertex in its quarter, and the curve meets the x-axis as many times as it should', () => {
  for (const up of [true, false]) for (const sx of [1, -1]) for (const sy of [1, 0, -1]) {
    const g = shape({ up, sx, sy });
    assert.ok(g.vx - g.ex >= 3 && g.vx + g.ex <= 97 && g.ey >= 6 && g.ey <= 94);
    assert.equal(Math.sign(g.vx - 50), sx); assert.equal(Math.sign(50 - g.vy), sy);
    assert.ok(up ? g.ey < g.vy : g.ey > g.vy); assert.ok(Math.abs(g.ey - g.vy) >= 15 && g.ex >= 14);
    assert.ok(Math.abs((g.ey + g.cy) / 2 - g.vy) < 1e-9);                                  // the top of the drawn curve is the vertex
    if (sy) assert.equal((g.ey - 50) * (g.vy - 50) < 0, up === sy < 0);
  }
});
test('rates: step 1 40/20/40; step 2 place 25%; after step 1 about a half', () => {
  near(share((it) => it.count === 2), 0.4); near(share((it) => it.count === 1), 0.2); near(share((it) => it.up), 0.5);
  for (let i = 0; i < 4; i++) near(share((it) => it.opts[i].key === it.right), 0.25);
  const cnt = (o) => (o.sy === 0 ? 1 : (o.sy < 0) === o.up ? 2 : 0);
  const after = cards.reduce((s, it) => s + 1 / it.opts.filter((o) => cnt(o) === it.count).length, 0) / N;
  assert.ok(after <= 0.55); console.log('  6-1-a: best constant step 1', Math.max(share((c) => c.count === 2), share((c) => c.count === 0)).toFixed(3), '| step 2 blind but consistent with step 1', after.toFixed(3));
});
test('messages: the named difference is real; texts; fixed card a < 0, (1, −2)', () => {
  for (const it of cards) {
    for (const o of it.opts) if (o.key !== it.right) {
      const m = wrongSketch(it, o.key); lint(m, { msg: true });
      if (/פתוחה/.test(m)) assert.notEqual(o.up, it.up); else if (/מימין|משמאל/.test(m)) assert.ok(o.up === it.up && o.sx !== it.me.sx); else assert.ok(o.sy !== it.me.sy);
    }
    for (const t of [head, ...facts(it), whySketch(it), ...Object.values(TEXT)]) lint(t);
    lint(wrongCount(it), { msg: true }); lint(whyCount(it), { msg: true });
  }
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.deepEqual(facts(f), ['[[a]] שלילי: [[a < 0]]', 'הקודקוד הוא [[(1, -2)]]']); assert.equal(f.count, 0); assert.equal(f.right, 'drb');
});
