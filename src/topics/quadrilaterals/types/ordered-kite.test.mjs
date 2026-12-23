// node --test src/topics/quadrilaterals/types/ordered-kite.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, step1, step2, card, said, quadOf, KITES, MORE, TIMES, TEXT } from './ordered-kite.js';
import { SPOTS } from './g1-kit.js';
import { about, area2, boxes, deckRules, inside, len, lint, look, share, texts3 } from './g1-testkit.mjs';

const N = 3000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const r = seeded(11), rnd = (n) => Math.floor(r() * n), near = (a, b) => Math.abs(a - b) < 1e-9;
/** my own reading of four points: every order that gives a quadrilateral which does not cut itself → { kite, rhomb, area, sides } of each */
const sg = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), cut = (a, b, c, d) => sg(a, b, c) * sg(a, b, d) < 0 && sg(c, d, a) * sg(c, d, b) < 0;
function read(p) {
  const tri = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]; if (tri.some(([a, b, c]) => area2(p[a], p[b], p[c]) === 0)) return null;
  return [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3]].map((o) => o.map((i) => p[i])).filter(([a, b, c, d]) => !cut(a, b, c, d) && !cut(b, c, d, a)).map((q) => {
    const s = q.map((x, i) => len(x, q[(i + 1) % 4])), d = [len(q[0], q[2]), len(q[1], q[3])].sort((a, b) => a - b);
    return { s, d, kite: (near(s[0], s[1]) && near(s[2], s[3])) || (near(s[1], s[2]) && near(s[3], s[0])), rhomb: s.every((x) => near(x, s[0])), area: Math.abs(q.reduce((t, x, i) => { const y = q[(i + 1) % 4]; return t + x[0] * y[1] - x[1] * y[0]; }, 0)) / 2 };
  });
}
/** kites of every kind on the paper: any two points as the axis, any other point and its mirror image; the points in a mixed order */
const kites = []; while (kites.length < 60000) {
  const [T, B, X] = [0, 0, 0].map(() => SPOTS[rnd(99)]), d = [B[0] - T[0], B[1] - T[1]], q = d[0] ** 2 + d[1] ** 2; if (!q || area2(T, B, X) === 0) continue;
  const t = ((X[0] - T[0]) * d[0] + (X[1] - T[1]) * d[1]) / q, Y = [0, 1].map((i) => 2 * (T[i] + t * d[i]) - X[i]); if (!Y.every((v) => Math.abs(v - Math.round(v)) < 1e-9)) continue;
  const y = Y.map(Math.round); if (y[0] < 0 || y[0] > 10 || y[1] < 0 || y[1] > 8) continue;
  const p = [T, B, X, y], o = []; while (p.length) o.push(p.splice(rnd(p.length), 1)[0]); kites.push(o);
}
const it0 = card(r, 'x', 'more', 12);

