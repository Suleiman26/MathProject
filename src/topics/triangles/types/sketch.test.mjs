/* node --test src/topics/triangles/types/sketch.test.mjs — a shaking hand draws real triangles; what comes back is compared with what was meant */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, PAD, TEXT, add, angles, isEmpty, lettersAt, lineOf, onSide, toward } from './sketch.js';
import { lint } from './tri-testkit.mjs';

const seeded = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** a line of the hand from a to b: it bends (bow, waves) and shakes, uneven speed */
function hand(r, a, b, amp) {
  const n = 12 + Math.floor(r() * 30), L = far(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], bow = (r() - 0.5) * 2 * amp * L, w = (r() - 0.5) * amp * L, out = [];
  for (let i = 0; i <= n; i++) { const t = (i / n) ** (0.7 + r() * 0.02), s = bow * 4 * t * (1 - t) * 0.6 + w * Math.sin(2 * Math.PI * t) * 0.6 + (r() - 0.5) * 2.4; out.push([a[0] + u[0] * L * t - u[1] * s, a[1] + u[1] * L * t + u[0] * s]); }
  return out;
}
const near = (r, p, k) => [p[0] + (r() - 0.5) * 2 * k, p[1] + (r() - 0.5) * 2 * k];
function meant(r) { for (;;) { const T = [0, 1, 2].map(() => [26 + r() * (PAD.W - 52), 26 + r() * (PAD.H - 52)]); if (Math.min(...angles(T)) > 24 && Math.min(far(T[0], T[1]), far(T[1], T[2]), far(T[2], T[0])) > 70) return T; } }
const match = (T, M) => { const P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]; return Math.min(...P.map((p) => Math.max(...p.map((j, i) => far(T[i], M[j]))))); };
const one = (r, T, amp, gap) => { const E = near(r, T[0], gap); return [...hand(r, T[0], T[1], amp), ...hand(r, T[1], T[2], amp).slice(1), ...hand(r, T[2], E, amp).slice(1)]; };

