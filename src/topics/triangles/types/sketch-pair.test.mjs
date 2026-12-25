/* node --test src/topics/triangles/types/sketch-pair.test.mjs — two sketched triangles and the marks of what is equal (board #245) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { ANGLES, SIDES, facing, nameOf } from './a5-kit.js';
import { TEXT as BASE, angles, lettersAt } from './sketch.js';
import { PAIR_PAD, START, TEXT, blank, draw, lineFor, marksOn, partAt, toggle } from './sketch-pair.js';
import { lint } from './tri-testkit.mjs';
import { makeDeck } from './what-missing.js';

const { W, H } = PAIR_PAD, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), mid = (...P) => [0, 1].map((k) => P.reduce((t, p) => t + p[k], 0) / P.length), L = ['DEF', 'PQR'];
const sidesOf = (T) => [[0, 1], [0, 2], [1, 2]].map(([i, j]) => far(T[i], T[j]));
function meant(r) { for (;;) { const T = [0, 1, 2].map(() => [24 + r() * (W - 48), 24 + r() * (H - 48)]); if (Math.min(...angles(T)) >= 24 && Math.min(...sidesOf(T)) >= 66) return T; } }
const line = (r, a, b) => Array.from({ length: 22 }, (_, i) => { const t = i / 21, w = 2.5 * Math.sin(Math.PI * t * 2); return [a[0] + (b[0] - a[0]) * t + w + (r() - 0.5) * 2, a[1] + (b[1] - a[1]) * t - w + (r() - 0.5) * 2]; });
const loop = (r, T) => [...line(r, T[0], T[1]), ...line(r, T[1], T[2]), ...line(r, T[2], T[0])];
const both = (r) => { let s = START; for (const k of [0, 1]) for (const p of meant(r)) s = draw(s, k, [p]); return s; };

test('each pad by itself: crooked → straight, in any order; the line says whose turn it is', () => {
  let good = 0; const N = 600;
  for (let i = 0; i < N; i++) {
    const r = seeded(i + 1), k = i % 2, T = meant(r), s = draw(START, k, loop(r, T)); assert.equal(s.tri[1 - k], START.tri[1 - k]);
    if (!s.tri[k].tri) { assert.ok(lineFor(s, L, 0, BASE).warn); continue; }
    good++; for (const p of s.tri[k].tri) { assert.ok(Math.min(...T.map((q) => far(p, q))) < 30); assert.ok(p[0] >= 20 && p[0] <= W - 20 && p[1] >= 20 && p[1] <= H - 20); }
    assert.ok(Math.min(...angles(s.tri[k].tri)) >= 14 && Math.min(...sidesOf(s.tri[k].tri)) >= 46);
    assert.ok(lineFor(s, L).text.includes(`△${L[1 - k]}`));
    lettersAt(s.tri[k]).forEach(([x, y]) => assert.ok(x >= 5 && x <= W - 5 && y >= 5 && y <= H - 5));
  }
  console.log('straightened', (good / N).toFixed(3)); assert.ok(good / N > 0.95);
});
test('a finger on a side or in a corner marks that part, in both triangles, at the same letters', () => {
  for (let i = 0; i < 800; i++) {
    const r = seeded(i + 3000), s = both(r), T = s.tri[i % 2].tri; assert.ok(s.tri.every((x) => x.tri)); assert.equal(lineFor(s, L).text, TEXT.mark);
    for (const el of SIDES) assert.equal(partAt(T, mid(T[+el[1]], T[+el[2]])), el);
    for (const el of ANGLES) { assert.equal(partAt(T, T[+el[1]]), el); const v = T[+el[1]], m = mid(...T), n = far(m, v); assert.equal(partAt(T, [v[0] + ((m[0] - v[0]) * 12) / n, v[1] + ((m[1] - v[1]) * 12) / n]), el); }
    const el = [...SIDES, ...ANGLES][i % 6], at = el[0] === 's' ? mid(T[+el[1]], T[+el[2]]) : T[+el[1]], a = draw(s, i % 2, [at]);
    assert.deepEqual(a.marks, { [el]: 1 }); assert.ok(lineFor(a, L).text.includes(`[[${nameOf(L[0], el)} = ${nameOf(L[1], el)}]]`)); assert.deepEqual(a.tri, s.tri);
    // the same part tapped in the OTHER triangle takes it away again; a short line across a side is a mark too, a long one is not
    const U = a.tri[1 - (i % 2)].tri, b = draw(a, 1 - (i % 2), [el[0] === 's' ? mid(U[+el[1]], U[+el[2]]) : U[+el[1]]]); assert.deepEqual(b.marks, {}); assert.ok(lineFor(b, L).text.includes('נמחק'));
    const c = mid(T[0], T[1]), d = far(T[0], T[1]), n = [-(T[1][1] - T[0][1]) / d, (T[1][0] - T[0][0]) / d];
    assert.deepEqual(draw(s, i % 2, [-9, 0, 9].map((k) => [c[0] + n[0] * k, c[1] + n[1] * k])).marks, { s01: 1 });
    const long = draw(s, i % 2, [T[0], T[1]]); assert.deepEqual([long.marks, long.note, long.tri], [{}, 'long', s.tri]);
  }
});
test('the smallest triangle: a corner has a finger\'s size, also from outside, and the middle of a short side stays the side\'s', () => {
  const T = [[100, 50], [75, 93], [125, 93]], c = mid(...T);   // every side is about 50
  for (const el of ANGLES) { const v = T[+el[1]], n = far(c, v), u = [(v[0] - c[0]) / n, (v[1] - c[1]) / n]; for (const k of [-16, -8, 0, 8, 16, 21]) assert.equal(partAt(T, [v[0] + u[0] * k, v[1] + u[1] * k]), el); }
  for (const el of SIDES) for (const t of [0.4, 0.5, 0.6]) { const a = T[+el[1]], b = T[+el[2]]; assert.equal(partAt(T, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), el); }
});
test('the marks as drawn: ticks across the middle of the side, arcs between the two sides; different parts look different', () => {
  let m = {}; for (const el of SIDES) m = toggle(m, el); for (const el of ANGLES) m = toggle(m, el);
  assert.deepEqual(m, { s01: 1, s02: 2, s12: 3, a0: 1, a1: 2, a2: 3 }); assert.deepEqual(toggle(toggle(m, 's02'), 's02'), m); assert.equal(toggle(toggle(toggle(m, 's01'), 's02'), 's02').s02, 1);
  for (let i = 0; i < 300; i++) {
    const s = both(seeded(i + 7000)), T = s.tri[0].tri, { ticks, arcs } = marksOn(T, m); assert.equal(ticks.length, 6); assert.equal(arcs.length, 6);
    for (const t of ticks) { const a = T[+t.el[1]], b = T[+t.el[2]], c = mid(t.a, t.b); assert.ok(far(c, mid(a, b)) < 5); assert.ok(Math.abs((t.b[0] - t.a[0]) * (b[0] - a[0]) + (t.b[1] - t.a[1]) * (b[1] - a[1])) < 1e-6 * far(a, b)); }
    for (const x of arcs) { const [, x0, y0, , , , , , x1, y1] = x.d.match(/^M(\S+) (\S+)A(\S+) (\S+) (\S+) (\S+) (\S+) (\S+) (\S+)$/), v = T[+x.el[1]], o = facing(x.el), ends = [T[+o[1]], T[+o[2]]];
      for (const p of [[+x0, +y0], [+x1, +y1]]) { assert.ok(Math.abs(far(p, v) - x.r) < 0.2); assert.ok(ends.some((e) => Math.abs((p[0] - v[0]) * (e[1] - v[1]) - (p[1] - v[1]) * (e[0] - v[0])) / far(e, v) < 0.2)); } }
  }
});
test('the marked sketch shows what the step is about: the side lies between the two angles, or it does not', () => {
  const next = makeDeck(seeded(5)); let n = 0;
  for (let i = 0; i < 400; i++) {
    const c = next(), s0 = both(seeded(i + 90)), T = s0.tri[0].tri;
    for (const st of c.steps) {
      let s = s0; for (const f of st.all) s = draw(s, 0, [f.el[0] === 's' ? mid(T[+f.el[1]], T[+f.el[2]]) : T[+f.el[1]]]);
      assert.deepEqual(Object.keys(s.marks).sort(), st.all.map((f) => f.el).sort());
      const S = Object.keys(s.marks).filter((k) => k[0] === 's'), A = Object.keys(s.marks).filter((k) => k[0] === 'a');
      if (S.length === 1) { n++; const ends = A.every((a) => S[0].slice(1).includes(a[1])); assert.equal(st.right === 'ז.צ.ז', ends); }
      if (S.length === 2) assert.equal(st.right === 'צ.ז.צ', S.every((x) => x.slice(1).includes(A[0][1])));
    }
  }
  assert.ok(n > 100);
});
test('the next step: the sketch stays, the line says that the third equality changed until something is done; the texts', () => {
  const s = both(seeded(4)), m = draw(s, 0, [mid(s.tri[0].tri[0], s.tri[0].tri[1])], 0); assert.equal(lineFor(m, L, 1).text, TEXT.next); assert.equal(lineFor(s, L, 1).text, TEXT.mark);
  assert.notEqual(lineFor(draw(m, 1, [s.tri[1].tri[0]], 1), L, 1).text, TEXT.next); assert.ok(blank(START) && !blank(s) && !blank(m));
  Object.values(TEXT).forEach((t) => lint(t)); [lineFor(m, L).text, lineFor(draw(START, 0, loop(seeded(1), meant(seeded(2)))), L).text].forEach((t) => lint(t));
});
