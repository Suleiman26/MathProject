// node --test src/topics/parabola-practice/types/vertex-trail.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, FIRST, STOPS, TEXT, vx, vy, yAt, win, head, sliders, line, pic, trail, facts, asks, ask1, check1, solved1, ask2, opts2, wrong2, why2 } from './vertex-trail.js';
import { rng, fq } from './pp-kit.js';
import { fnOf } from './graph-types.testkit.mjs';
import { roomy, curve } from './graph-kit.js';
import { checkLook, lint } from '../../../components/slide/slide-testkit.mjs';

const N = 3000, r0 = rng(4), cards = [...FIRST, ...Array.from({ length: N }, (_, i) => make(r0, `c${i}`))];
const maths = (m) => [...m.matchAll(/\[\[(.*?)\]\]/g)].map((g) => g[1]);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);

test('the slider never prints the answer, and the answer needs it', () => {
  const out = checkLook({ makeDeck: () => makeDeck(rng(9)), n: N, spec: (it) => ({ sliders: sliders(it), shows: facts(it), asks: asks(it), needs: asks(it).map((a) => a.q) }) });
  console.log('pp-1-1-f', JSON.stringify(out)); assert.ok(out.cards >= 96);
});
test('the picture and the table: the turning point is really there, inside the window, on no number; the rule gives the answer', () => {
  for (const it of cards) {
    const w = win(it), far = -it.start, t = trail(it, far); assert.equal(t.length, 5); assert.ok(Math.abs(it.B) > 4 && w[1][0] <= -2 && w[1][1] >= 2);
    for (const { x: b, y: x } of t) {
      const f = fnOf(`y = ${fq(it.a, b, it.c)}`); near(f(x), vy(it, b)); for (const d of [0.5, 1, 2]) { near(f(x - d), f(x + d)); assert.ok(it.a * (f(x + d) - f(x)) > 0); } near(f(0), it.c); near(yAt(it, b, 2), f(2));
      const y = curve({ a: it.a, h: x, k: vy(it, b) }, w).pts.map((p) => p[1]); assert.ok(Math.max(...y) - Math.min(...y) >= 3); assert.ok(Math.min(...y) >= w[1][0] && Math.max(...y) <= w[1][1]);
      lint(`[[${Object.values(line(it, b)).join(' ')}]]`);
      const p = pic(it, { v: b, far, end: true }), dots = p.items.filter((i) => i.kind === 'point').map((i) => i.at); assert.ok(roomy(w, dots, 'left'), JSON.stringify(dots));
      assert.ok(dots.length === 5 && new Set(dots.map(String)).size === 5 && !pic(it, { v: b, far, end: false }).items.some((i) => i.tone === 'ok'));
    }
    const k = (t[4].y - t[0].y) / 8; near(it.X, k * it.B); assert.deepEqual(check1(it, [String(it.X)]).ok, [true]);
    assert.equal(trail(it, it.start).filter((c) => c.y !== undefined).length, 1);
  }
});
test('messages true, never the answer; shortcuts; step 2', () => {
  const hit = {}; let first = 0;
  for (const it of cards) {
    for (const [k, v] of Object.entries({ sign: -it.X, b: it.B, '-b': -it.B, 'last place': vx(it, it.start), half: 0.5, odd: 1.3, zero: 0, 'one more': it.X + 1, c: it.c })) {
      if (v === it.X) { hit[k] = (hit[k] || 0) + 1; continue; }
      const { msgs: [m] } = check1(it, [String(v)]), g = maths(m); lint(m, { fb: true });
      if (/ולא/.test(m)) { assert.equal(g[0], `x = ${v}`); near(vx(it, Number(g[1].slice(4))), v); assert.equal(g[2], `b = ${it.B}`); } else near(vx(it, Number(g[0].slice(4))), Number(g[1].slice(4)));
      assert.ok(!g.includes(`x = ${it.X}`));
    }
    const o = opts2(it); assert.equal(new Set(o.map((x) => x.text)).size, 4); if (o[0].key === 'stay') first++;
    const w = maths(wrong2(it, 'swap')); near(yAt(it, Number(w[0].slice(4)), Number(w[1].slice(4))), Number(w[2])); assert.notEqual(w[2], '0'); assert.equal(w[1], `x = ${it.c}`);
    const u = maths(wrong2(it, 'turn')); near(vx(it, 2), Number(u[1].slice(4))); near(vx(it, -2), Number(u[3].slice(4)));
    [head(it), ask1(it), solved1(it), why2(it), ...o.map((x) => x.text)].forEach((s) => lint(s)); ['turn', 'swap', 'zero'].forEach((s) => lint(wrong2(it, s), { fb: true }));
  }
  console.log('pp-1-1-f shortcuts', JSON.stringify(Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)]))), 'right option first', +(first / N).toFixed(2));
  for (const v of Object.values(hit)) assert.ok(v / N < 0.2); [ask2, ...Object.values(TEXT)].forEach((s) => lint(s));
  assert.equal(solved1(FIRST[0]), 'ה-[[x]] של הקודקוד הוא חצי מ-[[b]], בסימן הפוך: [[x = -5]]'); assert.deepEqual(STOPS.map((b) => vx(FIRST[0], b)), [2, 1, 0, -1, -2]);
});
