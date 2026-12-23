// node --test src/topics/triangles/types/triangle-hunt.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, snugH, honestyIssues } from '../../../components/geo/geo-core.js';
import { tapMeaning } from '../../../components/geo/interact-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { sample, share, about, distinct, lint, angle, deckRules } from './tri-testkit.mjs';
import { makeDeck, PAD, TEXT, ANGLE, SIDES, whyNot } from './triangle-hunt.js';

const N = 3000, cards = sample(makeDeck, seeded(61), N);
const xy = (f, n) => f.points[n], d = (f, a, b) => Math.hypot(xy(f, a)[0] - xy(f, b)[0], xy(f, a)[1] - xy(f, b)[1]);
const A = { 'ישר זווית': 'right', 'קהה זווית': 'wide', 'חד זווית': 'sharp' }, S = { 'שווה שוקיים': 'iso', 'שונה צלעות': 'diff' };
/** the kind a student reads: the square, else the size of the biggest angle; two sides with the same mark, else all different */
function read(f, id) {
  const P = f.regions.find((x) => x.id === id).pts, an = P.map((v) => { const [a, b] = P.filter((x) => x !== v); return angle({ points: f.points }, v, a, b); });
  const sq = f.angles.filter((a) => a.right && P.includes(a.v) && P.includes(a.a) && P.includes(a.b)), big = Math.max(...an);
  if (sq.length) assert.ok(Math.abs(big - 90) < 1e-6); else assert.ok(big >= 105 - 1e-6 || big <= 78 + 1e-6, `an angle of ${big} without a mark`);
  const tick = (a, b) => (f.sides.find((s) => [s.a, s.b].sort().join() === [a, b].sort().join()) || {}).ticks || 0;
  const e = [[P[0], P[1]], [P[1], P[2]], [P[0], P[2]]].map(([a, b]) => [tick(a, b), d(f, a, b)]), same = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => e[i][0] && e[i][0] === e[j][0]);
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { const eq = Math.abs(e[i][1] - e[j][1]) < 1e-6; assert.equal(eq, same.some((s) => s[0] === i && s[1] === j), 'equal sides and equal marks go together'); }
  assert.ok(same.length <= 1, 'equilateral');
  assert.ok(Math.min(...an) >= 27 - 1e-6 && !(Math.max(...an) < 65), 'nearly equilateral');
  return `${sq.length ? 'right' : big > 90 ? 'wide' : 'sharp'}-${same.length ? 'iso' : 'diff'}`;
}
const wanted = (ask) => { const a = Object.keys(A).filter((x) => ask.includes(x)), s = Object.keys(S).filter((x) => ask.includes(x)); assert.ok(a.length === 1 && s.length === 1, ask); return `${A[a[0]]}-${S[s[0]]}`; };

