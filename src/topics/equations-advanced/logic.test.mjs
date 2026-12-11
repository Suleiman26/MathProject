// node --test src/topics/equations-advanced/logic.test.mjs
// Improve2 (2026-12-11): the generators and answer checkers of chapters 4–7, taken straight out of Topic.jsx
// (plain-JS functions only), run on thousands of questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SRC = readFileSync(new URL('./Topic.jsx', import.meta.url), 'utf8');
// a top-level function by brace matching, or a one-line top-level const
function grab(name) {
  let i = SRC.indexOf(`\nfunction ${name}(`);
  if (i >= 0) {
    let k = SRC.indexOf('{', SRC.indexOf(')', i)), depth = 0;
    for (; k < SRC.length; k++) { if (SRC[k] === '{') depth++; else if (SRC[k] === '}' && --depth === 0) break; }
    return SRC.slice(i, k + 1);
  }
  i = SRC.indexOf(`\nconst ${name} = `);
  if (i < 0) throw new Error('missing ' + name);
  return SRC.slice(i, SRC.indexOf('\n', i + 1));
}
const NAMES = ['gcd', 'rand', 'randNonZero', 'pick', 'mn', 'sgnTerm', 'numOf', 'iso', 'parseExpr', 'parseExpr2',
  'checkLCDStr', 'checkLCDQuad', 'solsFb', 'makeQuadEq', 'makeFactoring', 'checkFactoredText', 'pickWhy', 'expandWhy'];
const F = new Function(NAMES.map(grab).join('\n') + `\nreturn {${NAMES.join(',')}};`)();
const strip = (t) => t.replace(/[⁦⁩]/g, '');

test('typed numbers: a real minus, spaces and a plus sign count', () => {
  assert.equal(F.numOf('−3'), -3); assert.equal(F.numOf(' - 3 '), -3); assert.equal(F.numOf('+4'), 4);
  assert.ok(Number.isNaN(F.numOf(''))); assert.ok(Number.isNaN(F.numOf('3x'))); assert.ok(Number.isNaN(F.numOf('1/2')));
});

test('common denominator x + p: any order, brackets, a real minus', () => {
  assert.ok(F.checkLCDStr('x+3', 3)); assert.ok(F.checkLCDStr('3+x', 3)); assert.ok(F.checkLCDStr('(x + 3)', 3));
  assert.ok(F.checkLCDStr('x−2', -2)); assert.ok(F.checkLCDStr('-2+x', -2)); assert.ok(F.checkLCDStr('x', 0));
  assert.ok(!F.checkLCDStr('x-3', 3)); assert.ok(!F.checkLCDStr('3', 3)); assert.ok(!F.checkLCDStr('2x+3', 3));
  assert.ok(!F.checkLCDStr('x+3x', 3)); assert.ok(!F.checkLCDStr('', 3));
  // level 3: (x − p)(x − q)
  assert.ok(F.checkLCDQuad('(x-2)(x+1)', 2, -1)); assert.ok(F.checkLCDQuad('(x+1)(x−2)', 2, -1));
  assert.ok(F.checkLCDQuad('(-2+x)(1+x)', 2, -1)); assert.ok(F.checkLCDQuad('(x-2)·(x+1)', 2, -1));
  assert.ok(!F.checkLCDQuad('(x+2)(x-1)', 2, -1)); assert.ok(!F.checkLCDQuad('(x-2)', 2, -1));
});

