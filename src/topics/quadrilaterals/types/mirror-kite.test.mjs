// node --test src/topics/quadrilaterals/types/mirror-kite.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, step1, TEXT, SHAPES } from './mirror-kite.js';
import { about, area2, best, boxes, deckRules, deg, free, inside, len, lint, look, same, share, texts3 } from './g1-testkit.mjs';

const N = 4000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const seen = [...new Map(cards.map((c) => [c.sig, c])).values()], near = (a, b) => Math.abs(a - b) < 1e-9;
const sgn = (a, b, p) => Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), far = (a, b, p) => area2(a, b, p) / len(a, b);

test('every card, every crossing: only the mirror image passes, every message is true', () => {
  const n = { note: 0, side: 0, level: 0, far: 0 };
  for (const it of seen) {
    const { T, R, B } = it, p = step1(it); let ok = 0;
    for (const L of free(p.given)) {
      const r = p.check([L]), line = area2(T, B, L) === 0, right = !line && near(len(T, L), len(T, R)) && near(len(B, L), len(B, R));
      assert.equal(!!r.ok, right, `${it.sig} ${L}`); if (right) { ok++; assert.ok(same(L, it.L)); continue; }
      const t = r.note || r.msg; lint(t); assert.equal(!!r.note, line); if (line) { n.note++; continue; }
      const one = sgn(T, B, L) === sgn(T, B, R), flat = T[0] === B[0] ? L[1] === R[1] : L[0] === R[0];
      if (/באותו צד/.test(t)) { n.side++; assert.ok(one); }
      else if (/בזווית ישרה/.test(t)) { n.level++; assert.ok(!one && !flat); assert.equal(/באותו גובה/.test(t), T[0] === B[0]); }
      else { n.far++; assert.ok(!one && flat); const v = /משבצת אחת/.test(t) ? [1] : inside(t).filter((x) => /^\d+$/.test(x)).map(Number); assert.deepEqual(v, [far(T, B, L)]); assert.notEqual(v[0], far(T, B, R)); assert.ok(!inside(t).includes(String(far(T, B, R))), 'the place is given away'); }
    }
    assert.equal(ok, 1);
  }
  console.log(`${seen.length} cards`, JSON.stringify(n));
});
test('step 2: the rounded angles are those of the drawing (∢B within one degree), the sum is 360, every wrong number gets a true message', () => {
  let n = 0;
  for (const it of seen) {
    const { T, R, B, L } = it, a = { T: deg(T, R, L), R: deg(R, T, B), B: deg(B, R, L) }, r = Math.round(a.R), t = Math.round(a.T), b = 360 - 2 * r - t;
    assert.ok(it.r === r && it.t === t && it.b === b && Math.abs(b - a.B) <= 1 + 1e-9); assert.ok(Math.abs(b - 90) >= 6 && new Set([r, t, b]).size === 3);
    for (const [k, v, x] of [['R', r, a.R], ['T', t, a.T]]) { assert.ok(it.ask2.includes(`[[∢${k} ${near(v, x) ? '=' : '≈'} ${v}°]]`), it.ask2); assert.ok(near(x, 90) || Math.abs(x - 90) >= 7); }
    lint(it.ask2); lint(it.solved2); assert.equal(it.line, `${t} + ${r} + ${b} + ${r} = 360`);
    const pairs = [2 * r, r + t, r + b, t + b];
    n += boxes(it.check2, [r, b], [t, r, b, 360 - r - t, 180 - t, 180 - r, 0, 180, 270, 10, b + 1], (i, v, m) => (/גדולה מ/.test(m) ? v <= 0 || v >= 180 : /זו הזווית \[\[∢T/.test(m) ? v === t : /זו הזווית \[\[∢B/.test(m) ? v === b : /^\[\[∢L\]\] היא השיקוף של \[\[∢R/.test(m) ? i === 0
      : /לא שווה ל-\[\[∢T/.test(m) ? i === 1 && v === t && b !== t : /החסרתם/.test(m) ? v === 360 - r - t : /לא משלימות/.test(m) ? !pairs.includes(180) : i === 1 && /סכום ארבע/.test(m)));
  }
  console.log(`${n} wrong numbers`);
});
test('pictures and texts', () => {
  let lost = 0, all = 0;
  for (const it of seen) { const p = step1(it); texts3(p); look(p.given, [], it.sig); for (const k of [0, 1, 2]) assert.equal(look([...p.given, ...step1(it, k).after()], [it.L], it.sig), 0); }
  for (const it of seen.filter((_, i) => i % 5 === 0)) for (const L of free(step1(it).given)) { all++; lost += look([...step1(it).given, ...step1(it).own([L])], [L], `${it.sig} own ${L}`); }
  lint(TEXT.lesson); console.log(`the student's letter has no place in ${lost} of ${all} drawings`); assert.ok(lost / all < 0.05);
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 400), f = cards[0]; assert.ok(f.stand && far(f.T, f.B, f.R) === 3 && f.R[0] > f.T[0]); about(share(cards, (c) => c.stand), 0.5);
  console.log(`different ${n}, shapes ${SHAPES.length}; the best single place ${best(cards.map((c) => c.L), N)}%; most common ∢R ${best(cards.map((c) => c.r), N)}%, ∢B ${best(cards.map((c) => c.b), N)}%`);
});
