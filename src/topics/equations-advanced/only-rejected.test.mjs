// qtypes ea-5-2-b "פתרון שנפסל": node --test src/topics/equations-advanced/only-rejected.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, make, TEXT, line1, check1, solved1, check2, solved2, opts3, reason3, lesson } from './only-rejected.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('3000 cards: the quadratic, its double root and "is it kept" re-derived from the SHOWN equation; messages true', () => {
  const cs = cards(71, 3000), n = cs.length, cnt = { REJECT: 0, s0R: 0, s0K: 0 }, seen = { REJECT: new Set(), KEEP: new Set() };
  let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen[it.kind].add(it.sig);
    const [, top, den, k] = /^\{(.*)\|(.*)\} = (-?\d+)$/.exec(it.eq), T = fx(top), D = fx(den), q = fx(it.quad);
    for (const x of [-9, -1, 0, 4, 11]) assert.equal(q(x), T(x) - Number(k) * D(x));
    const zs = []; for (let x = -40; x <= 40; x++) if (q(x) === 0) zs.push(x);
    assert.deepEqual(zs, [it.r]); assert.equal(it.A * it.A - 4 * it.B, 0);
    const kind = D(it.r) === 0 ? 'REJECT' : 'KEEP'; assert.equal(kind, it.kind);
    if (kind === 'KEEP') assert.equal(T(it.r) / D(it.r), Number(k)); else cnt.REJECT += 1;
    if (!/x\^2 [+-] \d*x/.test(top)) cnt[kind === 'REJECT' ? 's0R' : 's0K'] += 1;
    assert.equal(opts3(it).filter((o) => o.key === kind).length, 1);
    assert.ok(check1(it, [String(it.A), String(it.B)]).ok.every(Boolean));
    for (const [va, vb] of [[it.s + it.k, it.B], [it.s, it.B], [it.A + 1, it.B], [it.A, it.t], [it.A, it.t + it.k], [it.A, it.t - it.k * it.p], [it.A, it.B + 1], [-it.A, -it.B]]) {
      if (va === it.A && vb === it.B) continue; const r = check1(it, [String(va), String(vb)]); assert.ok(r.msgs.length >= 1); for (const m of r.msgs) assert.deepEqual(lintW(m), [], m);
      if (va === it.A && vb === it.t) assert.match(r.msgs[0], /גם במספר/);
    }
    assert.ok(check2(it, [String(it.r)]).ok[0]);
    for (const v of [-it.r, it.p, it.k, 0, 9, 1.5]) { if (v === it.r) continue; const [m] = check2(it, [String(v)]).msgs; assert.deepEqual(lintW(m), [], m); if (Number.isInteger(v)) { assert.equal(Number(pieces(m)[1]), q(v)); assert.ok(q(v) > 0); } }
    const p3 = pieces(reason3(it)); assert.equal(Number(p3[2]), D(it.r)); assert.equal(p3[1], den);
    for (const t of [`[[${it.eq}]]`, solved1(it), lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
    for (const t of [line1(it), TEXT.line2, solved2(it), reason3(it), ...opts3(it).map((o) => o.text)]) assert.deepEqual(lintW(t), [], t);
    for (const t of [line1(it), solved1(it), TEXT.line2, solved2(it)]) assert.doesNotMatch(t, /!=|אסור|מאפס/); // step 3 is not answered earlier
  }
  const pc = (v, d = n) => Math.round((100 * v) / d), K = n - cnt.REJECT;
  const all = { REJECT: new Set(), KEEP: new Set() }, r = seeded(7); for (let i = 0; i < 40000; i++) { const k = i % 2 ? 'REJECT' : 'KEEP'; all[k].add(make(r, `${k}|${i % 4 < 2 ? 'S' : 'S0'}`).sig); }
  console.log(`  ea-5-2-b: no solution ${pc(cnt.REJECT)}%; no x term in the numerator: ${pc(cnt.s0R, cnt.REJECT)}% of REJECT, ${pc(cnt.s0K, K)}% of KEEP; cards ${all.REJECT.size} + ${all.KEEP.size}`);
  assert.ok(Math.abs(cnt.REJECT / n - 0.5) < 0.03 && Math.abs(cnt.s0R / cnt.REJECT - cnt.s0K / K) < 0.06);
});
test('his own card is dealt early', () => { for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{x^2 - 1|x - 1} = 2' && it.kind === 'REJECT')); });