test('ch.5 equations (3000 per level): right solutions, and level 2 also gives a solution the domain rejects', () => {
  let rejected = 0;
  for (const lv of [1, 2, 3]) {
    for (let i = 0; i < 3000; i++) {
      const e = F.makeQuadEq(lv), [s1, s2] = e.solutions, J = JSON.stringify(e);
      assert.ok(s1 < s2, 'two different solutions ' + J);
      for (const r of e.solutions) assert.equal(e.quadA * r * r + e.quadB * r + e.quadC, 0, 'root of ax²+bx+c ' + J);
      const d = e.display, out = e.solutions.filter((r) => e.forbiddenX.includes(r));
      if (d.type === 'x2_plus_sx_over_xPlusP_eq_t_over_xPlusP') {
        rejected++;
        assert.deepEqual(e.forbiddenX, [-d.p]);
        assert.equal(out.length, 1, 'exactly one solution is rejected ' + J);
        const ok = e.solutions.find((r) => r !== -d.p);
        assert.equal(ok * ok + d.s * ok, d.t, 'the kept solution solves the original equation ' + J);
        assert.ok(ok + d.p !== 0 && Math.abs(d.t) <= 30 && Math.abs(d.s) <= 10, J);
      } else {
        assert.equal(out.length, 0, 'no solution makes a denominator 0 ' + J);
        if (lv === 1) for (const r of e.solutions) assert.equal(r + d.a / r, d.b, J);
        if (lv === 2) for (const r of e.solutions) assert.equal(d.k * r + d.a / (r + d.p), d.b, J);
        if (lv === 3) for (const r of e.solutions) assert.ok(Math.abs(d.a / (r - d.p) + d.b / (r - d.q) - d.c) < 1e-9, J);
      }
    }
  }
  assert.ok(rejected > 600, 'level 2 practises the rejected solution often: ' + rejected);
});

test('ch.6 factoring: any correct factorisation counts, a wrong one does not (3000 questions)', () => {
  assert.ok(F.checkFactoredText('(x-5)(x-5)', 'sq_minus', 1, 5));
  assert.ok(F.checkFactoredText('(x−5)²', 'sq_minus', 1, 5));
  assert.ok(F.checkFactoredText('(x-5)^2', 'sq_minus', 1, 5));
  assert.ok(F.checkFactoredText('(3-x)(x+3)', 'diff_sq', 1, 3) === false);
  assert.ok(F.checkFactoredText('(x+3)(x-3)', 'diff_sq', 1, 3));
  assert.ok(F.checkFactoredText('(2x+3)²', 'sq_plus', 2, 3));
  assert.ok(!F.checkFactoredText('(x+5)²', 'sq_minus', 1, 5));
  assert.ok(!F.checkFactoredText('x²-10x+25', 'sq_minus', 1, 5));
  assert.ok(!F.checkFactoredText('(x-25)', 'sq_minus', 1, 5));
  assert.ok(!F.checkFactoredText('(2x+3)²', 'sq_plus', 1, 3));
  for (let i = 0; i < 3000; i++) {
    const ex = F.makeFactoring(1 + (i % 3)), { type, n, b } = ex, a = n === 1 ? 'x' : `${n}x`, J = JSON.stringify(ex);
    const right = type === 'sq_plus' ? [`(${a}+${b})²`, `(${a}+${b})(${b}+${a})`]
      : type === 'sq_minus' ? [`(${a}−${b})²`, `(${a}-${b})(${a}-${b})`] : [`(${a}+${b})(${a}-${b})`, `(${a}-${b})(${b}+${a})`];
    for (const r of right) assert.ok(F.checkFactoredText(r, type, n, b), r + ' ' + J);
    const wrong = type === 'sq_plus' ? `(${a}-${b})²` : type === 'sq_minus' ? `(${a}+${b})(${a}-${b})` : `(${a}-${b})²`;
    assert.ok(!F.checkFactoredText(wrong, type, n, b), wrong + ' ' + J);
    assert.ok(!F.checkFactoredText(`(${a}+${b + 1})²`, type, n, b), J);
  }
});

