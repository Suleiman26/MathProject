// qtypes ineq-3-1-a "שני תנאים יחד": node --test src/topics/inequalities/two-together.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, check1, solved1, askS, optsS, wrongS, whyS, wrong4, why4 } from './two-together.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, fx, pieces } from './iq-testkit.mjs';
import { elCount } from '../parabola-practice/types/pp-kit.js';
const cards = cardsOf(makeDeck), N = 3000;

test('3000 cards: one right answer per step by the shown text, messages true, shares, his card', () => {
  const cs = cards(41, N), k = {}, W = { BOTHUP: 2, BOTHDOWN: 2, INTERVAL: 1, EMPTY: 1 }; noRepeat(cs); let first = 0;
  for (const it of cs) {
    k[it.kind] = (k[it.kind] || 0) + 1;
    const T = it.P.map((p) => p.text), F = T.map((t) => sat(t)), all = (x) => F.every((f) => f(x)), want = setOf(all);
    const ends = T.map((t) => { const [l, , c] = t.split(/\s(<=|>=|<|>)\s/), f = fx(l), a = f(1) - f(0); return (Number(c) - f(0)) / a + 0; });
    assert.ok(ends.every((e) => Number.isInteger(e) && Math.abs(e) <= 9) && Math.abs(ends[0] - ends[1]) >= 2, T.join());
    const negs = T.map((t) => fx(t.split(/\s[<>]/)[0])).map((f) => f(1) < f(0)); assert.equal(negs.filter(Boolean).length, 1); first += negs[0] ? 1 : 0;
    assert.ok(check1(it, ends.map(String)).ok.every(Boolean));
    [0, 1].forEach((i) => {
      const w = setOf(F[i]), O = optsS(it, i); assert.deepEqual(O.filter((o) => setOf(sat(o.text)) === w).map((o) => o.key), [it.P[i].rel]);
      clean([whyS(it, i)]); clean([askS(it, i)], 20);
      for (const o of O) if (o.key !== it.P[i].rel) { const t = wrongS(it, i, o.key); clean(t.split('\n')); assert.ok(elCount(t) + 1 <= 40); if (/חילקנו/.test(t)) assert.equal(/מתהפך/.test(t), negs[i]); if (/שוויון:/.test(t)) assert.equal(/גם \[\[/.test(t), F[i](ends[i])); }
      for (const v of [ends[i] + 1, -ends[i], 0, 0.5]) if (v !== ends[i]) {
        const vals = ends.map(String); vals[i] = String(v); const m = check1(it, vals); assert.deepEqual(m.ok, [i !== 0, i !== 1]); clean(m.msgs);
        if (v % 1 === 0) { const p = pieces(m.msgs[0]); assert.equal(fx(p[1])(v) + 0, Number(p[2])); assert.equal(T[i].split(/\s(?:<=|>=|<|>)\s/)[0], p[1]); assert.notEqual(p[2], p[3]); }
      }
    });
    const sets = it.opts4.map((o) => (o.key === 'none' ? '' : setOf(sat(o.text)))); assert.equal(new Set(sets).size, 4);
    assert.deepEqual(it.opts4.filter((o, i) => sets[i] === want).map((o) => o.key), [it.right4]);
    for (const o of it.opts4) if (o.key !== it.right4) {
      const t = wrong4(it, o.key), x = Number(pieces(t)[0]), n = F.filter((f) => f(x)).length, inn = o.key !== 'none' && sat(o.text)(x); clean([t]);
      assert.ok(!ends.includes(x));
      if (/את שני/.test(t)) assert.ok(n === 2 && !inn, t); else if (/רק אי-שוויון אחד/.test(t)) assert.ok(n === 1 && inn, t); else assert.ok(n === 0 && inn, t);
    }
    clean([why4(it), ...it.opts4.map((o) => o.text)]); clean([solved1(it)]);
    const [a, b] = [Math.min(...ends), Math.max(...ends)]; assert.deepEqual(pieces(why4(it)).map(Number).sort((p, q) => p - q), [a, b]);
  }
  for (const q of Object.keys(W)) near(k[q] / N, W[q] / 6, 0.03, q); near(first / N, 0.5, 0.03, 'negative first');
  assert.ok(new Set(cs.map((c) => c.sig)).size > 2000);
  fixedEarly(cards, [(c) => c.sig === '2x - 1 > 3|-x < -5' && c.right4 === '2']); clean([TEXT.ask1, TEXT.ask4]);
  assert.ok(check1(cs[0], ['1', '']).note);
});
test('shortcuts', () => {
  const cs = cards(42, N), big = (it) => (it.P[0].n > it.P[1].n ? '1' : '2'), small = (it) => (big(it) === '1' ? '2' : '1'), L = {
    'the ray of the bigger number': (it) => big(it) === it.right4, 'the ray of the smaller number': (it) => small(it) === it.right4,
    'always the interval': (it) => it.right4 === 'int', 'always the same place': (it) => it.opts4[0].key === it.right4,
    'keep the sign, inequality 1': (it) => !it.P[0].neg, 'keep the sign, inequality 2': (it) => !it.P[1].neg,
  };
  for (const [k, f] of Object.entries(L)) { const v = cs.filter(f).length / N; console.log(`  ineq-3-1-a: ${k} ${pct(v)}`); assert.ok(v <= 0.55, k); }
});
