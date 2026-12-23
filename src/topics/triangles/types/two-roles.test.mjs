// node --test src/topics/triangles/types/two-roles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { angle, deckRules, lint, len, places, sample } from './tri-testkit.mjs';
import { drawingOk, rate, short, tapStep } from './b3-testkit.mjs';
import { ANGLES, KINDS, LETTERS, makeDeck, TEXT, threeOf, waysOf } from './two-roles.js';
import { pxOf } from './b3-kit.js';
import { layout } from '../../../components/geo/geo-core.js';

const cards = sample(makeDeck, seeded(31), 5400);
/** the hypotenuse read from the drawing: the longest side of the coloured triangle */
const longest = (fig, pts) => [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [pts[i], pts[j]].sort().join('')).sort((x, y) => len(fig, y) - len(fig, x))[0];
const roleIn = (fig, T, ab) => (longest(fig, T.pts) === ab ? 'h' : 'l');

test('deck: kinds alike, many cards', () => { console.log('cards', deckRules(cards, 3000, (c) => c.kind), 'ways', ANGLES.map((b) => waysOf(LETTERS[0].split(''), b).length).join(' ')); assert.equal(KINDS.length, 18); });
test('the right segment is the hypotenuse measured in the drawing; messages are true', () => {
  for (const c of cards) c.rounds.forEach((r, i) => {
    const T = c.T[r.tri], want = longest(r.fig, T.pts);
    assert.ok(r.ask.includes(`[[${T.name}]]`));
    assert.equal(r.right.slice(2), want);
    assert.ok(Math.abs(angle(r.fig, T.x, ...T.pts.filter((p) => p !== T.x)) - 90) < 1e-6);
    for (const [id, m] of tapStep({ ...r, h: c.h, figLabel: 'x' }, { rightName: want })) {
      const ab = id.slice(2), isSide = T.pts.includes(ab[0]) && T.pts.includes(ab[1]);
      assert.equal(m.includes('ניצב בו'), isSide, m); assert.ok(m.includes(`[[${ab}]]`));
      if (isSide) assert.ok(ab.includes(T.x));
    }
    assert.ok(i === 0 || r.targets.every((t) => !c.rounds[0].targets.some((x) => x.id === t.id)), 'new ids: no old ✓');
  });
});
test('step 3: the roles measured in the drawing', () => {
  for (const c of cards) {
    const roles = c.pair.map((k) => roleIn(c.last.fig, c.T[k], c.asked)).join('');
    assert.equal(c.choice.right, roles); assert.equal(c.choice.opts.length, 4);
    c.pair.forEach((k) => assert.ok([...c.asked].every((x) => c.T[k].pts.includes(x)), 'the segment is a side of both'));
    [c.choice.ask, c.choice.why, c.choice.wrong, ...c.choice.opts.map((o) => o.text)].forEach((t) => lint(t)); short(c.choice.why, 85);
  }
  places(cards, (c) => c.choice.opts.findIndex((o) => o.key === c.choice.right), 4);
  [TEXT.note, TEXT.hint, TEXT.empty, TEXT.lesson].forEach((t) => lint(t));
});
test('every drawing', () => {
  for (const c of cards.slice(0, 1800)) {
    const L = layout(c.rounds[0].fig, { H: c.h });
    for (const r of c.rounds) {
      for (const t of r.targets) assert.ok(pxOf(L, t.name) >= 50);
      drawingOk(`${c.l.join('')}${c.b}${c.turn}${r.tri}${r.label}`, r.fig, { h: c.h, targets: r.targets, from: 0.4, to: 0.7, parts: Object.values(threeOf(c.l)).map((t) => t.pts),
        mayAsk: (x) => r.tri === 'all' && x.startsWith(c.T.all.hyp.split('').sort().join('')) });   // the foot of the height is on the hypotenuse
    }
  }
});
test('blind', () => {
  const T = (r) => ({ l: r.targets.map((t) => t.name), P: r.fig.points, d: (s) => len(r.fig, s) });
  for (const i of [0, 1]) {
    const f = (g) => rate(cards, (c) => { const x = T(c.rounds[i]); return g(x, c) === c.rounds[i].right.slice(2); });
    console.log('round', i + 1, 'longest', f(({ l, d }) => [...l].sort((a, b) => d(b) - d(a))[0]), 'lowest', f(({ l, P }) => [...l].sort((a, b) => (P[a[0]][1] + P[a[1]][1]) - (P[b[0]][1] + P[b[1]][1]))[0]),
      'places', [0, 1, 2, 3, 4].map((k) => f(({ l }) => l[k])).join(' '));
  }
  const n = {}; cards.forEach((c) => { n[c.choice.right] = (n[c.choice.right] || 0) + 1; }); console.log('step 3', Object.entries(n).map(([k, v]) => `${k} ${(v / cards.length).toFixed(3)}`).join(' '));
});
