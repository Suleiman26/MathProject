/* node --test src/components/eqbox/solve-steps.test.mjs
   "פותרים בשלבים" (SolveInSteps, board #190 / #191 / #193): every equation the question types with it can produce,
   in many forms a student may type, goes into the EqBox and can be solved there to the exercise's own answer. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickEquation, valueText, rootOf } from './solve-steps.js';
import * as C from './eq-core.js';
import { seeded, makeR } from '../../topics/new/core.js';
import { makeAges, checkEq as agesEq, checkX as agesX } from '../../topics/equation-solver/ages.js';
import { make as makeData, checkEq as dataEq, checkX as dataX } from '../../topics/equation-solver/dataPlan.js';
import { make as makeWhere, checkX as whereX } from '../../topics/equation-solver/whereFrom.js';
import { make as makeRoad, checkEqT, checkT } from '../../topics/equation-solver/road.js';
import { make as makeWrong, checkX as wrongX } from '../../topics/equation-solver/wrongLine.js';

/* solves with the tool's own moves only, as a student would: clear a fraction, open brackets, join like terms,
   take off the letter and the number, divide → the text SolveInSteps gives to the answer box */
function solve(equation) {
  const p = C.parseEquation(equation);
  assert.ok(p.ok, equation);
  let eq = p.eq;
  const step = (r) => { assert.ok(r && !r.err, `${equation}: ${r && r.msg}`); eq = r.eq; };
  for (let i = 0; i < 40; i++) {
    const g = C.checkGoal(eq, 'value');
    if (g) return valueText(C.resultOf(g));
    const all = [...eq.left, ...eq.right];
    const frac = all.find((it) => it.g && !C.isInt(it.mul));
    if (frac) { step(C.applyOp(eq, '×', C.readOperand('×', String(frac.mul.d)))); continue; }
    const br = all.find((it) => it.g);
    if (br) { step(C.simplifyPicked(eq, [br.id])); continue; }
    let joined = false;
    for (const s of ['left', 'right']) for (const p1 of [1, 0]) {
      const same = eq[s].filter((t) => t.p === p1);
      if (!joined && same.length > 1) { step(C.simplifyPicked(eq, same.map((t) => t.id))); joined = true; }
    }
    if (joined) continue;
    const xs = eq.right.find((t) => t.p === 1), xl = eq.left.find((t) => t.p === 1);
    const take = (t) => step(C.applyOp(eq, t.c.n > 0 ? '−' : '+', { c: { n: Math.abs(t.c.n), d: t.c.d }, p: t.p, v: t.v, pi: 0 }));
    if (xs && xl) { take(xs); continue; }
    const home = xl ? eq.left : eq.right;
    const n = home.find((t) => !t.p);
    if (n && home.length > 1) { take(n); continue; }
    step(C.applyOp(eq, '÷', { c: home[0].c, p: 0, v: null, pi: 0 }));
  }
  assert.fail(`not solved: ${equation}`);
}

const s = (v) => String(Math.round(v * 1000) / 1000);

test('ages: the student\'s own equation in 14 forms, solved in the tool = the answer (3000 stories)', () => {
  const R = seeded(11);
  let own = 0, n = 0;
  for (let i = 0; i < 3000; i++) {
    const ex = makeAges(R);
    const { A, B, k, N, kind } = ex, o = kind === 'past' ? '-' : '+';
    const forms = kind === 'sum'
      ? [ex.eq, `${A}+x+${B}+x=${N}`, `${A + B}+2x=${N}`, `${N}=(x+${A})+(x+${B})`, `((${A}+x)+(${B}+x))=${N}`, `2x=${N}-${A}-${B}`, `${N}-(${A}+x)=${B}+x`, `${N}-(${A}+x)-(${B}+x)=0`, `x*2+${A + B}=${N}`]
      : [ex.eq, `(${A}${o}x)=${k}(${B}${o}x)`, `${k}(${B}${o}x)=${A}${o}x`, `${A}${o}x=(${B}${o}x)*${k}`, `${A}${o}x=(${B}${o}x)·${k}`, `${A}${o}x=${k}×(${B}${o}x)`,
        `(${A}${o}x)/${k}=${B}${o}x`, `(${A}${o}x):${k}=(${B}${o}x)`, `${A}${o}x=${k * B}${o}${k}x`, `${A}${o}x=(${k}(${B}${o}x))`, `(${A}${o}x)=(${k}*(${B}${o}x))`,
        `${A}${o}x-${k}(${B}${o}x)=0`, `-${k}(${B}${o}x)+${A}${o}x=0`, kind === 'past' ? `${A}-${k * B}=-${k}x+x` : `${A}-${k * B}=${k}x-x`];
    for (const f of forms) {
      const ok = agesEq(f, ex);
      assert.ok(ok.ok, `${ex.eq}: ${f} ${ok.msg}`);
      const got = pickEquation(f, ex.eq);
      assert.ok(got, f);
      n += 1; if (got.own) own += 1;
      assert.ok(agesX(solve(got.equation), ex).ok, `${f} → ${solve(got.equation)}, not ${ex.x0}`);
    }
  }
  assert.equal(own, n, 'every one of these forms goes in as typed');
});

