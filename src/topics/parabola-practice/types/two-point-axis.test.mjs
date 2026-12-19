// node --test src/topics/parabola-practice/types/two-point-axis.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { make, makeDeck, check, msg, chips, solved, TEXT, HALF } from './two-point-axis.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(401); return Array.from({ length: N }, (_, i) => make(r, `p${i}`)); })();
const pc = (n) => n / N;

test('cards: twins at the same height, h in the middle; R not a twin; x ∈ −8…8, |y| ≤ 30; shares', () => {
  let half = 0, three = 0;
  for (const it of cards) {
    const tw = it.pts.filter((p) => p.tw);
    assert.equal(tw.length, 2);
    assert.equal(tw[0].y, tw[1].y);
    assert.equal(tw[0].x + tw[1].x, 2 * it.h);
    for (const p of it.pts) { assert.ok(Number.isInteger(p.x) && Number.isInteger(p.y) && Math.abs(p.x) <= 8 && Math.abs(p.y) <= 30); }
    const R = it.pts.find((p) => !p.tw);
    if (R) { three += 1; assert.notEqual(R.y, it.y0); assert.notEqual(R.x, it.h); }
    if (!Number.isInteger(it.h)) half += 1;
    assert.deepEqual(check(it, [String(it.h)]).ok, [true]);
    assert.equal(new Set(chips(it)).size, it.pts.length);
  }
  console.log(`pp-3-1-a: kind 3 ${pc(three).toFixed(3)}, half axes ${pc(half).toFixed(3)}`);
  assert.ok(Math.abs(pc(three) - 0.5) < 0.03 && Math.abs(pc(half) - HALF) < 0.03);
});

test('shortcuts never right: sum, distance, half distance (both signs), average of all three, middle x', () => {
  let hits = 0;
  for (const it of cards) {
    const { x1, x2, h } = it;
    const xs = it.pts.map((p) => p.x).sort((a, b) => a - b);
    const tries = [x1 + x2, x2 - x1, x1 - x2, (x2 - x1) / 2, (x1 - x2) / 2];
    if (it.pts.length === 3) tries.push(xs.reduce((a, b) => a + b) / 3, xs[1]);
    for (const t of tries) if (Math.abs(t - h) < 1e-9) hits += 1;
    assert.ok(x1 !== 0 && x2 !== 0 && x1 + x2 !== 0 && x2 !== 3 * x1 && x1 !== 3 * x2);
  }
  assert.equal(hits, 0);
});

test('messages are true on their card; ≤ 40 elements', () => {
  for (const it of cards) {
    const R = it.pts.find((p) => !p.tw);
    const ts = [it.x1, it.x2, it.x1 + it.x2, it.x2 - it.x1, it.h + 1, it.h - 0.5, 0.3];
    if (R) ts.push((it.x1 + R.x) / 2, (it.x2 + R.x) / 2);
    for (const t of ts) {
      if (Math.abs(t - it.h) < 1e-9) continue;
      const m = msg(it, t);
      assert.ok(elCount(m) + 1 < 40, m);
      assert.deepEqual(check(it, [String(t)]).ok, [false]);
      if (m.includes('לא תאומות')) {
        assert.ok(R && [it.x1, it.x2].some((x) => Math.abs((x + R.x) / 2 - t) < 1e-9));
      } else if (m.includes('עצמה')) {
        assert.ok(t === it.x1 || t === it.x2);
        assert.ok(m.includes(it.x2 - it.x1 === 1 ? 'יחידה אחת' : it.x2 - it.x1 === 0.5 ? 'חצי יחידה' : `[[${it.x2 - it.x1}]] יחידות`));
      } else {
        const d1 = Math.abs(t - it.x1), d2 = Math.abs(t - it.x2);
        assert.notEqual(d1, d2);
        const w = (d) => (Math.abs(d - 1) < 1e-9 ? 'יחידה אחת' : Math.abs(d - 0.5) < 1e-9 ? 'חצי יחידה' : `[[${+d.toFixed(3)}]] יחידות`);
        assert.ok(m.includes(w(d1)) && m.includes(w(d2)), m);
        assert.ok(m.indexOf(`(${it.x1}, `) < m.indexOf(`(${it.x2}, `));
      }
    }
  }
});

test('a typed decimal (4.1, 0.3): no float noise in any message (Fable MUST)', () => {
  for (const it of cards) for (const t of [4.1, 0.3, -2.7]) {
    if (Math.abs(t - it.h) < 1e-9) continue;
    const m = msg(it, t);
    assert.ok(!/\d\.\d{4,}/.test(m), m);
  }
});

test('words: 0 × "קודקוד" (texts and JSX), no full stop after math', () => {
  for (const it of cards.slice(0, 500)) for (const t of [TEXT.head, TEXT.ask1, TEXT.lesson, TEXT.title, TEXT.label1, solved(it), msg(it, it.h + 1), msg(it, it.x1)]) {
    assert.ok(!t.includes('קודקוד'), t);
    assert.ok(!/\]\]\.(\s|$)/.test(t), t);
  }
  for (const f of ['./TwoPointAxis.jsx', './pp-ui.jsx']) assert.ok(!fs.readFileSync(new URL(f, import.meta.url), 'utf8').includes('קודקוד'));
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
