// node --test src/topics/parabola-practice/types/min-value.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msg1, wrong2, why2, graph, windowOf, label1, ask1, solved, formula, TEXT } from './min-value.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(601); return Array.from({ length: N }, (_, i) => make(r, `v${i}`)); })();
const pc = (n) => n / N;
const holds = { ge: (k, y) => k <= y, gt: (k, y) => k < y, le: (k, y) => y <= k, lt: (k, y) => y < k };

test('cards and windows (batch-1 MUST): h ≠ k, h ≠ 0; x = 0, y = 0 and the dot ≥ 1 unit inside; the graph is the formula', () => {
  for (const it of cards) {
    assert.ok(it.h !== it.k && it.h !== 0 && it.k !== 0 && [1, 2, 0.5].includes(Math.abs(it.a)));
    const { x, y } = windowOf(it);
    assert.ok(x[0] <= -1 && x[1] >= 1 && y[0] <= -1 && y[1] >= 1);
    assert.ok(it.h - x[0] >= 1 && x[1] - it.h >= 1 && it.k - y[0] >= 1 && y[1] - it.k >= 1);
    assert.equal(y[1] - y[0], 9);
    const g = graph(it);
    for (let t = -6; t <= 6; t++) assert.ok(Math.abs(g.a * t * t + g.b * t + g.c - (it.a * (t - it.h) ** 2 + it.k)) < 1e-9);
    assert.deepEqual(g.points, [{ x: it.h, y: it.k }]);
    assert.ok(!formula(it).includes('+ -'));
    assert.deepEqual(check(it, [String(it.k).replace('-', '−')]).ok, [true]);
  }
});

test('step 2 (Fable MUST): exactly ONE option true on every card (scan of the real values); 4 different texts', () => {
  for (const it of cards) {
    const vals = [];
    for (let t = it.h - 10; t <= it.h + 10; t += 0.25) vals.push(it.a * (t - it.h) ** 2 + it.k);
    const truth = it.opts.filter((o) => vals.every((v) => holds[o.key](it.k, v)));
    assert.equal(truth.length, 1);
    assert.equal(truth[0].key, it.right);
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    for (const o of it.opts) assert.ok(!/[>≥]/.test(o.text) && o.text.includes(`${it.k} `) || o.text.includes(` ${it.k}]]`));
  }
});

test('messages true on their card; ≤ 2 lines; ≤ 40 elements; no ">" / "≥"', () => {
  for (const it of cards) {
    assert.match(msg1(it, it.h), /שיעור ה-\[\[x\]\] של הקודקוד/);
    assert.match(msg1(it, it.k + 100), new RegExp(it.up ? 'הקטן ביותר.*הנמוכה' : 'הגדול ביותר.*הגבוהה'));
    for (const o of it.opts) {
      if (o.key === it.right) continue;
      const m = wrong2(it, o.key);
      const lines = m.split('\n');
      const sideWrong = (o.key === 'ge' || o.key === 'gt') !== it.up;
      const strict = o.key === 'gt' || o.key === 'lt';
      assert.equal(lines.length, Number(sideWrong) + Number(strict));
      if (sideWrong) assert.ok(lines[0].includes(it.up ? 'כלפי מעלה (∪)' : 'כלפי מטה (∩)'));
      assert.ok(elCount(m, lines.length) < 40);
    }
    for (const t of [TEXT.head, TEXT.ask2, TEXT.lesson, label1(it), ask1(it), solved(it), why2(it), msg1(it, it.h), ...it.opts.map((o) => wrong2(it, o.key))]) {
      assert.ok(!/[>≥]/.test(t), t);
      assert.ok(!/\]\]\.(\s|$)/.test(t), t);
    }
  }
});

test('shortcuts: blind 25%, right side from the step-1 label 50%, ∪ share 50 ± 3%', () => {
  let blind = 0, side = 0;
  const r = rng(5);
  for (const it of cards) {
    if (it.opts[Math.floor(r() * 4)].key === it.right) blind += 1;
    const same = it.opts.filter((o) => (it.up ? ['ge', 'gt'] : ['le', 'lt']).includes(o.key));
    if (same[Math.floor(r() * 2)].key === it.right) side += 1;
  }
  console.log(`pp-4-1-b step 2: blind ${pc(blind).toFixed(3)}, side known ${pc(side).toFixed(3)}, ∪ ${pc(cards.filter((c) => c.up).length).toFixed(3)}`);
  assert.ok(Math.abs(pc(blind) - 0.25) < 0.03 && Math.abs(pc(side) - 0.5) < 0.03);
  assert.ok(Math.abs(pc(cards.filter((c) => c.up).length) - 0.5) < 0.03);
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
