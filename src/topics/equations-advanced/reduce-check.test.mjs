// qtypes ea-3-1-b "צמצום מותר או אסור?": node --test src/topics/equations-advanced/reduce-check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, KINDS, WEIGHTS, why1, wrong1, opts2, wrong2, why2, lesson } from './reduce-check.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const mathOf = (s) => [...String(s ?? '').matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
const XS = [2, 3, 5, 7, 11];
/** equal at every point of xs where both sides are defined (at least 3 such points) */
const sameAt = (a, b, xs = XS) => {
  const pts = xs.filter((x) => Number.isFinite(fx(a)(x)) && Number.isFinite(fx(b)(x)));
  return pts.length >= 3 && pts.every((x) => Math.abs(fx(a)(x) - fx(b)(x)) < 1e-9);
};

/* polynomial helpers on the SHOWN text: coefficients by sampling (degree ≤ 3, whole coefficients) */
function coefsOf(s) {
  const f = fx(s), c0 = f(0), f1 = f(1), fm = f(-1), f2 = f(2);
  const c2 = (f1 + fm) / 2 - c0, odd = (f1 - fm) / 2, c3 = (f2 - c0 - 4 * c2 - 2 * odd) / 6, c1 = odd - c3;
  return [c3, c2, c1, c0].map((c) => Math.round(c * 1e6) / 1e6);
}
/** does X divide N as polynomials with whole coefficients? */
function divides(N, X) {
  const n = coefsOf(N), x = coefsOf(X);
  while (x.length > 1 && x[0] === 0) x.shift();
  const rem = [...n]; while (rem.length > 1 && rem[0] === 0) rem.shift();
  const q = [];
  while (rem.length >= x.length) {
    const c = rem[0] / x[0];
    if (!Number.isInteger(c)) return false;
    q.push(c); for (let i = 0; i < x.length; i++) rem[i] -= c * x[i];
    rem.shift();
  }
  return rem.every((c) => Math.abs(c) < 1e-9);
}
/** A = N with a non-empty proper subset of its terms divided by the monomial X */
function partDivided(N, X, A) {
  const n = coefsOf(N), terms = n.map((c, i) => [c, 3 - i]).filter(([c]) => c !== 0);
  const xc = coefsOf(X), isX = xc[2] === 1 && xc[3] === 0 && !xc[0] && !xc[1], k = xc[3];
  for (let m = 1; m < (1 << terms.length) - 1; m++) {
    const out = [0, 0, 0, 0];
    terms.forEach(([c, p], i) => { if (m & (1 << i)) { if (isX) out[3 - (p - 1)] += c; else out[3 - p] += c / k; } else out[3 - p] += c; });
    if (out.every((c, i) => Math.abs(c - coefsOf(A)[i]) < 1e-9)) return true;
  }
  return false;
}

