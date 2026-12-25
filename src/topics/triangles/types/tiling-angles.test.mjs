// node --test src/topics/triangles/types/tiling-angles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { about, angle, deckRules, len, lint, passes, refused, sample, share } from './tri-testkit.mjs';
import { drawingOk, rate, short } from './b3-testkit.mjs';
import { EDGES, H, H3, makeDeck, MARKS, PAD, POINTS, TEXT } from './tiling-angles.js';
import { pxOf } from './b3-kit.js';

const cards = sample(makeDeck, seeded(311), 2700);
const pairsOf = (c) => c.targets.flatMap((s, i) => c.targets.slice(i + 1).map((t) => [s, t]));
const size = (fig, s, t) => { const v = [...s].find((x) => t.includes(x)); return v ? Math.round(angle(fig, v, ...[s, t].map((x) => [...x].find((y) => y !== v)))) : null; };

test('the tiling: 24 triangles, 42 equal sides', () => {
  assert.equal(POINTS.length, 19); assert.equal(EDGES.length, 42);
  const E = new Set(EDGES.map((e) => e.join())); let n = 0;
  for (let i = 0; i < 19; i++) for (let j = i + 1; j < 19; j++) for (let k = j + 1; k < 19; k++) if (E.has(`${i},${j}`) && E.has(`${j},${k}`) && E.has(`${i},${k}`)) n++;
  assert.equal(n, 24); console.log('marks', Object.entries(MARKS).map(([k, v]) => `${k}: ${v.length}`).join(' '));
});
test('deck', () => { console.log('cards', deckRules(cards, 2400, (c) => c.kind)); [TEXT.given, TEXT.ask3, TEXT.hint, TEXT.empty, TEXT.lesson].forEach((t) => lint(t)); [0, 1].forEach((i) => about(share(cards, (c) => c.rounds[i].size === 60), 1 / 3)); });
test('every pair of sides: right exactly when the drawing has that angle; the message is true for the pair', () => {
  for (const c of cards.slice(0, 200)) {
    assert.equal(c.targets.length, 12); c.targets.forEach((t) => assert.ok(Math.abs(len(c.fig, t.name) - 1) < 1e-6));
    for (const r of c.rounds) {
      lint(r.ask); lint(r.solved);
      for (const [s, t] of pairsOf(c)) {
        const x = size(c.fig, s.name, t.name), z = tapCheck([t.id, s.id], r);
        assert.equal(z.ok, x === r.size);
        if (z.ok) continue;
        lint(z.msg); short(z.msg);
        assert.equal(z.msg, x === null ? 'שתי הצלעות לא יוצאות מאותה נקודה' : { 60: 'בין הצלעות שבחרתם נמצא משולש אחד', 120: 'בין הצלעות שבחרתם נמצאים שני משולשים', 180: 'הצלעות שבחרתם נמצאות על ישר אחד' }[x]);
      }
    }
    assert.deepEqual(tapOk({ fig: c.fig, h: H, pad: PAD, targets: c.targets, rounds: c.rounds }), []);
  }
});
test('every part has its own colour for its two sides (board 242)', () => {
  for (const c of cards.slice(0, 600)) {
    assert.deepEqual(c.rounds.map((r) => [r.tone, r.bead]), [['a', '1'], ['b', '2']]);
    assert.equal(Object.keys(c.marked.states).length, 3); assert.ok(Object.values(c.marked.states).every((s) => s === 'tone-c'));
    const L = layout(c.marked.fig, { H: H3, pad: PAD }), ids = Object.keys(c.marked.states).filter((k) => k !== 'mark'); ids.forEach((id) => assert.ok(L.lines.some((g) => g.id === id), id));
  }
});
test('step 3: the marked angle, measured', () => {
  for (const c of cards) {
    const [m] = c.marked.fig.angles; assert.ok(Math.abs(angle(c.marked.fig, m.v, m.a, m.b) - c.marked.size) < 1e-6);
    assert.ok(passes(c.num.check([String(c.marked.size)]))); lint(c.num.solved);
    for (const v of [0, 30, 60, 90, 120, 180, 240, 300, 360]) if (v !== c.marked.size) refused(c.num.check([String(v)])).forEach((x) => short(x));
  }
});
test('every drawing: a finger on the middle of a side means it', () => {
  for (const c of cards.slice(0, 250)) {
    drawingOk(`${c.letters.join('')}${c.turn}`, c.fig, { h: H, pad: PAD, targets: c.targets, need: 2, from: 0.38, to: 0.62, off: 3 });
    drawingOk(`m${c.turn}${c.marked.at}`, c.marked.fig, { h: H3, pad: PAD });
    const L = layout(c.fig, { H, pad: PAD });
    // every letter: clearly nearest to its own point
    for (const t of L.texts) { const d = (n) => Math.hypot(L.pts[n][0] - t.x, L.pts[n][1] - t.y), o = Object.keys(L.pts).filter((n) => n !== t.text).map(d); assert.ok(d(t.text) + 8 <= Math.min(...o), `${t.text} ${d(t.text)} ${Math.min(...o)}`); }
    c.targets.forEach((t) => assert.ok(pxOf(L, t.name) >= 50));
  }
});
test('blind', () => {
  const T = (c) => pairsOf(c).length, n = (c, i) => c.rounds[i].right.length;
  console.log('one of the pairs', [0, 1].map((i) => (cards.reduce((s, c) => s + n(c, i) / T(c), 0) / cards.length).toFixed(3)).join(' '), 'step 3 always 60', rate(cards, (c) => c.marked.size === 60));
});
