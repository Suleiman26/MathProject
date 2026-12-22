// node --test src/topics/circle/types/border-lines.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step, TEXT, H, INNER, clearEnough } from './border-lines.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, maths } from './circ-testkit.mjs';
import { gradePick, pickAt, len, distLine, along, TAG } from './pick-core.js';

const N = 2500, cards = sample(makeDeck, seeded(5), N), shapes = cards.flatMap((c) => [c.a, c.b]);
const ends = (l) => { const p = along(l, 1); return [p[0], p[p.length - 1]]; };
/** is q inside the outline? (ray casting on the outline as points; a hair lower, so the ray never runs through a corner) */
function inShape(s, [x, y]) {
  const q = [x, y + 0.0137];
  const pts = s.lines.filter((l) => l.rim); let hit = 0;
  for (const l of pts) { const ps = along(l, 60); for (let i = 1; i < ps.length; i++) { const [a, b] = [ps[i - 1], ps[i]]; if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) hit++; } }
  return hit % 2 === 1;
}
test('the right lines close one way round, every other line lies inside', () => {
  for (const s of shapes) {
    const rim = s.lines.filter((l) => s.right.includes(l.id)), pts = rim.flatMap(ends);
    for (const p of pts) assert.equal(pts.filter((q) => len(p, q) < 0.01).length, 2, `${s.sig}: not closed`);       // every corner: exactly two lines meet
    const inner = s.lines.filter((l) => !s.right.includes(l.id)); assert.ok(inner.length >= 1, 'mark everything would be right');
    for (const l of inner) for (const p of along(l, 20).slice(1, -1)) { assert.ok(inShape(s, p), `${s.sig}: an inner line leaves the shape`); assert.ok(Math.min(...rim.map((x) => distLine(p, x))) > 1); }
    assert.ok(s.lines.length <= 6); assert.deepEqual(s.lines.map((l) => l.id), s.lines.map((_, i) => i + 1));
    assert.equal((s.path.match(/M/g) || []).length, 1); assert.match(s.path, /Z$/);
  }
});
test('every line and number can be tapped and read', () => {
  for (const s of shapes) {
    assert.ok(clearEnough(s), s.sig);
    for (const l of s.lines) {
      assert.ok(l.tag[0] >= TAG + 1 && l.tag[0] <= 287 - TAG && l.tag[1] >= TAG + 1 && l.tag[1] <= H - 1 - TAG, `${s.sig} ${l.tag}`);
      for (const [x, y] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) assert.equal(pickAt(s.lines, [l.tag[0] + x, l.tag[1] + y]).id, l.id, s.sig);
      for (const o of s.lines) { assert.ok(distLine(l.tag, o) >= TAG + 3, `${s.sig}: a number on a line`); if (o !== l) { assert.ok(len(l.tag, o.tag) >= 2 * TAG + 3, s.sig); assert.ok(distLine(l.tag, o) > distLine(l.tag, l) + 2, `${s.sig}: nearer to another line`); } }
    }
  }
});
test('messages: true, about a marked line only, no number for a missing one', () => {
  for (const it of cards) [0, 1].forEach((i) => {
    const s = step(it, i), S = i ? it.b : it.a, n = S.lines.length;
    [s.ask, s.solved, s.missing, s.label, s.name].forEach((t) => { lint(t); noStop(t); }); lint(s.missing, { fb: true }); assert.equal(maths(s.missing).length, 0); assert.ok(!/שפה/.test(s.missing + s.solved + s.ask));
    assert.equal(/הקווים הפנימיים/.test(s.solved), n - s.right.length > 1); let ok = 0;
    for (let m = 1; m < 1 << n; m++) {
      const set = S.lines.map((l) => l.id).filter((x) => m & (1 << (x - 1))), g = gradePick(set, s); if (g.ok) { ok++; continue; }
      if (g.mark === null) assert.ok(set.length < s.right.length); else { assert.deepEqual(maths(g.msg), [String(g.mark)]); assert.ok(!S.lines[g.mark - 1].rim && set.includes(g.mark)); lint(g.msg, { fb: true }); }
    }
    assert.equal(ok, 1);
    const arcs = S.lines.filter((l) => l.rim && l.parts[0].c).length, segs = s.right.length - arcs;
    assert.deepEqual([arcs, segs], { quarter: [1, 2], half: [1, 1], three: [1, 2], window: [1, 3], track: [2, 2] }[S.kind]);
  });
});
test('the mix and the shortcuts', () => {
  const set = (s, f) => s.lines.filter(f).map((l) => l.id).join() === s.right.join();
  const out = {
    'mark everything': share(shapes, (s) => set(s, () => true)), 'only the arcs': share(shapes, (s) => set(s, (l) => l.parts[0].c)),
    'numbers that stand outside': share(shapes, (s) => set(s, (l) => !inShape(s, l.tag))), 'all but one line': +(shapes.reduce((t, s) => t + (s.lines.length - s.right.length === 1 ? 1 / s.lines.length : 0), 0) / shapes.length),
  };
  console.log('cir-5-1-e', JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +v.toFixed(3)])))); assert.equal(out['mark everything'], 0);
  for (const v of Object.values(out)) assert.ok(v < 0.4);
  for (const k of Object.keys(INNER)) assert.ok(share(shapes, (s) => s.kind === k) > 0.12, k);
  assert.equal(cards[0].a.kind, 'quarter'); assert.equal(cards[0].b.kind, 'window'); Object.values(TEXT).flatMap((t) => (typeof t === 'object' ? Object.values(t) : [t])).forEach((t) => lint(t));
  console.log('cir-5-1-e different pictures', new Set(shapes.map((s) => s.sig)).size); cards.forEach((c, i) => i && assert.notEqual(c.sig, cards[i - 1].sig));
});
