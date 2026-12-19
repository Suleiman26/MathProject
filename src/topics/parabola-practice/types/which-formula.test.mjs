// node --test src/topics/parabola-practice/types/which-formula.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, wrongFor, why, TEXT } from './which-formula.js';
import { rng, elCount } from './pp-kit.js';

const N = 3000;
const cards = (() => { const r = rng(11); return Array.from({ length: N }, (_, i) => make(r, `w${i}`)); })();
const f = (o) => (x) => o.a * x * x + o.c;

test('exactly one option is the drawn parabola; the 4 (a, c) are distinct', () => {
  for (const it of cards) {
    const fit = it.opts.filter((o) => [-2, -1, 0, 1, 2].every((x) => Math.abs(f(o)(x) - (it.a * x * x + it.c)) < 1e-9));
    assert.equal(fit.length, 1);
    assert.equal(fit[0].key, it.right);
    assert.equal(new Set(it.opts.map((o) => o.key)).size, 4);
  }
});

test('set shapes: every feature value twice (parity) or one feature fixed (faces); never all 3 differ', () => {
  for (const it of cards) {
    const R = it.opts.find((o) => o.key === it.right);
    for (let k = 0; k < 3; k++) {
      const ones = it.opts.filter((o) => o.bits[k]).length;
      if (it.kind === 'parity') assert.equal(ones, 2);
      if (it.kind === 'sign' && k === 0) assert.ok(ones === 0 || ones === 4);
      if (it.kind === 'c' && k === 2) assert.ok(ones === 0 || ones === 4);
    }
    for (const o of it.opts) {
      const d = o.bits.filter((b, k) => b !== R.bits[k]).length;
      if (it.kind === 'parity' && o !== R) assert.equal(d, 2);
      assert.ok(d <= 2);
    }
  }
});

test('the window: dots ≥ 0.5 inside, y = 0 at least 1 inside, ≤ 10 units, whole bounds', () => {
  for (const it of cards) {
    const { x, y, points } = it.g;
    assert.ok(y[1] - y[0] <= 10 && Number.isInteger(y[0]) && Number.isInteger(y[1]));
    assert.ok(y[0] <= -1 && y[1] >= 1);
    for (const p of points) {
      assert.ok(p.x >= x[0] + 0.5 && p.x <= x[1] - 0.5);
      assert.ok(p.y >= y[0] + 0.5 && p.y <= y[1] - 0.5, `${it.a} ${it.c} ${p.y} ${y}`);
      assert.ok(Number.isInteger(p.x) && Number.isInteger(p.y), 'on the grid');
      assert.ok(Math.abs(it.a * p.x * p.x + it.c - p.y) < 1e-9);
    }
  }
});

const rate = (pickFn) => cards.filter((it) => pickFn(it) === it.right).length / N;
const uniformAmong = (it, list, k) => list[k % list.length].key;

test('picture-blind strategies stay near 25%', () => {
  const r = rng(5);
  const first = rate((it) => it.opts[0].key);
  const longest = rate((it) => it.opts.reduce((a, b) => (b.text.length > a.text.length ? b : a)).key);
  const zero = rate((it) => (it.opts.find((o) => o.c === 0) || it.opts[Math.floor(r() * 4)]).key);
  const majority = rate((it) => {
    const maj = [0, 1, 2].map((k) => (it.opts.filter((o) => o.bits[k]).length > 2 ? 1 : it.opts.filter((o) => o.bits[k]).length < 2 ? 0 : -1));
    const score = (o) => o.bits.filter((b, k) => maj[k] === b).length;
    const best = Math.max(...it.opts.map(score));
    const top = it.opts.filter((o) => score(o) === best);
    return top[Math.floor(r() * top.length)].key;
  });
  for (const [name, v] of [['first', first], ['longest', longest], ['has c = 0', zero], ['majority', majority]]) {
    assert.ok(v <= 0.28, `${name} ${v}`);
  }
  // the right option sits in every position about equally
  for (let p = 0; p < 4; p++) {
    const share = cards.filter((it) => it.opts[p].key === it.right).length / N;
    assert.ok(Math.abs(share - 0.25) < 0.03, `pos ${p} ${share}`);
  }
});

test('one feature ignored: never the width ≤ 55% (it is the point of the idea); the shares', () => {
  const r = rng(9);
  const ignoring = (k) => rate((it) => {
    const R = it.opts.find((o) => o.key === it.right);
    const ok = it.opts.filter((o) => o.bits.every((b, j) => j === k || b === R.bits[j]));
    return ok[Math.floor(r() * ok.length)].key;
  });
  const w = ignoring(1), s = ignoring(0), c = ignoring(2);
  assert.ok(w <= 0.55, `ignores width ${w}`);
  assert.ok(s <= 0.8 && c <= 0.8, `ignores sign ${s}, c ${c}`);
  console.log(`  ignores width ${w.toFixed(3)}, ignores sign ${s.toFixed(3)}, ignores c ${c.toFixed(3)}`);
  const kinds = { parity: 0, sign: 0, c: 0 };
  for (const it of cards) kinds[it.kind] += 1;
  assert.equal(kinds.parity, 0);
  assert.ok(Math.abs(kinds.sign / N - 0.5) < 0.03);
});

test('messages: true for the card, ≤ 2 lines, small enough for the stats (≤ 40 elements)', () => {
  let longest = 0;
  for (const it of cards) {
    for (const o of it.opts) {
      if (o.key === it.right) continue;
      const m = wrongFor(it, o.key);
      const lines = m.split('\n');
      assert.ok(lines.length >= 1 && lines.length <= 2);
      if (Math.sign(o.a) !== Math.sign(it.a)) assert.match(m, it.a > 0 ? /מעלה \(∪\), ולכן \[\[0 < a\]\]/ : /מטה \(∩\), ולכן \[\[a < 0\]\]/);
      if (Math.abs(o.a) !== Math.abs(it.a)) {
        const { x0, y0 } = it.g, v = o.a * x0 * x0 + o.c;
        if (v !== y0) assert.ok(m.includes(`עוברת ב-[[(${x0}, ${y0})]]`) && m.includes(`[[y = ${v}]]`), m);
        else { assert.match(m, Math.abs(it.a) > Math.abs(o.a) ? /צרה יותר/ : /רחבה יותר/); assert.notEqual(o.c, it.c); }
      }
      if (o.c !== it.c) assert.ok(m.includes(it.c === 0 ? 'עוברת בראשית' : `(0, ${it.c})`));
      if (it.c === 0) assert.ok(!m.includes('[[(0, 0)]]'));
      longest = Math.max(longest, elCount(m) + 1);
    }
    const w = why(it);
    const P = it.g.points[2];
    assert.ok(w.includes(`(${P.x}, ${P.y})`) && w.includes(it.a > 0 ? 'מעלה' : 'מטה'));
    assert.ok(elCount(w) < 40);
  }
  assert.ok(longest < 40, `longest ${longest}`);
  assert.ok(elCount(TEXT.lesson) < 40);
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(3));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
