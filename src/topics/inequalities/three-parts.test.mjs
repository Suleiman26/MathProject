// qtypes ineq-3-1-d "שלושה חלקים": node --test src/topics/inequalities/three-parts.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, parts1, check1, line2, solved1, ask2, check2, solved2, opts3, right3, wrong3, why3, lesson, answer } from './three-parts.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, fx, pieces } from './iq-testkit.mjs';
import { elCount } from '../parabola-practice/types/pp-kit.js';
const cards = cardsOf(makeDeck), N = 3000;

test('3000 cards: one right answer per step by the shown text, messages true, shares, his card', () => {
  const cs = cards(31, N), pairs = {}; noRepeat(cs); let neg = 0;
  for (const it of cs) {
    const [lo, s1, mid, s2, hi] = it.text.split(/\s(<=|<)\s/), f = fx(mid), a = f(1) - f(0), b = f(0);
    const L = Number(lo) - b, R = Number(hi) - b, e = [L / a, R / a].sort((p, q) => p - q), want = setOf(sat(it.text));
    assert.ok(e.every(Number.isInteger) && e[1] - e[0] >= 2 && Math.abs(L) <= 40 && Math.abs(R) <= 40, it.text);
    neg += a < 0 ? 1 : 0; if (a > 0) pairs[s1 + s2] = (pairs[s1 + s2] || 0) + 1; else assert.notEqual(s1, s2);
    assert.ok(check1(it, [String(L), String(R)]).ok.every(Boolean)); assert.ok(check2(it, e.map(String)).ok.every(Boolean));
    assert.equal(setOf(sat(line2(it))), want); assert.equal(setOf(sat(answer(it))), want);
    const O = opts3(it); assert.deepEqual(O.filter((o) => setOf(sat(o.text)) === want).map((o) => o.key), [right3(it)]);
    for (const o of O) if (o.key !== right3(it)) {
      const t = wrong3(it, o.key); clean(t.split('\n')); assert.ok(elCount(t) + 1 <= 40, t);
      for (const ln of t.split('\n')) {
        const p = pieces(ln), n = Number(p[0].split('= ')[1]); assert.equal(Number(p[1]), f(n));
        assert.equal(/גם/.test(ln), sat(it.text)(n)); assert.notEqual(sat(o.text)(n), sat(it.text)(n));
        assert.equal(p[2], Number(lo) === f(n) ? s1 : s2);
      }
    }
    clean([`[[${it.text}]]`, `[[${parts1(it).join('')}]]`.replace(/[אב]/g, '9')], 20); clean([solved1(it), ask2(it), solved2(it), why3(it), lesson(it)]);
    for (const [u, v] of [[Number(lo), R], [Number(lo), Number(hi)], [Number(lo) + b, Number(hi) + b], [L, R + 1], [R, L], [0.5, 1]]) {
      if (u === L && v === R) continue;
      const m = check1(it, [String(u), String(v)]); assert.deepEqual(m.ok, [u === L, v === R]); assert.ok(m.msgs.length); clean(m.msgs); assert.ok(m.msgs.reduce((q, t) => q + elCount(t) + 1, 1) <= 40);
      for (const t of m.msgs) if (/מחשבים/.test(t)) assert.equal(fx(pieces(t)[0])(0), /תיבה א/.test(t) ? L : R);
    }
    for (const [u, v] of [[e[1], e[0]], [-e[1], -e[0]], [L, R], [e[0], e[1] + 1]]) {
      if (u === e[0] && v === e[1]) continue;
      const m = check2(it, [String(u), String(v)]); assert.ok(!m.ok.every(Boolean)); assert.equal(m.msgs.length, 1); clean(m.msgs); assert.ok(elCount(m.msgs[0]) + 1 <= 40);
      if (/התוצאות/.test(m.msgs[0])) assert.deepEqual(pieces(m.msgs[0]).map((p) => fx(p.replace('÷', '/'))(0)).sort((p, q) => p - q), e);
      if (/, לא במספר /.test(m.msgs[0])) assert.ok(a < 0);
    }
  }
  near(neg / N, 1 / 3, 0.03, 'NEG'); for (const p of ['<<', '<<=', '<=<', '<=<=']) near(pairs[p] / (N - neg), 0.25, 0.03, p);
  assert.ok(new Set(cs.map((c) => c.sig)).size > 1500);
  fixedEarly(cards, [(c) => c.text === '-3 < 2x + 1 <= 7']); clean([TEXT.line1, TEXT.signed]);
  assert.ok(check2(cs[0], ['1', '']).note); assert.equal(check2(cs[0], ['', '']).empty, true);
});
test('shortcuts', () => {
  const cs = cards(32, N), key = (it) => `${it.sl ? 'c' : 'o'}${it.sr ? 'c' : 'o'}`;
  const copy = cs.filter((it) => key(it) === right3(it)).length / N, turn = cs.filter((it) => key(it) === [...right3(it)].reverse().join('')).length / N;
  const best = Math.max(...['oo', 'oc', 'co', 'cc'].map((k) => cs.filter((it) => right3(it) === k).length / N));
  console.log(`  ineq-3-1-d: copy the signs in order ${pct(copy)} (right by the maths on every POS card), always swap ${pct(turn)}, one fixed option ${pct(best)}`);
  assert.ok(copy < 0.7); assert.ok(turn < 0.7); assert.ok(best < 0.4);
});
