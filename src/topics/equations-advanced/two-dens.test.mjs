// qtypes ea-7-1-a "שני מכנים": node --test src/topics/equations-advanced/two-dens.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, CARDS, TEXT, BOX, check1, solved1, accept2, shown2, check3, solved3, lesson } from './two-dens.js';
import { parseEquation, readOperand, applyOp, simplifyPicked, checkGoal, resultOf, domainOf, isTerm, fam, isZero } from '../../components/eqbox/eq-core.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const rootsOf = (f) => { const out = []; for (let x = -60; x <= 60; x++) if (Math.abs(f(x)) < 1e-9) out.push(x); return out; };
/** the EqBox model, the way a student uses it: × k, open every bracket, collect, move the right side, collect */
function solveBox(it, k = it.L) {
  const p = parseEquation(it.box, { noRatio: true }); assert.ok(p.ok, `${it.box}: ${p.msg}`);
  let eq = p.eq;
  const op = (o, n, chip = null) => { const v = readOperand(o, String(n), chip, false, {}); assert.ok(!v.err, v.msg); const r = applyOp(eq, o, v, {}); assert.ok(!r.err, `${it.box}: ${r.msg}`); eq = r.eq; };
  const tidy = () => { for (let i = 0; i < 40; i++) {
    const g = ['left', 'right'].flatMap((s) => { const open = eq[s].find((x) => !isTerm(x)); if (open) return [[open.id]];
      const by = {}; eq[s].forEach((x) => { (by[fam(x)] ||= []).push(x.id); }); return Object.values(by).filter((a) => a.length > 1); })[0];
    if (!g) return; const r = simplifyPicked(eq, g); assert.ok(r && !r.err, `${it.box}: ${r && r.msg}`); eq = r.eq; } assert.fail('tidy'); };
  op('×', k); tidy();
  for (const t of [...eq.right]) if (!isZero(t.c)) op(t.c.n < 0 ? '+' : '−', Math.abs(t.c.n), t.p ? { p: t.p, v: 'x' } : null);
  tidy();
  const g = checkGoal(eq, BOX.goal, {}); assert.ok(g, it.box); return resultOf(g, domainOf(p.eq));
}

test('3000 cards from the shown text: solutions, step 1, messages', () => {
  const cs = cards(65, 3000), n = cs.length, c = { bigger: 0, product: 0, minus: 0 }, seen = new Set(), types = {};
  for (const it of cs) {
    seen.add(it.sig); types[it.type] = (types[it.type] || 0) + 1;
    const [L, R] = it.eq.split(' = ').map(fx), f = (x) => L(x) - R(x), sols = rootsOf(f); assert.deepEqual(sols, it.roots, it.eq); assert.equal(sols.length, 2);
    assert.deepEqual(rootsOf(fx(it.quad)), sols);
    const [d1, d2] = [...it.eq.matchAll(/\|(\d+)\}/g)].map((m) => Number(m[1])); assert.notEqual(d1, d2);
    let m = 1; while (m % d1 || m % d2) m += 1; assert.equal(m, it.L); if (Math.max(d1, d2) === m) c.bigger += 1; if (d1 * d2 === m) c.product += 1; if (/\} - \{/.test(it.eq)) c.minus += 1;
    assert.ok(check1(it, [String(m)]).ok[0]);
    for (const v of [d1, d2, d1 + d2, d1 * d2, 2 * m, 0, -m, 1.5]) {
      if (v === m) continue; const [q] = check1(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q);
      if (/לא מתחלק/.test(q)) { const [a, b] = pieces(q).map(Number); assert.ok(a === v && a % b); } else if (/קטן יותר/.test(q)) assert.ok(v % d1 === 0 && v % d2 === 0 && v > m); else assert.ok(v <= 0 || v % 1);
    }
    for (const v of [sols[0] + 1, -sols[1], 0, 15, it.a]) {
      if (sols.includes(v)) continue; const [q] = check3(it, [v, sols[1]].map(String)).msgs; assert.deepEqual(lintW(q), [], q);
      const p = pieces(q); assert.ok(Math.abs(fx(p[1].replace(/,/g, ''))(0) - L(v)) < 1e-9, q); assert.equal(Number(p[2]), R(v)); assert.ok(q.includes(TEXT.left));
    }
    assert.ok(check3(it, [...sols].reverse().map(String)).ok.every(Boolean));
    // the closing line: × L, then ÷ the named number, is exactly the equation it ends with
    const ps = pieces(lesson(it)), by = /מחלקים/.test(lesson(it)) ? Number(ps[1]) : 1, end = fx(ps.find((t) => t.includes('x^2')).replace(' = 0', ''));
    for (const v of [-3, 0, 1, 4]) assert.ok(Math.abs((Number(ps[0]) * f(v)) / by - end(v)) < 1e-9, lesson(it));
    assert.deepEqual(lintW(`[[${it.eq}]]`, 26), []); for (const t of [solved1(it), shown2(it), solved3(it), lesson(it)]) assert.deepEqual(lintW(t), [], t);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-7-1-a: L = the bigger ${pc(c.bigger)}%, = the product ${pc(c.product)}%; minus ${pc(c.minus)}%; ${JSON.stringify(types)}; cards ${seen.size} of ${Object.values(CARDS).flat().length}`);
  assert.ok(c.bigger / n < 0.53 && c.product / n < 0.36);
});
test('EqBox reaches the goal on 400 cards, also × a bigger multiple; accept takes it; the line has the same solutions', () => {
  for (const it of cards(66, 400)) for (const k of [it.L, 2 * it.L]) {
    const r = solveBox(it, k); assert.ok(accept2(r), it.box); assert.ok(!accept2({ kind: 'none' }));
    assert.equal(r.b / r.a, it.B); assert.equal(r.c / r.a, it.C);
    assert.deepEqual(rootsOf(fx(r.text.replace(/²/g, '^2').replace(' = 0', ''))), it.roots, r.text); assert.deepEqual(lintW(`[[${r.text}]]`, 24), [], r.text);
  }
});
test('EqBox never opens a bracket that still has a denominator: the fractions are cleared first (300 cards, also after ÷ 2)', () => {
  for (const it of cards(67, 300)) {
    const { eq } = parseEquation(it.box, { noRatio: true }), half = applyOp(eq, '÷', readOperand('÷', '2', null, false, {}), {}).eq;
    for (const e of [eq, half]) {
      assert.ok(!checkGoal(e, BOX.goal, {}));
      const fr = e.left.filter((x) => !isTerm(x)); assert.equal(fr.length, 2, it.box);
      for (const x of fr) assert.match(simplifyPicked(e, [x.id]).msg, /את השבר מבטלים קודם/);
    }
  }
});
test('his own card is dealt early: × 4 → x^2 + 4x - 5 = 0', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{(x + 1)^2|2} - {x^2 - 1|4} = 2' && it.L === 4 && it.quad === 'x^2 + 4x - 5'));
});
