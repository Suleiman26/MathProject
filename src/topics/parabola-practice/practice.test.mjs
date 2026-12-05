// node --test src/topics/parabola-practice/practice.test.mjs
// Checks the practice logic of chapters 5, 6, 8 (fixes board #142, #144, #147) on thousands of generated questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fmtQ, num, vertexYCheck, pointCheck, rootsFunction, rootsOf, rootsCheck, fitTask, fitCheck, snapW, yIntFunction, FIT_RANGE, FIT_STEPS } from './practice.js';

// a copy of Sulaiman's makeFunction from Topic.jsx (the chapters call the real one)
const evalY = (a, b, c, x) => a * x * x + b * x + c;
function makeFunction(forceSymmetric = false, allowSymmetric = true, integerVertex = false) {
  const as = [1, -1, 2, -2];
  const a = as[Math.floor(Math.random() * as.length)];
  let r1, r2;
  if (forceSymmetric || (allowSymmetric && !integerVertex && Math.random() < 0.2)) {
    r1 = -(Math.floor(Math.random() * 4) + 1); r2 = -r1;
  } else {
    let tries = 0;
    do { r1 = Math.floor(Math.random() * 9) - 4; r2 = Math.floor(Math.random() * 9) - 4; tries++; if (tries > 200) break; }
    while (r2 === r1 || (!allowSymmetric && r1 + r2 === 0) || (integerVertex && (r1 + r2) % 2 !== 0));
  }
  const b = a * (-(r1 + r2)), c = a * r1 * r2;
  const vx = -b / (2 * a), vy = evalY(a, b, c, vx);
  if (Math.abs(vx) > 7 || Math.abs(vy) > 7) return makeFunction(forceSymmetric, allowSymmetric, integerVertex);
  return { a, b, c, r1, r2, vx, vy };
}

test('formula text', () => {
  assert.equal(fmtQ(1, -4, 1), 'y = x² − 4x + 1');
  assert.equal(fmtQ(-1, -2, 0), 'y = −x² − 2x');
  assert.equal(fmtQ(-2, 1, -6), 'y = −2x² + x − 6');
  assert.equal(fmtQ(2, 0, 0), 'y = 2x²');
  assert.equal(num('−3'), -3); assert.equal(num(' 2,5 '), 2.5); assert.equal(num('3/2'), 1.5);
  assert.ok(Number.isNaN(num(''))); assert.ok(Number.isNaN(num('a'))); assert.ok(Number.isNaN(num('1/0')));
});

test('ch.5 vertex: y alone, then the point (3000 questions)', () => {
  for (let i = 0; i < 3000; i++) {
    const { a, b, c, vx, vy } = makeFunction(false, true, true);
    assert.ok(Number.isInteger(vx) && Number.isInteger(vy), 'whole-number vertex');
    assert.equal(-b / (2 * a), vx);
    assert.equal(a * vx * vx + b * vx + c, vy);
    assert.equal(vertexYCheck(a, b, c, vx, String(vy)).code, 'ok');
    assert.equal(vertexYCheck(a, b, c, vx, m(vy)).code, 'ok');
    assert.notEqual(vertexYCheck(a, b, c, vx, String(vy + 1)).code, 'ok');
    assert.equal(vertexYCheck(a, b, c, vx, '').code, 'invalid');
    assert.equal(pointCheck(vx, vy, String(vx), String(vy)).code, 'ok');
    if (vx !== vy) assert.equal(pointCheck(vx, vy, String(vy), String(vx)).code, 'swap');
    assert.equal(pointCheck(vx, vy, String(vx), String(vy + 1)).code, 'y');
    assert.equal(pointCheck(vx, vy, String(vx + 1), String(vy)).code, 'x');
  }
  // the named slips: y = x² + 4x + 1 at x = −2 → y = −3
  assert.equal(vertexYCheck(1, 4, 1, -2, '-3').code, 'ok');
  assert.equal(vertexYCheck(1, 4, 1, -2, '-11').code, 'sq-sign'); // −4 − 8 + 1
  assert.equal(vertexYCheck(1, 4, 1, -2, '13').code, 'bx-sign');  // 4 + 8 + 1
  assert.equal(vertexYCheck(1, 4, 1, -2, '-4').code, 'no-c');
  assert.equal(vertexYCheck(2, -8, 1, 2, '1').code, 'a-in');      // (2·2)² − 16 + 1 = 1 (right: 8 − 16 + 1 = −7)
});
const m = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));

