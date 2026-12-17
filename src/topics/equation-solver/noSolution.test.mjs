// node --test src/topics/equation-solver/noSolution.test.mjs   (qtypes es-4-2-a "אין פתרון או כל מספר")
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeR, seeded } from '../new/core.js';
import * as C from '../../components/eqbox/eq-core.js';
import { make, deck, kindOf, readLine, pickCheck, q2, FAMS, ASK, RULE, LABELS } from './noSolution.js';

const R = makeR(seeded(4242));
const N = 4000;
const toEq = (s) => s.replace(/-/g, '−');

// a solving bot on the real tool: open brackets → collect each side → move the right x → move the number → divide
function solve(eqStr) {
  let eq = C.parseEquation(eqStr).eq;
  const seen = [C.eqText(eq)];
  const step = (r) => { assert.ok(r && !r.err, `move refused on ${C.eqText(eq)}: ${r && r.msg}`); eq = r.eq; seen.push(C.eqText(eq)); };
  // "פשט" on every family of like terms on each side (EqBox appends a moved term; the student joins them)
  const tidy = () => {
    for (const side of ['left', 'right']) for (const p of [1, 0]) {
      const ts = eq[side].filter((t) => C.isTerm(t) && (t.p || 0) === p);
      if (ts.length > 1) step(C.simplifyPicked(eq, new Set(ts.map((t) => t.id))));
    }
  };
  for (const side of ['left', 'right']) for (const it of eq[side]) if (it.g) step(C.simplifyPicked(eq, new Set([it.id])));
  tidy();
  const rx = eq.right.find((t) => C.isTerm(t) && t.p === 1);
  if (rx) { step(C.applyOp(eq, '−', C.readOperand('−', String(rx.c.n), { p: 1, v: 'x', key: 'x' }))); tidy(); }
  let g = C.checkGoal(eq);
  if (g) return { g, seen };
  const ln = eq.left.find((t) => C.isTerm(t) && !t.p && !C.isZero(t.c));
  if (ln) { step(C.applyOp(eq, '−', C.readOperand('−', String(ln.c.n)))); tidy(); }
  const lx = eq.left.find((t) => C.isTerm(t) && t.p === 1);
  if (lx && !(lx.c.n === 1 && lx.c.d === 1)) step(C.applyOp(eq, '÷', C.readOperand('÷', String(lx.c.n))));
  g = C.checkGoal(eq);
  return { g, seen };
}

test('every family: kind by evaluation, shown as written, the bot reaches the kind', () => {
  for (const fam of FAMS) {
    for (let i = 0; i < N; i++) {
      const it = make(fam, R);
      const k = kindOf(it);
      assert.equal(k.kind, it.kind, `${fam} ${it.eq}`);
      if (it.kind === 'one') { assert.equal(k.x0, it.x0); assert.ok(Number.isInteger(it.x0) && it.x0 !== 0); }
      const p = C.parseEquation(it.eq);
      assert.ok(p.ok, it.eq);
      assert.equal(C.eqText(p.eq), toEq(it.eq), 'EqBox shows the equation as written');
      if (i % 4) continue;
      const { g, seen } = solve(it.eq);
      if (it.kind === 'one') { assert.equal(g.kind, 'value'); assert.equal(C.toNum(g.value), it.x0); }
      else {
        assert.equal(g.kind, it.kind, it.eq);
        const r = readLine(seen[seen.length - 1]);
        assert.ok(r && r.kind === it.kind, `reader ${seen[seen.length - 1]}`);
      }
      seen.slice(0, -1).forEach((s) => assert.equal(readLine(s), null, s));
    }
  }
});

test('family ranges', () => {
  for (let i = 0; i < N; i++) {
    const v1 = make('V1', R); const [[a], [b]] = v1.L.t; assert.ok(a >= 2 && a <= 6 && b >= -9 && b <= 9);
    const n3 = make('N3', R); assert.ok(n3.L.k >= 2 && n3.L.k <= 5 && Math.abs(n3.L.p) <= 6 && n3.L.p !== 0);
    const v3 = make('V3', R); assert.ok(v3.eq.length <= 24, v3.eq);
    const a2 = make('A2', R); assert.ok(a2.eq.length <= 24, a2.eq);
  }
});

test('readLine', () => {
  assert.deepEqual(readLine('3 = 5'), { line: '3 = 5', kind: 'none' });
  assert.deepEqual(readLine('−4 = −4'), { line: '-4 = -4', kind: 'all' });
  assert.deepEqual(readLine('3/2 = 5/2'), { line: '{3|2} = {5|2}', kind: 'none' });
  assert.deepEqual(readLine('−3/2 = −6/4'), { line: '-{3|2} = -{6|4}', kind: 'all' });
  for (const s of ['2x = 4', '3 = 5 + x', '3 + 2 = 5', 'x = 3', '']) assert.equal(readLine(s), null, s);
});

