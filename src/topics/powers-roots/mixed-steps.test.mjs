import test from 'node:test';
import assert from 'node:assert/strict';
import { places, slots, apply, isDone, make, makeDeck, check, hint, nameOf, exprStr, fStr, partStr, resultStr, partsOf, otherStart, tapFactor, tapDot, tapLine, joined, mk } from './mixed-steps.js';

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

const SIDES = ['num', 'den'];
const parts = (x) => SIDES.flatMap((side) => x[side].map((_, i) => [side, i]));
const id = (pl) => JSON.stringify(partsOf(pl).map(String).sort());
const clean = (t) => assert.ok(t && !/undefined|NaN|null/.test(t), t);

/* is computing these two factors together right? decided here by numbers only: their combined value must be one power of
   the same letter (or one number), and neither may still have brackets */
function legal(x, a, b) {
  const p = x[a[0]][a[1]], q = x[b[0]][b[1]];
  if (p.t === 'g' || q.t === 'g' || p.t !== q.t) return false;
  return p.t === 'n' ? a[0] !== b[0] : p.v === q.v;
}
/** every place a student can reach by tapping; checks every tap and every note on the way */
function byTaps(x) {
  const found = new Map(), add = (pl) => found.set(id(pl), pl);
  for (const a of parts(x)) {
    const f = x[a[0]][a[1]], r = tapFactor(x, null, a), partners = parts(x).filter((b) => String(b) !== String(a) && legal(x, a, b));
    if (f.t === 'g') { assert.equal(r.place.op, f.n === 0 ? 'zero' : 'pp'); add(r.place); continue; }
    if (!partners.length) { clean(r.note); assert.ok(!r.sel && !r.place); alone(x, a, r.note); continue; }
    assert.deepEqual(r.sel, a);
    assert.deepEqual(tapFactor(x, a, a), {});                       // the same part again lets go
    for (const b of parts(x)) if (String(b) !== String(a)) {
      const s = tapFactor(x, a, b), g = x[b[0]][b[1]];
      if (g.t === 'g') { assert.equal(s.place.op, g.n === 0 ? 'zero' : 'pp'); assert.equal(id(s.place), id(tapFactor(x, null, b).place)); continue; }   // brackets open at one tap, also now
      if (legal(x, a, b)) { assert.equal(id(s.place), JSON.stringify([String(a), String(b)].sort())); add(s.place); }
      else { clean(s.note); assert.ok(!s.place); pairSays(x, a, b, s.note); }
    }
  }
  for (const side of SIDES) x[side].forEach((f, i) => {
    if (!i || joined(x[side][i - 1], f)) return;
    const r = tapDot(x, side, i - 1), ok = legal(x, [side, i - 1], [side, i]);
    assert.equal(!!r.place, ok); if (ok) add(r.place); else clean(r.note);
  });
  if (x.den.length) {
    const r = tapLine(x), can = x.num.some((_, i) => x.den.some((__, j) => legal(x, ['num', i], ['den', j])));
    if (r.place) { assert.ok(can); assert.equal(r.place.op, 'div'); add(r.place); }
    else if (r.sel) { assert.ok(can); clean(r.ask); assert.ok(x.num.filter((f) => f.t === 'p' && f.v === x.den[r.sel[1]].v).length === 2); }
    else { assert.ok(!can); clean(r.note); }
  }
  return [...found.values()];
}
const inside = (g, f) => g.f.some((k) => k.t === f.t && k.v === f.v);
/* the reasons are true: "still in brackets" only when it is, and the brackets named are really there */
function alone(x, a, note) {
  const f = x[a[0]][a[1]], gs = parts(x).map(([s, i]) => x[s][i]).filter((k) => k.t === 'g');
  if (/עדיין בתוך סוגריים/.test(note)) assert.ok(gs.some((g) => g.n !== 0 && inside(g, f) && note.includes(fStr(g))));
  else if (/כבר מחושב/.test(note)) assert.ok(gs.length && !gs.some((g) => g.n !== 0 && inside(g, f)));
  else { assert.match(note, /אין כאן עוד/); assert.equal(gs.length, 0); }
}
function pairSays(x, a, b, note) {
  const p = x[a[0]][a[1]], q = x[b[0]][b[1]];
  if (/סוגריים/.test(note)) assert.ok(p.t === 'g' || q.t === 'g');
  else if (/הוא מספר/.test(note)) assert.notEqual(p.t, q.t);
  else { assert.match(note, /הבסיסים שונים/); assert.ok(p.t === 'p' && q.t === 'p' && p.v !== q.v); }
}

