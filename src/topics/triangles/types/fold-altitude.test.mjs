// node --test src/topics/triangles/types/fold-altitude.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, snugH, textBox } from '../../../components/geo/geo-core.js';
import { ISO_LETTERS, isoPoints, lookAlike } from './cev.js';
import { about, angle, deckRules, figOk, len, lint, passes, places, refused, sample, share } from './tri-testkit.mjs';
import { BASES, FALSE, TEXT, TRUE, W, WHY, foldAt, makeDeck } from './fold-altitude.js';

const cards = sample(makeDeck, seeded(41), 2400), l0 = ISO_LETTERS[0];
const mirror = ([v, b, c, f]) => [v, c, b, f], same = (t) => t.split(' = ').sort().join();
/** is 'AB = BC', '∢B = ∢BAM', 'BC = AB + AC' true in the drawing? [difference, relative] */
const value = (fig, t) => t.split(' + ').reduce((s, x) => {
  const n = x.replace('∢', ''); if (x[0] !== '∢') return s + len(fig, n);
  const [v, b, c] = ['A', 'B', 'C']; return s + (n.length === 3 ? angle(fig, n[1], n[0], n[2]) : n === b ? angle(fig, b, v, c) : angle(fig, c, v, b));
}, 0);
test('deck and texts', () => {
  console.log('cards', deckRules(cards, 2300, (c) => c.kind), 'bases', BASES.length); Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards) [c.given, c.ask1, c.early, c.q.text, c.q.solved, ...c.opts.map((o) => o.text), ...Object.values(WHY).flatMap((f) => [f(c.l), f(mirror(c.l))])].forEach((t) => lint(t));
  for (const n of [2, 3, 4]) about(share(cards, (c) => c.right.length === n), 1 / 3);
});
test('the true equalities are true and the false ones clearly false, in every triangle', () => {
  assert.equal(BASES.length, 24); assert.ok(BASES.every((b) => b < 42 || b > 48));
  for (const base of BASES) {
    const P = isoPoints({ base }, l0), fig = { points: P }; assert.equal(lookAlike(P, l0), false, `${base}`);
    for (const [k, f] of Object.entries(TRUE)) for (const l of [l0, mirror(l0)]) { const [x, y] = f(l).split(' = ').map((t) => value(fig, t)); assert.ok(Math.abs(x - y) < 1e-6, k); }
    for (const [k, f] of Object.entries(FALSE)) for (const l of [l0, mirror(l0)]) { const s = f(l), [x, y] = s.split(' = ').map((t) => value(fig, t)); assert.ok(s[0] === '∢' ? Math.abs(x - y) > 5 : Math.abs(x - y) / Math.max(x, y) >= 0.08, `${k} ${base} ${x} ${y}`); }
  }
});
test('messages for every set of ticks', () => {
  for (const c of cards.slice(0, 60)) for (let m = 1; m < 64; m++) {
    const picked = c.opts.filter((_, i) => m >> i & 1).map((o) => o.key), bad = picked.filter((k) => FALSE[k]), left = c.right.length - picked.length;
    if (!bad.length && !left) continue;
    const t = c.msg(picked); lint(t); if (bad.length) { const k = bad.find((x) => WHY[x](c.flips[x] ? mirror(c.l) : c.l) === t); assert.ok(k); const line = c.opts.find((o) => o.key === k).text.slice(2, -2), names = [...t.matchAll(/\[\[(.*?)\]\]/g)].map((z) => z[1]); line.split(' = ').forEach((n) => assert.ok(names.includes(n), `${line}: ${t}`)); for (const [a, b] of c.right.map((x) => TRUE[x](c.l).split(' = '))) assert.ok(!(names.includes(a) && names.includes(b)), `${t} names ${a} = ${b}`); } else assert.equal(t, left === 1 ? TEXT.more1 : TEXT.more);
  }
});
test('the fold: B goes straight to C; its letter never meets a line or another letter and never jumps', () => {
  for (const base of BASES) {
    let last = null; const w = textBox('B', 16);
    for (let v = 0; v <= 100; v += 1) {
      const F = foldAt(base, v / 100), p = F.letters.B; assert.ok(F.A[1] >= 25 && F.C[0] <= W - 20 && F.C[0] >= 20);
      assert.ok(p[1] - 8 > F.M[1] + 1 && p[1] + 8 < F.H && F.H <= 200);
      for (const k of ['M', 'C']) { const o = F.letters[k]; assert.ok(Math.abs(o[0] - p[0]) >= w.w || Math.abs(o[1] - p[1]) >= 16, `${base} ${v} ${k}`); }
      if (last) assert.ok(Math.hypot(last[0] - p[0], last[1] - p[1]) < 4); last = p;
    }
    const E = foldAt(base, 1); assert.ok(Math.abs(E.B[0] - E.C[0]) < 1e-9);
  }
});
test('step 3: the value fits the drawing, every message is true', () => {
  for (const c of cards) {
    const L = figOk(c.fig, { at: c.sig }), [, b, cc] = c.l, q = c.q; assert.ok(L);
    if (!q.long) { const P = layout(c.fig, { H: snugH(c.fig) }), t = P.texts.find((x) => /[°?]/.test(x.text)), a = P.pts[c.l[0]]; assert.ok(Math.hypot(t.x - a[0], t.y - a[1]) <= 68, c.sig); const real = 90 - c.base; assert.equal(q.G, q.what === 'apexWhole' ? real : 2 * real); }
    assert.equal(q.X, /Whole|whole/.test(q.what) ? 2 * q.G : q.G / 2); assert.ok(passes(q.check([String(q.X)])));
    for (const n of [0, q.G, 2 * q.G, q.G / 2, 90, q.X + 1]) if (n !== q.X) refused(q.check([String(n)]));
    assert.ok(c.fig.points[b][0] < c.fig.points[cc][0]);
  }
});
test('every line on a card, as it is written, is true or false in its own triangle; both writings about equally often', () => {
  const put = (t, l) => t.slice(2, -2).replace(/[A-Z]/g, (x) => 'ABCM'[l.indexOf(x)]);
  for (const c of cards) {
    const fig = { points: isoPoints({ base: c.base }, l0) }; assert.equal(new Set(c.opts.map((o) => same(o.text.slice(2, -2)))).size, 6);
    for (const o of c.opts) { const [x, y] = put(o.text, c.l).split(' = ').map((t) => value(fig, t)); assert.equal(Math.abs(x - y) < 1e-6, c.right.includes(o.key), o.text); if (o.key === 'cross') assert.ok(Math.abs(x - y) > 5); }
  }
  for (const k of [...Object.keys(TRUE), ...Object.keys(FALSE)]) about(share(cards.filter((c) => k in c.flips), (c) => c.flips[k]), 0.5, 0.05);
});
test('blind', () => { const all = Object.keys({ ...TRUE, ...FALSE }); console.log('ticks: one set of', 2 ** 6 - 1); places(cards, (c) => c.opts.findIndex((o) => o.key === c.right[0]), 6, 0.03); console.log('half / double by the number alone', share(cards, (c) => c.q.G > c.q.X).toFixed(2), all.length); });
