// qtypes ea-5-2-c "כפולה חכמה": node --test src/topics/equations-advanced/smart-lcd.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, opts1, why1, wrong1, line2, check2, solved2, accept3, shown3, end3, check4, solved4, lesson } from './smart-lcd.js';
import { fx, lint, lintW, pieces } from './more-testkit.mjs';
import { drive, rootsOf } from './eq-drive.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
const X = [-7.5, 0.5, 6.5, 11.5];
/** is den a whole-polynomial divisor of cand (the quotient has whole coefficients)? cand of degree 1 or 2 */
const divides = (den, cand, deg) => { const q = (x) => cand(x) / den(x), v = [101.5, 102.5, 103.5].map(q); return deg === 1 ? near(v[0], v[1]) && near(v[0], Math.round(v[0])) : near(v[2] - v[1], v[1] - v[0]) && near(v[1] - v[0], Math.round(v[1] - v[0])); };

test('3000 cards from the SHOWN equation: the options, × the denominator, the solutions, messages true', () => {
  const cs = cards(79, 3000), n = cs.length, c = { A: 0, B: 0, C: 0 }, at = [0, 0, 0], seen = new Set(), ms = {}; let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig); ms[`${it.m1},${it.m2}`] = (ms[`${it.m1},${it.m2}`] || 0) + 1;
    const [L, R] = it.eq.split(' = ').map(fx), dt = [...it.eq.matchAll(/\|([^}]*)\}/g)].map((m) => m[1]), dens = dt.map(fx);
    // step 1: the two common ones are 'lcd' and 'prod'; lcd is the simpler; 'off' is none
    for (const o of opts1(it)) { const f = fx(o.text), deg = o.key === 'prod' ? 2 : 1; assert.equal(dens.every((d) => divides(d, f, deg)), o.key !== 'off', `${it.eq} ${o.text}`); }
    at[opts1(it).findIndex((o) => o.key === 'lcd')] += 1;
    { const q = wrong1(it, 'off'), p = pieces(q); if (/שווה/.test(q)) { for (const x of X) assert.ok(near(fx(p[0])(x), fx(p[1])(x)) && near(fx(p[2])(x), fx(it.lcd)(x))); assert.notEqual(p[1], p[2]); assert.ok(dt.includes(p[2])); } else assert.ok(!divides(fx(p[1]), fx(p[0]), 1)); }
    { const q = wrong1(it, 'prod'), p = pieces(q); if (/כבר/.test(q)) assert.ok(divides(fx(p[0]), fx(p[1]), 1) && dt.includes(p[0]) && dt.includes(p[1])); else { assert.match(q, /פעמיים/); assert.ok(it.m1 > 1 && it.m2 > 1); } }
    if (/שווה/.test(why1(it))) { const p = pieces(why1(it)); assert.ok(near(fx(p[0])(4.5), fx(p[1])(4.5)) && dt.includes(p[0])); }
    // step 2
    const lcd = fx(it.lcd), l2 = fx(it.left), r2 = fx(it.right); for (const x of X) assert.ok(near(l2(x), L(x) * lcd(x)) && near(r2(x), R(x) * lcd(x)), it.eq);
    const right = [it.A, it.B, it.C]; assert.ok(right.every(Number.isInteger)); assert.ok(check2(it, right.map(String)).ok.every(Boolean));
    const fill = (ps) => fx(ps.map((s) => ({ א: `(${it.A})`, ב: `(${it.B})`, ג: `(${it.C})*` }[s] || s)).join('').replace(/^= /, '')); assert.ok(near(fill(it.parts2)(2.5), l2(2.5)) && near(fill(it.tail2)(2.5), r2(2.5)));
    if (it.A === it.a) c.A += 1; if (it.B === it.b) c.B += 1; if (it.C === it.c) c.C += 1;
    for (let i = 0; i < 3; i++) for (const v of [it.a, it.b, it.c, it.a * it.L, it.b * it.L, -it.C, right[i] + 1, 0]) {
      if (v === right[i]) continue; const t = [...right]; t[i] = v; const { msgs } = check2(it, t.map(String)); assert.equal(msgs.length, 1); const [q] = msgs, p = pieces(q); assert.deepEqual(lintW(q), [], q);
      if (/לא משתנה/.test(q)) for (const x of X) assert.ok(near(fx(p[0])(x), fx(p[1])(x))); if (/חסר במכנה/.test(q)) assert.ok(!near(fx(p[0])(2.5), fx(p[1])(2.5)));
      if (/נשאר$/.test(q)) assert.equal(v, -it.C);
    }
    // step 4
    const [u, v] = it.roots, bad = rootsOf(dens[0]); assert.ok(u < v && !bad.includes(u) && !bad.includes(v) && u && v); for (const x of [u, v]) assert.ok(near(L(x), R(x)));
    const Q = fx(it.quad); assert.deepEqual(rootsOf(Q), [u, v]); for (const x of X) assert.ok(near(Q(x) * it.L, l2(x) - r2(x)));
    assert.ok(check4(it, [String(v), String(u)]).ok.every(Boolean));
    for (const x of [-u, u + v, it.p, 10, 0]) { if (x === u || x === v) continue; const [q] = check4(it, [String(x), String(v)]).msgs; assert.deepEqual(lintW(q), [], q); const p = pieces(q); assert.equal(Number(p[2]), Q(x)); assert.equal(p[1], `${it.quad} = 0`); assert.notEqual(p[2], '0'); }
    assert.deepEqual(lintW(`[[${it.eq}]]`, 26), [], it.eq); assert.deepEqual(lint([...it.parts2, ...it.tail2].join('')), []); { const s = solved2(it); assert.deepEqual(lintW(`[[${s.parts[0]}]] ש [[${s.tail[0]}]]`), []); }
    for (const t of [...opts1(it).map((o) => o.text), why1(it), wrong1(it, 'prod'), wrong1(it, 'off'), line2(it), shown3(it), solved4(it), lesson(it), TEXT.ask1]) assert.deepEqual(lintW(t), [], t);
  }
  const pc = (v) => Math.round((1000 * v) / n) / 10;
  console.log(`  ea-5-2-c: place of the right one ${at.map(pc).join('/')}%; copying the printed number right in א ${pc(c.A)}%, ב ${pc(c.B)}%, ג ${pc(c.C)}%; ${JSON.stringify(ms)}; cards ${seen.size}`);
  assert.ok(at.every((v) => v / n < 0.37) && c.C === 0 && seen.size > 700);
});
test('EqBox arranges the line of step 2 on 400 cards; the line it ends with has the same solutions', () => {
  for (const it of cards(80, 400)) {
    const r = drive(it.box, 'zero'); assert.ok(accept3(r) && !accept3({ kind: 'none' })); assert.equal(r.b / r.a, -it.s + 0 || 0); assert.equal(r.c / r.a, it.P);
    const t = end3(it)(r); assert.deepEqual(lintW(t, 22), [], t); assert.deepEqual(rootsOf(fx(pieces(t)[0].replace(/²/g, '^2').replace(' = 0', ''))), it.roots); assert.ok(t.includes(it.quad));
    assert.equal(end3(it)({ ...r, a: 1 }), shown3(it));
  }
});
test('his own card is dealt early: (4, 12, 6) → x^2 - 6x + 5', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === 'x + {2|x - 3} = {12|2x - 6} + 3' && [it.A, it.B, it.C].join() === '4,12,6' && it.quad === 'x^2 - 6x + 5' && it.lcd === '2(x - 3)')); });