const at = (D, k) => Number([...D].sort((a, b) => a - b)[Math.floor((D.length - 1) * k)].toFixed(1));
test('one closed line, crooked: a straight triangle where it was meant', () => {
  let good = 0; const N = 1500, D = [];
  for (let i = 0; i < N; i++) { const r = seeded(i + 1), T = meant(r), s = add(EMPTY, one(r, T, 0.07, 10)); if (s.tri) { good++; D.push(match(s.tri, T)); } else assert.ok(s.note); }
  console.log(`one line: straightened ${(good / N).toFixed(3)}, the farthest corner moved ${at(D, 0.5)} · 95%: ${at(D, 0.95)} · most ${at(D, 1)}px`); assert.ok(at(D, 0.95) < 26 && at(D, 1) < 70); assert.ok(good / N > 0.97);
});
test('three separate lines in any order and direction, with gaps and overshoots; nothing before the third', () => {
  let good = 0; const N = 1500, D = [];
  for (let i = 0; i < N; i++) {
    const r = seeded(i + 5000), T = meant(r); let s = EMPTY; const S = [[0, 1], [1, 2], [2, 0]].sort(() => r() - 0.5).map((x) => (r() < 0.5 ? x : [x[1], x[0]]));
    S.forEach(([a, b], k) => { s = add(s, hand(r, near(r, T[a], 8), near(r, T[b], 8), 0.06)); if (k < 2) { assert.equal(s.tri, null, `${i} ${k}`); assert.equal(s.note, null); assert.equal(lineOf(s, [...'ABCD']), TEXT.more); } });
    if (s.tri) { good++; D.push(match(s.tri, T)); }
  }
  console.log(`three lines: straightened ${(good / N).toFixed(3)}, 95%: ${at(D, 0.95)} · most ${at(D, 1)}px`); assert.ok(at(D, 0.95) < 26 && at(D, 1) < 70); assert.ok(good / N > 0.97);
});
test('what is not a triangle is not turned into one', () => {
  const N = 400, count = (f) => { let n = 0; for (let i = 0; i < N; i++) { const s = add(EMPTY, f(seeded(i + 77))); if (s.tri) n++; else assert.ok(isEmpty(s) || s.ink.length); } return n / N; };
  const loop = (r, k) => { const c = [144, 104], R = 50 + r() * 30, a = r() * 7, P = Array.from({ length: k + 1 }, (_, i) => [c[0] + R * Math.cos(a + (i * 2 * Math.PI) / k), c[1] + R * Math.sin(a + (i * 2 * Math.PI) / k)]); return P; };
  const poly = (k) => (r) => { const P = loop(r, k); return P.slice(1).flatMap((p, i) => hand(r, P[i], p, 0.03)); };
  const c = { circle: count((r) => loop(r, 60)), square: count(poly(4)), pentagon: count(poly(5)), corner: count((r) => { const T = meant(r); return [...hand(r, T[0], T[1], 0.05), ...hand(r, T[1], T[2], 0.05)]; }), line: count((r) => { const T = meant(r); return hand(r, T[0], T[1], 0.05); }) };
  console.log('taken for a triangle', JSON.stringify(c)); for (const k of Object.keys(c)) assert.ok(c[k] <= 0.02, `${k} ${c[k]}`);
  const tiny = add(EMPTY, one(seeded(1), [[100, 100], [125, 100], [110, 122]], 0.02, 1)); assert.equal(tiny.tri, null); assert.ok(tiny.over);
  // after a refusal the next line starts a new triangle
  const T = [[60, 40], [40, 170], [230, 160]], again = add(add(EMPTY, loop(seeded(2), 60)), one(seeded(3), T, 0.04, 5)); assert.ok(again.tri && match(again.tri, T) < 20);
});
test('the segment: straight, from a corner to the side opposite it; V moves to its corner; the rest says how', () => {
  let good = 0; const N = 1500;
  for (let i = 0; i < N; i++) {
    const r = seeded(i + 9000), M = meant(r), base = add(add(add(EMPTY, [M[0]]), [M[1]]), [M[2]]); assert.ok(base.tri && match(base.tri, M) < 1e-9);
    const k = Math.floor(r() * 3), t = 0.2 + r() * 0.6, v = M[k], a = M[(k + 1) % 3], b = M[(k + 2) % 3], f = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], L = hand(r, near(r, v, 8), near(r, f, 8), 0.05), s = add(base, r() < 0.5 ? L : L.reverse());
    if (!s.f) { assert.equal(s.note, 'seg'); continue; }
    if (far(s.tri[0], v) < 1e-9) { good++; assert.ok(far(s.f, f) < 40, `${i} ${far(s.f, f)}`); }
    const e = onSide(s.f, s.tri[1], s.tri[2]); assert.ok(e.d < 1e-6 && e.t >= 0.079 && e.t <= 0.921); assert.ok(match(s.tri, M) < 1e-9);
    for (const p of toward(s, 1).flat()) assert.ok(onSide(p, s.tri[0], s.f).d < 1e-6);
    // the letters: apart, on the pad
    const A = lettersAt(s); A.forEach((p, x) => { assert.ok(p[0] >= 5 && p[0] <= PAD.W - 5 && p[1] >= 5 && p[1] <= PAD.H - 5); A.slice(0, x).forEach((q) => assert.ok(far(p, q) > 12, `${i} ${far(p, q)}`)); });
  }
  console.log(`segments ${(good / N).toFixed(3)}`); assert.ok(good / N > 0.95);
  const T = add(add(add(EMPTY, [[60, 40]]), [[40, 170]]), [[230, 160]]); assert.equal(add(T, [[150, 60], [170, 90]]).note, 'seg'); assert.equal(add(T, [[135, 166]]).f[0] > 100, true); assert.equal(add(T, [[41, 168]]).f, null);
});
test('three taps; dots in a row are refused; the texts', () => {
  const two = add(add(EMPTY, [[60, 40]]), [[150, 41]]); assert.equal(two.dots.length, 2); assert.equal(lineOf(two, [...'ABCD']), TEXT.dots); assert.equal(add(two, [[240, 42]]).note, 'small'); assert.equal(add(two, [[240, 42]]).dots.length, 2);
  for (const t of Object.values(TEXT)) lint(t); lint(lineOf(add(two, [[100, 160]]), [...'ABCD']));
});
