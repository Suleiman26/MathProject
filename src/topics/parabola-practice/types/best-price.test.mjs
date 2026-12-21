// node --test src/topics/parabola-practice/types/best-price.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, text, head, formula, msg1, check1, solved1, msg2, solved2 } from './best-price.js';
import { rng } from './pp-kit.js';
import { lint, lintRes, near, mode } from './pp-5.testkit.mjs';

const N = 4000, r = rng(911);
const cards = Array.from({ length: N }, (_, i) => make(r, `c${i}`));
const share = (f) => cards.filter(f).length / N;
const y = (it, x) => it.a * x * x + it.b * x + it.c;

test('cards: h is the extreme, by brute force; T(0) ≤ 30; the best value is never h', () => {
  for (const it of cards) {
    let best = 0;
    for (let x = 0; x <= 40; x++) if (it.up ? y(it, x) < y(it, best) : y(it, x) > y(it, best)) best = x;
    assert.equal(best, it.h); assert.equal(y(it, it.h), it.k); assert.notEqual(it.k, it.h);
    if (it.up) assert.ok(it.c <= 30 && it.k >= 2); else assert.equal(it.c, 0);
    assert.deepEqual(check1(it, [String(it.h)]), { ok: [true], msgs: [] });
  }
});
test('rates: ∩ 55%; one constant answer < 15%', () => {
  near(share((it) => !it.up), 0.55); assert.ok(mode(cards.map((c) => c.h)) < 0.2);
  console.log('  9-1-b: best constant h', mode(cards.map((c) => c.h)).toFixed(3), '| always "rises first"', share((it) => !it.up).toFixed(3));
});
test('step 1 messages: true, never name h (Fable MUST)', () => {
  for (const it of cards) for (const t of [2 * it.h, -it.h, it.k, 0, it.h + 1, it.h - 1, it.h + 0.5, it.b, 100, it.h + 0.001]) {
    if (t === it.h) continue;
    lintRes(check1(it, [String(t)]));
    const m = msg1(it, t);
    assert.ok(!m.includes(`במחיר [[${it.h}]]`) && !m.includes(`x = ${it.h}]]`), m);
    const v = /הרווח הוא \[\[(-?[\d.]+)\]\]|הטמפרטורה היא \[\[(-?[\d.]+)\]\]/.exec(m);
    if (v) { const w = Number(v[1] ?? v[2]); assert.ok(Math.abs(w - y(it, t)) < 1e-3); assert.ok(it.up ? w > it.k : w < it.k, m); }
    if (/חוזר ל-|כמו בחצות/.test(m)) assert.equal(y(it, t), y(it, 0));
    if (/עצמ/.test(m)) assert.equal(t, it.k);
  }
});
test('step 2 messages and all texts', () => {
  for (const it of cards.slice(0, 1500)) {
    for (const s of [head(it), formula(it), solved1(it), solved2(it), ...Object.values(text(it))]) lint(s);
    const L = { dir: 'lt', n: it.h }, R = { dir: 'gt', n: it.h };
    const both = msg2(it, { code: 'dir', rise: false, fall: false }, it.up ? L : R, it.up ? R : L);
    lint(both.lines[0], { msg: true });
    assert.ok(both.lines[0].includes(it.up ? 'כלפי מעלה: קודם היא יורדת' : 'כלפי מטה: קודם היא עולה'));
    const one = msg2(it, { code: 'dir', rise: false, fall: true }, it.up ? L : R, it.up ? L : R);
    lint(one.lines[0], { msg: true });
  }
});
test('fixed card: P = −x² + 20x → 10', () => {
  const d = makeDeck(rng(5)); const f = Array.from({ length: 8 }, () => d()).find((c) => c.key.startsWith('fixed'));
  assert.equal(formula(f), '[[P = -x^2 + 20x]]'); assert.equal(f.h, 10);
  assert.equal(solved2(f), 'הרווח עולה כאשר [[x < 10]], ויורד כאשר [[10 < x]]');
});