test('60,000 kites of every kind (lying, leaning, with a dent) and 60,000 random sets: judged right, every message true', () => {
  const n = { ok: 0, dent: 0, lean: 0, note: 0, no: 0, rhomb: 0, area: 0 };
  const rand = []; while (rand.length < 60000) { const v = [0, 0, 0, 0].map(() => SPOTS[rnd(99)]); if (new Set(v.map(String)).size === 4) rand.push(v); }
  for (const v of [...kites, ...rand]) {
    const qs = read(v), k = qs && qs.filter((q) => q.kite), area = k && k.length && !k[0].rhomb && r() < 0.5 ? k[0].area : [6, 12, 20][rnd(3)], res = step1({ ...it0, area }).check(v);
    if (!qs) { assert.ok(res.empty && res.note === TEXT.line); n.note++; continue; }
    assert.ok(k.length <= 1 || k.every((q) => near(q.area, k[0].area)), 'two different kites on the same four points');
    const right = k.some((q) => !q.rhomb && near(q.area, area)); assert.equal(!!res.ok, right, JSON.stringify(v));
    if (right) { n.ok++; if (qs.length === 3) n.dent++; if (!k[0].d.every((x) => Number.isInteger(x))) n.lean++; continue; }
    lint(res.msg);
    if (/^כל הצלעות/.test(res.msg)) { n.rhomb++; assert.ok(k[0].rhomb); continue; }
    if (/^זה דלתון, אבל/.test(res.msg)) { n.area++; assert.ok(near(k[0].area, Number(inside(res.msg)[0]))); continue; }
    n.no++; assert.equal(k.length, 0); const s = read(quadOf(v)).find((q) => near(q.area, Math.abs(quadOf(v).reduce((t, x, i, a) => { const y = a[(i + 1) % 4]; return t + x[0] * y[1] - x[1] * y[0]; }, 0)) / 2)).s, e = s.filter((x, i) => near(x, s[(i + 1) % 4])).length;
    if (/נגדיות/.test(res.msg)) assert.ok(near(s[0], s[2]) && near(s[1], s[3])); else if (/אין כאן צלעות/.test(res.msg)) assert.equal(e, 0); else if (/רק זוג אחד/.test(res.msg)) assert.equal(e, 1); else assert.ok(e > 1);
  }
  console.log(JSON.stringify(n)); assert.ok(n.dent > 100 && n.lean > 1000);
});
test('step 2: other diagonals; the product of the diagonals of the kite that was really built', () => {
  let again = 0, other = 0, typed = 0;
  for (const v of kites.slice(0, 20000)) {
    const k = read(v); const q = k && k.find((x) => x.kite && !x.rhomb); if (!q) continue;
    const it = { ...it0, area: q.area, first: v }, p = step2(it), moved = v.map(([x, y]) => [y, x]).filter(([x, y]) => x <= 10 && y <= 8);
    const a = p.check(v); assert.ok(a.msg && /באותם אורכים/.test(a.msg)); lint(a.msg); again++;
    if (moved.length === 4) assert.ok(!p.check(moved).ok);
  }
  for (const s of MORE) { const set = kites.filter((v) => { const k = read(v); return k && k.some((x) => x.kite && !x.rhomb && near(x.area, s)); }).slice(0, 60);
    for (const v of set) for (const w of set) { const p = step2({ ...it0, area: s, first: v }), [a, b] = [v, w].map((z) => read(z).find((x) => x.kite)), same = near(a.d[0], b.d[0]) && near(a.d[1], b.d[1]); assert.equal(!!p.check(w).ok, !same); other++; } }
  for (const s of TIMES) for (const v of kites.filter((x) => { const k = read(x); return k && k.some((y) => y.kite && !y.rhomb && near(y.area, s)); }).slice(0, 25)) {
    const it = card(r, `t${typed}`, 'times', s); it.first = v; const d = read(v).find((x) => x.kite).d; assert.ok(near(d[0] * d[1], 2 * s)); lint(said(quadOf(v)));
    typed += boxes(it.check2, [2 * s], [s, s / 2, 4 * s, d[0], d[1], d[0] + d[1], 0, 1].filter((x) => near(x * 100, Math.round(x * 100))), (i, x, t) => (/^זה השטח/.test(t) ? x === s : /^זה חצי/.test(t) ? x === s / 2 : /הסכום/.test(t) ? near(x, d[0] + d[1]) : /אלכסון אחד/.test(t) ? near(x, d[0]) || near(x, d[1]) : /חלקי/.test(t)));
  }
  console.log(`${again} same kites again, ${other} pairs of kites, ${typed} wrong numbers`);
});
test('every "another kite" area has two kites with whole diagonals of different lengths; the shown ones have whole diagonals', () => {
  const by = {}, whole = (v) => near(v, Math.round(v));      // every axis on the paper and every point beside it, with its mirror image
  for (const T of SPOTS) for (const B of SPOTS) { const d = [B[0] - T[0], B[1] - T[1]], q = d[0] ** 2 + d[1] ** 2; if (!q || !whole(Math.sqrt(q))) continue;
    for (const X of SPOTS) { const k = Math.abs(d[0] * (X[1] - T[1]) - d[1] * (X[0] - T[0])), t = (X[0] - T[0]) * d[0] + (X[1] - T[1]) * d[1]; if (!k || t === 0 || 2 * t === q || t === q) continue;
      const Y = [0, 1].map((i) => 2 * (T[i] + (t / q) * d[i]) - X[i]); if (!Y.every(whole) || Y[0] < -1e-9 || Y[0] > 10 + 1e-9 || Y[1] < -1e-9 || Y[1] > 8 + 1e-9 || !whole(2 * k / Math.sqrt(q))) continue;
      (by[k] ??= new Set()).add([Math.round(Math.sqrt(q)), Math.round(2 * k / Math.sqrt(q))].sort((a, b) => a - b).join('x')); } }
  for (const s of MORE) assert.ok(by[s] && by[s].size >= 2, `area ${s}: ${[...(by[s] || [])]}`);
  for (const c of cards) for (const v of [c.show1, c.show2].filter(Boolean)) assert.ok(read(v).find((x) => x.kite && !x.rhomb).d.every(whole), `${c.sig}: ${JSON.stringify(v)}`);
  for (const c of cards.filter((x) => x.show2)) assert.notEqual(String(read(c.show1).find((x) => x.kite).d), String(read(c.show2).find((x) => x.kite).d));
  console.log([...MORE, 16, 24].map((s) => `${s}: ${[...by[s]].join(' ')}`).join(' | '));
});
test('the shown answers, pictures and texts', () => {
  for (const it of cards.slice(0, 600)) {
    const p = step1(it); texts3(p); assert.ok(p.check(p.answer).ok); look(p.after(p.answer), p.answer, it.sig); lint(it.ask1); lint(it.ask2);
    if (it.kind === 'more') for (const first of [it.show1, it.show2]) { const q = step2({ ...it, first }); texts3(q); assert.ok(q.check(q.answer).ok, `${it.sig}: the shown second kite`); look(q.after(q.answer), q.answer, it.sig); }
  }
  for (const v of kites.slice(0, 4000)) if (quadOf(v)) { look(step1(it0).own(v), v, 'own'); look([...step1(it0).own(v), ...step1(it0).missed(v)], v, 'wrong'); }
  assert.deepEqual(step1(it0).own([[1, 1], [2, 3], [4, 4]]), []); [TEXT.head, TEXT.line, TEXT.lesson].forEach((t) => lint(t));
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 15); assert.equal(cards[0].sig, 'more-12'); about(share(cards, (c) => c.kind === 'more'), 0.5);
  let hit = 0; for (let i = 0; i < 20000; i++) { const v = [0, 0, 0, 0].map(() => SPOTS[rnd(99)]); if (new Set(v.map(String)).size === 4 && step1(cards[i % N]).check(v).ok) hit++; }
  console.log(`different ${n}, kites to show ${KITES.length}; four random points right ${(hit / 200).toFixed(2)}%`);
});
