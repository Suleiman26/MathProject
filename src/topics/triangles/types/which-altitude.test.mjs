// node --test src/topics/triangles/types/which-altitude.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { miniErrors, miniLayout } from '../../../components/geo/mini-core.js';
import { sample, share, about, distinct, lint, figOk, angle, len, passes, refused, maths } from './tri-testkit.mjs';
import { makeDeck, mini, SHAPES, BASES, TEXT } from './which-altitude.js';

const N = 5000, cards = sample(makeDeck, seeded(51), N);
/** read from the drawing and its marks alone: which side does the altitude reach, and is its foot in the middle? */
function read(f) {
  const { a: from, b: F } = f.segs[0], legs = f.sides.filter((s) => s.ticks === 1).map((s) => s.a + s.b), T = f.polys[0].pts, far = T.filter((x) => x !== from);
  assert.equal(legs.length, 2); assert.ok(Math.abs(len(f, legs[0]) - len(f, legs[1])) < 1e-6);
  assert.ok(Math.abs(angle(f, F, from, far[0]) - 90) < 1e-6); assert.ok(Math.abs(len(f, far[0] + F) + len(f, far[1] + F) - len(f, far.join(''))) < 1e-6, 'the foot is on the side');
  const toLeg = legs.some((s) => far.every((x) => s.includes(x)));
  const ratio = len(f, far[0] + F) / len(f, far.join('')), half = Math.abs(ratio - 0.5) < 1e-6;
  assert.equal(half, !toLeg); if (toLeg) assert.ok(Math.abs(ratio - 0.5) >= 0.119, 'the foot looks like the middle');
  return half;
}
test('the small figures: exact, readable, no part looks like something it is not', () => {
  console.log(`triangles ${new Set(SHAPES.map((s) => s.b)).size} of ${BASES}, with turns ${SHAPES.length}`); assert.ok(new Set(SHAPES.map((s) => s.b)).size >= 10);
  for (const s of SHAPES) for (const to of ['base', 'leg']) for (const over of [false, true]) {
    const f = mini({ ...s, to }, over), at = JSON.stringify({ ...s, to });
    assert.equal(read(f), to === 'base'); assert.deepEqual(miniErrors(f), [], at);
    const { a, b: F } = f.segs[0], [p, q] = f.polys[0].pts.filter((x) => x !== a);
    // the two parts: right-angled at the marked foot, so only their two legs may not look equal
    for (const x of [p, q]) { const [u, v] = [len(f, a + F), len(f, x + F)]; assert.ok(Math.abs(u - v) / Math.max(u, v) >= 0.1, `${at}: the part at ${x} looks isosceles`); }
    assert.deepEqual(honestyIssues(f), [], at);
    const L = miniLayout(f), P = f.polys[0].pts.map((x) => L.pts[x]), w = Math.max(...P.map((x) => x[0])) - Math.min(...P.map((x) => x[0])), h = Math.max(...P.map((x) => x[1])) - Math.min(...P.map((x) => x[1]));
    assert.ok(w >= 60 && h >= 45, `${w.toFixed(0)}x${h.toFixed(0)} ${at}`);
    const B = L.pts.B, C = L.pts.C, A = L.pts.A; assert.ok(!(Math.abs(B[1] - C[1]) < 1 && A[1] < B[1]), 'the base is the bottom side');
  }
});
test('step 1: the ticks are the triangles read from the drawings; two to four of six, in every place', () => {
  for (const c of cards) { assert.equal(c.list.length, 6); assert.deepEqual(c.list.filter((x) => read(mini(x, false))).map((x) => x.key), c.right); assert.equal(new Set(c.list.map((x) => x.b)).size, 6); assert.ok(c.right.length >= 2 && c.right.length <= 4); }
  for (let i = 1; i <= 6; i++) about(share(cards, (c) => c.right.includes(`f${i}`)), 0.5, 0.03);
  const all = cards.flatMap((c) => c.list), dir = (x) => { const f = mini(x, false), { a, b } = f.segs[0], P = f.points, t = Math.abs(Math.atan2(P[b][1] - P[a][1], P[b][0] - P[a][0]) * 180 / Math.PI); return Math.min(t, 180 - t); };
  const thin = (x) => x.b >= 65, rules = { 'the altitude stands upright': (x) => Math.abs(dir(x) - 90) < 1, 'the altitude is not upright': (x) => Math.abs(dir(x) - 90) >= 1, 'thin triangle': thin, 'wide triangle': (x) => !thin(x) };
  const got = Object.entries(rules).map(([k, f]) => [k, share(all, (x) => f(x) === (x.to === 'base')), share(cards, (c) => c.list.every((x) => f(x) === (x.to === 'base')))]);
  console.log(`blind per triangle / whole step: ${got.map(([k, a, b]) => `${k} ${(100 * a).toFixed(0)}% / ${(100 * b).toFixed(1)}%`).join(' · ')}; a random set 1 in 50`);
  for (const [k, a, b] of got) { assert.ok(a < 0.72, k); assert.ok(b < 0.15, k); }
});
test('step 1, messages: true for what is ticked', () => {
  for (const c of cards.slice(0, 600)) for (let m = 1; m < 64; m++) {
    const p = c.list.filter((_, i) => m & (1 << i)).map((x) => x.key), legs = c.list.filter((x) => p.includes(x.key) && x.to === 'leg').length;
    if (p.join() === c.right.join()) continue;
    const t = c.msg(p); assert.equal(t, legs > 1 ? TEXT.legsMany : legs ? TEXT.legs : c.right.length - p.length > 1 ? TEXT.missMany : TEXT.miss); if (!legs) assert.ok(p.length < c.right.length);
  }
});
test('step 2: the answer from the text, the drawing exact and clear, messages', () => {
  const seen = new Set();
  for (const c of cards) {
    const m = maths(c.text), [alt, base] = m, [giv, num] = m[2].split(' = '), n = Number(num), asked = m[3]; assert.equal(m.length, 4);
    const F = c.l[3], half = giv === base ? asked : giv; assert.ok(half.includes(F) && alt.includes(F)); assert.ok([...base].every((x) => c.l.slice(1, 3).includes(x)));
    const ans = giv === base ? n / 2 : 2 * n; assert.equal(c.ans, ans); assert.ok(Number.isInteger(ans));
    assert.ok(read(c.fig)); assert.ok(Math.abs(2 * len(c.fig, half) - len(c.fig, base)) < 1e-6); assert.ok(c.right.includes(c.big.key));
    assert.ok(passes(c.check([String(ans)]))); for (const v of [n, 2 * n, n / 2, n + 1, n - 1, 0, 60]) if (v !== ans) refused(c.check([String(v)]));
    lint(c.text); lint(c.solved);
    const k = `${c.big.b}${c.big.turn}${c.l}${c.partId}${c.given}${c.h}`; if (seen.has(k)) continue; seen.add(k);
    figOk(c.fig, { at: c.sig });
  }
  about(share(cards, (c) => c.given === 'half'), 0.5);
  console.log(`different cards ${distinct(cards)} of ${N}, large drawings checked ${seen.size}`);
});
test('texts', () => { for (const t of [TEXT.ask, TEXT.why, TEXT.lesson, TEXT.legs, TEXT.legsMany, TEXT.miss, TEXT.missMany]) lint(t); });
