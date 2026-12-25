import test from 'node:test';
import assert from 'node:assert/strict';
import { places, slots, apply, isDone, OPS, make, makeDeck, why, check, hint, buttons, exprStr, partStr, resultStr, tapAt, partsOf, otherStart, mk } from './mixed-steps.js';

/* independent value of an expression: the exponent of each letter and the prime factors of the number, as exact fractions
   at x = 2, y = 3 … (BigInt), written without using the module's own rules */
function value(x, at) {
  const f = (k) => {
    if (k.t === 'n') return [BigInt(k.k), 1n];
    if (k.t === 'p') { const b = at[k.v]; return k.e >= 0 ? [b ** BigInt(k.e), 1n] : [1n, b ** BigInt(-k.e)]; }
    let r = [1n, 1n]; for (let i = 0; i < k.n; i++) for (const q of k.f) { const [n, d] = f(q); r = [r[0] * n, r[1] * d]; } return r;
  };
  const all = (l) => l.reduce(([a, b], k) => { const [n, d] = f(k); return [a * n, b * d]; }, [1n, 1n]);
  const [a, b] = all(x.num), [c, d] = all(x.den);
  return [a * d, b * c];
}
const same = (p, q) => p[0] * q[1] === q[0] * p[1];
const at = (ex) => { const o = {}; let i = 0; for (const l of 'xyzabckmnprstw') if (l in ex.ans || JSON.stringify(ex.x).includes(`"${l}"`)) o[l] = [2n, 3n][i++ % 2]; return o; };

