// qtypes ea-5-2-g "כופלים כל איבר": node --test src/topics/equations-advanced/each-term.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, line1, check1, solved1, check2, solved2, check3, solved3, lesson } from './each-term.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const both = (e) => e.split(' = ').map(fx);

test('3000 cards: steps 1–2 re-derived from the SHOWN equation, both roots hold, messages true', () => {
  const cs = cards(61, 3000), n = cs.length, cnt = { p1: 0, zero: 0 }, seen = new Set();
  for (const it of cs) {
    seen.add(it.sig);
    const [L, R] = both(it.eq), den = fx(/\|([^}]*)\}/.exec(it.eq)[1]), [ml, mr] = both(it.mult), q = fx(it.quad);
    for (const x of [-11, -2.5, 1.5, 4.5, 10]) {
      assert.ok(Math.abs(ml(x) - L(x) * den(x)) < 1e-6 && Math.abs(mr(x) - R(x) * den(x)) < 1e-6, it.eq);
      assert.ok(Math.abs(q(x) - (ml(x) - mr(x))) < 1e-6);
    }
    for (const r of it.roots) assert.ok(den(r) !== 0 && Math.abs(L(r) - R(r)) < 1e-9);
    const [r1, r2] = it.roots; assert.ok(r1 < r2 && r1 + r2 !== 0);
    // the template with the right numbers = the solved line
    const right1 = [it.a, it.c, it.c * it.p]; assert.ok(check1(it, right1.map(String)).ok.every(Boolean));
    const filled = [...it.parts1, ...it.tail1].map((s) => ({ א: `(${right1[0]})`, ב: `(${right1[1]})*`, ג: `(${right1[2]})` }[s] || s)).join('').split('= ').map(fx);
    for (const x of [2, 7]) assert.ok(Math.abs(filled[0](x) - ml(x)) < 1e-9 && Math.abs(filled[1](x) - mr(x)) < 1e-9);
    if (it.c * it.p === it.c) cnt.p1 += 1; if (it.roots.includes(0)) { cnt.zero += 1; assert.equal(it.B, 0); for (const z of ['0', '+0', '-0']) assert.ok(check2(it, [String(it.A), z]).ok[1]); }
    for (let i = 0; i < 3; i++) for (const v of [0, 1, it.c, -it.a, it.a * it.p, it.p, 40]) {
      if (v === right1[i]) continue;
      const t = [...right1]; t[i] = v; const r = check1(it, t.map(String)); assert.equal(r.msgs.length, 1); assert.deepEqual(lintW(r.msgs[0]), [], r.msgs[0]);
      if (i === 2 && v === it.c) assert.match(r.msgs[0], /גם במספר/); if (i === 1 && (v === 0 || v === 1)) assert.match(r.msgs[0], /איבר בלי מכנה/);
      assert.ok(!pieces(r.msgs[0]).includes(String(right1[i])) || i === 1 || Math.abs(it.p) === 1, r.msgs[0]);
    }
    assert.ok(check2(it, [String(it.A), String(it.B)]).ok.every(Boolean));
    for (const [va, vb] of [[it.p + it.c, it.B], [-it.c, it.B], [it.A + 1, it.B], [it.A, it.a + it.c * it.p], [it.A, it.a], [it.A, it.B + 1]]) {
      if (va === it.A && vb === it.B) continue; const r = check2(it, [String(va), String(vb)]); assert.equal(r.msgs.length, 1); assert.deepEqual(lintW(r.msgs[0]), [], r.msgs[0]);
      if (/ומקבלים/.test(r.msgs[0])) { const [a, b] = pieces(r.msgs[0]); assert.equal(fx(a)(4), fx(b)(4)); }
    }
    assert.ok(check3(it, [String(r2), String(r1)]).ok.every(Boolean));
    for (const v of [r1 + r2, -r1, it.c, 9]) { if (it.roots.includes(v)) continue; const [m] = check3(it, [String(v), String(r2)]).msgs; assert.deepEqual(lintW(m), [], m); assert.equal(Number(pieces(m)[1]), q(v)); assert.notEqual(q(v), 0); }
    for (const t of [`[[${it.eq}]]`, solved1(it), solved2(it), lesson(it)]) assert.deepEqual(lintW(t, 24), [], t);
    for (const t of [line1(it), TEXT.line2, solved3(it)]) assert.deepEqual(lintW(t), [], t);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-5-2-g: "last box = the number on the right" right ${pc(cnt.p1)}%; a root 0 ${pc(cnt.zero)}%; cards ${seen.size}`);
  assert.ok(cnt.p1 / n < 0.16 && seen.size > 500);
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === 'x + {3|x + 1} = 3' && it.quad === 'x^2 - 2x')); });
