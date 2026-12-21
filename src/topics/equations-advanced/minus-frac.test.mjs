// qtypes ea-4-2-b "מינוס לפני שבר": node --test src/topics/equations-advanced/minus-frac.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, check1, solved1, line2, check2, solved2, check3, solved3, check4, solved4, lesson } from './minus-frac.js';
import { fx, lint, lintW, pieces } from './more-testkit.mjs';
import { rootsOf } from './eq-drive.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const fill = (parts, v) => parts.map((s) => ({ א: `(${v[0]})`, ב: `(${v[1]})`, ג: `(${v[2]})` }[s] || s)).join('').replace(/\)(x|\()/g, ')*$1');

test('3000 cards from the SHOWN equation: every step re-derived, a forgotten minus never works, messages true', () => {
  const cs = cards(74, 3000), n = cs.length, c = { bigger: 0, product: 0, c1: 0, MINUS: 0, PLUS: 0 }, seen = new Set(); let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); c[it.kind] += 1;
    const [L, R] = it.eq.split(' = ').map(fx); assert.deepEqual(rootsOf((x) => L(x) - R(x)), [it.x], it.eq); assert.ok(it.x !== 0 && Math.abs(it.x) <= 12);
    const m = /^\{x ([+-]) (\d)\|(\d+)\} ([+-]) \{x ([+-]) (\d)\|(\d+)\} = (\d)$/.exec(it.eq); assert.ok(m, it.eq);
    const p = Number(m[1] + m[2]), a = Number(m[3]), s = m[4] === '-' ? -1 : 1, q = Number(m[5] + m[6]), b = Number(m[7]), k = Number(m[8]);
    assert.notEqual(p, q); assert.equal(it.kind, s < 0 ? 'MINUS' : 'PLUS');
    let lc = 1; while (lc % a || lc % b) lc += 1; assert.equal(lc, it.L); if (Math.max(a, b) === lc) c.bigger += 1; if (a * b === lc) c.product += 1; if (k === 1) c.c1 += 1;
    assert.ok(check1(it, [String(lc)]).ok[0]); for (const v of [a, b, a + b, 2 * lc]) if (v !== lc) assert.deepEqual(lintW(check1(it, [String(v)]).msgs[0]), []);
    // step 2
    const u = lc / a, v = lc / b, two = [u, v, k * lc]; assert.ok(check2(it, two.map(String)).ok.every(Boolean));
    const [ml, mr] = it.mult.split(' = ').map(fx), t2 = [fx(fill(it.parts2, two)), fx(fill(it.tail2, two).replace('= ', ''))];
    for (const x of [-5, 2, 8]) { assert.ok(Math.abs(ml(x) - lc * L(x)) < 1e-9); assert.equal(mr(x), lc * k); assert.ok(Math.abs(t2[0](x) - ml(x)) < 1e-9 && t2[1](x) === mr(x)); }
    for (const w of [[v, u, k * lc], [u, v, k], [lc, v, k * lc], [u, lc, k * lc], [1, 1, k], [u, -v, k * lc], [u, v, lc]]) {
      if (w.every((z, i) => z === two[i])) continue; const res = check2(it, w.map(String)); assert.ok(res.msgs.length); res.msgs.forEach((g) => assert.deepEqual(lintW(g), [], g));
      if (res.msgs.some((g) => /השבר הראשון/.test(g))) assert.ok(pieces(res.msgs[0])[0] === it.eq.slice(0, it.eq.indexOf('}') + 1));
    }
    // step 3
    const A = u + s * v, B = u * p + s * v * q; assert.ok(A >= 1 && B !== 0); assert.ok(check3(it, [String(A), String(B)]).ok.every(Boolean));
    const l3 = fx(it.line.split(' = ')[0]); for (const x of [-2, 6]) assert.ok(Math.abs(l3(x) - ml(x)) < 1e-9); assert.equal(Number(it.line.split(' = ')[1]), k * lc);
    for (const [va, vb] of [[u + v, B], [A, u * p + v * q], [A, p + s * q], [A, B + 1], [A + 2, B], [u - v, u * p - v * q], [A, u * p + s * q]]) {
      if (va === A && vb === B) continue; const res = check3(it, [String(va), String(vb)]); assert.ok(res.msgs.length >= 1);
      for (const g of res.msgs) { assert.deepEqual(lintW(g), [], g); if (/ולכן/.test(g)) { const [x1, x2] = pieces(g); assert.equal(s, -1); assert.ok(fx(x1)(5) === fx(x2)(5) && fx(x1)(5) + v * (5 + q) === 0); } }
    }
    if (s < 0) assert.notEqual(ml(it.x) + 2 * v * (it.x + q), it.x + q === 0 ? null : k * lc); // + instead of -
    if (s < 0) assert.ok(Math.abs((u - v) * it.x + (u * p + v * q) - k * lc) > 1e-9);            // the sign turned on the x only
    // step 4
    assert.ok(check4(it, [String(it.x)]).ok[0]);
    for (const x of [it.x + 1, -it.x, lc, 0]) { if (x === it.x) continue; const [g] = check4(it, [String(x)]).msgs; assert.deepEqual(lintW(g), [], g); const z = pieces(g); assert.ok(Math.abs(fx(z[1])(0) - L(x)) < 1e-9 && z[1] !== z[2], g); }
    for (const t of [`[[${it.eq}]]`, solved2(it)]) assert.deepEqual(lintW(t, 26), [], t);
    for (const t of [solved1(it), line2(it), solved3(it), solved4(it), lesson(it), TEXT.hint2, TEXT.hint3, TEXT.line3]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(lint([...it.parts2, ...it.tail2, ...it.parts3].join('')), []); assert.ok(!/\b1\(/.test(it.mult));
  }
  const pc = (v) => Math.round((1000 * v) / n) / 10;
  console.log(`  ea-4-2-b: minus ${pc(c.MINUS)}%; L = the bigger ${pc(c.bigger)}%, the product ${pc(c.product)}%; right side 1 ${pc(c.c1)}%; cards ${seen.size}`);
  assert.ok(Math.abs(c.MINUS / n - 0.75) < 0.02 && c.bigger / n < 0.36 && c.product / n < 0.36 && c.c1 / n < 0.23 && seen.size > 1200);
});
test('his own card is dealt early: (3, 2, 12) → (1, 7) → 5', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{x + 1|4} - {x - 2|6} = 1' && it.mult === '3(x + 1) - 2(x - 2) = 12' && it.line === 'x + 7 = 12' && it.x === 5)); });
