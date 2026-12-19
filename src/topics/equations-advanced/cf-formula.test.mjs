// qtypes ea-6-1-g "גורם משותף ואז נוסחה" (+ the shared step 1, two-stage.js): node --test src/topics/equations-advanced/cf-formula.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, gcd, NOSIGN } from './more-kit.js';
import { makeDeck, D2_SHARE, check2, msg2, solved2, lesson } from './cf-formula.js';
import { check1, msg1, solved1, POS } from './two-stage.js';
import { fx, ev, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const fill = (parts, letters, vals) => parts.map((p) => (/^[א-ת]$/.test(p) ? String(vals[letters.indexOf(p)]) : p)).join('');
const same = (a, b) => [-3, -1, 2, 5].every((x) => fx(a)(x) === fx(b)(x));

test('4000 cards: every stage multiplies back, the factor is exactly g, shares and the shortcut', () => {
  const cs = cards(31, 4000); let lead = 0, d2 = 0, naive = 0;
  for (const it of cs) {
    assert.ok(same(it.expr, `${it.g}(${it.inner})`), it.expr); assert.ok(same(it.expr, it.final), it.final);
    assert.equal(it.abs.reduce(gcd), it.g, 'the inner part has gcd 1');
    assert.ok(it.g * (it.b ** 2) <= 200);
    assert.ok(same(it.expr, fill(it.tpl1, ['א', 'ב', 'ג'], it.ans1)), fill(it.tpl1, ['א', 'ב', 'ג'], it.ans1));
    assert.ok(same(it.expr, fill(it.tpl2, ['א', 'ב'], it.ans2)), fill(it.tpl2, ['א', 'ב'], it.ans2));
    assert.deepEqual(check1(it, it.ans1.map(String)).ok, it.ans1.map(() => true));
    assert.ok(check2(it, [...it.ans2].reverse().map(String)).ok.every(Boolean) || it.kind === 'D2');
    assert.ok(check2(it, it.ans2.map((v) => String(v).replace('-', '−'))).ok.every(Boolean));
    if (it.ans1[0] === it.abs[0]) lead += 1;                       // "א = the x² coefficient"
    if (it.kind === 'D2') d2 += 1;
    if (check1(it, [String(it.abs[0]), ...it.src.map((k) => String(it.abs[k]))]).ok.every(Boolean)) naive += 1; // copy the expression's numbers
    for (const s of [solved1(it), solved2(it), lesson(it)]) { assert.ok(clean(s)); assert.doesNotMatch(s, /\]\]\./); }
  }
  const N = cs.length;
  assert.ok(Math.abs(d2 / N - D2_SHARE) < 0.03, `D2 ${d2 / N}`);
  assert.ok(lead / N <= 0.72, `"א = x² coefficient" ${lead / N}`);
  assert.equal(naive, 0);
  console.log(`ea-6-1-g: "א = x² coefficient" right on ${(lead / N * 100).toFixed(1)}% (D2 ${(d2 / N * 100).toFixed(1)}%), copy-the-numbers 0%`);
  for (let seed = 1; seed < 100; seed++) assert.ok(cards(seed, 8).some((it) => it.expr === '2x^2 - 18'));
});
test('step 1 messages: true for every number typed', () => {
  const seen = new Set();
  for (const it of cards(32, 800)) {
    for (let v = -30; v <= 30; v++) {
      if (v === it.g) continue;
      const t = msg1(it, 0, v);
      if (v === 0) assert.equal(t, POS);
      else if (v < 0) { seen.add('neg'); assert.match(t, /הגורם חיובי/); }
      else if (/עוד יישאר/.test(t)) { seen.add('small'); assert.ok(it.g % v === 0 && v < it.g); }
      else { seen.add('nodiv'); const [, a, c] = /\[\[(\d+)\]\] לא מחלק את \[\[(\d+)\]\]/.exec(t); assert.equal(Number(a), v); assert.ok(it.abs.includes(Number(c))); assert.notEqual(Number(c) % v, 0); }
    }
    for (let i = 1; i < it.ans1.length; i++) {
      assert.equal(msg1(it, i, -3), NOSIGN);
      const t = msg1(it, i, it.ans1[i] + 1); const k = Number(/\[\[(\d+)\]\]/.exec(t)[1]);
      assert.equal(k / it.g, it.ans1[i], `${t}: its box's number`);
    }
  }
  for (const k of ['neg', 'small', 'nodiv']) assert.ok(seen.has(k), k);
});
test('step 2 messages: true for the numbers typed', () => {
  const seen = new Set();
  for (const it of cards(33, 1500)) {
    if (it.kind === 'D') {
      for (let p = -12; p <= 12; p++) for (const q of [p, -p, 3, -7]) {
        if ((p === it.b && q === -it.b) || (p === -it.b && q === it.b)) continue;
        const t = msg2(it, 0, p, [p, q]); assert.ok(clean(t));
        const e = /\[\[(\(x[^\]]*) = (x\^2 - \d+)\]\]/.exec(t);
        if (e) { seen.add('pm'); assert.ok(same(e[1], e[2])); assert.ok(!same(e[2], it.inner)); }
        else if (/כפלו בחזרה/.test(t)) { seen.add('back'); assert.ok(!same(/\[\[([^\]]*)\]\]/.exec(t)[1], it.inner)); }
        else { seen.add('twice'); assert.ok(p === q); }
      }
    } else if (it.kind === 'D2') {
      for (let v = 1; v <= 12; v++) for (let i = 0; i < 2; i++) {
        if (v === it.ans2[i]) continue;
        const t = msg2(it, i, v, []); const [, l, r] = /\[\[([^\]]*) = ([^\]]*)\]\]/.exec(t); assert.equal(ev(l, 3) + 0, ev(r, 3) + 0); seen.add('d2');
        assert.notEqual(ev(r, 3), ev(/ולא \[\[([^\]]*)\]\]/.exec(t)[1], 3));
      }
    } else {
      for (let v = -12; v <= 12; v++) {
        if (v === it.ans2[0]) continue;
        const t = msg2(it, 0, v, []);
        if (v === 0) continue;
        const e = /\[\[(\([^\]]*\)\^2)\]\] נותן באמצע \[\[(-?\d*x)\]\], לא \[\[(-?\d*x)\]\]/.exec(t);
        if (e) { seen.add('mid'); const mid = (fx(e[1])(1) - fx(e[1])(-1)) / 2; assert.equal(fx(e[2])(1) + 0, mid + 0); assert.notEqual(fx(e[3])(1) + 0, mid + 0); }
        else { seen.add('sign'); assert.equal(v, -it.ans2[0]); assert.match(t, it.σ < 0 ? /שלילי/ : /חיובי/); }
      }
    }
  }
  for (const k of ['pm', 'back', 'twice', 'd2', 'mid', 'sign']) assert.ok(seen.has(k), k);
});
