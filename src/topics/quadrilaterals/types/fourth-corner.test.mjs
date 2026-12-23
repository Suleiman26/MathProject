// node --test src/topics/quadrilaterals/types/fourth-corner.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, step1, TEXT } from './fourth-corner.js';
import { about, area2, best, boxes, deckRules, deg, free, inside, lint, look, same, share, texts3 } from './g1-testkit.mjs';

const N = 3000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const seen = [...new Map(cards.map((c) => [c.sig, c])).values()], some = seen.filter((_, i) => i % 4 === 0);
const slope = (p, q) => [q[0] - p[0], q[1] - p[1]], para = (u, v) => u[0] * v[1] - u[1] * v[0] === 0;
const cross2 = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); };

test('every crossing of the paper: only the true fourth corner passes, every message is true', () => {
  const n = { note: 0, order: 0, cut: 0, one: 0, walk: 0 };
  for (const it of some) {
    const { A, B, C } = it, p = step1(it); let ok = 0;
    for (const D of free(p.given)) {
      const r = p.check([D]), line = [[A, B], [B, C], [A, C]].some(([x, y]) => area2(x, y, D) === 0);
      const right = !line && para(slope(A, B), slope(D, C)) && para(slope(B, C), slope(A, D));
      assert.equal(!!r.ok, right, `${it.sig} ${D}`); if (right) { ok++; assert.ok(same(D, it.D)); continue; }
      const t = r.note || r.msg, m = inside(t); lint(t); assert.equal(!!r.note, line);
      if (line) { n.note++; const P = { A, B, C }; assert.equal(area2(P[m[1][0]], P[m[1][1]], D), 0); continue; }
      assert.ok(same(r.bad.p, D));
      const ab = cross2(A, B, C, D), bc = cross2(B, C, D, A), q = [slope(A, B), slope(D, C)], w = [slope(B, C), slope(A, D)];
      if (/בסדר אחר/.test(t)) { n.order++; assert.ok(ab || bc); assert.ok([[A, B, D, C], [A, C, B, D]].some(([a, b, c, d]) => b[0] - a[0] === c[0] - d[0] && b[1] - a[1] === c[1] - d[1])); }
      else if (/חותכות/.test(t)) { n.cut++; assert.ok(m[0] === 'AB' ? ab : bc); }
      else if (/^רק/.test(t)) { n.one++; assert.ok(!ab && !bc); assert.equal(para(...q), m[0] === 'AB'); assert.equal(para(...w), m[0] === 'AD'); }
      else { n.walk++; assert.ok(!ab && !bc && !para(...q) && !para(...w)); const [dx, dy] = slope(A, D), txt = t.split(', ומ-')[0];
        assert.equal(/ימינה/.test(txt), dx > 0); assert.equal(/שמאלה/.test(txt), dx < 0); assert.equal(/למעלה/.test(txt), dy > 0); assert.equal(/למטה/.test(txt), dy < 0);
        assert.deepEqual(m.filter((x) => /^\d+$/.test(x)).map(Number), [dx, dy].filter(Boolean).map(Math.abs)); }
    }
    assert.equal(ok, 1, it.sig);
  }
  console.log(`${some.length} cards × 96 places`, JSON.stringify(n));
});
test('step 2: the angles follow from the drawing; every wrong number gets a true message', () => {
  let n = 0;
  for (const it of some) {
    const b = Math.round(deg(it.B, it.A, it.C)), d = Math.round(deg(it.D, it.A, it.C)), a = Math.round(deg(it.A, it.B, it.D));
    assert.ok(b === d && a === 180 - b); assert.ok(it.ask2.includes(`[[∢B ≈ ${b}°]]`)); assert.ok(Math.abs(b - 90) >= 7); assert.ok(Math.abs(deg(it.B, it.A, it.C) - b) > 1e-6, 'an exact angle with ≈');
    lint(it.ask2); lint(it.solved2);
    n += boxes(it.check2, [d, a], [a, d, 0, 90, 180, 200, b + 1, 360 - b], (i, v, t) => (/נגדיות, לא סמוכות/.test(t) ? i === 0 && v === a : /סמוכות, לא נגדיות/.test(t) ? i === 1 && v === b : /גדולה מ/.test(t) ? v <= 0 || v >= 180 : i === 0 ? /מול \[\[∢B/.test(t) : /סמוכות במקבילית/.test(t)));
  }
  console.log(`${n} wrong numbers`);
});
test('pictures and texts', () => {
  let lost = 0, all = 0;
  for (const it of seen) { const p = step1(it); texts3(p); look(p.given, [], it.sig); for (const k of [0, 1, 2]) assert.equal(look([...p.given, ...step1(it, k).after()], [it.D], it.sig), 0); }
  for (const it of some.slice(0, 250)) for (const D of free(it && step1(it).given)) { all++; lost += look([...step1(it).given, ...step1(it).own([D])], [D], `${it.sig} own ${D}`); }
  lint(TEXT.lesson); console.log(`the student's letter has no place in ${lost} of ${all} drawings`); assert.ok(lost / all < 0.02);
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 1000); assert.equal(cards[0].sig, '1,3-4,1-8,4'); assert.ok(cards[0].step1 === undefined && step1(cards[0]).solved.includes('[[4]] ימינה ו-[[3]] למעלה'));
  about(share(cards, (c) => c.kind === 'flat'), 0.2);
  console.log(`different ${n}; the best single place ${best(cards.map((c) => c.D), N)}%; the angle at B is acute ${share(cards, (c) => c.b < 90).toFixed(2)}; most common ∢B ${best(cards.map((c) => c.b), N)}%`);
});
