// node --test src/topics/triangles/types/proof-taps.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { about, angle, deckRules, lint, places, sample, share } from './tri-testkit.mjs';
import { drawingOk, rate, roomOf, short, tapStep } from './b3-testkit.mjs';
import { insideSpot } from './b3-kit.js';
import { AT, makeDeck, PAIRS, TEXT, WHY } from './proof-taps.js';

const cards = sample(makeDeck, seeded(11), 2400);
const ends = (id) => { const s = id.slice(2); return [s[1], s[0], s[2]]; };

/** the two tap questions, both on the ONE drawing of the card (board 222) */
const parts = (c) => c.rounds.map((r) => ({ ...r, fig: c.fig, h: c.h, targets: c.targets, ang: c.ang, turn: c.turn, flip: c.flip }));

test('deck', () => { console.log('cards', deckRules(cards, 2000, (c) => c.kind), 'pairs', PAIRS.length); [TEXT.note, TEXT.given, TEXT.lesson, TEXT.hint, TEXT.empty].forEach((t) => lint(t)); });
test('the right angle equals the marked one, the line is parallel, the three make 180°: measured', () => {
  for (const c of cards) for (const p of parts(c)) {
    const P = p.fig.points, cr = (P.E[0] - P.D[0]) * (P.C[1] - P.B[1]) - (P.E[1] - P.D[1]) * (P.C[0] - P.B[0]);
    assert.ok(Math.abs(cr) < 1e-7);
    const size = (id) => angle(p.fig, ...ends(id)), want = angle(p.fig, p.of, 'A', p.of === 'B' ? 'C' : 'B');
    assert.deepEqual(p.targets.map((t) => t.id).filter((id) => Math.abs(size(id) - want) < 1e-6), [p.right]);
    assert.ok(Math.abs(p.targets.reduce((s, t) => s + size(t.id), 0) - 180) < 1e-6);
    p.targets.forEach((t) => assert.ok(Math.abs(size(t.id) - want) < 1e-6 || Math.abs(size(t.id) - want) >= 6 - 1e-6));
    assert.ok(p.ask.includes(`[[∢${p.of}]]`));
  }
});
test('messages, the reasons, no direction word', () => {
  for (const c of cards) {
    for (const p of parts(c)) {
      const wrong = tapStep({ ...p, hint: TEXT.hint, empty: TEXT.empty });
      assert.equal(wrong.length, 2);
      for (const [id, m] of wrong) assert.ok(id === AT.A ? m.includes('[[∢BAC]]') : m.includes(`[[A${p.of === 'B' ? 'C' : 'B'}]]`), m);
    }
    assert.equal(c.choice.opts.length, 3); assert.notEqual(c.rounds[0].of, c.rounds[1].of);
    // every step leaves its own mark: the angle and its equal at A share a colour and a number of arcs, the two pairs share neither
    const arcs = (id) => c.fig.angles.find((a) => (a.id || `a:${a.a}${a.v}${a.b}`) === id).arcs, n = c.rounds.map((r) => { assert.deepEqual(r.plus, [`a:${r.of}`]); assert.equal(arcs(r.right), arcs(r.plus[0])); return arcs(r.right); });
    assert.deepEqual(n, [1, 2]); assert.equal(arcs(AT.A), 3); assert.notEqual(c.rounds[0].tone, c.rounds[1].tone);
  }
  const c = cards[0].choice; [c.ask, c.why, ...WHY.map((w) => w.text), c.wrong('alt'), c.wrong('all')].forEach((t) => lint(t)); short(c.wrong('alt')); short(c.wrong('all'));
  places(cards, (x) => x.choice.opts.findIndex((o) => o.key === 'flat'), 3);
  const n = (s) => s.replace(/\[\[|\]\]/g, '').length; assert.ok(n(WHY[0].text) < Math.max(...WHY.map((w) => n(w.text))), 'the right reason is not the longest');
});
test('every drawing, and a clear spot for every angle', () => {
  let n = 0;
  for (const c of cards.slice(0, 1200)) for (const p of parts(c)) {
    assert.ok(p.h); drawingOk(`${p.of}${p.ang}${p.turn}${p.flip}`, p.fig, { h: p.h, parts: [['A', 'B', 'C']] });
    const L = layout(p.fig, { H: p.h }); for (const t of p.targets) assert.ok(insideSpot(L, t.id), `no place for the badge in ${t.id} ${p.ang}`);
    if (n++ < 60) for (const t of p.targets) assert.ok(roomOf(L, t.id, p.targets.map((x) => x.id)) >= 300, `${t.id} ${p.ang}`);
  }
});
test('blind', () => {
  for (const k of [0, 1]) {
    const x = (c, id) => { const [v, a, b] = ends(id), P = c.fig.points; return P[a][0] + P[b][0] - 2 * P[v][0]; }, size = (c, id) => angle(c.fig, ...ends(id)), T = (c) => c.targets.map((t) => t.id);
    const by = (f) => rate(cards, (c) => [...T(c)].sort((a, b) => f(c, b) - f(c, a))[0] === c.rounds[k].right);
    about(share(cards, (c) => c.rounds[k].right === T(c)[0]), 0.5);
    console.log('step', k + 1, 'most to the right', by(x), 'most to the left', by((c, i) => -x(c, i)), 'biggest', by(size), 'smallest', by((c, i) => -size(c, i)));
  }
});
