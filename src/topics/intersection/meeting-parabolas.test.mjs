// node --test src/topics/intersection/meeting-parabolas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, CARDS, range, win, TEXT, spec, line, meets, fixed, ask1, wrong2, why2, solved1, y1, y2 } from './meeting-parabolas.js';
import { COUNT, holds } from './slide-kit.js';
import { seeded } from '../linear-function/lf3-testkit.mjs';
import { fnOf } from '../parabola-practice/types/graph-types.testkit.mjs';
import { curve } from '../parabola-practice/types/graph-kit.js';
import { checkSlide, noSubset, lint } from '../../components/slide/slide-testkit.mjs';

const N = 2000, fn = (t) => fnOf(t.replace('{1|2}', '0.5'));
const cards = (() => { const d = deck(seeded(5)); return Array.from({ length: N }, d); })();
/** both functions from the printed question */
const both = (it) => { const [f, g] = [...ask1(it).matchAll(/\[\[(y = .*?)\]\]/g)].map((m) => m[1]); const h = fn(g.replace(' + c', '')); return [fn(f), (c) => (x) => h(x) + c]; };
const counter = (it) => { const [f, g] = both(it); return (c) => { const D = f(0) - c, k = (f(1) - f(0)) - (g(0)(1) - g(0)(0)), q = -D / k; return q < 0 ? 0 : q ? 2 : 1; }; };

test('step 1: one right c, true messages, the open picture does not know it', () => {
  const out = checkSlide({
    makeDeck: () => deck(seeded(8)), n: 600,
    spec: (it) => ({
      ...spec(it), says: `c = ${it.C}]`.slice(0, -1) + ' ', other: { ...it, C: it.C - it.s },
      truth: (c, m) => { const g = [...m.matchAll(/\[\[(?:[a-z] = )?(-?[\d.]+)\]\]/g)].map((x) => Number(x[1])), [f, h] = both(it); return g[0] === c && g[1] === it.p && g[2] === h(c)(it.p) && g[3] === f(it.p) && g[2] !== g[3]; },
    }),
  });
  console.log('ix-3-2-d', JSON.stringify(out), CARDS.length); assert.equal(out.places, 12); assert.equal(out.cards, CARDS.length);
});
test('the deck: no card comes back inside 8 rounds; the start is never right; the picture holds every place', () => {
  cards.forEach((it, i) => { for (let k = 1; k <= 8 && i - k >= 0; k++) if (i % CARDS.length > 8) assert.notEqual(it.sig, cards[i - k].sig); assert.notEqual(it.start, it.C); if (i) assert.notEqual(it.sig, cards[i - 1].sig); });
  for (const it of cards.slice(0, CARDS.length)) {
    const [f, g] = both(it), n = counter(it), w = win(it); assert.equal(f(it.p), g(it.C)(it.p)); assert.equal(f(-it.p), g(it.C)(-it.p));
    const [lo, hi] = range(it.s);
    for (let c = lo; c <= hi; c++) {
      const y = curve({ a: -it.s * it.a, h: 0, k: c }, w).pts.map((p) => p[1]); assert.ok(Math.max(...y) - Math.min(...y) >= 1.7, `${it.sig} ${c}`);
      const m = meets(it, c); assert.equal(m.length, n(c)); m.forEach(([x, h]) => { assert.ok(Math.abs(f(x) - h) < 1e-9 && Math.abs(g(c)(x) - h) < 1e-9); assert.ok(Math.abs(x) <= 7 && h >= w[1][0] && h <= w[1][1]); });
      assert.ok(line(it)(c, true).includes(COUNT[n(c)])); assert.equal(y1(it, 1), f(1)); assert.equal(y2(it, c, 1), g(c)(1));
    }
    assert.ok([...Array(hi - lo + 1)].some((_, i) => n(lo + i) === 0), 'no place without common points');
  }
});
test('step 2 and the shortcuts', () => {
  const hit = {}, add = (k) => { hit[k] = (hit[k] || 0) + 1; }, cs = Array.from({ length: 61 }, (_, i) => i - 30);
  for (const it of cards) {
    const n = counter(it), right = it.opts.find((o) => o.key === it.right); cs.forEach((c) => assert.equal(holds(right.dir, right.n)(c), n(c) === 0));
    noSubset(holds(right.dir, right.n), it.opts.filter((o) => o !== right).map((o) => holds(o.dir, o.n)), cs);
    for (const o of it.opts) { lint(o.text); if (o === right) continue; const m = wrong2(it, o.key), c = Number(/c = (-?\d+)/.exec(m)[1]); lint(m, { fb: true }); assert.ok(holds(o.dir, o.n)(c) && n(c) > 0 && m.includes(COUNT[n(c)]), m); }
    [ask1(it), why2(it), solved1(it), line(it)(it.C, true)].forEach((s) => lint(s));
    if (right.dir < 0) add('step 2: always c <'); if (it.opts[0] === right) add('step 2: the first');
    const h = y1(it, it.p); for (const [k, v] of Object.entries({ 'c = the height': h, 'c = ap²': it.s * it.a * it.p ** 2, 'c = -d': -it.d, 'c = 2 · height': 2 * h, 'c = the end of the slider': range(it.s)[it.s > 0 ? 1 : 0] })) if (v === it.C) add(`step 1: ${k}`);
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('ix-3-2-d shortcuts', JSON.stringify(out)); for (const v of Object.values(out)) assert.ok(v < 0.55);
  Object.values(TEXT).forEach((s) => lint(s)); assert.equal(fixed(cards[0]), 'y = x^2 - 1'); assert.equal(solved1(cards[0]), 'ב-[[x = 2]] שתיהן בגובה [[3]]: [[-4 + 7 = 3]], ולכן [[c = 7]]');
});