test('readLine agrees with EqBox (checkGoal) on random walks', () => {
  const chip = { p: 1, v: 'x', key: 'x' };
  let lines = 0, special = 0;
  for (let w = 0; w < 600; w++) {
    const it = make(R.pick(FAMS), R);
    let eq = C.parseEquation(it.eq).eq;
    for (let s = 0; s < 8; s++) {
      const op = R.pick(['+', '−', '×', '÷']);
      const useX = (op === '+' || op === '−') && R.bool();
      const k = C.readOperand(op, String(R.nz(-6, 6)), useX ? chip : null);
      let r = k.err ? null : C.applyOp(eq, op, k);
      if (R.bool(0.4)) {
        const side = R.pick(['left', 'right']);
        const g = eq[side].find((t) => t.g);
        const ids = g ? [g.id] : eq[side].filter((t) => C.isTerm(t) && t.p === 1).map((t) => t.id);
        if (ids.length) { const m = C.simplifyPicked(eq, new Set(ids)); if (m && !m.err) r = m; }
      }
      if (!r || r.err) continue;
      eq = r.eq; lines++;
      const g = C.checkGoal(eq);
      const rd = readLine(C.eqText(eq));
      const sp = g && (g.kind === 'none' || g.kind === 'all');
      assert.equal(!!rd, !!sp, C.eqText(eq));
      if (sp) { special++; assert.equal(rd.kind, g.kind); assert.equal(rd.kind, it.kind, `${it.eq} → ${C.eqText(eq)}`); break; }
      if (g) break;
    }
  }
  assert.ok(lines > 2000 && special >= 5, `${lines} lines, ${special} without x`);
});

test('pickCheck: right only on the line kind; the four texts', () => {
  for (const kind of ['none', 'all']) for (const id of ['one', 'none', 'all']) assert.equal(pickCheck(id, '3 = 5', kind).ok, id === kind);
  assert.equal(pickCheck('all', '3 = 5', 'none').msg, 'השורה [[3 = 5]] לא נכונה, ואין בה [[x]]: היא לא נכונה לאף מספר. לכן למשוואה אין פתרון.');
  assert.equal(pickCheck('one', '3 = 5', 'none').msg, 'בשורה [[3 = 5]] אין [[x]], ולכן היא לא נותנת ל-[[x]] ערך. היא לא נכונה לאף מספר: למשוואה אין פתרון.');
  assert.equal(pickCheck('none', '3 = 3', 'all').msg, 'השורה [[3 = 3]] נכונה, ואין בה [[x]]: היא נכונה לכל מספר. לכן כל מספר הוא פתרון.');
  assert.equal(pickCheck('one', '3 = 3', 'all').msg, 'בשורה [[3 = 3]] אין [[x]], ולכן היא לא נותנת ל-[[x]] ערך. היא נכונה לכל מספר: כל מספר הוא פתרון.');
});

test('deck: the idea first, kinds a third each, never the same equation twice in a row', () => {
  const next = deck(makeR(seeded(7)));
  const first = next();
  assert.equal(first.eq, '2x + 3 = 2x + 5');
  assert.equal(first.kind, 'none');
  const cnt = { one: 0, none: 0, all: 0 };
  let last = first.eq;
  const M = 9000;
  for (let i = 0; i < M; i++) { const it = next(); cnt[it.kind]++; assert.notEqual(it.eq, last); last = it.eq; }
  for (const k in cnt) assert.ok(Math.abs(cnt[k] / M - 1 / 3) < 0.02, `${k} ${cnt[k]}`);
});

test('texts: clean, and every check line is true', () => {
  const bad = /undefined|NaN| {2}|\+ -|- -/;
  const texts = [ASK, ...RULE, ...Object.values(LABELS), q2('3 = 5')];
  for (const fam of FAMS) for (let i = 0; i < 500; i++) {
    const it = make(fam, R);
    texts.push(...it.steps);
    for (const s of it.steps) for (const m of s.matchAll(/\[\[(.*?)\]\]/g)) {
      const parts = m[1].split(' = ');
      if (parts.length !== 2 || /x/.test(m[1])) continue;
      const val = (p) => Function(`return (${p.replace(/\{(\d+)\|(\d+)\}/g, '($1/$2)').replace(/(\d)\(/g, '$1*(')})`)();
      assert.ok(Math.abs(val(parts[0]) - val(parts[1])) < 1e-9 || /אין|לא נכונה|השורה/.test(s), `${fam} ${s}`);
    }
  }
  for (const t of texts) {
    assert.ok(!bad.test(t), t);
    assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  }
});

test('EqBox still has the class names and default our CSS relies on', () => {
  const src = readFileSync(new URL('../../components/eqbox/EqBox.jsx', import.meta.url), 'utf8');
  for (const s of ['"eqb-ask"', '"eqb-tools"', "special = 'ask'"]) assert.ok(src.includes(s), s);
});