test('2000 cards: RIGHT lines are equal, WRONG lines differ, exactly one step-2 statement is true, kinds, Sulaiman\'s cards', () => {
  const cs = cards(71, 2000); const k = Object.fromEntries(KINDS.map((x) => [x, 0]));
  for (const it of cs) {
    k[it.kind] += 1;
    const [L, R] = it.line.split(' = ');
    const dom = XS.filter((x) => fx(L.replace(/^\{(.*)\|(.*)\}$/, '$2'))(x) !== 0);
    assert.ok(dom.length >= 4);
    assert.equal(sameAt(L, R, dom), it.good, it.line);
    assert.doesNotMatch(it.line, /\+ -|- -|\{\d+\|-|\{(\d+)\|\1\}/);
    if (it.kind === 'A2') { const m = /= -?\{(\d+)\|(\d+)\}$/.exec(it.line); if (m) assert.notEqual(m[1], m[2]); assert.doesNotMatch(it.line, /= -?1$/); }
    if (it.good) {
      const [l, r] = mathOf(why1(it))[0].split(' = '); assert.ok(sameAt(l, r), why1(it));
      for (const m of mathOf(lesson(it))) if (m.includes(' = ')) { const [l, r] = m.split(' = '); assert.ok(sameAt(l, r), m); }
      assert.ok(sameAt(mathOf(lesson(it))[1], it.line.split(' = ')[1]));
      continue;
    }
    // step 2: the truth of each statement, decided mechanically from the shown text
    const N = L.replace(/^\{(.*)\|(.*)\}$/, '$1'), X = mathOf(opts2(it)[0].text)[0];
    const tA = !divides(N, X), tC = !tA && sameAt(R, X), tB = !tA && !tC && partDivided(N, X, R);
    assert.equal([tA, tB, tC].filter(Boolean).length, 1, `${it.line} X=${X} ${[tA, tB, tC]}`);
    assert.equal(it.cls, tA ? 'A' : tB ? 'B' : 'C', it.line);
    // the right answer named in wrong2 / why2 / lesson is N ÷ X
    if (it.cls !== 'A') {
      const right = mathOf(why2(it))[0];
      assert.ok(sameAt(`(${N}) / (${X})`, right), `${it.line} → ${right}`);
      for (const m of mathOf(wrong2(it)).concat(mathOf(lesson(it)))) if (m.includes(' = ')) { const [l, r] = m.split(' = '); assert.ok(sameAt(l, r), m); }
    }
    // the substitution of step 1: both values recomputed from the shown text
    const [m0, m1, m2] = mathOf(wrong1(it));
    const x0 = Number(m0.split(' = ')[1]);
    assert.ok(x0 >= 2 && x0 <= 12);
    assert.ok(Math.abs(fx(L)(x0) - fx(m1)(0)) < 1e-9 && Math.abs(fx(R)(x0) - fx(m2)(0)) < 1e-9 && fx(m1)(0) !== fx(m2)(0), wrong1(it));
    assert.doesNotMatch(wrong1(it) + wrong2(it) + why2(it) + lesson(it), /\]\]\.|undefined|NaN/);
  }
  const tot = WEIGHTS.reduce((a, b) => a + b, 0);
  KINDS.forEach((x, i) => assert.ok(Math.abs(k[x] / 2000 - WEIGHTS[i] / tot) < 0.03, `${x} ${k[x]}`));
  for (let seed = 1; seed < 80; seed++) {
    const ls = cards(seed, 8).map((it) => it.line);
    assert.ok(ls.includes('{x^2 + 3x|x} = x^2 + 3') && ls.includes('{x + 6|6} = x + 1'), ls.join(' ; '));
  }
});

test('shortcuts measured (target ≤ 65%)', () => {
  const cs = cards(72, 8000);
  const rate = (list, pred) => list.filter(pred).length / list.length;
  const den = (it) => it.line.split(' = ')[0].replace(/^\{(.*)\|(.*)\}$/, '$2');
  const ans = (it) => it.line.split(' = ')[1];
  const res = {
    blindRight: rate(cs, (it) => it.good),
    numDenWrong: rate(cs.filter((it) => /^\d+$/.test(den(it))), (it) => !it.good),
    x2Wrong: rate(cs.filter((it) => /x\^2/.test(ans(it))), (it) => !it.good),
    ansIsDenWrong: rate(cs.filter((it) => ans(it) === den(it)), (it) => !it.good),
    ansNumberWrong: rate(cs.filter((it) => !/x/.test(ans(it))), (it) => !it.good),
  };
  const bad = cs.filter((it) => !it.good);
  const pos = { A: rate(bad, (it) => it.cls === 'A'), B: rate(bad, (it) => it.cls === 'B'), C: rate(bad, (it) => it.cls === 'C') };
  for (const [n, v] of Object.entries(res)) assert.ok(Math.max(v, 1 - v) <= 0.65, `${n} ${v}`);
  assert.ok(Math.max(...Object.values(pos)) <= 0.5);
  console.log(`  ea-3-1-b shortcuts: ${Object.entries(res).map(([n, v]) => `${n} ${(Math.max(v, 1 - v) * 100).toFixed(1)}%`).join(', ')}; step 2 by position A ${(pos.A * 100).toFixed(0)}% B ${(pos.B * 100).toFixed(0)}% C ${(pos.C * 100).toFixed(0)}%`);
});

test('messages are clean; a wrong tap never names the reason before step 2', () => {
  for (const it of cards(73, 1500)) {
    for (const t of [wrong1(it), why1(it) || '', wrong2(it), why2(it), lesson(it), ...opts2(it).map((o) => o.text)]) assert.ok(clean(t), t);
    if (!it.good) assert.doesNotMatch(wrong1(it), /מחובר|גורם/);
  }
});
