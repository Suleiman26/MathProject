// node --test src/topics/triangles/types/base-height-pair.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { deckRules, len, lint, maths, passes, printed, refused, sample } from './tri-testkit.mjs';
import { drawingOk, rate, short } from './b3-testkit.mjs';
import { KINDS, makeDeck, TEXT } from './base-height-pair.js';

const cards = sample(makeDeck, seeded(32), 2400);
const name = (id) => id.slice(2);
/** two segments of the drawing are perpendicular, measured */
const square = (fig, s, t) => { const d = (x) => [0, 1].map((i) => fig.points[x[1]][i] - fig.points[x[0]][i]), [u, v] = [d(s), d(t)]; return Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-6 * len(fig, s) * len(fig, t); };
const same = (x, y) => [...x].sort().join() === [...y].sort().join();
const allPairs = (c) => c.targets.flatMap((s, i) => c.targets.slice(i + 1).map((t) => [s.id, t.id]));

test('deck', () => { console.log('cards', deckRules(cards, 1200), 'kinds', KINDS.length); [TEXT.note, TEXT.lesson, TEXT.given('KLM'), TEXT.hint, TEXT.empty].forEach((t) => lint(t)); });
test('the right pairs are exactly the two that are perpendicular in the drawing', () => {
  for (const c of cards) {
    const sq = allPairs(c).filter(([s, t]) => square(c.fig, name(s), name(t)));
    assert.equal(sq.length, 2);
    for (const p of allPairs(c)) assert.equal(tapCheck(p, c.rounds()[0]).ok === true, sq.some((x) => same(x, p)));
    for (const first of c.pairs) for (const p of allPairs(c)) {
      const r = tapCheck([...p].reverse(), c.rounds(first)[1]);
      if (same(p, first)) { assert.ok(r.empty); lint(r.note); } else assert.equal(r.ok, sq.some((x) => same(x, p)));
    }
  }
});
test('messages and the lines under a finished round', () => {
  for (const c of cards) {
    for (const first of [undefined, ...c.pairs]) c.rounds(first).forEach((r, i) => {
      if (i && !first) return;
      assert.deepEqual(tapOk({ fig: c.fig, h: c.h, targets: c.targets, ...r }), []); lint(r.ask);
      for (const p of c.pairs) { const s = typeof r.solved === 'function' ? r.solved(p) : r.solved; lint(s); short(s); if (typeof r.solved === 'function') p.forEach((id) => assert.ok(s.includes(`[[${name(id)}]]`))); }
      for (const p of allPairs(c)) { const x = tapCheck(p, r); if (x.ok === false) { lint(x.msg); short(x.msg); p.forEach((id) => assert.ok(x.msg.includes(`[[${name(id)}]]`), x.msg)); assert.equal(maths(x.msg).length, 2); } }
    });
  }
});
test('no length before step 3; then every printed length is true in the drawing, and both ways give the area', () => {
  for (const c of cards) {
    assert.deepEqual(c.fig.sides, []);
    const v = c.targets.map((t) => [name(t.id), Number(printed(c.numbered, name(t.id)))]), k = v.map(([s, x]) => len(c.numbered, s) / x);
    k.forEach((x) => assert.ok(Math.abs(x - k[0]) < 1e-6)); assert.equal(v.length, 4);
    for (const p of c.pairs) { const [x, y] = p.map((id) => v.find(([s]) => s === name(id))[1]); assert.ok(Math.abs(x * y / 2 - c.S) < 1e-6); }
    assert.ok(passes(c.area.check([String(c.S)])));
    const [a, b] = c.legs, h = c.alt, wrong = [a * b, c.c * h, a * c.c, a * c.c / 2, a * h, b * h / 2, a + b + c.c, 0, c.S + 1];
    for (const x of wrong) if (Math.abs(x - c.S) > 1e-6) refused(c.area.check([String(Math.round(x * 100) / 100)])).forEach((m) => short(m));
    c.area.solved.forEach((s) => lint(s, 24));
  }
});
test('the two pairs have two colours, the same ones in step 3; the question of the area names the triangle', () => {
  for (const c of cards) {
    const L = [...c.l.slice(0, 3)].sort().join(''); assert.ok(c.area.ask.includes(`המשולש [[${L}]]?`)); lint(c.area.ask);
    for (const [i, first] of c.pairs.entries()) {
      const rs = c.rounds(first), t = c.tones(first); assert.notEqual(rs[0].tone, rs[1].tone); assert.notEqual(rs[0].bead, rs[1].bead);
      assert.equal(t[i], rs[0].tone); assert.equal(t[1 - i], rs[1].tone); assert.ok(same(rs[1].answer || rs[1].right[0], c.pairs[1 - i]) || tapCheck(c.pairs[1 - i], rs[1]).ok);
    }
  }
});
test('every drawing', () => {
  for (const c of cards) {
    const [r, p, q, f] = c.l, key = `${c.l.join('')}${c.legs}${c.turn}`, parts = [[r, p, q], [r, p, f], [r, q, f]];
    drawingOk(key, c.fig, { h: c.h, targets: c.targets, parts, need: 2, from: 0.45, to: 0.6, off: 3, mayAsk: (x) => x.startsWith([p, q].sort().join('')) || / asks between .*,/.test(x) && x.includes([p, q].sort().join('')) });
    drawingOk(`${key}n`, c.numbered, { h: c.h, parts, shown: [] });
  }
});
test('blind', () => {
  const T = (c) => c.targets.map((t) => t.id), first = (c, p, i) => tapCheck(p, c.rounds(c.pairs[0])[i]).ok === true;
  const by = (c, f) => [...T(c)].sort((x, y) => f(name(y)) - f(name(x))).slice(0, 2);
  console.log('round 1: first two', rate(cards, (c) => first(c, T(c).slice(0, 2), 0)), 'two longest', rate(cards, (c) => first(c, by(c, (s) => len(c.fig, s)), 0)), 'longest + shortest (a real base and height)', rate(cards, (c) => { const o = by(c, (s) => len(c.fig, s)); const sh = [...T(c)].sort((x, y) => len(c.fig, name(x)) - len(c.fig, name(y)))[0]; return first(c, [o[0], sh], 0); }));
});
