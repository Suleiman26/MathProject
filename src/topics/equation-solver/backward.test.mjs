// node --test src/topics/equation-solver/backward.test.mjs   (qtypes es-4-2-f "מהסוף להתחלה")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import * as C from '../../components/eqbox/eq-core.js';
import { make, deck, match, ask, opsLine, HINT, NEAR, WIN, LABEL, opText } from './backward.js';

const R = makeR(seeded(4243));
const chip = { p: 1, v: 'x', key: 'x' };

// drive the path through the real tool from x = x0; after each move join like terms ("פשט") on each side
function walk(it) {
  let eq = C.parseEquation(it.start).eq;
  const lines = [];
  for (const o of it.path) {
    const k = C.readOperand(o.op, String(o.n), o.x ? chip : null);
    const r = C.applyOp(eq, o.op, k);
    assert.ok(!r.err, `${it.target}: ${r.msg}`);
    eq = r.eq; lines.push(C.eqText(eq));
    for (const side of ['left', 'right']) for (const p of [1, 0]) {
      const ts = eq[side].filter((t) => C.isTerm(t) && (t.p || 0) === p);
      if (ts.length > 1) { const m = C.simplifyPicked(eq, new Set(ts.map((t) => t.id))); assert.ok(m && !m.err); eq = m.eq; lines.push(C.eqText(eq)); }
    }
  }
  return lines;
}

test('every family: the target holds for x0 only, the path reaches it in the real tool', () => {
  for (const fam of ['B1', 'B2', 'B3']) {
    for (let i = 0; i < 3000; i++) {
      const it = make(fam, R);
      const v = (side, x) => Function('x', `return ${side.replace(/(\d)x/g, '$1*x')}`)(x);
      const [L, Rt] = it.target.split(' = ');
      assert.equal(v(L, it.x0), v(Rt, it.x0), it.target);
      assert.notEqual(v(L, it.x0 + 1) - v(Rt, it.x0 + 1), 0, 'one solution');
      assert.ok(C.parseEquation(it.target).ok, it.target);
      const lines = walk(it);
      assert.equal(match(lines[lines.length - 1], it.target), 'exact', `${it.target} ← ${lines.join(' | ')}`);
      lines.slice(0, -1).forEach((l) => assert.notEqual(match(l, it.target), 'exact', l));
      for (const l of lines) assert.equal(C.checkGoal(C.parseEquation(l).eq, 'build'), null, `EqBox would stop at ${l}`);
      assert.ok(it.path.length >= 1 && it.path.length <= 3);
      if (fam === 'B3') assert.ok(it.c >= 1 && it.a > it.c && it.d !== 0 && it.b !== 0);
    }
  }
});

test('match: order free, swap ok, unjoined = merge, else null', () => {
  assert.equal(match('2x + 5 = 11', '2x + 5 = 11'), 'exact');
  assert.equal(match('5 + 2x = 11', '2x + 5 = 11'), 'exact');
  assert.equal(match('11 = 2x + 5', '2x + 5 = 11'), 'exact');
  assert.equal(match('2x + 5 = 6 + 5', '2x + 5 = 11'), 'merge');
  assert.equal(match('x + x + 5 = 11', '2x + 5 = 11'), 'merge');
  assert.equal(match('2x + 10 = 16', '2x + 5 = 11'), null);
  assert.equal(match('2x = 6', '2x + 5 = 11'), null);
  assert.equal(match('4x + 1 = 7 + x', '4x + 1 = x + 7'), 'exact');
  assert.equal(match('x = 3', 'x = 3'), 'exact');
});

test('random walks from x = x0 never make EqBox stop (goal "build")', () => {
  for (let w = 0; w < 800; w++) {
    let eq = C.parseEquation(`x = ${R.nz(-5, 9)}`).eq;
    for (let s = 0; s < 8; s++) {
      const op = R.pick(['+', '−', '×', '÷']);
      const k = C.readOperand(op, String(R.nz(-6, 6)), (op === '+' || op === '−') && R.bool() ? chip : null);
      if (k.err) continue;
      const r = C.applyOp(eq, op, k);
      if (r.err) continue;
      eq = r.eq;
      assert.equal(C.checkGoal(eq, 'build'), null, C.eqText(eq));
    }
  }
});

test('deck: the idea first, never the same target twice in a row, family mix', () => {
  const next = deck(makeR(seeded(9)));
  const first = next();
  assert.equal(first.start, 'x = 3');
  assert.equal(first.target, '2x + 5 = 11');
  let last = first.target;
  const cnt = { B1: 0, B2: 0, B3: 0 };
  for (let i = 0; i < 4000; i++) { const it = next(); cnt[it.fam]++; assert.notEqual(it.target, last); last = it.target; }
  assert.ok(Math.abs(cnt.B2 / 4000 - 0.5) < 0.03 && Math.abs(cnt.B1 / 4000 - 0.25) < 0.03, JSON.stringify(cnt));
  assert.deepEqual(first.steps, [
    'כופלים את שני האגפים ב-[[2]]: [[2x = 6]]',
    'מוסיפים [[5]] לשני האגפים ומכנסים: [[2x + 5 = 11]]',
    'ובכיוון ההפוך פותרים: מחסרים [[5]], מחלקים ב-[[2]], וחוזרים ל-[[x = 3]].',
  ]);
});

test('texts: clean', () => {
  const bad = /undefined|NaN| {2}|\+ -|- -/;
  const texts = [ask(3), ask(-2), opsLine(1), opsLine(3), HINT, NEAR, WIN, LABEL];
  for (const fam of ['B1', 'B2', 'B3']) for (let i = 0; i < 500; i++) { const it = make(fam, R); texts.push(it.target, ...it.steps, ...it.path.map(opText)); }
  for (const t of texts) {
    assert.ok(!bad.test(t), t);
    assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  }
});