test('three rounds: the right set is every triangle that is read so, or "there is none"', () => {
  const how = {}; let none = 0;
  for (const c of cards) {
    const is = c.targets.map((t) => read(c.fig, t.id)); assert.ok(is.length === 5 || is.length === 6); assert.ok(new Set(is).size >= 3);
    assert.equal(c.rounds.length, 3); assert.equal(new Set(c.rounds.map((r) => r.ask)).size, 3);
    for (const r of c.rounds) {
      const w = wanted(r.ask), fit = c.targets.filter((_, i) => is[i] === w).map((t) => t.id); assert.ok(fit.length <= 2);
      assert.deepEqual(r.right, fit.length ? fit : ['none']); assert.equal(r.none, TEXT.none); how[w] = (how[w] || 0) + 1; if (!fit.length) none++;
      if (!fit.length) assert.ok(is.some((k) => k.startsWith(w.split('-')[0])) && is.some((k) => k.endsWith(w.split('-')[1])), 'nothing tempts');
      for (const id of [...c.targets.map((t) => t.id), 'none']) {
        const res = tapCheck([id], r); assert.equal(res.ok, r.right.includes(id)); if (res.ok) continue;
        lint(res.msg); const k = id === 'none' ? null : is[Number(id.slice(1)) - 1];
        if (!k) assert.ok(fit.length, 'told that there is one'); else {
          if (/אין סימן של זווית ישרה/.test(res.msg)) assert.ok(!k.startsWith('right') && w.startsWith('right')); else if (/יש סימן של זווית ישרה/.test(res.msg)) assert.ok(k.startsWith('right') && !w.startsWith('right'));
          else if (/קטנה מ/.test(res.msg)) assert.ok(k.startsWith('sharp') && w.startsWith('wide')); else if (/גדולה מ/.test(res.msg)) assert.ok(k.startsWith('wide') && w.startsWith('sharp'));
          else if (/אין שתי צלעות/.test(res.msg)) assert.ok(k.endsWith('diff') && w.endsWith('iso')); else assert.ok(/מסומנות כשוות/.test(res.msg) && k.endsWith('iso') && w.endsWith('diff'), res.msg);
        }
      }
      lint(r.ask); lint(r.solved); assert.ok(r.solved.includes(Object.keys(A).find((x) => r.ask.includes(x))));
    }
  }
  about(none / N, 1 / 3, 0.02);
  console.log(`asked ${JSON.stringify(how)}; a round without such a triangle in ${(none / N).toFixed(2)} of the cards`);
});
test('the drawing: honest in every triangle, marks apart, a finger in the middle of a triangle means it', () => {
  let low = 1e9; const seen = new Set();
  for (const c of cards) {
    const f = c.fig; assert.deepEqual(tapOk({ fig: f, h: 'snug', pad: PAD, targets: c.targets, rounds: c.rounds }), []);
    if (seen.has(c.sig)) continue; seen.add(c.sig);
    const H = snugH(f, undefined, { pad: PAD }), L = layout(f, { H, pad: PAD }); assert.deepEqual(L.errors, []); assert.ok(H <= 200);
    for (const g of f.regions) {
      const right = f.angles.filter((a) => g.pts.includes(a.v) && g.pts.includes(a.a) && g.pts.includes(a.b)), nm = Object.fromEntries(g.pts.map((x, i) => [x, 'ABC'[i]])), n = (x) => nm[x];
      const one = { points: Object.fromEntries(g.pts.map((x) => [n(x), f.points[x]])), polys: [{ id: 'x', pts: ['A', 'B', 'C'] }], segs: [], sides: f.sides.filter((s) => g.pts.includes(s.a) && g.pts.includes(s.b)).map((s) => ({ ...s, a: n(s.a), b: n(s.b) })), angles: right.map((a) => ({ ...a, v: n(a.v), a: n(a.a), b: n(a.b) })) };
      const v = right[0] && n(right[0].v), hyp = v && ['A', 'B', 'C'].filter((x) => x !== v).join('');
      assert.deepEqual(honestyIssues(one).filter((x) => !(hyp && x.includes(hyp))), [], c.sig);
      const P = g.pts.map((x) => L.pts[x]), len = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), [a, b, k] = [len(1, 2), len(0, 2), len(0, 1)], per = a + b + k;
      const at = [0, 1].map((i) => (a * P[0][i] + b * P[1][i] + k * P[2][i]) / per), rad = Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / per;
      low = Math.min(low, rad); assert.equal(tapMeaning(L, at, c.targets.map((t) => t.id), undefined, 4).pick, g.id);
      const cen = [0, 1].map((i) => (P[0][i] + P[1][i] + P[2][i]) / 3); assert.equal(tapMeaning(L, cen, c.targets.map((t) => t.id), undefined, 4).pick, g.id);
    }
    const mid = [...new Map(L.marks.ticks.map((t) => [t.id, L.marks.ticks.filter((x) => x.id === t.id)])).values()].map((l) => l.reduce((s, t) => [s[0] + (t.x1 + t.x2) / 2 / l.length, s[1] + (t.y1 + t.y2) / 2 / l.length], [0, 0]));
    const sq = L.marks.squares.map((q) => { const m = q.d.match(/-?[\d.]+/g).map(Number); return [m[2], m[3]]; });
    mid.forEach((m, i) => { for (const o of [...mid.slice(i + 1), ...sq]) assert.ok(Math.hypot(m[0] - o[0], m[1] - o[1]) >= 16, 'marks touch'); });
  }
  console.log(`the smallest triangle: a circle of ${(2 * low).toFixed(0)}px fits in it`); assert.ok(2 * low >= 30);
});
test('blind: no place, no shape and no "there is none" helps', () => {
  const R = cards.flatMap((c) => c.rounds.map((r, i) => ({ c, r, i }))), ids = (c) => c.targets.map((t) => t.id);
  const area = (c, id) => { const P = c.fig.regions.find((x) => x.id === id).pts.map((n) => c.fig.points[n]); return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])); };
  const by = (c, f) => [...ids(c)].sort((a, b) => f(c, b) - f(c, a))[0], marked = (c, id) => { const p = c.fig.regions.find((x) => x.id === id).pts; return c.fig.sides.filter((s) => p.includes(s.a) && p.includes(s.b)).length + c.fig.angles.filter((a) => p.includes(a.v) && p.includes(a.a) && p.includes(a.b)).length; };
  const rules = { first: (c) => ids(c)[0], second: (c) => ids(c)[1], middle: (c) => ids(c)[2], fourth: (c) => ids(c)[3], last: (c) => ids(c).at(-1), biggest: (c) => by(c, area), smallest: (c) => by(c, (x, id) => -area(x, id)), 'most marks': (c) => by(c, marked), 'fewest marks': (c) => by(c, (x, id) => -marked(x, id)), none: () => 'none' };
  const out = Object.entries(rules).map(([k, f]) => [k, share(R, ({ c, r }) => r.right.includes(f(c)))]);
  const random = R.reduce((s, { c, r }) => s + r.right.length / (c.targets.length + 1), 0) / R.length;
  console.log(`blind: random ${(100 * random).toFixed(0)}% · ${out.map(([k, v]) => `${k} ${(100 * v).toFixed(0)}%`).join(' · ')}`);
  for (const [k, v] of out) assert.ok(v < 0.4, k);
  const only = share(R, ({ c, r }) => { const w = wanted(r.ask).split('-')[1], x = ids(c).filter((id) => read(c.fig, id).endsWith(w)); return x.length === 1 && r.right.includes(x[0]); });
  console.log(`one condition is enough (only one triangle has these sides) in ${(100 * only).toFixed(0)}%`);
});
test('the deck and the texts', () => {
  console.log(`different cards ${deckRules(cards, 1500)} of ${N}`);
  for (const t of [TEXT.note, TEXT.hint, TEXT.empty, TEXT.lesson, TEXT.exists, ...TEXT.labels]) lint(t);
  assert.equal(whyNot('wide-iso', 'wide-diff'), 'במשולש הזה שתי צלעות מסומנות כשוות'); assert.equal(Object.keys(ANGLE).length * Object.keys(SIDES).length, 6);
});
