// qtypes ea-6-4-c "ריבוע חדש": node --test src/topics/equations-advanced/new-square.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, SIDE_POS, NOT_OUT, NOSIGN } from './more-kit.js';
import { makeDeck, CARDS, TEXT, why1, wrong1, check2, solved2, productAt, check3, solved3, lesson } from './new-square.js';
import { fx, ev, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const holds = (eq, x) => { const [l, r] = eq.replace(/\[\[|\]\]/g, '').split(' = ').map(fx); return Math.abs(l(x) - r(x)) < 1e-9; };

test('3000 cards: the story read back gives x, one option holds at it, messages true', () => {
  const cs = cards(63, 3000), n = cs.length, pos = [0, 0, 0, 0], seen = new Set(); let grow = 0, isD = 0;
  assert.equal(CARDS.length, 17);
  for (const it of cs) {
    seen.add(it.sig); const [d, K] = pieces(it.text).map(Number), G = /מגדילים/.test(it.text);
    assert.equal(/גדול פי/.test(it.text), G); assert.equal(/קטן פי/.test(it.text), !G); if (G) grow += 1; if (it.x === d) isD += 1;
    const sols = []; for (let x = 1; x <= 300; x++) { const y = G ? x + d : x - d; if (y > 0 && (G ? y * y === K * x * x : K * y * y === x * x)) sols.push(x); }
    assert.deepEqual(sols, [it.x], it.text); assert.ok(d >= 2 && Number.isInteger(it.out));
    const ok = it.opts.filter((o) => holds(o.text, it.x)); assert.equal(ok.length, 1); assert.equal(ok[0].key, 'RR'); assert.ok(holds(ok[0].text, it.out));
    assert.equal(it.opts.filter((o) => o.text.includes(')^2')).length, 2); assert.equal(it.opts.filter((o) => o.text.endsWith(' = x^2]]')).length, 2);
    pos[it.opts.findIndex((o) => o.key === 'RR')] += 1;
    for (const o of it.opts) {
      assert.deepEqual(lintW(o.text), []); if (o.key === 'RR') continue;
      const w = wrong1(it, o.key); assert.deepEqual(lintW(w), [], w);
      if (/^במשוואה/.test(w)) assert.equal(/המקורי גדול פי/.test(w), o.text.startsWith(`[[${K}`)); else assert.ok(!o.text.includes(')^2'));
    }
    // step 2: the product = ± (left - right) of the right option; the boxes in the drawn line give it
    const [l, r] = ok[0].text.slice(2, -2).split(' = ').map(fx), f = fx(it.fact); for (const v of [-2, 0, 1, 5]) assert.equal(f(v), l(v) - r(v));
    for (const v of [-2, 0, 3]) assert.equal(productAt(it, v), f(v));
    const fill = Object.fromEntries(['א', 'ב', 'ג'].map((c, i) => [c, it.ans2[i]]));
    const drawn = it.parts2.map((p) => fill[p] ?? p).join('').replace(' = 0', ''); for (const v of [-2, 0, 3]) assert.equal(ev(drawn, v), f(v));
    assert.ok(check2(it, it.ans2.map(String)).ok.every(Boolean));
    if (!G) {
      const [a, b, c] = it.ans2; assert.ok(check2(it, [c, b, a].map(String)).ok.every(Boolean)); // the brackets in the other order
      assert.deepEqual(check2(it, [c, d, a].map(String)).ok, [true, false, true]); assert.deepEqual(check2(it, [c, b, c].map(String)).ok, [true, true, false]);
    } else assert.deepEqual(check2(it, [it.ans2[1], it.ans2[0]].map(String)), { ok: [false, false], msgs: ['בסוגריים הראשונים מחסרים, בשניים מחברים'] });
    it.ans2.forEach((w, i) => { for (const v of [K, it.k, d, -w, 0, 1, 7.5, 99]) {
      if (v === w) continue; const t = [...it.ans2]; t[i] = v; const res = check2(it, t.map(String)); assert.equal(res.ok.filter((x) => !x).length, 1); assert.equal(res.msgs.length, 1);
      assert.deepEqual(lintW(res.msgs[0]), [], res.msgs[0]); if (v < 0) assert.equal(res.msgs[0], NOSIGN);
      if (/הוא הריבוע של/.test(res.msgs[0])) { const [p, q] = pieces(res.msgs[0]); assert.equal(ev(p, 3), ev(q, 3) ** 2); }
    } });
    // step 3
    assert.ok(check3(it, [it.x, it.out].map(String)).ok.every(Boolean));
    const sw = check3(it, [it.out, it.x].map(String)); assert.deepEqual(sw.ok, [false, false]); assert.equal(sw.msgs.length, 1);
    if (G) assert.deepEqual(sw.msgs, [SIDE_POS]); else { const [a, b] = pieces(sw.msgs[0]); assert.equal(a, `x = ${it.out}`); const [u, w] = b.split(' = '); assert.equal(ev(u), Number(w)); assert.ok(Number(w) < 0); }
    assert.deepEqual(check3(it, [it.x, it.x].map(String)).msgs, [NOT_OUT]);
    for (const v of [it.x + 1, d === it.x ? d + 2 : d, -1, 0, 30]) for (const i of [0, 1]) {
      if (v === it.x || v === it.out) continue; const t = [it.x, it.out]; t[i] = v; const [m] = check3(it, t.map(String)).msgs; assert.deepEqual(lintW(m), [], m);
      if (/בהצבה/.test(m)) { assert.equal(Number(pieces(m)[1].replace(/,/g, '')), f(v)); assert.notEqual(f(v), 0); } else assert.ok(v <= 0 && i === 0, m);
    }
    for (const t of [it.text, TEXT.ask1, why1(it), solved3(it), lesson(it)]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(lintW(solved2(it), 24), []); const e = pieces(lesson(it))[1].split(' = '); assert.equal(ev(e[0]), Number(e[1]));
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-6-4-c: GROW ${pc(grow)}%; the answer is d ${pc(isD)}%; right by place ${pos.map(pc).join('/')}%; cards ${seen.size}`);
  for (const p of pos) assert.ok(Math.abs(p / n - 0.25) < 0.04); assert.ok(isD / n < 0.25 && Math.abs(grow / n - 0.5) < 0.03);
});
test('his own card is dealt early', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '(x + 3)^2 = 4x^2' && it.x === 3 && it.out === -1 && it.fact === '(3 - x)(3 + 3x)'));
});