/** walk EVERY order; returns the number of different orders */
function walk(ex, x, seen, depth = 0) {
  assert.ok(depth <= 6);
  const env = seen.env;
  if (isDone(x)) {
    const got = {}; for (const f of x.num) if (f.t === 'n') got.k = f.k; else got[f.v] = f.e;
    assert.deepEqual(Object.entries(got).sort(), Object.entries(ex.ans).sort(), exprStr(ex.x));
    return 1;
  }
  let ways = 0;
  for (const op of OPS) {
    const pl = places(x, op);
    if (!pl.length) { const w = why(x, op); assert.ok(w && !/undefined|NaN/.test(w), `${op} ${exprStr(x)}`); continue; }
    if (pl.length > 1) { assert.ok(op === 'pp' || op === 'div'); assert.equal(new Set(pl.map((p) => String(tapAt(p)))).size, pl.length); }
    for (const p of pl) {
      const ss = slots(x, p), y = apply(x, p);
      for (const s of ss) { assert.ok(Number.isInteger(s.ans)); if (s.v) { assert.notEqual(s.ans, 0, `zero on the way: ${exprStr(x)}`); assert.ok(Math.abs(s.ans) <= 100); } }
      assert.ok(partsOf(p).every(([sd, i]) => x[sd][i]));
      assert.ok(same(value(y, env), value(x, env)), `${exprStr(x)} → ${exprStr(y)}`);
      assert.ok(!/undefined|NaN/.test(partStr(x, p) + resultStr(x, p) + exprStr(y)));
      assert.ok(check(ss, ss.map((s) => String(s.ans))).ok);
      seen.steps++;
      ways += walk(ex, y, seen, depth + 1);
    }
  }
  assert.ok(ways > 0, `stuck: ${exprStr(x)}`);
  return ways;
}
test('every legal order of every exercise reaches the same answer (8 patterns × 1,500)', () => {
  const min = [1, 1, 3, 1, 2, 1, 2, 1], max = [1, 1, 4, 1, 2, 1, 2, 1];
  for (let pat = 0; pat < 8; pat++) for (let i = 0; i < 1500; i++) {
    const ex = make(pat), w = walk(ex, ex.x, { env: at(ex), steps: 0 });
    assert.ok(w >= min[pat] && w <= max[pat], `pattern ${pat}: ${w} orders`);
  }
});
test('his example, ((x³)⁷ · x⁹) / x²⁸: power first, or divide first', () => {
  const x = { num: [mk.G(7, mk.P('x', 3)), mk.P('x', 9)], den: [mk.P('x', 28)] };
  assert.equal(places(x, 'mul').length, 0); assert.match(why(x, 'mul'), /סוגריים/);
  const d = places(x, 'div'); assert.equal(d.length, 1);
  const y = apply(x, d[0]); assert.equal(exprStr(y), '(x^{3})^{7} · x^{−19}');
  assert.match(why(y, 'div'), /קו שבר/);
  const z = apply(y, places(y, 'pp')[0]); assert.equal(exprStr(z), 'x^{21} · x^{−19}');
  assert.equal(exprStr(apply(z, places(z, 'mul')[0])), 'x^{2}');
  const p = apply(x, places(x, 'pp')[0]); assert.equal(places(p, 'div').length, 2); assert.equal(places(p, 'mul').length, 1);
});
test('multiplying inside the brackets first is legal too', () => {
  const x = { num: [mk.G(4, mk.P('x', 3), mk.P('x', 2))], den: [mk.P('x', 9)] };
  const ex = { x, ans: { x: 11 } };
  assert.equal(places(x, 'mul').length, 1); assert.ok(walk(ex, x, { env: { x: 2n }, steps: 0 }) >= 2);
});
test('hints: never the answer as "= n", always the right rule; empty and half-empty are not mistakes', () => {
  for (let i = 0; i < 6000; i++) {
    const ex = make(i % 8); let x = ex.x;
    while (!isDone(x)) {
      const all = OPS.flatMap((op) => places(x, op)), p = all[Math.floor(Math.random() * all.length)], ss = slots(x, p);
      assert.ok(check(ss, []).note && check(ss, ss.map(() => 'x')).note);
      if (ss.length > 1) assert.equal(check(ss, [String(ss[0].ans)]).at, 1);
      for (const s of ss) {
        const wrong = new Set([s.ans + 1, s.ans - 1, -s.ans, 0, 1, s.a, s.n, s.b, s.a + s.n, s.a * s.n, s.a + s.b, s.b - s.a, s.a - s.b, ...(s.es ? [s.es[0] * s.es[1], s.es[0] - s.es[1], s.es[1] - s.es[0]] : [])].filter((t) => Number.isInteger(t) && t !== s.ans));
        for (const t of wrong) {
          const h = hint(s, t);
          assert.ok(!/undefined|NaN|Infinity/.test(h));
          const calc = { expMul: '·', expAdd: '+', expSub: '−' }[s.kind];
          if (calc) assert.ok(h.includes(` ${calc} `), h);
          assert.ok(!h.includes(`= ${s.ans}`));
        }
      }
      const vals = ss.map((s) => String(s.ans)); vals[ss.length - 1] = String(ss[ss.length - 1].ans + 1);
      const r = check(ss, vals); assert.equal(r.bad.filter(Boolean).length, 1); assert.ok(r.bad[ss.length - 1]);
      x = apply(x, p);
    }
  }
});
test('buttons: his three, and "חזקה אפס" only where there is one', () => {
  for (let pat = 0; pat < 8; pat++) { const b = buttons(make(pat).x).map((k) => k.name); assert.equal(b.length, pat === 6 ? 4 : 3); assert.ok(b.includes('כפל חזקות') && b.includes('חילוק חזקות')); }
  const e2 = make(2).x; assert.match(otherStart(e2, 'pp'), /חילוק חזקות/); assert.equal(otherStart(make(0).x, 'pp'), '');
});
test('the deck: his pattern first, all 8 patterns in every round, no repeats in a row', () => {
  for (let r = 0; r < 300; r++) { const next = makeDeck(); const s = Array.from({ length: 24 }, () => next().pat); assert.equal(s[0], 2); for (let i = 1; i < 24; i++) assert.notEqual(s[i], s[i - 1]); for (let k = 0; k < 24; k += 8) assert.equal(new Set(s.slice(k, k + 8)).size, 8); }
});
