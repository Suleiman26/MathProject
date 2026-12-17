// node --test src/topics/equation-solver/brackets.test.mjs   (qtypes es-3-2-c "משוואה עם סוגריים")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import * as C from '../../components/eqbox/eq-core.js';
import { make, deck, isWin, FIRST, FAMS, ASK, HINT, LABEL } from './brackets.js';

const R = makeR(seeded(3232));
const plainEval = (s, x) => Function('x', `return ${s.replace(/−/g, '-').replace(/·/g, '*').replace(/(\d)\s*\(/g, '$1*(').replace(/(\d)x/g, '$1*x').replace(/\)\s*\(/g, ')*(')}`)(x);

// a solving bot on the real tool: open each bracket → פשט each side → move the right x → move the number → divide
function solve(eqStr) {
  let eq = C.parseEquation(eqStr).eq;
  assert.ok(eq, `parse ${eqStr}`);
  const step = (r) => { assert.ok(r && !r.err, `move refused on ${C.eqText(eq)}: ${r && r.msg}`); eq = r.eq; };
  const tidy = () => {
    for (const side of ['left', 'right']) for (const p of [1, 0]) {
      const ts = eq[side].filter((t) => C.isTerm(t) && (t.p || 0) === p);
      if (ts.length > 1) step(C.simplifyPicked(eq, new Set(ts.map((t) => t.id))));
    }
  };
  for (let guard = 0; guard < 6; guard++) {
    const it = ['left', 'right'].map((s) => [s, eq[s].find((t) => t.g)]).find(([, t]) => t);
    if (!it) break;
    step(C.simplifyPicked(eq, new Set([it[1].id])));
  }
  tidy();
  const rx = eq.right.find((t) => C.isTerm(t) && t.p === 1);
  if (rx) { const n = rx.c.n; step(C.applyOp(eq, n > 0 ? '−' : '+', C.readOperand(n > 0 ? '−' : '+', String(Math.abs(n)), { p: 1, v: 'x', key: 'x' }))); tidy(); }
  const ln = eq.left.find((t) => C.isTerm(t) && !t.p && !C.isZero(t.c));
  if (ln) { const n = ln.c.n; step(C.applyOp(eq, n > 0 ? '−' : '+', C.readOperand(n > 0 ? '−' : '+', String(Math.abs(n))))); tidy(); }
  const lx = eq.left.find((t) => C.isTerm(t) && t.p === 1);
  if (lx && !(lx.c.n === 1 && lx.c.d === 1)) step(C.applyOp(eq, '÷', C.readOperand('÷', String(lx.c.n))));
  return { g: C.checkGoal(eq) };
}

test('every family: x0 is the only root, the bot solves it in the real tool, any order of moves is legal', () => {
  for (const fam of FAMS) {
    for (let i = 0; i < 1500; i++) {
      const ex = make(fam, R);
      const [L, Rt] = ex.eq.split(' = ');
      assert.equal(plainEval(L, ex.x0), plainEval(Rt, ex.x0), ex.eq);
      assert.notEqual(plainEval(L, ex.x0 + 1), plainEval(Rt, ex.x0 + 1), `one root ${ex.eq}`);
      assert.ok(ex.x0 >= -6 && ex.x0 <= 12 && ex.x0 !== 0);
      assert.ok(/\(/.test(L), 'a bracket on the left');
      if (fam !== 'P1') assert.ok(/\(/.test(Rt), 'brackets on both sides');
      if (fam === 'P4') assert.ok(/^\d+ - \d*\(/.test(L), `minus before the bracket: ${L}`);
      const { g } = solve(ex.eq);
      assert.ok(g && g.kind === 'value', `${ex.eq} → ${JSON.stringify(g)}`);
      assert.ok(isWin({ kind: 'value', value: C.toNum(g.value || g.exact || { n: ex.x0, d: 1 }), exact: g.exact || g.value }, ex) || Math.abs(C.toNum(g.value) - ex.x0) < 1e-9, `${ex.eq}: ${JSON.stringify(g)}`);
    }
  }
});

test('every solution line is true at x0 and parses; the check line agrees', () => {
  for (const fam of FAMS) {
    for (let i = 0; i < 600; i++) {
      const ex = make(fam, R);
      for (const s of ex.steps) {
        const m = /.*\[\[(.*?)\]\]$/.exec(s);
        assert.ok(m, s);
        const [l, r] = m[1].split(' = ');
        if (/^x$/.test(l)) { assert.equal(Number(r), ex.x0, s); continue; }
        assert.ok(Math.abs(plainEval(l, ex.x0) - plainEval(r, ex.x0)) < 1e-9, `${s} at ${ex.x0}`);
        assert.ok(C.parseEquation(m[1]).ok, `parse ${m[1]}`);
      }
      for (const part of ex.check.match(/\[\[(.*?)\]\]/g)) {
        const [l, r] = part.slice(2, -2).split(' = ');
        assert.equal(plainEval(l, 0), Number(r), part);
      }
    }
  }
});

test('the first exercise is the idea example; deck does not repeat within 10', () => {
  const f = FIRST();
  assert.equal(f.eq, '3(x - 2) = 2(x + 5) - 4');
  assert.equal(f.x0, 12);
  assert.ok(f.steps.some((s) => s.includes('3x - 6 = 2x + 6')), f.steps.join(' | '));
  const d = deck(seeded(9));
  const keys = [];
  const fams = {};
  for (let i = 0; i < 400; i++) { const e = d(); keys.push(e.key); fams[e.fam] = (fams[e.fam] || 0) + 1; }
  assert.equal(keys[0], f.eq);
  for (let i = 1; i < keys.length; i++) assert.ok(!keys.slice(Math.max(0, i - 10), i).includes(keys[i]));
  for (const fam of FAMS) assert.ok(fams[fam] > 40, JSON.stringify(fams));
});

test('isWin: only x0', () => {
  const ex = FIRST();
  assert.ok(isWin({ kind: 'value', value: 12, exact: { n: 12, d: 1 } }, ex));
  assert.ok(!isWin({ kind: 'value', value: 11, exact: { n: 11, d: 1 } }, ex));
  assert.ok(!isWin({ kind: 'none' }, ex));
});

test('texts: no full stop right after math', () => {
  const all = [ASK, HINT, LABEL];
  for (let i = 0; i < 200; i++) { const ex = make(FAMS[i % 4], R); all.push(...ex.steps, ex.check, ex.win); }
  for (const s of all) assert.ok(!/\]\]\./.test(s), s);
});
