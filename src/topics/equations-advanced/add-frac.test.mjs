// qtypes ea-3-1-a "חיבור וחיסור שברים" (built, NOT live until Sulaiman confirms): node --test src/topics/equations-advanced/add-frac.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, why1, wrong1, msg2, check2, patterns, parts2, intro2, solved2, lesson } from './add-frac.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const mathOf = (s) => [...String(s ?? '').matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
const XS = [2, 3, 7, 11, 13];
const same = (a, b) => { const pts = XS.filter((x) => Number.isFinite(fx(a)(x)) && Number.isFinite(fx(b)(x))); return pts.length >= 3 && pts.every((x) => Math.abs(fx(a)(x) - fx(b)(x)) < 1e-9); };
/** p divides q as polynomials (q / p is a polynomial): q/p sampled is a polynomial of degree ≤ 2 with whole coefficients */
function divides(q, p) {
  const f = (x) => fx(q)(x) / fx(p)(x), xs = [17, 19, 23, 29];
  const v = xs.map(f); if (!v.every(Number.isFinite)) return false;
  // fit c2 x² + c1 x + c0 through the first 3, check the 4th
  const [x0, x1, x2] = xs, [y0, y1, y2] = v;
  const c2 = ((y2 - y1) / (x2 - x1) - (y1 - y0) / (x1 - x0)) / (x2 - x0), c1 = (y1 - y0) / (x1 - x0) - c2 * (x0 + x1), c0 = y0 - c1 * x0 - c2 * x0 * x0;
  const ok = (c) => Math.abs(c - Math.round(c)) < 1e-6;
  return ok(c2) && ok(c1) && ok(c0) && Math.abs(c2 * 29 * 29 + c1 * 29 + c0 - v[3]) < 1e-6;
}

test('2000 cards: numerator / LCD equals the shown sum, the 3 options differ, the LCD is the simplest, Sulaiman\'s card', () => {
  const cs = cards(81, 2000); const k = { K1: 0, K2: 0, K3: 0, K4: 0 }; const pos = [0, 0, 0];
  const right = { prod: 0, one: 0, n: 0 };
  for (const it of cs) {
    k[it.kind] += 1;
    const lcd = mathOf(it.opts.find((o) => o.key === 'lcd').text)[0];
    const numer = parts2(it).map((s) => (s === 'א' ? `(${it.ans[0]})` : s === 'ב' ? `(${it.ans[1]})` : s)).join('');
    assert.ok(same(it.q, `{${numer}|${lcd}}`), `${it.q} ≠ {${numer}|${lcd}}`);
    assert.ok(it.ans.every((v) => v !== 0));
    const [d1, d2] = [...it.q.matchAll(/\{\d+\|([^}]*)\}/g)].map((m) => m[1]);
    assert.ok(divides(lcd, d1) && divides(lcd, d2), it.q);
    const vals = it.opts.map((o) => mathOf(o.text)[0]);
    assert.equal(new Set(vals.map((v) => [2, 3, 5].map((x) => fx(v)(x)).join())).size, 3, vals.join(' | '));
    for (const o of it.opts) {
      const v = mathOf(o.text)[0];
      if (o.key === 'sum') assert.ok(same(v, `${d1} + ${d2}`));
      if (o.key === 'prod') assert.ok(same(v, `(${d1})(${d2})`));
      if (o.key === 'one') assert.ok(v === d1 || v === d2);
      if (o.key !== 'lcd') assert.ok(!(divides(v, d1) && divides(v, d2) && !divides(v, lcd)) || o.key === 'prod', `${v} is a smaller common denominator`);
    }
    pos[it.opts.findIndex((o) => o.key === 'lcd')] += 1;
    right.n += 1; if (it.kind === 'K1' || it.kind === 'K2') right.prod += 1; else right.one += 1;
    // K1 / K2 results never reduce: the numerator has no zero in common with the LCD
    if (it.kind === 'K1' || it.kind === 'K2') for (const d of [d1, d2]) { const z = -Number(d.replace('x', '').replace(/\s/g, '') || 0); assert.notEqual(fx(numer)(z), 0); }
    for (const p of mathOf(lesson(it))) void p;
    const ps = mathOf(lesson(it));
    for (let i = 0; i < ps.length; i++) assert.ok(same(it.q, ps[i]), lesson(it));
    const [sl, sr] = mathOf(solved2(it))[0].split(' = '); assert.ok(same(sl, sr));
    assert.doesNotMatch(lesson(it) + solved2(it) + it.q, /\+ -|- -|\]\]\./);
    assert.ok(check2(it, it.ans.map(String)).ok.every(Boolean) && check2(it, it.ans.map((v) => `+${v}`)).ok.every(Boolean));
  }
  assert.ok(Math.abs(k.K1 / 2000 - 4 / 11) < 0.03 && Math.abs(k.K4 / 2000 - 2 / 11) < 0.03, JSON.stringify(k));
  assert.ok(Math.max(...pos) / 2000 <= 0.4, String(pos));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.q === '{3|x} + {2|x + 1}'));
  console.log(`  ea-3-1-a step 1: "the product" right ${(right.prod / right.n * 100).toFixed(1)}%, "one of the denominators" right ${(right.one / right.n * 100).toFixed(1)}%, "the sum" 0%; LCD position ${pos.map((p) => `${(p / 20).toFixed(0)}%`).join(' / ')}`);
});

