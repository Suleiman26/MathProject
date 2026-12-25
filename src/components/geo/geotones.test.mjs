// node --test src/components/geo/geotones.test.mjs   (colours that stay after a tap question: GeoTap `tone`)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beadSpots, keptBefore, toneStates, tonedOf } from './geotap-core.js';
import { layout } from './geo-core.js';
import { distPointSeg } from '../../topics/new/chapters/geometry/geo.js';
import { seeded } from '../../topics/equations-advanced/more-kit.js';
import { makeDeck as pairs } from '../../topics/triangles/types/base-height-pair.js';
import { makeDeck as three, PAD } from '../../topics/triangles/types/three-segments.js';
import { makeDeck as tiles, H, PAD as TPAD } from '../../topics/triangles/types/tiling-angles.js';

test('what a finished round leaves', () => {
  assert.deepEqual(tonedOf(['s:AB', 'none'], { tone: 'a', bead: '1', plus: ['a:B'] }), [{ id: 's:AB', tone: 'a', n: '1' }, { id: 'a:B', tone: 'a' }]);
  assert.deepEqual(tonedOf(['s:AB'], {}), []); assert.deepEqual(tonedOf(undefined, { tone: 'a' }), []);
  const ends = [{ ids: ['x', 'y'] }, { ids: ['y', 'z'] }], rounds = [{ tone: 'a' }, { tone: 'b' }], list = keptBefore(ends, rounds, 2);
  assert.equal(keptBefore(ends, rounds, 0).length, 0); assert.equal(keptBefore(ends, rounds, 1).length, 2);
  assert.deepEqual(toneStates(list), { states: { x: 'tone-a', y: 'tone-b', z: 'tone-b' }, both: [{ id: 'y', tone: 'a' }] });
});
const signs = (L, list, at) => {
  const put = beadSpots(L, list), twice = (b) => list.filter((x) => x.id === b.id).length > 1;
  // a side of BOTH rounds is striped in both colours; where only one sign fits beside it, the round's other side carries the second
  for (const b of list) if (!put.some((x) => x.id === b.id && x.n === b.n)) { assert.ok(twice(b), `a part without its sign: ${at}`); assert.ok(put.some((x) => x.n === b.n), `a round without a sign: ${at}`); }
  put.forEach((b, i) => {
    const d = (g) => distPointSeg(b.at, g.a, g.b), own = L.lines.find((g) => g.id === b.id);
    for (const g of L.lines) { assert.ok(d(g) >= 9, `sign ${b.n} on ${g.id}: ${at}`); if (g !== own && g.kind !== 'ext') assert.ok(d(g) >= d(own) - 0.01, `sign ${b.n} of ${b.id} is nearer to ${g.id} (${d(own).toFixed(1)} / ${d(g).toFixed(1)}): ${at}`); }
    for (const t of L.texts) assert.ok(Math.max(Math.abs(b.at[0] - t.x) - t.w / 2, Math.abs(b.at[1] - t.y) - t.h / 2) >= 8, `sign on "${t.text}": ${at}`);
    put.slice(0, i).forEach((q) => assert.ok(Math.hypot(q.at[0] - b.at[0], q.at[1] - b.at[1]) >= 18, `two signs touch: ${at}`));
  });
};
test('every sign stands by its own line, on nothing', () => {
  const a = pairs(seeded(4)), b = three(seeded(4)), c = tiles(seeded(4));
  for (let i = 0; i < 400; i++) {
    const p = a(), L = layout(p.fig, { H: p.h }); signs(L, p.pairs.flatMap((ids, k) => tonedOf(ids, p.rounds(p.pairs[0])[k])), `pair ${p.sig}`);
    const t = b(); signs(layout(t.one.fig, { H: t.one.h, pad: PAD }), t.rounds.flatMap((r) => tonedOf([r.right], r)), `three ${t.sig}`); signs(layout(t.two.fig, { H: t.two.h, pad: PAD }), tonedOf([t.third.right], t.third), `third ${t.sig}`);
    const s = c(), Ls = layout(s.fig, { H, pad: TPAD }), one = s.rounds[0].right[i % s.rounds[0].right.length], two = s.rounds[1].right[(i * 7) % s.rounds[1].right.length];
    signs(Ls, [...tonedOf(one, s.rounds[0]), ...tonedOf(two, s.rounds[1])], `tiles ${s.sig} ${one} ${two}`);
  }
});
