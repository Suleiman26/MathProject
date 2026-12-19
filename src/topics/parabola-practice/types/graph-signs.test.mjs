// node --test src/topics/parabola-practice/types/graph-signs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, WIN, rightA, rightC, lineA, wrongC, whyC, TEXT } from './graph-signs.js';
import { rng, elCount } from './pp-kit.js';

const N = 3000;
const cards = (() => { const r = rng(21); return Array.from({ length: N }, (_, i) => make(r, `g${i}`)); })();

test('numbers: b whole, vertex really at (xv, vy), vertex and (0, c) 1 unit inside the window, c ≠ 0', () => {
  for (const it of cards) {
    const f = (x) => it.a * x * x + it.b * x + it.c;
    assert.ok(Number.isInteger(it.b));
    assert.ok(it.c !== 0 && Number.isInteger(it.c));
    assert.ok(Math.abs(-it.b / (2 * it.a) - it.xv) < 1e-9 && Math.abs(f(it.xv) - it.vy) < 1e-9);
    for (const v of [it.vy, it.c]) assert.ok(v >= WIN.y[0] + 1 && v <= WIN.y[1] - 1);
    assert.ok(it.xv >= WIN.x[0] + 1 && it.xv <= WIN.x[1] - 1);
    if (Math.abs(it.a) === 2) assert.ok(Math.abs(it.xv) <= 2);
    assert.equal(it.trap, it.vy !== 0 && Math.sign(it.vy) !== Math.sign(it.c));
  }
});

test('balance: sign pairs ¼ each, trap share ≥ 40%, xv ≠ 0 in ≥ 70%', () => {
  const pairs = {};
  for (const it of cards) { const k = `${rightA(it)}${rightC(it)}`; pairs[k] = (pairs[k] || 0) + 1; }
  for (const k of Object.keys(pairs)) assert.ok(Math.abs(pairs[k] / N - 0.25) < 0.03, `${k} ${pairs[k]}`);
  const trap = cards.filter((it) => it.trap).length / N;
  assert.ok(trap >= 0.4, `trap ${trap}`);
  assert.ok(cards.filter((it) => it.xv !== 0).length / N >= 0.7);
  for (const it of cards) if (it.trap) assert.ok(it.a * it.c > 0);
});

test('shortcuts: "c from the vertex" ≤ 60% on step 2; guessing both ≈ 25%', () => {
  const r = rng(4);
  const vtx = cards.filter((it) => (it.vy === 0 ? (r() < 0.5 ? 'pos' : 'neg') : it.vy > 0 ? 'pos' : 'neg') === rightC(it)).length / N;
  assert.ok(vtx <= 0.6, `vertex shortcut ${vtx}`);
  console.log(`  vertex shortcut on step 2: ${vtx.toFixed(3)}`);
  const both = cards.filter((it) => rightA(it) === 'pos' && rightC(it) === 'pos').length / N;
  assert.ok(Math.abs(both - 0.25) < 0.03);
});

test('messages are true for the card and small (≤ 40 elements)', () => {
  for (const it of cards) {
    assert.match(lineA(it), it.a > 0 ? /מעלה \(∪\), ולכן \[\[0 < a\]\]/ : /מטה \(∩\), ולכן \[\[a < 0\]\]/);
    const w = wrongC(it);
    if (it.trap) assert.match(w, /ולא הגובה של הקודקוד/);
    else assert.ok(w.includes(`(0, ${it.c})`) && w.includes(it.c > 0 ? 'מעל' : 'מתחת'));
    assert.ok(whyC(it).includes(`(0, ${it.c})`) && whyC(it).includes(it.c > 0 ? '0 < c' : 'c < 0'));
    for (const m of [lineA(it), w, whyC(it), TEXT.lesson]) assert.ok(elCount(m) + 1 < 40);
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(8));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