test('data plan: decimals stay decimals; own forms, solved = the answer (3000 stories)', () => {
  const R = makeR(seeded(12));
  for (let i = 0; i < 3000; i++) {
    const ex = makeData(R);
    const { U, P, L, kind, target } = ex, r = s(ex.r), T = s(kind === 'now' ? Math.round((P - L) * 10) / 10 : target);     // now: 39 - 1.5x = 15 (own form), the used amounts fit too
    const forms = [ex.eq, `${U}+${r}x=${T}`, `${r}x+${U}=${T}`, `${T}=${U}+${r}*x`, `${U}+x*${r}=${T}`, `${T}-${r}x=${U}`, `${T}-${U}-${r}x=0`, `${r}x=${T}-${U}`, `(${U}+${r}x)=${T}`, `${U}+${r}(x)=${T}`, `-${r}x=${U}-${T}`];
    if (r.startsWith('0.')) forms.push(`${U}+${r.slice(1)}x=${T}`);
    if (kind === 'left' || kind === 'now') forms.push(`${P}-${U}-${r}x=${s(L)}`, `${P}-(${U}+${r}x)=${s(L)}`, `${P}-${s(L)}=${U}+${r}x`, `${P - U}-${r}x=${s(L)}`);
    for (const f of forms) {
      const ok = dataEq(f, ex);
      assert.ok(ok.ok, `${ex.eq}: ${f} ${ok.msg}`);
      const got = pickEquation(f, ex.eq);
      assert.ok(got && got.own, f);
      if (!Number.isInteger(ex.r)) assert.ok(got.decimal, f);
      assert.ok(dataX(solve(got.equation), ex).ok, f);
    }
  }
});

test('where-from, road and find-the-mistake equations (9000 exercises)', () => {
  const R = seeded(13), RR = makeR(seeded(14));
  for (let i = 0; i < 3000; i++) {
    const w = makeWhere(R);
    assert.ok(whereX(solve(pickEquation(w.eq, w.eq).equation), w).ok, w.eq);
    const m = makeWrong(R);
    assert.ok(wrongX(solve(pickEquation(m.eq, m.eq).equation), m).ok, m.eq);
    const e = makeRoad(RR), { v1, v2, D } = e;
    for (const f of [e.eq, `${v1}t+${v2}t=${D}`, `${v1 + v2}t=${D}`, `${D}=${v1}*t+${v2}*t`, `${D}-${v1}t=${v2}t`, `${v1}x+${v2}x=${D}`, `(${v1}+${v2})t=${D}`, `t(${v1}+${v2})=${D}`, `${D}-${v1}T-${v2}T=0`]) {
      const c = checkEqT(f, e);
      assert.ok(c.ok, `${f}: ${c.msg}`);
      const got = pickEquation(c.eq, e.eq);
      assert.ok(got && !/x/i.test(got.equation), f);
      assert.ok(checkT(solve(got.equation), e).ok, f);
    }
    for (const f of ['', `${v1}t+${v2}t`, `t=${e.t0}`, `${v1}t=${D}`, `${v1}t-${v2}t=${D}`, `${v1}+${v2}=${D}`, `${v1}t+${v2}t=${D + 1}`]) {
      const c = checkEqT(f, e);
      assert.ok(!c.ok && c.msg && !/\bx\b/.test(c.msg), `${f}: ${c.msg}`);
    }
  }
});

test('a form the tool cannot take → the exercise\'s own form, never another equation', () => {
  const std = '51 - x = 4(21 - x)';
  for (const f of ['(2(3(x+1)))=x', 'x(4-1)=33', '51-x=(2(21-x)+0)*2', '', null, 'x=11', '51-x=4(20-x)', '1.5(x+2)=19.5']) {
    const g = pickEquation(f, std);
    assert.deepEqual([g.equation, g.own], [std, false], String(f));
  }
  assert.equal(pickEquation('', ''), null);
  assert.equal(pickEquation('x=3', ''), null);
  assert.deepEqual(pickEquation('(51−X):4=21−x', std), { equation: '(51−x)/4=21−x', own: true, decimal: false, brackets: false });
  assert.ok(pickEquation(std, std).brackets);
  assert.ok(!pickEquation('(33 + x) + (9 + x) = 54', '').brackets, 'brackets after + are just terms in the tool');
});

test('rootOf and the text of the answer', () => {
  const root = (q) => rootOf(C.parseEquation(q).eq);
  assert.deepEqual(root('51-x=4(21-x)'), { n: 11, d: 1 });
  assert.deepEqual(root('-(x-2)/4=1'), { n: -2, d: 1 });
  assert.equal(root('x+1=x+2'), null);
  assert.equal(root('x²=4'), null);
  const t = (n, d) => valueText({ kind: 'value', exact: { n, d } });
  assert.deepEqual([t(6, 1), t(-3, 1), t(5, 4), t(7, 3)], ['6', '-3', '1.25', '7/3']);
  assert.equal(valueText({ kind: 'none' }), '');
});
