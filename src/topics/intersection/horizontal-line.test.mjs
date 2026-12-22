// node --test src/topics/intersection/horizontal-line.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, card, CARDS, KMAX, WIN, TEXT, spec, pic, line, meets, parabola, ask1, check1, wrong2, why2, solved1 } from './horizontal-line.js';
import { COUNT, holds } from './slide-kit.js';
import { seeded } from '../linear-function/lf3-testkit.mjs';
import { fx } from './more-testkit.mjs';
import { checkSlide, noSubset, lint } from '../../components/slide/slide-testkit.mjs';
import { curve } from '../parabola-practice/types/graph-kit.js';

const N = 3000, r0 = seeded(3), cards = [card(1, 2, -1, 3), ...Array.from({ length: N }, () => make(r0))];
/** how many points y = k and the PRINTED parabola have in common, from the discriminant of the printed coefficients */
const counter = (it) => { const f = fx(parabola(it).slice(4)), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; return (k) => { const D = b * b - 4 * a * (c - k); return D < 0 ? 0 : D ? 2 : 1; }; };

test('step 1: one right height, true messages, the open picture does not know the parabola', () => {
  const out = checkSlide({
    makeDeck: () => deck(seeded(8)), n: 2000,
    spec: (it) => ({
      ...spec(it), says: [`k = ${it.H}`, `y = ${it.H}]`], other: { ...it, a: -it.a, H: -it.H, h: -it.h, c: -it.c },
      truth: (k, m) => { const n = counter(it)(k); return m.includes(`y = ${k}`) && (m.includes('ציר') ? k === it.c && n === 2 : m.includes(COUNT[n])) && (!m.includes('הקודקוד') || k === it.h); },
    }),
  });
  console.log('ix-2-1-e', JSON.stringify(out)); assert.equal(out.places, 13); assert.equal(CARDS.length, 144); assert.ok(out.cards >= 140);
});
test('the end: the parabola is in the window, the common points lie on both, the line says how many', () => {
  for (const it of cards.slice(0, 600)) {
    const f = fx(parabola(it).slice(4)), n = counter(it), y = curve({ a: it.a, h: it.h, k: it.H }, WIN).pts.map((p) => p[1]); assert.ok(Math.max(...y) - Math.min(...y) >= 1.7);
    for (let k = -KMAX; k <= KMAX; k++) {
      const m = meets(it, k); assert.equal(m.length, n(k)); m.forEach(([x, h]) => assert.ok(h === k && Math.abs(f(x) - k) < 1e-9)); assert.ok(line(it)(k, true).includes(COUNT[n(k)]));
      assert.ok(!pic(it, { v: k, tested: 1, over: false }).items.some((i) => i.kind !== 'line'));
    }
  }
});
test('step 2 and the shortcuts', () => {
  const hit = {}, add = (k) => { hit[k] = (hit[k] || 0) + 1; }, ks = Array.from({ length: 81 }, (_, i) => i - 40);
  for (const it of cards) {
    const n = counter(it), right = it.opts.find((o) => o.key === it.right); ks.forEach((k) => assert.equal(holds(right.dir, right.n)(k), n(k) === 0));
    noSubset(holds(right.dir, right.n), it.opts.filter((o) => o !== right).map((o) => holds(o.dir, o.n)), ks);
    for (const o of it.opts) { lint(o.text); if (o === right) continue; const m = wrong2(it, o.key), k = Number(/k = (-?\d+)/.exec(m)[1]); lint(m, { fb: true }); assert.ok(holds(o.dir, o.n)(k) && n(k) > 0 && m.includes(COUNT[n(k)]) && m.includes(`y = ${k}`), m); }
    [ask1(it), why2(it), solved1(it), line(it)(it.H, true)].forEach((s) => lint(s));
    if (right.dir < 0) add('step 2: always k <'); if (it.opts[0] === right) add('step 2: the first'); if (it.start > it.H) add('step 1: the answer is under the start');
    if (it.c === it.H) add('step 1: k = c'); if (it.h === it.H) add('step 1: k = x'); if (it.H === -it.h) add('step 1: -x');
    if (check1(it, it.start).ok) add('start');
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('ix-2-1-e shortcuts', JSON.stringify(out)); for (const v of Object.values(out)) assert.ok(v < 0.55);
  Object.values(TEXT).forEach((s) => lint(s)); assert.equal(parabola(cards[0]), 'y = x^2 - 4x + 3'); assert.equal(solved1(cards[0]), 'הקודקוד הוא [[(2, -1)]], ולכן [[k = -1]]');
});