test('messages: step 1 true for each wrong option (fixed common-denominator definition); step 2 patterns fire only when wrong', () => {
  const seen = new Set();
  for (const it of cards(82, 2000)) {
    for (const o of it.opts) {
      if (o.key === 'lcd') continue;
      const t = wrong1(it, o.key); assert.ok(clean(t)); assert.doesNotMatch(t, /\]\]\./);
      if (o.key === 'sum') assert.match(t, /מכנה משותף הוא ביטוי שמתחלק בכל אחד מהמכנים/);
      if (o.key === 'one') { const [a, b] = mathOf(t); assert.ok(!divides(a, b), t); }
      if (o.key === 'prod') { const [p, l, d] = mathOf(t); assert.ok(divides(l, d), t); assert.ok(same(p, mathOf(o.text)[0])); }
    }
    const [l] = mathOf(why1(it)); assert.ok(clean(why1(it)) && l);
    const P = patterns(it);
    for (const [name, v] of Object.entries(P)) {
      if (!v) continue;
      const isRight = v.every((x, i) => x === it.ans[i]);
      const t = msg2(it, v);
      if (isRight) continue; // e.g. own-denominator on K1 with + and a = b: that row is right, so no message
      seen.add(name);
      assert.ok(clean(t));
      if (name === 'minus' && /המינוס/.test(t)) { const [ml, mr] = mathOf(t)[0].split(' = '); assert.ok(same(ml, mr), t); }
    }
    if (it.ans.length === 2) {
      const isPat = (v) => Object.values(P).some((p) => p && p.every((x, i) => x === v[i]));
      for (const v of [[it.ans[0], it.ans[1] + 1], [it.ans[0], it.ans[1] - 7]]) if (!isPat(v)) assert.match(msg2(it, v), /המקדם של \[\[x\]\] נכון/);
      for (const v of [[it.ans[0] + 1, it.ans[1]], [it.ans[0] - 5, it.ans[1]]]) if (!isPat(v)) assert.match(msg2(it, v), /המספר נכון/);
    }
    assert.match(intro2(it), /\(בלי לצמצם\):$/);
  }
  for (const n of ['straight', 'first', 'minus', 'own']) assert.ok(seen.has(n), n);
});

test('the lesson names the operation of its card (K3 subtraction: "ומחסרים", never "ומחברים")', () => {
  let k3minus = 0;
  for (const it of cards(83, 4000)) {
    const l = lesson(it);
    if (it.op < 0) assert.doesNotMatch(l, /ומחברים/, l); else assert.doesNotMatch(l, /ומחסרים/, l);
    if (it.kind === 'K3' && it.op < 0) { k3minus += 1; assert.match(l, /ומחסרים/); }
  }
  assert.ok(k3minus > 100, String(k3minus));
});