test('ch.6 smart messages: the formula pick and the classic expansion mistakes', () => {
  assert.match(F.pickWhy('sq_minus', 'diff_sq', 'fact'), /שלושה איברים/);
  assert.match(F.pickWhy('diff_sq', 'sq_plus', 'fact'), /שני איברים/);
  assert.match(F.pickWhy('sq_minus', 'sq_plus', 'fact'), /מינוס/);
  assert.match(F.pickWhy('sq_plus', 'diff_sq', 'exp'), /סוגריים אחד/);
  const P = (t) => F.parseExpr2(t);
  const W = { x2: 1, x1: 6, x0: 9 };   // (x + 3)²
  assert.match(F.expandWhy(P('x²+9'), W), /חסר האיבר האמצעי/);
  assert.match(F.expandWhy(P('x²+3x+9'), W), /שכחתם את ה־2/);
  assert.match(F.expandWhy(P('x²-6x+9'), W), /הסימן של האיבר האמצעי/);
  assert.match(F.expandWhy(P('x²+6x-9'), W), /תמיד חיובי/);
  assert.match(strip(F.expandWhy(P('2x²+12x+9'), { x2: 4, x1: 12, x0: 9 })), /\(2x\)² = 4x²/);
  assert.match(F.expandWhy(P('x²+6x-9'), { x2: 1, x1: 0, x0: -9 }), /מבטלים/);
  assert.equal(F.expandWhy(P('x²+7x+9'), W), '');
});

test('two solutions: why they are wrong', () => {
  assert.match(strip(F.solsFb(-2, 3, [-3, 2])), /לסימנים.*x = −3/);
  assert.match(strip(F.solsFb(2, 5, [-3, 2])), /x = 2 נכון/);
  assert.match(F.solsFb(4, 5, [-3, 2]), /הציבו/);
});

/* Board #176: the old ch. 6 "כפל מקוצר" was split. Its generators moved as they were; ch. 1 "מקרים מיוחדים" draws
   the expansion questions one formula at a time (makeExpansionOf), ch. 6 "הכל יחד" now also has the two solving tabs. */
const M = new Function([...NAMES, 'makeExpansion', 'makeExpansionOf', 'makeLinearSM', 'makeQuadSM'].map(grab).join('\n')
  + '\nreturn { makeExpansionOf, makeLinearSM, makeQuadSM };')();

test('ch.1 "מקרים מיוחדים": every part gives only its own formula, at every level (3 × 3 × 1000 questions)', () => {
  for (const type of ['sq_plus', 'sq_minus', 'diff_sq']) {
    for (const lv of [1, 2, 3]) {
      const seen = new Set();
      for (let i = 0; i < 1000; i++) {
        const ex = M.makeExpansionOf(lv, type), { n, b, expr } = ex, J = JSON.stringify(ex);
        assert.equal(ex.type, type, J);
        // the shown brackets, opened by hand, give exactly the expected expression
        const want = type === 'sq_plus' ? [n * n, 2 * n * b, b * b] : type === 'sq_minus' ? [n * n, -2 * n * b, b * b] : [n * n, 0, -b * b];
        assert.deepEqual([expr.x2, expr.x1, expr.x0], want, J);
        assert.ok(b >= 2 && b <= 9 && F.gcd(n, b) === 1, J);
        assert.ok(lv === 1 ? n === 1 : lv === 2 ? n <= 2 : n >= 2, 'level decides the coefficient of x ' + J);
        seen.add(`${n},${b}`);
      }
      assert.ok(seen.size >= (lv === 1 ? 8 : 6), `${type} level ${lv}: only ${seen.size} different questions`);
    }
  }
});

test('ch.6 "הכל יחד" › solving with the formulas (moved): every equation has the stated solution (2000 per level)', () => {
  for (const lv of [1, 2, 3]) {
    for (let i = 0; i < 2000; i++) {
      const e = M.makeLinearSM(lv), J = JSON.stringify(e);
      assert.ok(e.a !== 0 && e.b !== 0 && e.a !== e.b && e.c !== 0, J);
      assert.equal((e.x + e.a) ** 2 - (e.x + e.b) ** 2, e.c, '(x+a)² − (x+b)² = c at the solution ' + J);
      assert.equal(e.xCoeff * e.x + e.constant, e.c, J);
      const q = M.makeQuadSM(lv), K = JSON.stringify(q);
      assert.ok(q.x1 > q.x2, K);
      for (const r of [q.x1, q.x2]) assert.equal((r + q.a) ** 2 - q.b ** 2, 0, '(x+a)² − b² = 0 ' + K);
      assert.equal(q.B, 2 * q.a, K); assert.equal(q.C, q.a * q.a - q.b * q.b, K);
    }
  }
});
