// node --test src/topics/triangles/types/three-segments.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, angleDeg } from '../../../components/geo/geo-core.js';
import { distPointSeg } from '../../new/chapters/geometry/geo.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapsClear, tapOk, blind } from '../../../components/geo/geotap-testkit.mjs';
import { makeDeck, findTriangles, FLAT, TURNED, LETTERS, NAMES, THE, TEXT, TONES, KINDS, PAD, figOf, marksOn, heightOf } from './three-segments.js';

const N = 6000, cards = []; { const d = makeDeck(seeded(7)); for (let i = 0; i < N; i++) cards.push(d()); }
const d2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** which segment is it, measured in the drawing itself */
function measured(p, id) {
  const P = p.fig.points, [v, b, c] = p.letters, f = [...id.slice(2)].find((x) => x !== v), is = [];
  assert.ok(Math.abs(d2(P[b], P[f]) + d2(P[f], P[c]) - d2(P[b], P[c])) < 1e-9, 'the foot is on the side');
  if (Math.abs(angleDeg(P[v], P[f], P[b]) - 90) < 1e-6) is.push('alt');
  if (Math.abs(d2(P[b], P[f]) - d2(P[f], P[c])) < 1e-9) is.push('med');
  if (Math.abs(angleDeg(P[b], P[v], P[f]) - angleDeg(P[f], P[v], P[c])) < 1e-6) is.push('bis');
  assert.equal(is.length, 1);
  return is[0];
}
test('the table = the search', () => {
  const key = (l) => l.map((t) => `${t.B}-${t.C}-${t.turn}`).sort();
  const f = findTriangles();
  assert.deepEqual(key(FLAT), key(f.flat)); assert.deepEqual(key(TURNED), key(f.turned));
  console.log(`triangles: ${new Set(FLAT.map((t) => `${t.B}-${t.C}`)).size} with marks (${FLAT.length} with turns), ${new Set(TURNED.map((t) => `${t.B}-${t.C}`)).size} without (${TURNED.length})`);
});
test('the asked segment is the one measured in the drawing; the three names are three segments', () => {
  for (const c of cards) {
    assert.deepEqual([...c.order].sort(), [...KINDS].sort());
    for (const p of [c.one, c.two]) assert.deepEqual(p.targets.map((t) => measured(p, t.id)).sort(), [...KINDS].sort());
    c.rounds.forEach((r, i) => { assert.equal(measured(c.one, r.right), c.order[i]); assert.ok(r.ask.includes(THE[c.order[i]])); });
    assert.equal(measured(c.two, c.third.right), c.order[2]); assert.ok(c.third.ask.includes(THE[c.order[2]]));
  }
});
test('one colour for each kind, in both drawings (board 234)', () => {
  assert.equal(new Set(KINDS.map((k) => TONES[k])).size, 3);
  for (const c of cards.slice(0, 600)) assert.deepEqual([...c.rounds, c.third].map((r) => [r.tone, r.bead]), c.order.map((k, i) => [TONES[k], `${i + 1}`]));
});
test('the numbers of step 3 are true in the drawing, and each kind has its own', () => {
  for (const c of cards) {
    const P = c.two.fig.points, all = c.third.givens.flat(), len = {};
    assert.equal(all.length, 5);
    for (const g of all) {
      const a = g.match(/^∢(\w)(\w)(\w) = (\d+)°$/), s = g.match(/^(\w)(\w) = (\d+)$/);
      if (a) assert.ok(Math.abs(angleDeg(P[a[1]], P[a[2]], P[a[3]]) - Number(a[4])) < 1e-6, g);
      else { assert.ok(s, g); len[g] = d2(P[s[1]], P[s[2]]) / Number(s[3]); }
    }
    const k = Object.values(len); assert.equal(k.length, 2); assert.ok(Math.abs(k[0] - k[1]) < 1e-9);
  }
});
test('every drawing: honest, texts clear, marks on nothing, a finger on the lower half of a segment means it', () => {
  for (const [list, marks] of [[FLAT, true], [TURNED, false]]) for (const tri of list) for (const l of LETTERS) {
    const { fig, at } = figOf(tri, l, marks), h = heightOf(tri, l, marks), L = layout(fig, { H: h, pad: PAD }), id = `${JSON.stringify(tri)} ${l}`;
    assert.deepEqual(honestyIssues(fig), [], id); assert.deepEqual(L.errors, [], id);
    const targets = l.slice(3).map((f) => ({ id: `s:${[l[0], f].sort().join('')}`, name: `${l[0]}${f}` }));
    assert.deepEqual(tapsClear(fig, targets, { h, pad: PAD, off: 0 }), [], id);
    assert.deepEqual(tapsClear(fig, targets, { h, pad: PAD, from: 0.6, off: 4 }), [], id);
    if (!marks) continue;
    const m = marksOn(L, { letters: l, at, tri }), boxes = L.texts;
    const [h1, h2] = m.halves, foot = L.pts[at.med], len = ([p, q]) => d2(p, q);
    assert.ok(Math.abs(len(h1) - len(h2)) < 1e-6 && Math.abs(d2(h1[1], foot) - d2(h2[0], foot)) < 1e-6 && d2(h1[1], h2[0]) >= 6, `two equal halves, a gap under the median's foot ${id}`);
    for (const [p, q] of [...m.halves, ...m.arcs.map((a) => a.tick)]) for (const z of [p, q]) {
      assert.ok(z[0] > 1 && z[0] < 287 && z[1] > 1 && z[1] < h - 1, `a mark leaves the drawing ${id}`);
      for (const t of boxes) assert.ok(Math.abs(z[0] - t.x) > t.w / 2 || Math.abs(z[1] - t.y) > t.h / 2, `a mark on ${t.text} ${id}`);
    }
    for (const a of m.arcs) for (const f of l.slice(3)) assert.ok(distPointSeg([(a.tick[0][0] + a.tick[1][0]) / 2, (a.tick[0][1] + a.tick[1][1]) / 2], L.pts[l[0]], L.pts[f]) >= 4, `a tick on a segment ${id}`);
  }
});
test('messages: true for the tapped segment, clean, and the name asked next in the same drawing is not said', () => {
  let n = 0;
  for (const c of cards) {
    const steps = [...c.rounds.map((r) => [r, c.one]), [c.third, c.two]];
    steps.forEach(([s, p], i) => {
      assert.deepEqual(lintW(s.ask), [], s.ask); assert.deepEqual(lintW(s.solved), [], s.solved);
      assert.ok(s.solved.includes(NAMES[c.order[i]]));
      for (const t of p.targets) {
        const r = tapCheck([t.id], s);
        if (t.id === s.right) { assert.equal(r.ok, true); continue; }
        const k = measured(p, t.id); n++;
        assert.deepEqual(lintW(r.msg), [], r.msg);
        assert.ok(r.msg.includes(`[[${t.name}]]`), r.msg);
        const said = KINDS.filter((x) => r.msg.includes(`הוא ${NAMES[x]}`));
        assert.deepEqual(said, i === 0 && k === c.order[1] ? [] : [k], r.msg);
        assert.ok(!r.msg.includes(`[[${p.targets.find((x) => x.id === s.right).name}]]`), r.msg);
      }
    });
  }
  assert.ok(n >= N * 6);
  for (const c of cards.slice(0, 1500)) {
    assert.deepEqual(tapOk({ fig: c.one.fig, h: c.one.h, pad: PAD, targets: c.one.targets, rounds: c.rounds }), []);
    assert.deepEqual(tapOk({ fig: c.two.fig, h: c.two.h, pad: PAD, targets: c.two.targets, ...c.third }), []);
  }
  assert.deepEqual(lintW(TEXT.lesson), []);
});
test('the deck: every order equally often, the chapter\'s order first, never twice the same; nothing to guess from', () => {
  const n = {}; cards.forEach((c, i) => { n[c.order] = (n[c.order] || 0) + 1; if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  assert.deepEqual(cards[0].order, KINDS);
  for (const v of Object.values(n)) assert.ok(Math.abs(v - N / 6) <= 2);
  const at = [(c) => c.rounds[0].right, (c) => c.rounds[1].right, (c) => c.third.right].map((f, i) => blind(cards, f, (c) => (i < 2 ? c.one : c.two).targets.map((t) => t.id)));
  const turns = {}; cards.forEach((c) => { turns[c.two.tri.turn] = 1; });
  const hs = {}; cards.forEach((c) => { hs[c.one.h] = (hs[c.one.h] || 0) + 1; hs[`t${c.two.h}`] = (hs[`t${c.two.h}`] || 0) + 1; }); console.log('heights', JSON.stringify(hs));
  console.log(`different cards ${new Set(cards.map((c) => c.sig)).size} of ${N}; by place (left to right) ${JSON.stringify(at.map((x) => x.place))}; turns ${Object.keys(turns).length}`);
  assert.ok(at.every((x) => x.max < 0.5));
  assert.ok(cards.every((c) => c.one.letters !== c.two.letters));
});
