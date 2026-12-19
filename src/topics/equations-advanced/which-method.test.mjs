// qtypes ea-2-3-a "באיזו שיטה מפרקים?": node --test src/topics/equations-advanced/which-method.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd } from './more-kit.js';
import { makeDeck, wrong, why, OPTS } from './which-method.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
/** the expression's coefficients [a, b, c] of ax² + bx + c, read from the SHOWN text */
const coefs = (s) => { const f = fx(s), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2; return [a, b, c]; };
/** the right class by brute force, independent of the pools */
function truth(s) {
  const [a, b, c] = coefs(s);
  const g = [a, b, c].filter((v) => v).reduce(gcd);
  if (g > 1 || c === 0) return 'cf';                                  // a common number, or x in every term
  if (a === 0) return 'none';                                         // px + q, gcd 1
  for (let p = -40; p <= 40; p++) for (let q = -200; q <= 200; q++) { // (ux + p)(vx + q) with u·v = a
    if (!p || !q) continue;
    for (let u = 1; u <= a; u++) if (a % u === 0) { const v = a / u; if (u * q + v * p === b && p * q === c) return a === 1 ? 'tri' : 'split'; }
  }
  return 'none';
}

test('6000 cards: every expression has exactly the class its pool says (brute force), no two alike on a card', () => {
  for (const cd of cards(51, 6000)) {
    assert.equal(new Set(cd.items.map((e) => e.expr)).size, 3);
    for (const e of cd.items) {
      assert.equal(truth(e.expr), e.cls, `${e.pool} ${e.expr}`);
      const ds = /^(\d*)x\^2 - (\d+)$/.exec(e.expr);
      if (ds) { const a = Number(ds[1] || 1), c = Number(ds[2]), g = gcd(a, c), sq = (v) => Number.isInteger(Math.sqrt(v)); assert.ok(!(sq(a / g) && sq(c / g)), `no difference of squares: ${e.expr}`); }
      if (e.cls === 'cf') { const [a, b, c] = coefs(e.expr); assert.ok(same3(e.expr, e.f), e.f); assert.ok(!(a && c === 0) || /x\(/.test(e.f)); }
      if (e.cls === 'tri') assert.ok(same3(e.expr, e.f));
    }
  }
});
const same3 = (a, b) => [-3, -1, 2, 5].every((x) => fx(a)(x) + 0 === fx(b)(x) + 0);

test('no surface rule wins far above chance; step 3 is not found by elimination', () => {
  const cs = cards(52, 20000); const all = cs.flatMap((c) => c.items);
  const rate = (f, cls) => { const s = all.filter(f); return s.filter((e) => e.cls === cls).length / s.length; };
  const r = {
    blindNone: rate(() => true, 'none'),
    lead2cf: rate((e) => e.lead >= 2, 'cf'),
    sqPlusNum: rate((e) => e.terms === 2 && e.lead > 0 && !/x(?!\^)/.test(e.expr.replace(/x\^2/, '')), 'none'),
    three: Math.max(...['cf', 'tri', 'none'].map((k) => rate((e) => e.terms === 3, k))),
    monic3tri: rate((e) => e.terms === 3 && e.lead === 1, 'tri'),
    twoTerms: Math.max(...['cf', 'none'].map((k) => rate((e) => e.terms === 2, k))),
    linear: Math.max(...['cf', 'none'].map((k) => rate((e) => e.lead === 0, k))),
    sqMinusCf: rate((e) => /^\d*x\^2 - \d+$/.test(e.expr), 'cf'),       // "ax² − number" → גורם משותף (Fable 2026-12-19)
    sqPlusNone: rate((e) => /^\d*x\^2 \+ \d+$/.test(e.expr), 'none'),  // "ax² + number" → לא מתפרק
    bigFreeTri: rate((e) => e.lead === 1 && e.terms === 3 && Math.abs(coefs(e.expr)[2]) > 30, 'tri'),
    bigXTri: rate((e) => e.lead === 1 && e.terms === 3 && Math.abs(coefs(e.expr)[1]) > 12, 'tri'),
  };
  let diff = 0, hit = 0;
  for (const c of cs) {
    const [a, b, d] = c.items.map((e) => e.cls);
    if (a === b) continue; diff += 1;
    if (d === ['cf', 'tri', 'none'].find((k) => k !== a && k !== b)) hit += 1;
  }
  r.elim = hit / diff;
  console.log('ea-2-3-a:', Object.entries(r).map(([k, v]) => `${k} ${(v * 100).toFixed(1)}%`).join(', '));
  assert.ok(r.blindNone <= 0.5 && r.lead2cf <= 0.6 && r.sqPlusNum <= 0.6 && r.three <= 0.6 && r.monic3tri <= 0.6 && r.twoTerms <= 0.6 && r.linear <= 0.6, JSON.stringify(r));
  assert.ok(r.sqMinusCf <= 0.6 && r.sqPlusNone <= 0.6, `sign rules (measured 48.9% / 58.8%) ${r.sqMinusCf} / ${r.sqPlusNone}`);
  assert.ok(r.bigFreeTri <= 0.6 && r.bigXTri <= 0.6, `number size (measured 49.5% / 48.7%) ${r.bigFreeTri} / ${r.bigXTri}`);
  assert.ok(r.elim <= 0.45, `elimination ${r.elim}`);
});
test('every wrong-tap message and every why is true for its expression', () => {
  const seen = new Set();
  for (const cd of cards(53, 3000)) for (const e of cd.items) {
    for (const o of OPTS) {
      const t = o.key === e.cls ? why(e) : wrong(e, o.key);
      assert.ok(clean(t)); assert.doesNotMatch(t, /\]\]\./); seen.add(`${e.pool}-${o.key}`);
      for (const [, l, rr] of t.matchAll(/\[\[([^\]]*) = ([^\]]*)\]\]/g)) assert.ok(same3(l, rr), t);
      const [a, b, c] = coefs(e.expr);
      const nd = /ל-\[\[(\d+)\]\](?:, \[\[(\d+)\]\])? ו?ל?-\[\[(\d+)\]\] אין מחלק משותף/.exec(t);
      if (nd) { const ns = nd.slice(1).filter(Boolean).map(Number); assert.deepEqual(ns.sort(), [a, b, c].filter((v) => v).map(Math.abs).sort(), t); assert.equal(ns.reduce(gcd), 1); }
      const pr = /המכפלה שלהם \[\[(-?\d+)\]\] והסכום שלהם \[\[(-?\d+)\]\]/.exec(t);
      if (pr) { assert.equal(a, 1); assert.equal(Number(pr[1]), c); assert.equal(Number(pr[2]), b); for (let p = -40; p <= 40; p++) if (p && c % p === 0) assert.notEqual(p + c / p, b); }
      if (/המקדם של \[\[x\^2\]\] הוא \[\[1\]\]/.test(t)) { assert.equal(a, 1); assert.notEqual(c, 0); }
      if (/שלושה איברים, וכאן יש שניים/.test(t)) assert.equal([a, b, c].filter((v) => v).length, 2);
      if (/לכל האיברים יש גורם משותף/.test(t)) assert.notEqual(e.cls, 'none');
    }
  }
  assert.ok(seen.size >= 28, seen.size);
});
test('Sulaiman\'s card is dealt among the first 8', () => {
  for (let seed = 1; seed < 100; seed++) assert.ok(cards(seed, 8).some((c) => c.items.map((e) => e.expr).join('|') === '5x^2 + 15x|x^2 + 7x + 10|x^2 + x + 4'));
});