/** walk EVERY order of taps; returns the number of different orders */
function walk(ex, x, seen, depth = 0) {
  assert.ok(depth <= 6);
  const env = seen.env;
  for (const s of SIDES) assert.ok(x[s].filter((f) => f.t === 'n').length <= 1);
  if (isDone(x)) {
    const got = {}; for (const f of x.num) if (f.t === 'n') got.k = f.k; else got[f.v] = f.e;
    assert.deepEqual(Object.entries(got).sort(), Object.entries(ex.ans).sort(), exprStr(ex.x));
    return 1;
  }
  const all = byTaps(x);
  for (const p of places(x)) assert.ok(all.some((q) => id(q) === id(p)), 'every legal place can be tapped');
  let ways = 0;
  for (const p of all) {
    const ss = slots(x, p), y = apply(x, p);
    for (const s of ss) { assert.ok(Number.isInteger(s.ans)); if (s.v) { assert.notEqual(s.ans, 0, `zero on the way: ${exprStr(x)}`); assert.ok(Math.abs(s.ans) <= 100); } }
    assert.ok(same(value(y, env), value(x, env)), `${exprStr(x)} → ${exprStr(y)}`);
    clean(partStr(x, p) + resultStr(x, p) + exprStr(y) + nameOf(x, p));
    assert.ok(check(ss, ss.map((s) => String(s.ans))).ok);
    seen.steps++;
    ways += walk(ex, y, seen, depth + 1);
  }
  assert.ok(ways > 0, `stuck: ${exprStr(x)}`);
  return ways;
}
test('every order of taps in every exercise reaches the same answer, every note is true (8 patterns × 1,000)', () => {
  const few = [1, 7, 3, 3, 2, 1, 2, 3];
  for (let pat = 0; pat < 8; pat++) for (let i = 0; i < 1000; i++) {
    const ex = make(pat), w = walk(ex, ex.x, { env: at(ex), steps: 0 });
    assert.ok(w >= few[pat], `pattern ${pat}: ${w} orders`);
  }
});
test('his example, ((x³)⁷ · x⁹) / x²⁸: brackets, or the quotient first; the product has to wait', () => {
  const x = { num: [mk.G(7, mk.P('x', 3)), mk.P('x', 9)], den: [mk.P('x', 28)] };
  assert.equal(tapFactor(x, null, ['num', 0]).place.op, 'pp');
  assert.match(tapDot(x, 'num', 0).note, /בלי סוגריים/);
  assert.deepEqual(tapFactor(x, null, ['num', 1]).sel, ['num', 1]);
  assert.equal(tapFactor(x, ['num', 1], ['num', 0]).place.op, 'pp'); // one tap opens brackets, also while a power is lit
  const d = tapFactor(x, ['num', 1], ['den', 0]).place; assert.equal(d.op, 'div');
  assert.equal(id(tapLine(x).place), id(d)); assert.equal(id(tapFactor(x, ['den', 0], ['num', 1]).place), id(d));
  const y = apply(x, d); assert.equal(exprStr(y), '(x^{3})^{7} · x^{−19}');
  assert.match(tapFactor(y, null, ['num', 1]).note, /עדיין בתוך סוגריים/);
  const z = apply(y, tapFactor(y, null, ['num', 0]).place); assert.equal(exprStr(z), 'x^{21} · x^{−19}');
  assert.equal(exprStr(apply(z, tapDot(z, 'num', 0).place)), 'x^{2}');
  // brackets first: two powers above, the line asks which of them
  const p = apply(x, tapFactor(x, null, ['num', 0]).place), l = tapLine(p);
  assert.deepEqual(l.sel, ['den', 0]);
  assert.equal(exprStr(apply(p, tapFactor(p, l.sel, ['num', 0]).place)), 'x^{−7} · x^{9}');
  assert.equal(exprStr(apply(p, tapFactor(p, ['num', 0], ['num', 1]).place)), '{x^{30}|x^{28}}');
});
test('a quotient with numbers and two letters: part by part, or everything with the line', () => {
  const x = { num: [mk.N(12), mk.P('x', 5), mk.P('y', 3)], den: [mk.N(4), mk.P('x', 2), mk.P('y', 7)] };
  assert.equal(exprStr(apply(x, tapLine(x).place)), '3x^{3}y^{−4}');
  assert.equal(exprStr(apply(x, tapFactor(x, ['den', 0], ['num', 0]).place)), '{3x^{5}y^{3}|x^{2}y^{7}}');
  assert.equal(exprStr(apply(x, tapFactor(x, ['num', 1], ['den', 1]).place)), '{12x^{3}y^{3}|4y^{7}}');
  assert.match(tapFactor(x, ['num', 0], ['num', 1]).note, /הוא מספר/);
  assert.match(tapFactor(x, ['num', 1], ['den', 2]).note, /הבסיסים שונים/);
});
test('hints: never the answer as "= n", always the right rule; empty and half-empty are not mistakes', () => {
  for (let i = 0; i < 6000; i++) {
    const ex = make(i % 8); let x = ex.x;
    while (!isDone(x)) {
      const all = byTaps(x), p = all[Math.floor(Math.random() * all.length)], ss = slots(x, p);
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
test('the law of a finished step, and the closing line', () => {
  const e = make(2).x; assert.match(otherStart(e, 'pp'), /חילוק חזקות/); assert.match(otherStart(e, 'div'), /חזקה של חזקה/); assert.equal(otherStart(make(0).x, 'pp'), '');
  const z = make(6).x; assert.equal(nameOf(z, tapFactor(z, null, ['num', 0]).place), 'חזקה אפס');
  const w = make(3).x; assert.equal(nameOf(w, tapFactor(w, null, ['num', 0]).place), 'חזקה של מכפלה');
});
test('the deck: his pattern first, all 8 patterns in every round, no repeats in a row', () => {
  for (let r = 0; r < 300; r++) { const next = makeDeck(); const s = Array.from({ length: 24 }, () => next().pat); assert.equal(s[0], 2); for (let i = 1; i < 24; i++) assert.notEqual(s[i], s[i - 1]); for (let k = 0; k < 24; k += 8) assert.equal(new Set(s.slice(k, k + 8)).size, 8); }
});