test('ch.8 roots: data and checking (3000 questions)', () => {
  const seen = { 0: 0, 1: 0, 2: 0 };
  for (let i = 0; i < 3000; i++) {
    const f = rootsFunction(makeFunction);
    const { a, b, c } = f;
    assert.ok([a, b, c].every(Number.isInteger), 'whole coefficients');
    const d = b * b - 4 * a * c, rs = rootsOf(a, b, c);
    seen[rs.length]++;
    assert.equal(rs.length, d < 0 ? 0 : d === 0 ? 1 : 2);
    for (const r of rs) { assert.ok(Number.isInteger(r), 'whole-number roots'); assert.ok(evalY(a, b, c, r) === 0); }
    if (rs.length === 2) {
      assert.deepEqual([...rs].sort((p, q) => p - q), [f.r1, f.r2].sort((p, q) => p - q));
      assert.equal(rootsCheck(a, b, c, String(rs[0]), String(rs[1]), false).code, 'ok');
      assert.equal(rootsCheck(a, b, c, m(rs[1]), m(rs[0]), false).code, 'ok');
      assert.equal(rootsCheck(a, b, c, String(rs[0]), '', false).code, 'one-only');
      assert.equal(rootsCheck(a, b, c, String(rs[0]), String(rs[0]), false).code, 'twice');
      assert.equal(rootsCheck(a, b, c, String(rs[0]), String(Math.max(...rs) + 1), false).code, 'one-wrong');
      assert.equal(rootsCheck(a, b, c, '', '', true).code, 'not-none');
    } else if (rs.length === 1) {
      assert.equal(rootsCheck(a, b, c, String(rs[0]), '', false).code, 'ok');
      assert.equal(rootsCheck(a, b, c, String(rs[0]), String(rs[0]), false).code, 'ok');
      assert.equal(rootsCheck(a, b, c, String(rs[0] + 1), '', false).code, 'wrong');
      assert.equal(rootsCheck(a, b, c, '', '', true).code, 'not-none');
    } else {
      assert.ok(d < 0);
      assert.equal(rootsCheck(a, b, c, '', '', true).code, 'ok');
      assert.equal(rootsCheck(a, b, c, '1', '2', false).code, 'neg');
    }
    assert.equal(rootsCheck(a, b, c, '', '', false).code, 'empty');
    // the parabola stays inside the chapter's graph (±8)
    assert.ok(Math.abs(-b / (2 * a)) <= 7 && Math.abs(evalY(a, b, c, -b / (2 * a))) <= 7);
  }
  assert.ok(seen[0] > 250 && seen[1] > 250 && seen[2] > 1800, JSON.stringify(seen));
  // slips: y = x² − 2x − 3 → (2 ± 4)/2 → 3, −1
  assert.equal(rootsCheck(1, -2, -3, '6', '-2', false).slip, 'no-div');
  assert.equal(rootsCheck(1, -2, -3, '9', '-7', false).slip, 'no-sqrt');
  assert.equal(rootsCheck(1, -2, -3, '1', '-3', false).slip, 'sign');
  assert.equal(rootsCheck(1, -2, -3, '5', '-3', false).slip, 'part-div');
  // y = −x² + 4 → (0 ± 4)/(−2) → −2, 2: no "sign" slip possible (−r is the other root)
  assert.equal(rootsCheck(-1, 0, 4, '2', '-2', false).code, 'ok');
  // y = −x² + 2x + 3 → (−2 ± 4)/(−2) → −1, 3; "1, −3" = sign of the division
  assert.equal(rootsCheck(-1, 2, 3, '1', '-3', false).slip, 'sign');
  // irrational roots are accepted rounded: x² − 2 → ±1.414
  assert.equal(rootsCheck(1, 0, -2, '1.41', '-1.4', false).code, 'ok');
  assert.notEqual(rootsCheck(1, 0, -2, '1.3', '-1.41', false).code, 'ok');
});

test('ch.6 shape through vertex + point (3000 questions)', () => {
  const kinds = new Set();
  for (let i = 0; i < 3000; i++) {
    const t = fitTask();
    const { a, h, k, px, py, mx } = t;
    for (const v of [h, k, px, py, mx]) { assert.ok(Number.isInteger(v), 'whole units'); assert.ok(Math.abs(v) <= FIT_RANGE - 1, 'inside the grid'); }
    assert.equal(a * (px - h) ** 2 + k, py, 'the point is on the parabola');
    assert.equal(a * (mx - h) ** 2 + k, py, 'its mirror too');
    assert.notEqual(px, h);
    assert.ok(FIT_STEPS.includes(Math.abs(a)) && snapW(Math.abs(a)) === Math.abs(a));
    assert.ok(Math.sign(py - k) === Math.sign(a), 'the point is on the side the parabola opens to');
    kinds.add(Math.abs(a) + '/' + Math.abs(px - h));
    const s = Math.sign(a), w = Math.abs(a);
    assert.equal(fitCheck(t, { sign: s, h, k, w }).code, 'ok');
    assert.equal(fitCheck(t, { sign: -s, h, k, w }).code, 'open');
    assert.equal(fitCheck(t, { sign: 0, h, k, w }).code, 'shape');
    assert.equal(fitCheck(t, { sign: s, h: h + 1, k, w }).code, 'vertex');
    const i0 = FIT_STEPS.indexOf(w);
    if (i0 < FIT_STEPS.length - 1) assert.equal(fitCheck(t, { sign: s, h, k, w: FIT_STEPS[i0 + 1] }).code, 'narrow');
    if (i0 > 0) assert.equal(fitCheck(t, { sign: s, h, k, w: FIT_STEPS[i0 - 1] }).code, 'wide');
  }
  assert.ok(kinds.size >= 7, [...kinds].join(' '));
  // ch.7 (board #143): the function, its vertex and y-intercept agree; the shape task is the same data
  for (let i = 0; i < 3000; i++) {
    const { a, b, c, vx, vy, fit } = yIntFunction();
    assert.ok([a, b, c, vx, vy].every(Number.isInteger));
    assert.equal(-b / (2 * a), vx); assert.equal(a * vx * vx + b * vx + c, vy);
    assert.equal(fit.py, c); assert.equal(fit.px, 0);
    assert.equal(fit.a * (fit.px - fit.h) ** 2 + fit.k, fit.py);
    assert.equal(a * fit.mx * fit.mx + b * fit.mx + c, c, 'mirror of the y-intercept');
    for (const v of [fit.h, fit.k, fit.py, fit.mx]) assert.ok(Math.abs(v) <= FIT_RANGE - 1);
    assert.equal(fitCheck(fit, { sign: Math.sign(a), h: vx, k: vy, w: Math.abs(a) }).code, 'ok');
  }
  assert.equal(snapW(0.3), 0.25); assert.equal(snapW(1.2), 1); assert.equal(snapW(1.3), 1.5); assert.equal(snapW(9), 5);
});
