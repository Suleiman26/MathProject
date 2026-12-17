/* node --test src/topics/powers-roots/cross-zero.test.mjs
   "חוצים את האפס" (qtypes pr-2-6-f): every value exact (independent reader ./pow-eval.mjs), the typed reader,
   every message for every card, the deck balance (target uniform: "always −4" and "always g" ≈ 1/3). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { BASES, NMIN, NMAX, val, pw, row, fmt, readVal, makeDeck, check1, check2, ask1, ask2, lesson, TEXT } from './cross-zero.js';

const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const chainOk = (m) => { const p = m.split('=').map((s) => evaluate(s, {})); return p.every((v) => eqQ(v, p[0])); };
const noStop = (t) => assert.ok(!/\]\]\./.test(t), `full stop after math: ${t}`);
const q = (s) => evaluate(s, {});

test('values: b^n exact and every row a true equality', () => {
  for (const b of BASES) for (let n = NMIN; n <= NMAX; n++) {
    assert.ok(eqQ(val(b, n), q(pw(b, n))), `${b} ${n}`);
    assert.ok(chainOk(row(b, n)), row(b, n));
    if (n < NMAX) assert.ok(eqQ(q(`${fmt(val(b, n + 1))} ÷ ${b}`), val(b, n)), 'each step divides by b');
  }
});

test('reader: fractions, decimals, colon, signs; rejects junk', () => {
  const ok = { '1/8': '{1|8}', '2/16': '{1|8}', '0.125': '{1|8}', '.125': '{1|8}', '1:8': '{1|8}', '-1/8': '-{1|8}', '8': '8', ' 1 / 8 ': '{1|8}', '0,5': '{1|2}' };
  for (const [s, w] of Object.entries(ok)) assert.ok(eqQ(readVal(s).q, q(w)), s);
  for (const s of ['1/0', 'a', '1/', '/8', '1..2', '--1']) assert.ok(readVal(s).bad, s);
  assert.equal(readVal('  '), '');
});

test('step 1: right exactly on b^g; every trap message true and clean', () => {
  const tries = ['1/2', '1/4', '1/8', '1/16', '1/6', '1/9', '1/27', '8', '-1/8', '-8', '0.125', '0.5', '3', '1/3', '1/12', '1/100', '1/1000', '0.001', '1/10000', '1/64', '1/25', '1/125', '1/15', '1/20', '1/30', '0'];
  const traps = new Set();
  for (const b of BASES) for (const g of [-2, -3]) {
    const c = { b, g, t: -4 };
    cleanText(assert, ask1(c)); noStop(ask1(c));
    for (const m of maths(ask1(c))) if (m.includes('=')) assert.ok(chainOk(m), m);
    for (const s of [...tries, fmt(val(b, g)).replace(/[{}]/g, '').replace('|', '/')]) {
      const r = check1(c, s);
      assert.equal(!!r.ok, eqQ(readVal(s).q, val(b, g)), `${b} ${g} ${s}`);
      cleanText(assert, r.msg); noStop(r.msg);
      for (const m of maths(r.msg)) if (m.includes('=')) assert.ok(chainOk(m), m);
      if (r.trap) traps.add(r.trap);
      if (r.trap === 'flip') assert.ok(eqQ(readVal(s).q, val(b, -g)));
      if (r.trap === 'early') assert.ok(eqQ(readVal(s).q, val(b, g + 1)));
      if (r.trap === 'late') assert.ok(eqQ(readVal(s).q, val(b, g - 1)));
    }
  }
  assert.deepEqual([...traps].sort(), ['early', 'flip', 'late', 'neg', 'other', 'times']);
  assert.ok(check1({ b: 2, g: -3 }, '').empty);
  assert.ok(check1({ b: 2, g: -3 }, 'x').note);
});

test('step 2: right only at t; direction hints true', () => {
  for (const b of BASES) for (const t of [-2, -3, -4]) {
    const c = { b, g: -2, t };
    cleanText(assert, ask2(c)); noStop(ask2(c));
    cleanText(assert, lesson(c)); noStop(lesson(c));
    for (const m of maths(lesson(c))) if (m.includes('=')) assert.ok(chainOk(m), m);
    for (let n = NMIN; n <= NMAX; n++) {
      const r = check2(c, n);
      assert.equal(!!r.ok, n === t);
      cleanText(assert, r.msg); noStop(r.msg);
      const v = val(b, n), T = val(b, t);
      const big = v.n * T.d > T.n * v.d;
      if (r.trap === 'high') assert.ok(big && n < 0);
      if (r.trap === 'low') assert.ok(!big);
      if (r.trap === 'pos') assert.ok(n >= 0);
    }
  }
});

test('deck: idea first; target uniform over −2…−4; guesses near chance', () => {
  const d = makeDeck(seeded(7), { idea: true });
  assert.deepEqual(d(), { b: 2, g: -3, t: -4 });
  const N = 6000;
  const cnt = { '-2': 0, '-3': 0, '-4': 0 }; let eqG = 0; const bs = {};
  for (let i = 0; i < N; i++) { const c = d(); cnt[c.t]++; if (c.t === c.g) eqG++; bs[c.b] = (bs[c.b] || 0) + 1; assert.ok([-2, -3].includes(c.g)); }
  for (const k of Object.keys(cnt)) assert.ok(Math.abs(cnt[k] / N - 1 / 3) < 0.03, `t=${k} ${cnt[k] / N}`);
  assert.ok(Math.abs(eqG / N - 1 / 3) < 0.03, `always g ${eqG / N}`);
  assert.equal(Object.keys(bs).length, BASES.length);
  console.log(`  pr-2-6-f shortcuts: always −4 ${(cnt['-4'] / N * 100).toFixed(1)}%, always the typed step ${(eqG / N * 100).toFixed(1)}%, blind slider 1/8`);
});

test('texts clean', () => { for (const v of Object.values(TEXT)) if (typeof v === 'string') { cleanText(assert, v); noStop(v); } });
