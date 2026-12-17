// node --test src/topics/powers-roots/three-subs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRACS, row, power, solvedLine, valueText, whole, check, rowMsg, lesson, makeDeck } from './three-subs.js';
import { evaluate, eqQ, toQ, cleanText, seeded } from './pow-eval.mjs';

const ALL = [];
for (let n = 1; n <= 3; n++) {
  for (let k = 2; k <= 9; k++) { ALL.push(row('W', n, k)); ALL.push(row('N', n, k)); }
  for (const f of FRACS) if (f[1] ** n <= 125) ALL.push(row('F', n, f));
}
const Qv = (rw) => evaluate(valueText(rw), {});
test('every row: the SHOWN power, each solved piece and the value text equal x^(-n) at the shown x (exact BigInt)', () => {
  for (const rw of ALL) {
    const x = evaluate(rw.x, {});
    const want = x.n > 0n ? { n: x.d ** BigInt(rw.n), d: x.n ** BigInt(rw.n) } : null;
    const got = evaluate(power(rw), {});
    if (want) assert.ok(eqQ(got, want), power(rw));
    else { const m = -x.n; const s = rw.n % 2 ? -1n : 1n; assert.ok(eqQ(got, { n: s, d: m ** BigInt(rw.n) }), power(rw)); }
    for (const p of solvedLine(rw).split(' = ')) assert.ok(eqQ(evaluate(p, {}), got), `${p} in ${solvedLine(rw)}`);
    assert.ok(eqQ(Qv(rw), got)); cleanText(assert, solvedLine(rw));
  }
});
test('right values ok (equal fractions, minus below); wrong rows counted, named, clean', () => {
  for (const rw of ALL) {
    const rows = [rw];
    const right = whole(rw) ? [String(rw.num)] : [String(rw.num), String(rw.den)];
    assert.deepEqual(check(rows, 'x', right), { ok: true });
    if (!whole(rw)) { assert.deepEqual(check(rows, 'x', [String(rw.num * 3), String(rw.den * 3)]), { ok: true }); assert.deepEqual(check(rows, 'x', [String(-rw.num), String(-rw.den)]), { ok: true }); }
    for (const [x, y] of [[-rw.num, rw.den], [rw.den, Math.abs(rw.num)], [rw.num + 1, rw.den], [1, 10], [10, 1]]) {
      if (x * rw.den === rw.num * y) continue;
      const r = rowMsg(rw, 'x', x, y); assert.ok(r.msg && r.msg.startsWith('בשורה של')); cleanText(assert, r.msg);
    }
  }
  assert.ok(check([row('F', 2, [2, 3])], 'x', ['9', '0']).note);
  assert.ok(check([row('W', 2, 5)], 'x', ['']).empty);
});
test('deck: three different kinds per card; "makes it small" / "makes it negative" never solve a card; n shares; values in range', () => {
  const d = makeDeck(seeded(12)); const N = 4000; const ns = { 1: 0, 2: 0, 3: 0 }; let negVal = 0;
  for (let i = 0; i < N; i++) {
    const c = d(); ns[c.n]++;
    assert.deepEqual(c.rows.map((r) => r.kind).sort(), ['F', 'N', 'W']);
    // look rules: "a negative exponent makes it small" (the fraction only raised, never flipped) and "makes it negative"
    const small = c.rows.flatMap((r) => { const x = evaluate(r.x, {}); const ax = x.n < 0n ? -x.n : x.n; const v = r.kind === 'F' ? [ax ** BigInt(c.n), x.d ** BigInt(c.n)] : [1n, ax ** BigInt(c.n)]; return whole(r) ? [String(v[0])] : v.map(String); });
    const negs = c.rows.flatMap((r) => (whole(r) ? [String(-r.num)] : [String(-r.num), String(r.den)]));
    assert.ok(!check(c.rows, c.v, small).ok);
    assert.ok(!check(c.rows, c.v, negs).ok);
    for (const r of c.rows) { assert.ok(Math.abs(r.num) <= 125 && r.den <= 729); if (r.num < 0) negVal++; }
    cleanText(assert, c.steps[0].ask); cleanText(assert, c.lesson);
  }
  assert.ok(Math.abs(ns[2] / N - 0.5) < 0.03 && Math.abs(ns[3] / N - 0.3) < 0.03, JSON.stringify(ns));
  console.log(`three-subs: n shares ${JSON.stringify(ns)}, negative values on ${(negVal / N).toFixed(3)} of cards`);
});
