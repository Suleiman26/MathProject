/* qtypes lf-9-1-b "על ישר אחד?": node --test src/topics/linear-function/collinear.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, okSlope, check1, solved1, right2, msg2, why2, head, NAMES } from './collinear.js';
import { slopeTrap } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 8 && s.length <= 190;
const N = 4000;

test('cards: every slope typeable (whole or half, never 0 / ±1), whole points, ranges, shares', () => {
  const r = seeded(41);
  const k = { colEq: 0, colDiff: 0, offDy: 0, offE: 0 };
  let half = 0, col = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const { A, B, C } = it;
    assert.ok(A.x < B.x && B.x < C.x && A.x >= -6 && C.x <= 9);
    assert.ok(B.x - A.x <= 4 && C.x - B.x <= 4);
    for (const p of [A, B, C]) { assert.ok(Number.isInteger(p.x) && Number.isInteger(p.y)); assert.ok(Math.abs(p.y) <= 15); }
    const s1 = (B.y - A.y) / (B.x - A.x), s2 = (C.y - B.y) / (C.x - B.x);
    assert.equal(s1, it.m1); assert.equal(s2, it.m2);
    for (const s of [s1, s2]) { assert.ok(okSlope(s), String(s)); assert.ok(s !== 0 && Math.abs(s) !== 1); assert.ok(Number.isInteger(s * 2)); }
    assert.equal(it.col, s1 === s2);
    if (it.kind === 'offDy') { assert.equal(it.dy1, it.dy2); assert.notEqual(it.d1, it.d2); }
    if (it.kind === 'offE') assert.notEqual(it.dy1, it.dy2);
    k[it.kind]++; if (it.col) col++;
    if (!Number.isInteger(s1) || !Number.isInteger(s2)) half++;
    assert.ok(small(head(it)));
  }
  const pc = (a) => (100 * a) / N;
  console.log(`col ${pc(col).toFixed(1)}% (eq Δx ${pc(k.colEq).toFixed(1)}, diff ${pc(k.colDiff).toFixed(1)}), off same Δy ${pc(k.offDy).toFixed(1)}%, off by 1..2 ${pc(k.offE).toFixed(1)}%, half slope ${pc(half).toFixed(1)}%`);
  assert.ok(Math.abs(pc(col) - 50) < 4);
  assert.ok(Math.abs(pc(half) - 25) < 4);
});

test('shortcuts: "even y steps ⇒ yes", "even x steps ⇒ yes", "always yes", "both even ⇒ yes"', () => {
  const r = seeded(43);
  let ey = 0, ex = 0, ay = 0, both = 0, neither = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const sayY = it.dy1 === it.dy2, sayX = it.d1 === it.d2;
    if (sayY === it.col) ey++;
    if (sayX === it.col) ex++;
    if (it.col) ay++;
    if ((sayX && sayY) === it.col) both++;
    if ((!sayX && !sayY) === it.col) neither++;
  }
  const pc = (a) => (100 * a) / N;
  console.log(`even y ⇒ yes ${pc(ey).toFixed(1)}%, even x ⇒ yes ${pc(ex).toFixed(1)}%, always yes ${pc(ay).toFixed(1)}%, both even ⇒ yes ${pc(both).toFixed(1)}%, both differ ⇒ yes ${pc(neither).toFixed(1)}%`);
  assert.ok(pc(ey) <= 50);
  assert.ok(pc(ex) <= 58); // ≈ 55–56 since Fable's 0.8 → 0.4 (more "C off" cards with a different Δx)
  assert.ok(Math.abs(pc(ay) - 50) < 4);
  assert.ok(pc(both) <= 68);
  assert.ok(pc(neither) <= 72); // was ≈ 88 before Fable's change
});

test('step 1 checker: decimals and "3/2" accepted, trap keys never on a right value; step 2 lines true', () => {
  const r = seeded(47);
  let fired = new Set();
  for (let t = 0; t < N; t++) {
    const it = make(r);
    assert.deepEqual(check1(it, [String(it.m1), String(it.m2)]).ok, [true, true]);
    if (!Number.isInteger(it.m1)) assert.deepEqual(check1(it, [`${it.m1 * 2}/2`, String(it.m2)]).ok, [true, true]);
    if (!Number.isInteger(it.m2)) assert.deepEqual(check1(it, [String(it.m1), String(it.m2).replace('.', ',')]).ok, [true, true]);
    assert.ok(check1(it, ['', '2']).note);
    for (const [dy, dx, m] of [[it.dy1, it.d1, it.m1], [it.dy2, it.d2, it.m2]]) assert.equal(slopeTrap(dy, dx, m), null);
    const flip = it.d1 / it.dy1, sign = -it.m1, nodiv = it.dy1;
    for (const [v, key] of [[flip, 'flip'], [sign, 'sign'], [nodiv, 'nodiv']]) {
      const res = check1(it, [String(v), String(it.m2)]);
      const k = slopeTrap(it.dy1, it.d1, v);
      if (k) fired.add(k);
      if (v !== it.m1) { assert.deepEqual(res.ok, [false, true]); assert.ok(res.msgs[0].startsWith(NAMES[0])); assert.ok(small(res.msgs[0])); }
      // flipped and "not divided" the same number (dy² = dx): no slip key, the neutral line (Fable)
      if (flip === nodiv && key !== 'sign') assert.equal(k, null);
      else if (k) assert.equal(k, key);
    }
    for (const l of solved1(it)) assert.ok(small(l), l);
    assert.equal(right2(it), it.col ? 'yes' : 'no');
    const w = msg2(it);
    assert.ok(small(w), w);
    assert.ok(w.includes(`[[${it.m1}]]`) && w.includes(`[[${it.m2}]]`));
    if (it.kind === 'offDy') assert.ok(w.includes(it.dy1 > 0 ? 'עולה' : 'יורד') && !w.includes(it.dy1 > 0 ? 'יורד' : 'עולה ב-'));
    assert.ok(small(why2(it)));
  }
  assert.deepEqual([...fired].sort(), ['flip', 'nodiv', 'sign']);
});
