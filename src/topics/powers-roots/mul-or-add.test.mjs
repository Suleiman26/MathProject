/* node --test src/topics/powers-roots/mul-or-add.test.mjs
   "כפל או חיבור?" (qtypes pr-3-1-b): every shown equality is evaluated by an independent reader of the
   shown string (exact BigInt at two letter values); its truth flag must match. The deck keeps its rules. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAIRS, TRUE_KINDS, FALSE_KINDS, ADD_KINDS, statement, shownMath, fixLine, wrongText, lesson, makeCard, makeDeck, TEXT } from './mul-or-add.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* "2x^3", "x^{12}", "(xy)^5", "x^3 · y^2", "x^3 + x^3" → BigInt with the letters' values */
function value(src, env) {
  const term = (t) => {
    t = t.trim();
    let m = /^\((\w)(\w)\)\^(?:\{(\d+)\}|(\d))$/.exec(t);
    if (m) return (env[m[1]] * env[m[2]]) ** BigInt(m[3] || m[4]);
    m = /^(\d*)(\w)\^(?:\{(\d+)\}|(\d))$/.exec(t);
    assert.ok(m, `cannot read "${t}" in "${src}"`);
    if (m[3]) assert.ok(m[3].length > 1, `braces around one digit in ${src}`);
    return BigInt(m[1] || 1) * env[m[2]] ** BigInt(m[3] || m[4]);
  };
  return src.split('+').map((s) => s.split('·').map(term).reduce((a, b) => a * b, 1n)).reduce((a, b) => a + b, 0n);
}
function holds(st, v, w) {
  const [l, r] = shownMath(st).split(' = ');
  return [[2n, 3n], [5n, 7n]].every(([a, b]) => value(l, { [v]: a, [w]: b }) === value(r, { [v]: a, [w]: b }));
}

test('every kind, every number: the truth flag matches the shown equality; fixes are right', () => {
  for (const [v, w] of PAIRS) for (const k of [...TRUE_KINDS, ...FALSE_KINDS]) for (let n = 2; n <= 6; n++) for (let m = 2; m <= 6; m++) {
    if (m === n) continue;
    const st = statement(k, v, w, n, m);
    assert.equal(holds(st, v, w), st.truth, `${k}: ${shownMath(st)}`);
    assert.equal(TRUE_KINDS.includes(k), st.truth);
    assert.equal(ADD_KINDS.has(k), st.left.includes('+'));
    if (st.fix) assert.ok(holds({ ...st, right: st.fix }, v, w), `fix of ${shownMath(st)}`);
  }
});

test("the idea's example: x³ + x³ = x⁶ false (2x³), x³ · x³ = x⁶ true... in our kinds", () => {
  assert.equal(shownMath(statement('SX', 'x', 'y', 3, 3)), 'x^3 + x^3 = x^6');
  assert.equal(statement('SX', 'x', 'y', 3, 3).fix, '2x^3');
  assert.equal(shownMath(statement('MD', 'x', 'y', 3, 3)), 'x^3 · y^3 = (xy)^3');
  assert.equal(shownMath(statement('MX', 'x', 'y', 3, 2)), 'x^3 · y^2 = (xy)^5');
  assert.equal(statement('MX', 'x', 'y', 3, 2).truth, false);
});

test('cards: 4 different kinds, 1–3 true, "+" and "·" both; deck: ~50% true, no look rule far from chance', () => {
  let tot = 0, tru = 0;
  const look = { plus: [0, 0], paren: [0, 0], two: [0, 0], same: [0, 0] };
  for (let seed = 1; seed <= 10; seed++) {
    const r = seeded(seed), deck = makeDeck(r);
    let lastPair = null; const keys = [];
    for (let i = 0; i < 2000; i++) {
      const c = deck();
      assert.notEqual(c.v, lastPair); lastPair = c.v;
      assert.ok(!keys.slice(-10).includes(c.key)); keys.push(c.key);
      assert.equal(new Set(c.rows.map((s) => s.kind)).size, 4);
      const t = c.rows.filter((s) => s.truth).length;
      assert.ok(t >= 1 && t <= 3);
      assert.ok(c.rows.some((s) => s.add) && c.rows.some((s) => !s.add));
      assert.equal(new Set(c.rows.map(shownMath)).size, 4);
      for (const s of c.rows) {
        tot++; if (s.truth) tru++;
        const f = { plus: s.add, paren: s.right.includes('('), two: /^2/.test(s.right), same: !s.add && !s.left.includes(c.w) };
        for (const k in f) if (f[k]) { look[k][0]++; if (s.truth) look[k][1]++; }
      }
    }
  }
  const share = tru / tot;
  assert.ok(Math.abs(share - 0.5) < 0.02, `true share ${share}`);
  for (const k in look) {
    const p = look[k][1] / look[k][0];
    console.log(`look rule "${k}" → true ${(100 * p).toFixed(1)}%`);
    assert.ok(p > 0.3 && p < 0.7, `${k}: ${p}`);
  }
});

test('texts: own numbers, no leftovers, balanced math', () => {
  const r = seeded(7), deck = makeDeck(r);
  for (let i = 0; i < 500; i++) {
    const c = deck();
    const all = [lesson(c.v), ...c.rows.flatMap((s) => [wrongText(s, c.v, c.w), fixLine(s, c.v, c.w) || ''])];
    for (const t of all) {
      assert.ok(!/undefined|NaN|null|\{\}|  /.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
      assert.ok(!/\]\]\.\s*\[\[/.test(t), `full stop between math pieces: ${t}`);
    }
    for (const s of c.rows) assert.ok(wrongText(s, c.v, c.w).startsWith(s.truth ? 'זה נכון' : 'זה לא נכון'));
  }
  assert.equal(TEXT.label, 'נכון או לא נכון?');
});
