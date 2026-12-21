/* test helper (not shipped): the EqBox MODEL used the way a student uses the tool, up to its goal.
   drive(text, goal, by): by = a number, or 'lcd' = its own "× the common denominator" chip, or null = no × step. */
import assert from 'node:assert/strict';
import { parseEquation, readOperand, applyOp, simplifyPicked, checkGoal, resultOf, domainOf, denChoices, isTerm, fam, isZero, toNum } from '../../components/eqbox/eq-core.js';

export function drive(text, goal = 'value', by = null) {
  const p = parseEquation(text, { noRatio: true }); assert.ok(p.ok, `${text}: ${p.msg}`);
  let eq = p.eq, moves = 0;
  const done = () => checkGoal(eq, goal, {});
  const op = (o, n, chip = null, opt = {}) => { const v = readOperand(o, String(n), chip, false, opt); assert.ok(!v.err, `${text}: ${v.msg}`); const r = applyOp(eq, o, v, {}); assert.ok(!r.err, `${text}: ${r.msg}`); eq = r.eq; moves += 1; };
  const tidy = () => { for (let i = 0; i < 40 && !done(); i++) {
    const g = ['left', 'right'].flatMap((s) => { const open = eq[s].find((x) => !isTerm(x)); if (open) return [[open.id]];
      const m = {}; eq[s].forEach((x) => { (m[fam(x)] ||= []).push(x.id); }); return Object.values(m).filter((a) => a.length > 1); })[0];
    if (!g) return; const r = simplifyPicked(eq, g); assert.ok(r && !r.err, `${text}: ${r && r.msg}`); eq = r.eq; moves += 1; } };
  const chips = by === 'lcd' ? denChoices(eq) : [];
  if (by === 'lcd') op('×', '', null, { den: (chips.find((c) => c.lcd) || chips[0]).fs }); else if (by) op('×', by);
  tidy();
  const move = (side, want) => { for (const t of [...eq[side]]) if (!done() && want(t) && !isZero(t.c)) { const a = Math.abs(toNum(t.c)); op(t.c.n < 0 ? '+' : '−', a, t.p ? { p: t.p, v: 'x' } : null); tidy(); } };
  if (goal === 'zero') move('right', () => true);
  else {
    move('right', (t) => t.p); move('left', (t) => !t.p);
    const x = eq.left.find((t) => t.p); if (!done() && x) op('÷', toNum(x.c));
  }
  const g = done(); assert.ok(g, `${text}: goal not reached`);
  return { ...resultOf(g, domainOf(p.eq)), moves, chips: chips.map((c) => c.text) };
}
/** every whole x in -60..60 with f(x) = 0 */
export const rootsOf = (f) => { const out = []; for (let x = -60; x <= 60; x++) if (Math.abs(f(x)) < 1e-9) out.push(x); return out; };
