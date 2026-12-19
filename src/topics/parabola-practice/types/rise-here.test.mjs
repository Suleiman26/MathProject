// node --test src/topics/parabola-practice/types/rise-here.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, OPTS, answer, wrong, why, head, ask, TEXT } from './rise-here.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(91); return Array.from({ length: N }, (_, i) => make(r, `g${i}`)); })();
const y = (it, x) => it.a * x * x + it.b * x + it.c;
/** the real behaviour at x = v, from values (no rule): rises if y grows just to the right and fell just to the left */
const real = (it, v) => {
  const l = y(it, v) - y(it, v - 0.001), r = y(it, v + 0.001) - y(it, v);
  if (l * r < 0) return 'vx';
  return r > 0 ? 'up' : 'down';
};
const rate = (f) => cards.filter(f).length / N;

test('cards: ranges, answers by values (not by the rule), 3 different values, never all answers the same', () => {
  for (const it of cards) {
    assert.ok([1, -1, 2, -2].includes(it.a));
    assert.ok(Math.abs(it.h) >= 2 && Math.abs(it.h) <= 5);
    assert.equal(-it.b / (2 * it.a), it.h);
    assert.equal(new Set(it.vals).size, 3);
    for (const v of it.vals) assert.ok(Number.isInteger(v) && v >= -9 && v <= 9);
    it.vals.forEach((v, i) => assert.equal(it.ans[i], real(it, v), JSON.stringify(it)));
    assert.ok(new Set(it.ans).size > 1);
    assert.ok(it.vals.some((v) => (0 < v && v < it.h) || (it.h < v && v < 0)), 'a value strictly between 0 and h');
  }
});

test('the fixed card: y = x^2 − 6x + 1 with 0, 5, 3 → falls, rises, vertex; dealt within the first 8', () => {
  const f = FIXED[0]('t');
  assert.equal(head(f), 'בלי גרף ובלי לחשב ערכים: [[y = x^2 - 6x + 1]]');
  assert.deepEqual(f.vals, [0, 5, 3]);
  assert.deepEqual(f.ans, ['down', 'up', 'vx']);
  for (let s = 1; s <= 40; s++) {
    const d = makeDeck(rng(s));
    const first = Array.from({ length: 8 }, () => d());
    assert.equal(first.filter((it) => it.key.startsWith('fixed')).length, 1);
    let last = null;
    for (const it of [...first, ...Array.from({ length: 60 }, () => d())]) { assert.notEqual(it.sig, last); last = it.sig; }
  }
});

test('every message and why is true for its card; short enough for the stats (≤ 40 elements); no full stop after math', () => {
  for (const it of cards.slice(0, 1500)) it.vals.forEach((v, i) => {
    const right = it.ans[i];
    for (const o of OPTS) {
      if (o.key === right) continue;
      const m = wrong(it, v, o.key);
      if (right === 'vx') assert.match(m, /בדיוק הקודקוד/);
      else if (o.key === 'vx') { assert.ok(m.includes(`x = ${it.h}`)); assert.ok(m.includes(v < it.h ? 'משמאל לו' : 'מימין לו')); }
      else {
        assert.ok(m.includes(v < it.h ? 'משמאל לקודקוד' : 'מימין לקודקוד'));
        assert.ok(m.includes(right === 'up' ? 'עולה' : 'יורדת') && !m.includes(right === 'up' ? 'יורדת' : 'עולה'));
        assert.ok(m.includes(it.a > 0 ? 'כלפי מעלה (∪)' : 'כלפי מטה (∩)'));
      }
      assert.ok(elCount(m) + 1 <= 40, m);
      assert.ok(!/\]\]\./.test(m));
    }
    const w = why(it, v);
    if (right !== 'vx') {
      const [, p, q] = w.match(/\[\[(-?\d+) < (-?\d+)\]\]/);
      assert.ok(Number(p) < Number(q));
      assert.ok(w.includes(right === 'up' ? 'עולה' : 'יורדת'));
    }
    assert.ok(!/\]\]\./.test(w + ask(v)));
  });
  assert.ok(!TEXT.lesson.includes('.'));
});

test('shortcuts (5000 cards; numbers in the report)', () => {
  const perStep = (f) => { let ok = 0, n = 0; for (const it of cards) it.vals.forEach((v, i) => { n += 1; if (f(it, v) === it.ans[i]) ok += 1; }); return ok / n; };
  const whole = (f) => rate((it) => it.vals.every((v, i) => f(it, v) === it.ans[i]));
  const asIf = (h) => (it, v) => answer({ ...it, h: h(it) }, v);
  const cmp0 = whole(asIf(() => 0));
  const negH = whole(asIf((it) => -it.h));
  const alwaysUp = whole((it, v) => answer({ ...it, a: 1 }, v));
  const neg = perStep((it, v) => (v < 0 ? 'down' : 'up'));
  const vxShare = rate((it) => it.ans.includes('vx'));
  // the option not used yet on the last value
  let unused = 0;
  const r = rng(5);
  for (const it of cards) {   // among the options the first two values did not use (random when two are left)
    const left = OPTS.map((o) => o.key).filter((k) => k !== it.ans[0] && k !== it.ans[1]);
    if (left[Math.floor(r() * left.length)] === it.ans[2]) unused += 1;
  }
  let sameAs = 0;
  for (const it of cards) for (const i of [1, 2]) if (it.ans[i] === it.ans[0]) sameAs += 1;
  const blind = (1 / 3) ** 3;
  console.log(`pp-9-1-g: compare-with-0 ${cmp0}, vertex-at-minus-h ${negH}, always-∪ ${alwaysUp.toFixed(3)}, x<0→falls ${neg.toFixed(3)}/step, unused-option ${(unused / N).toFixed(3)}, same-as-first ${(sameAs / (2 * N)).toFixed(3)}, vertex present ${vxShare.toFixed(3)}, blind ${blind.toFixed(3)}`);
  assert.equal(cmp0, 0);
  assert.equal(negH, 0);
  assert.ok(Math.abs(alwaysUp - 0.5) < 0.02);
  assert.ok(neg <= 0.55);
  assert.ok(unused / N <= 0.4);
  assert.ok(sameAs / (2 * N) <= 0.45);
  assert.ok(Math.abs(vxShare - 0.5) < 0.02);
});
