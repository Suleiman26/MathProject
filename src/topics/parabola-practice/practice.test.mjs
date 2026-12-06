// node --test src/topics/parabola-practice/practice.test.mjs
// Checks the practice logic of chapters 5, 6, 8 (fixes board #142, #144, #147) on thousands of generated questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fmtQ, num, vertexYCheck, pointCheck, rootsFunction, rootsOf, rootsCheck, rootOk, rootsCount, countCheck, isShort, zeroDeltaTriples, ROOTS_MAX, fitTask, fitCheck, snapW, yIntFunction, FIT_RANGE, FIT_STEPS } from './practice.js';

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

test('ch.8 roots: random a, b, c 1–40, count, then the roots (3000 questions)', () => {
  const seen = { 0: 0, 1: 0, 2: 0 }, fns = new Set(), as = new Set(), signs = new Set();
  const r2 = (v) => Math.round(v * 100) / 100, r1 = (v) => Math.round(v * 10) / 10;
  let irr = 0;
  for (let i = 0; i < 3000; i++) {
    const f = rootsFunction();
    const { a, b, c } = f;
    for (const v of [a, b, c]) { assert.ok(Number.isInteger(v) && v !== 0 && Math.abs(v) <= ROOTS_MAX, 'whole, 1 … 40 in size'); }
    fns.add(a + ',' + b + ',' + c); as.add(a); signs.add([a, b, c].map(Math.sign).join(''));
    const d = b * b - 4 * a * c, rs = rootsOf(a, b, c), n = rs.length;
    assert.equal(f.d, d);
    seen[n]++;
    assert.equal(n, d < 0 ? 0 : d === 0 ? 1 : 2);
    assert.equal(rootsCount(a, b, c), n);
    for (const r of rs) assert.ok(Math.abs(evalY(a, b, c, r)) < 1e-6 * (1 + Math.abs(a * r * r)), 'really a root');
    // the count step: only the right number passes, a wrong one is explained with Δ
    for (const k of [0, 1, 2]) {
      const cr = countCheck(a, b, c, k);
      if (k === n) assert.equal(cr.code, 'ok');
      else { assert.equal(cr.code, 'wrong'); assert.equal(cr.want, n); assert.equal(cr.d, d); }
    }
    const short = rs.every(isShort);
    if (!short) irr++;
    if (n === 2) {
      // any order, exact, rounded to 2 places, or to 1 place
      assert.equal(rootsCheck(a, b, c, String(rs[0]), String(rs[1])).code, 'ok');
      assert.equal(rootsCheck(a, b, c, m(r2(rs[1])), m(r2(rs[0]))).code, 'ok', `${a},${b},${c} 2 places`);
      const p1 = (r) => (isShort(r) ? r : r1(r)); // 1 place only where rounding is needed (1.25 stays exact)
      // the same number twice can't tell two close roots apart ('close'), e.g. 0.1667 and 0.2 both read 0.2
      const two = (t, u) => (num(t) === num(u) ? 'close' : 'ok');
      assert.equal(rootsCheck(a, b, c, String(p1(rs[0])), String(r2(rs[1]))).code, two(String(p1(rs[0])), String(r2(rs[1]))), `${a},${b},${c} 1 place`);
      assert.equal(rootsCheck(a, b, c, String(p1(rs[1])), String(p1(rs[0]))).code, p1(rs[0]) === p1(rs[1]) ? 'close' : 'ok', `${a},${b},${c} both 1 place`);
      assert.equal(rootsCheck(a, b, c, String(r2(rs[0])).replace('.', ','), String(r2(rs[1]))).code, 'ok', 'decimal comma');
      assert.equal(rootsCheck(a, b, c, String(r2(rs[0])), '').code, 'one-only');
      assert.equal(rootsCheck(a, b, c, String(r2(rs[0])), String(r2(rs[0]))).code, rootOk(String(r2(rs[0])), rs[1], d) ? 'close' : 'twice');
      const far = Math.max(...rs) + 1.5;
      assert.equal(rootsCheck(a, b, c, String(r2(rs[0])), String(r2(far))).code, 'one-wrong');
      assert.notEqual(rootsCheck(a, b, c, String(r2(rs[0]) + 0.37), String(r2(rs[1]) + 0.37)).code, 'ok');
      if (short) assert.notEqual(rootsCheck(a, b, c, String(rs[0] + 0.01), String(rs[1])).code, 'ok', 'a short decimal must be exact');
    } else if (n === 1) {
      assert.equal(rootsCheck(a, b, c, String(rs[0])).code, 'ok');
      assert.equal(rootsCheck(a, b, c, m(r2(rs[0]))).code, 'ok');
      assert.equal(rootsCheck(a, b, c, String(rs[0] + 1)).code, 'wrong');
      assert.equal(rootsCheck(a, b, c, '').code, 'empty');
    } else {
      assert.ok(d < 0);
      assert.equal(rootsCheck(a, b, c, '1', '2').code, 'neg');
    }
    if (n) assert.equal(rootsCheck(a, b, c, '', '').code, 'empty');
  }
  console.log(`ch.8: ${fns.size} different functions of 3000, ${as.size} values of a, ${signs.size} sign patterns; ` +
    `two roots ${seen[2]}, one ${seen[1]}, none ${seen[0]}; ${irr} with roots that need rounding; Δ = 0 pool ${zeroDeltaTriples().length}`);
  assert.ok(fns.size > 2500, 'real variety: ' + fns.size);
  assert.ok(as.size >= 70 && signs.size === 8);
  assert.ok(seen[2] > 1450 && seen[2] < 1850 && seen[1] > 330 && seen[1] < 570 && seen[0] > 750 && seen[0] < 1050, JSON.stringify(seen));
  // every Δ = 0 triple really has Δ = 0 and stays inside 1 … 40
  for (const [a, b, c] of zeroDeltaTriples()) { assert.equal(b * b - 4 * a * c, 0); assert.ok([a, b, c].every((v) => v && Math.abs(v) <= 40)); }
  // rounding: x² − 2 → ±1.41421…
  assert.equal(rootsCheck(1, 0, -2, '1.41', '-1.41').code, 'ok');
  assert.equal(rootsCheck(1, 0, -2, '1.4', '−1.414').code, 'ok');
  assert.equal(rootsCheck(1, 0, -2, '1.42', '-1.41').code, 'ok');   // √2 rounded first: still fine
  assert.notEqual(rootsCheck(1, 0, -2, '1.45', '-1.41').code, 'ok');
  assert.notEqual(rootsCheck(1, 0, -2, '1.3', '-1.41').code, 'ok');
  assert.equal(rootsCheck(1, 0, -2, '1.39', '-1.41').slip, 'round');
  // a fraction root (3x² + 2x − 1 → 1/3, −1): 0.33, 0.3 and 1/3 are fine, 0.34 is not
  assert.equal(rootsCheck(3, 2, -1, '0.33', '-1').code, 'ok');
  assert.equal(rootsCheck(3, 2, -1, '0.3', '-1').code, 'ok');
  assert.equal(rootsCheck(3, 2, -1, '1/3', '-1').code, 'ok');
  assert.notEqual(rootsCheck(3, 2, -1, '0.34', '-1').code, 'ok');
  // 30x² − 19x + 3 → 1/3 and 0.3: "0.3, 0.3" asks for 2 places, "0.33, 0.3" is right, "0.3, 0.33" too
  assert.equal(rootsCheck(30, -19, 3, '0.3', '0.3').code, 'close');
  assert.equal(rootsCheck(30, -19, 3, '0.33', '0.3').code, 'ok');
  assert.equal(rootsCheck(30, -19, 3, '0.3', '0.33').code, 'ok');
  // roots −1 and −0.975 (40x² + 79x + 39): the exact "−1" belongs to −1
  assert.equal(rootsCheck(40, 79, 39, '-1', '-0.98').code, 'ok');
  assert.equal(rootsCheck(40, 79, 39, '-1', '-1').code, 'close'); // −0.975 is −1.0 to 1 place
  assert.equal(rootsCheck(1, -2, -3, '3', '3').code, 'twice');
  // slips: y = x² − 2x − 3 → (2 ± 4)/2 → 3, −1
  assert.equal(rootsCheck(1, -2, -3, '6', '-2').slip, 'no-div');
  assert.equal(rootsCheck(1, -2, -3, '9', '-7').slip, 'no-sqrt');
  assert.equal(rootsCheck(1, -2, -3, '1', '-3').slip, 'sign');
  assert.equal(rootsCheck(1, -2, -3, '5', '-3').slip, 'part-div');
  assert.equal(rootsCheck(-1, 0, 4, '2', '-2').code, 'ok');
  assert.equal(rootsCheck(-1, 2, 3, '1', '-3').slip, 'sign');
  // chapter 11 still uses his generator (whole roots) through the same step
  for (let i = 0; i < 500; i++) {
    const { a, b, c, r1: x1, r2: x2 } = makeFunction();
    assert.equal(rootsCount(a, b, c), 2);
    assert.equal(countCheck(a, b, c, 2).code, 'ok');
    assert.equal(rootsCheck(a, b, c, String(x2), String(x1)).code, 'ok');
  }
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
