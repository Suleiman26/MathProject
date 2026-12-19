// qtypes ea-3-1-c "מתי השבר לא מוגדר?": node --test src/topics/equations-advanced/undefined-at.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, KINDS, WEIGHTS, why1, wrong1, msg2, check2, solved2, lesson, OPTS } from './undefined-at.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const mathOf = (s) => [...String(s ?? '').matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
const parts = (frac) => { const m = /^\{(.*)\|(.*)\}$/.exec(frac); return [m[1], m[2]]; };

test('2000 cards: the values are the zeros of the SHOWN denominator (brute force), kinds, shares, Sulaiman\'s card', () => {
  const cs = cards(61, 2000); const k = Object.fromEntries(KINDS.map((x) => [x, 0])); const cnt = [0, 0, 0];
  for (const it of cs) {
    k[it.kind] += 1; cnt[it.count] += 1;
    const [N, Dn] = parts(it.frac);
    const zeros = []; for (let x = -30; x <= 30; x++) if (fx(Dn)(x) === 0) zeros.push(x);
    assert.deepEqual(zeros, it.roots, it.frac);
    // no other real zero (S: x² + c > 0); a first-degree or factored denominator has at most 2
    if (it.kind === 'S') for (let x = -30; x <= 30; x += 0.25) assert.ok(fx(Dn)(x) > 0);
    if (it.kind === 'P') assert.notEqual(it.roots[0], it.roots[1]);
    assert.doesNotMatch(it.frac, /- -|\+ -/);
    // numerator: its zero is a value only on SHARED cards (D, T)
    const nz = -Number(N.replace('x', '').replace(/\s/g, '') || 0);
    assert.equal(fx(N)(nz), 0); assert.equal(it.roots.includes(nz), !!it.shared); if (it.shared) assert.ok(['D', 'T'].includes(it.kind));
    for (const m of mathOf(lesson(it))) if (m.includes(' = ') && !m.startsWith('x =')) { const [l, r] = m.split(' = '); if (r !== '0') assert.ok([-2, 1, 4].every((x) => fx(l)(x) === fx(r)(x)), m); }
    assert.doesNotMatch(lesson(it) + solved2(it) + (why1(it) || ''), /\]\]\.|undefined/);
    if (it.count) { assert.ok(check2(it, it.roots.map(String)).ok.every(Boolean)); assert.ok(check2(it, [...it.roots].reverse().map((v) => `+${v}`)).ok.every(Boolean)); }
  }
  const tot = WEIGHTS.reduce((a, b) => a + b, 0);
  KINDS.forEach((x, i) => assert.ok(Math.abs(k[x] / 2000 - WEIGHTS[i] / tot) < 0.03, `${x} ${k[x]}`));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.frac === '{x + 2|x^2 - 9}'));
  console.log(`  ea-3-1-c answers: none ${(cnt[0] / 20).toFixed(1)}%, one ${(cnt[1] / 20).toFixed(1)}%, two ${(cnt[2] / 20).toFixed(1)}%`);
});

test('shortcuts: "x² → two" ≤ 65%, the numerator\'s zero is never a free value', () => {
  const cs = cards(62, 6000);
  const sq = cs.filter((it) => /x\^2/.test(it.frac.split('|')[1]));
  const two = sq.filter((it) => it.count === 2).length / sq.length;
  assert.ok(two <= 0.65, String(two));
  const lin = cs.filter((it) => !/x\^2/.test(it.frac.split('|')[1]));
  const one = lin.filter((it) => it.count === 1).length / lin.length;
  const blind = Math.max(...[0, 1, 2].map((c) => cs.filter((it) => it.count === c).length)) / cs.length;
  assert.ok(blind < 0.55);
  const numZero = cs.filter((it) => it.count === 1 && !it.shared).length; // a value read off the numerator: right only on SHARED
  console.log(`  ea-3-1-c shortcuts: x² → two ${(two * 100).toFixed(1)}%; no x² → one ${(one * 100).toFixed(1)}% (the rule: first degree; P breaks it); blind best ${(blind * 100).toFixed(1)}%; ${numZero} one-value cards where the numerator's zero is wrong`);
});

test('messages: step 1 never names a value; step 2 messages are true (the substituted value really is not 0)', () => {
  const seen = new Set();
  for (const it of cards(63, 2000)) {
    for (const o of OPTS) {
      if (o.key === it.count) continue;
      const t = wrong1(it, o.key); assert.ok(clean(t)); assert.doesNotMatch(t, /\]\]\./);
      for (const m of mathOf(t).filter((x) => x !== "0")) assert.ok(!it.roots.some((v) => m === String(v) || m === `x = ${v}`), `${t} names a value`);
      seen.add(`${it.kind}-${o.key}-${t.slice(0, 8)}`);
    }
    if (!it.count) continue;
    const [, Dn] = parts(it.frac);
    for (let v = -15; v <= 15; v++) {
      if (it.roots.includes(v)) continue;
      const nums = it.count === 2 ? [v, it.roots[1]] : [v];
      const t = msg2(it, 0, v, nums); assert.ok(clean(t));
      const m = mathOf(t);
      if (/המונה שווה/.test(t)) { assert.equal(v, -it.a); assert.notEqual(fx(Dn)(v), 0); seen.add('num'); }
      else { assert.equal(m[0], `x = ${v}`); assert.equal(Number(m[1]), fx(Dn)(v)); assert.notEqual(fx(Dn)(v), 0); }
    }
    if (it.count === 2) assert.match(check2(it, [String(it.roots[0]), String(it.roots[0])]).msgs[0], /פעמיים/);
    assert.match(msg2(it, 0, 2.5, [2.5]), /הציבו/);
  }
  assert.ok(seen.has('num'));
});
