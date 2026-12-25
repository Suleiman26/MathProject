/* EqBox model tests: node --test src/components/eqbox/eq-core.test.mjs
   Every config of the spec (design/eq-tools/eqbox-spec.md) is solved here the way a student would, with
   wrong and illegal moves on the way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rat, add, mul, div, parseNumber, ratDecimal, parseEquation, eqText, applyOp, readOperand, simplifyPicked,
  crossMultiply, canCross, checkGoal, goalHint, swapSides, canSimplify, families, letters, hasPi, resultOf, descText,
  denChoices, domainOf, toNum,
} from './eq-core.js';

const P = (s, opt) => { const r = parseEquation(s, opt); assert.ok(r.ok, `${s}: ${r.msg}`); return r.eq; };
const T = (eq) => eqText(eq);
/** do one op with the op-box inputs: op, typed number, letter chip ({p, v} | null), π */
function op(eq, o, n, chip = null, pi = false) {
  const k = readOperand(o, n, chip, pi);
  assert.ok(!k.err, `operand ${o}${n}: ${k.msg}`);
  const r = applyOp(eq, o, k);
  assert.ok(!r.err, `${o}${n} on ${T(eq)}: ${r.msg}`);
  return r.eq;
}
/** tap the items whose text is in `texts` on one side ('left'/'right'), then simplify */
function simp(eq, side, texts) {
  const ids = [];
  for (const t of texts) {
    const it = eq[side].find((x) => !ids.includes(x.id) && eqText({ left: [x], right: [] }).split(' = ')[0].replace(/^−/, '') === t.replace(/^−/, '')
      && (t.startsWith('−') === eqText({ left: [x], right: [] }).startsWith('−')));
    assert.ok(it, `no "${t}" on the ${side} of ${T(eq)}`);
    ids.push(it.id);
  }
  const r = simplifyPicked(eq, ids);
  assert.ok(r && !r.err, `simplify ${texts} on ${T(eq)}: ${r && r.msg}`);
  return r.eq;
}
const X = { p: 1, v: 'x' }, X2 = { p: 2, v: 'x' };

/* ── numbers ── */
test('exact fractions, no floating error', () => {
  assert.deepEqual(add(rat(1, 3), rat(1, 6)), { n: 1, d: 2 });
  assert.deepEqual(mul(rat(-2, 4), rat(6)), { n: -3, d: 1 });
  assert.deepEqual(div(rat(1, 10), rat(3, 10)), { n: 1, d: 3 });
  assert.deepEqual(add(rat(1, 10), rat(2, 10)), { n: 3, d: 10 }); // 0.1 + 0.2 = 0.3 exactly
  assert.deepEqual(parseNumber('−2.5'), { n: -5, d: 2 });
  assert.deepEqual(parseNumber('3/4'), { n: 3, d: 4 });
  assert.deepEqual(parseNumber('.5'), { n: 1, d: 2 });
  for (const bad of ['', 'x', '1/0', '1.2.3', '--2', '2-']) assert.equal(parseNumber(bad), null, bad);
  assert.equal(ratDecimal(rat(5, 2)), '2.5');
  assert.equal(ratDecimal(rat(1, 3)), null);
});

/* ── parser ── */
test('parser: the spec examples', () => {
  assert.equal(T(P('2x+3=5x-1')), '2x + 3 = 5x − 1');
  assert.equal(T(P('y-2=3x-6')), 'y − 2 = 3x − 6');
  assert.equal(T(P('3x²-6x-4=2x²-2x-4')), '3x² − 6x − 4 = 2x² − 2x − 4');
  assert.equal(T(P('3x^2-6x-4=2x^2-2x-4')), '3x² − 6x − 4 = 2x² − 2x − 4');
  assert.equal(T(P('(x+1)/3 + x/2 = 4')), '(x + 1)/3 + x/2 = 4');
  assert.equal(T(P('2πr=14π')), '2πr = 14π');
  assert.equal(T(P('2pi r = 14 pi')), '2πr = 14π');
  assert.equal(T(P('2/4=x/6', { keep: true })), '2/4 = x/6');
  assert.equal(T(P('2/4=x/6')), '1/2 = x/6');
  assert.equal(T(P('2/4 = 6/x')), '1/2 = 6/x');
  assert.equal(T(P('2/4 = 6/x', { keep: true })), '2/4 = 6/x');
});
test('parser: more forms', () => {
  assert.equal(T(P('2(x+1) = 3x')), '2(x + 1) = 3x');
  assert.equal(T(P('-(x-2)/4 = 1')), '−(x − 2)/4 = 1');
  assert.equal(T(P('(x+1) = 3')), 'x + 1 = 3');
  assert.equal(T(P('51-x = (4(21-x))')), '51 − x = 4(21 − x)');   // needless brackets around one product
  assert.equal(T(P('-(4(21-x)) = x')), '−4(21 − x) = x');
  assert.equal(T(P('x(x+1) = 6')), 'x(x + 1) = 6');          // round 2: products stay as written
  assert.equal(T(P('2/3x = 4')), '2x/3 = 4');
  assert.equal(T(P('3·x − 4 × 2 = x')), '3x − 8 = x');
  assert.equal(T(P('0.5x = 2')), 'x/2 = 2');
  assert.equal(T(P('−x = −3')), '−x = −3');
  assert.equal(T(P('πr² = 25π')), 'πr² = 25π');
  assert.equal(T(P('⁦x + 1 = 2⁩')), 'x + 1 = 2');
  assert.equal(T(P('(x+2)/5 = 3/x')), '(x + 2)/5 = 3/x');
  assert.deepEqual(letters(P('y-2=3x-6')).sort(), ['x', 'y']);
  assert.deepEqual(families(P('3x²-6x-4=2x²-2x-4')), ['x²', 'x', '1']);
  assert.ok(hasPi(P('2πr=14π')));
});
test('parser: wrong input gives a Hebrew message, never throws', () => {
  const bad = {
    '': 'p_empty', '2x+3': 'p_eq', 'x=1=2': 'p_eqs', '=5': 'p_side', 'x+=5': 'p_syntax', 'x2=4': 'p_xnum',
    '(x+1=2': 'p_paren', 'x+1)=2': 'p_paren', 'x³=8': 'p_pow', 'x^3=8': 'p_pow', '2+3=5': 'p_noLetter',
    'x$=1': 'p_char', '6/(x²+1) + 1 = 2': 'p_den', 'x/0=1': 'div0', 'x++1=2': 'p_syntax', '2x*=4': 'p_syntax',
    '((x+1)/2)=1': 'p_nested', 'x/=2': 'p_syntax',
  };
  for (const [s, code] of Object.entries(bad)) {
    const r = parseEquation(s);
    assert.equal(r.ok, false, s);
    assert.equal(r.err, code, `${s} → ${r.err}`);
    assert.match(r.msg, /[א-ת]/, s);
  }
});

/* ── config: x = number (equation-solver) ── */
test('value: 2x + 3 = 5x − 1, with a fraction root and the cancelled pair', () => {
  let e = P('2x+3=5x-1');
  assert.equal(checkGoal(e), null);
  e = op(e, '−', '3');                                  // −3 cancels +3 on the left (board #69)
  assert.equal(T(e), '2x = 5x − 1 − 3');
  e = simp(e, 'right', ['−1', '−3']);
  assert.equal(T(e), '2x = 5x − 4');
  e = op(e, '−', '5', X);
  assert.equal(T(e), '2x − 5x = −4');
  assert.ok(canSimplify(e));
  e = simp(e, 'left', ['2x', '−5x']);
  assert.equal(T(e), '−3x = −4');
  e = op(e, '÷', '-3');
  assert.equal(T(e), 'x = 4/3');
  const g = checkGoal(e);
  assert.equal(g.kind, 'value');
  const r = resultOf(g);
  assert.equal(r.text, 'x = 4/3');
  assert.ok(Math.abs(r.value - 4 / 3) < 1e-12);
});
test('value: any letter, and an empty number with the letter chip means 1', () => {
  let e = P('4m - 1 = 3m + 6');
  e = op(e, '−', '3', { p: 1, v: 'm' });               // 3m cancels on the right
  assert.equal(T(e), '4m − 1 − 3m = 6');
  e = simp(e, 'left', ['4m', '−3m']);
  assert.equal(T(e), 'm − 1 = 6');
  e = op(e, '+', '1');
  assert.equal(T(e), 'm = 6 + 1');
  assert.equal(checkGoal(e), null);
  e = simp(e, 'right', ['6', '1']);
  assert.equal(resultOf(checkGoal(e)).text, 'm = 7');
  let f = P('x + 2 = 2x');
  f = op(f, '−', '', X);
  assert.equal(T(f), '2 = 2x − x');
});
test('value: letter on the right side', () => {
  let e = P('7 = x');
  assert.equal(checkGoal(e).kind, 'value');
  e = P('10 = 2a');
  e = op(e, '÷', '2');
  const g = checkGoal(e);
  assert.equal(g.kind, 'value'); assert.equal(g.letter, 'a'); assert.equal(g.side, 'right');
});
test('value: decimal operand and decimal root', () => {
  let e = P('0.5x = 1.25');
  e = op(e, '×', '2');
  assert.equal(T(e), 'x = 5/2');
  assert.equal(resultOf(checkGoal(e)).value, 2.5);
});
test('illegal moves: ×0, ÷0, +0, empty, not a number, letter on × and ÷', () => {
  const e = P('2x+3=5x-1');
  assert.equal(readOperand('×', '0').err, 'mul0');
  assert.equal(readOperand('÷', '0').err, 'div0');
  assert.equal(readOperand('+', '0').err, 'add0');
  assert.equal(readOperand('+', '').err, 'empty');
  assert.equal(readOperand('+', 'abc').err, 'num');
  assert.equal(applyOp(e, '÷', { c: rat(0), p: 0, v: null, pi: 0 }).err, 'div0');
  assert.equal(applyOp(e, '×', { c: rat(0), p: 0, v: null, pi: 0 }).err, 'mul0');
  assert.equal(applyOp(e, '×', { c: rat(2), p: 1, v: 'x', pi: 0 }).err, 'letterMul');
  // × and ÷ ignore the letter chip (the op box hides it there)
  assert.equal(readOperand('×', '2', X).p, 0);
  for (const code of ['mul0', 'div0', 'add0', 'empty', 'num']) assert.match(readOperand(code === 'mul0' ? '×' : code === 'div0' ? '÷' : '+', code === 'empty' ? '' : code === 'num' ? 'q' : '0').msg, /[א-ת]/);
});
test('simplify: wrong picks (mixing families, across sides, only one term)', () => {
  const e = P('2x + 3 + 4 = 5x - 1');
  const [a, b, c] = e.left;
  let r = simplifyPicked(e, [a.id, b.id]);
  assert.equal(r.err, 'family');
  assert.equal(r.msg.replace(/[\u2066\u2069]/g, ''), 'לא ניתן לפשט איברים שאינם מאותה משפחה (x, מספרים)');
  r = simplifyPicked(e, [b.id, e.right[1].id]);
  assert.equal(r.err, 'sides');
  assert.equal(simplifyPicked(e, [b.id]), null);       // one term: pick one more
  assert.equal(simplifyPicked(e, []), null);
  r = simplifyPicked(e, [b.id, c.id]);
  assert.equal(T(r.eq), '2x + 7 = 5x − 1');
  assert.equal(descText(r.desc), 'מפשטים: 3 + 4');
  // a sum of zero leaves 0
  const z = P('x - x = 4');
  r = simplifyPicked(z, z.left.map((t) => t.id));
  assert.equal(T(r.eq), '0 = 4');
  assert.equal(checkGoal(r.eq).kind, 'none');
});
test('ids of untouched terms stay (stable keys for the screen)', () => {
  const e = P('2x+3=5x-1');
  const n = op(e, '−', '3');
  assert.equal(n.left[0].id, e.left[0].id);
  assert.equal(n.right[0].id, e.right[0].id);
});
test('undo/redo friendly: operations never change the old equation', () => {
  const e = P('2x+3=5x-1');
  const before = T(e);
  op(e, '÷', '2'); op(e, '+', '1', X); op(e, '−', '3'); simplifyPicked(e, [e.right[0].id, e.right[1].id]); simplifyPicked(e, [e.left[0].id, e.right[0].id]);
  assert.equal(T(e), before);
});

/* ── config: two letters, goal y = mx + b ── */
test('slope: 2y − 4x = 6 → y = 2x + 3 (put in order)', () => {
  let e = P('2y - 4x = 6');
  assert.equal(checkGoal(e, 'slope'), null);
  e = op(e, '+', '4', X);
  assert.equal(T(e), '2y = 6 + 4x');
  e = op(e, '÷', '2');
  assert.equal(T(e), 'y = 3 + 2x');
  const g = checkGoal(e, 'slope');
  assert.equal(g.kind, 'slope'); assert.ok(g.reordered);
  assert.equal(T(g.ordered), 'y = 2x + 3');
  assert.deepEqual([resultOf(g).m, resultOf(g).b], [2, 3]);
});
test('slope: y − 2 = 3x − 6, mirrored goal asks to swap', () => {
  let e = P('y-2=3x-6');
  e = op(e, '+', '2');
  assert.equal(T(e), 'y = 3x − 6 + 2');
  assert.equal(checkGoal(e, 'slope'), null);            // not simplified yet
  e = simp(e, 'right', ['−6', '2']);
  const g = checkGoal(e, 'slope');
  assert.equal(T(g.ordered), 'y = 3x − 4'); assert.equal(g.reordered, false);
  const m = P('3x + 1 = y');
  assert.equal(checkGoal(m, 'slope'), null);
  assert.equal(goalHint(m, 'slope'), 'swap');
  assert.equal(checkGoal(swapSides(m), 'slope').kind, 'slope');
  // the y-chip: subtract y on both sides
  const k = readOperand('−', '1', { p: 1, v: 'y' });
  assert.equal(T(applyOp(P('y = 2x'), '−', k).eq), '0 = 2x − y');
  // y = 5 (no x) is still a line: m = 0
  assert.equal(resultOf(checkGoal(P('y = 5'), 'slope')).m, 0);
});

/* ── config: x² terms, goal … = 0 ── */
test('zero: 3x² − 6x − 4 = 2x² − 2x − 4 → x² − 4x = 0', () => {
  let e = P('3x²-6x-4=2x²-2x-4');
  e = op(e, '−', '2', X2);
  assert.equal(T(e), '3x² − 6x − 4 − 2x² = −2x − 4');
  e = simp(e, 'left', ['3x²', '−2x²']);
  assert.equal(T(e), 'x² − 6x − 4 = −2x − 4');
  e = op(e, '+', '2', X);
  assert.equal(T(e), 'x² − 6x − 4 + 2x = −4');
  e = simp(e, 'left', ['−6x', '2x']);
  e = op(e, '+', '4');
  assert.equal(T(e), 'x² − 4x = 0');
  const g = checkGoal(e, 'zero');
  assert.equal(g.kind, 'zero');
  assert.deepEqual([resultOf(g).a, resultOf(g).b, resultOf(g).c], [1, -4, 0]);
});
test('zero: out of order is put in order; 0 on the left asks to swap; mixing x² with x is refused', () => {
  let e = P('5 + x² = 3x');
  e = op(e, '−', '3', X);
  assert.equal(T(e), '5 + x² − 3x = 0');
  const g = checkGoal(e, 'zero');
  assert.ok(g.reordered);
  assert.equal(T(g.ordered), 'x² − 3x + 5 = 0');
  const m = P('0 = x² - 4');
  assert.equal(checkGoal(m, 'zero'), null);
  assert.equal(goalHint(m, 'zero'), 'swap');
  const q = P('x² + 2x = 3');
  const r = simplifyPicked(q, q.left.map((t) => t.id));
  assert.equal(r.err, 'family');
  assert.equal(r.msg.replace(/[\u2066\u2069]/g, ''), 'לא ניתן לפשט איברים שאינם מאותה משפחה (x², x, מספרים)');
  assert.equal(checkGoal(P('x² + x + 2x = 0'), 'zero'), null);   // like terms left
});

/* ── config: x² = number ── */
test('square: 2x² − 8 = 42 → x² = 25; circle r² = 25', () => {
  let e = P('2x² - 8 = 42');
  e = op(e, '+', '8');
  assert.equal(T(e), '2x² = 42 + 8');
  assert.equal(checkGoal(e, 'square'), null);
  e = simp(e, 'right', ['42', '8']);
  e = op(e, '÷', '2');
  const g = checkGoal(e, 'square');
  assert.equal(g.kind, 'square');
  assert.equal(resultOf(g).text, 'x² = 25');
  let c = P('πr² = 25π');
  c = op(c, '÷', '', null, true);                       // ÷ π (no number = 1)
  assert.equal(T(c), 'r² = 25');
  assert.equal(checkGoal(c, 'square').letter, 'r');
});

/* ── config: fractions with a whole numerator ── */
test('fractions: (x + 1)/3 + x/2 = 4 → × 6 → brackets → x = 22/5', () => {
  let e = P('(x+1)/3 + x/2 = 4');
  assert.equal(simplifyPicked(e, [e.left[0].id]).err, 'fracFirst');
  assert.equal(simplifyPicked(e, [e.left[0].id]).msg, 'את השבר מבטלים קודם: כופלים את שני האגפים ב-3.');
  e = op(e, '×', '6');
  assert.equal(T(e), '2(x + 1) + 3x = 24');
  assert.ok(canSimplify(e));
  assert.equal(simplifyPicked(e, [e.left[0].id, e.left[1].id]).err, 'openFirst');
  const r = simplifyPicked(e, [e.left[0].id]);
  assert.equal(r.kind, 'expand');
  assert.equal(descText(r.desc), 'פותחים סוגריים: 2(x + 1)');
  e = r.eq;
  assert.equal(T(e), '2x + 2 + 3x = 24');
  e = simp(e, 'left', ['2x', '3x']);
  assert.equal(T(e), '5x + 2 = 24');
  e = op(e, '−', '2');
  assert.equal(T(e), '5x = 24 − 2');
  e = simp(e, 'right', ['24', '−2']);
  e = op(e, '÷', '5');
  assert.equal(resultOf(checkGoal(e)).text, 'x = 22/5');
});
test('fractions: × the denominator dissolves the fraction at once; × 3 on −(x − 2)/3 keeps −(…)', () => {
  let e = P('(x+1)/3 = 2');
  e = op(e, '×', '3');
  assert.equal(T(e), 'x + 1 = 6');
  let n = P('-(x-2)/3 = 1');
  n = op(n, '×', '3');
  assert.equal(T(n), '−(x − 2) = 3');
  n = simplifyPicked(n, [n.left[0].id]).eq;
  assert.equal(T(n), '−x + 2 = 3');
  // multiplying by part of the denominator keeps a smaller fraction
  let h = P('(x+1)/6 = 2');
  h = op(h, '×', '2');
  assert.equal(T(h), '(x + 1)/3 = 4');
  // dividing brackets by their factor removes them
  let d = P('2(x+1) = 8');
  d = op(d, '÷', '2');
  assert.equal(T(d), 'x + 1 = 4');
});

/* ── config: π as a factor ── */
test('π: 2πr = 14π → ÷ 2π → r = 7; ÷ π where a term has no π is refused', () => {
  let e = P('2πr=14π');
  e = op(e, '÷', '2', null, true);
  assert.equal(T(e), 'r = 7');
  assert.equal(resultOf(checkGoal(e)).text, 'r = 7');
  let s = P('2πr = 14π');
  s = op(s, '÷', '2');
  assert.equal(T(s), 'πr = 7π');
  s = op(s, '÷', '', null, true);
  assert.equal(T(s), 'r = 7');
  const bad = applyOp(P('2πr + 4 = 14π'), '÷', readOperand('÷', '2', null, true));
  assert.equal(bad.err, 'piDiv');
  const twice = applyOp(P('2πr = 14π'), '×', readOperand('×', '2', null, true));
  assert.equal(twice.err, 'pi2');
  // r = 7π is a value too (with π)
  const v = checkGoal(P('r = 7π'));
  assert.equal(v.kind, 'value'); assert.equal(v.pi, 1);
  assert.equal(resultOf(v).text, 'r = 7π');
});

/* ── config: proportion, cross-multiply ── */
test('cross: 2/4 = 6/x → 2x = 24 → x = 12', () => {
  let e = P('2/4 = 6/x', { keep: true });
  assert.ok(canCross(e));
  assert.equal(applyOp(e, '×', readOperand('×', '4')).err, 'ratioFirst');
  assert.equal(simplifyPicked(e, [e.left[0].id]).err, 'ratioFirst');
  const r = crossMultiply(e);
  assert.equal(descText(r.desc), 'הכפלה בהצלבה: 2 · x = 6 · 4');
  e = r.eq;
  assert.equal(T(e), '2x = 24');
  e = op(e, '÷', '2');
  assert.equal(resultOf(checkGoal(e)).value, 12);
});
test('cross: x/6 = 3/9, (x + 2)/5 = 3/4, and where it is not possible', () => {
  let e = P('x/6 = 3/9', { keep: true });
  e = crossMultiply(e).eq;
  assert.equal(T(e), '9x = 18');
  let g = P('(x+2)/5 = 3/4', { keep: true });
  g = crossMultiply(g).eq;
  assert.equal(T(g), '4(x + 2) = 15');
  // without keep, fractions still cross-multiply
  assert.equal(T(crossMultiply(P('(x+2)/5 = 3/4')).eq), '4(x + 2) = 15');
  assert.equal(T(crossMultiply(P('4/x = 2/5')).eq), '20 = 2x');
  const no = P('2x + 1 = 3');
  assert.equal(canCross(no), false);
  assert.equal(crossMultiply(no).err, 'crossNo');
  assert.equal(canCross(P('x = 3')), false);
});

/* ── end states ── */
test('no solution and infinitely many', () => {
  let e = P('2x + 3 = 2x + 5');
  e = op(e, '−', '2', X);
  assert.equal(T(e), '3 = 5');
  assert.equal(checkGoal(e).kind, 'none');
  assert.equal(resultOf(checkGoal(e)).text, 'אין פתרון');
  let a = P('3(x+1) = 3x + 3');
  a = simplifyPicked(a, [a.left[0].id]).eq;
  a = op(a, '−', '3', X);
  assert.equal(T(a), '3 = 3');
  assert.equal(checkGoal(a, 'value').kind, 'all');
  assert.equal(checkGoal(a, 'zero').kind, 'all');
  // letters gone but a side not simplified yet: not an end state
  assert.equal(checkGoal(P('x - x + 1 = 2')), null);
});

/* ── a whole random sweep: every op keeps the root ── */
test('random sweep: + − × ÷ and simplify never change the solution', () => {
  const val = (eq, x) => {
    const ev = (items) => items.reduce((s, it) => {
      if (it.g) return s + (it.mul.n / it.mul.d) * it.inner.reduce((a, t) => a + (t.c.n / t.c.d) * x ** t.p, 0);
      return s + (it.c.n / it.c.d) * x ** it.p;
    }, 0);
    return ev(eq.left) - ev(eq.right);
  };
  for (let n = 0; n < 300; n++) {
    const a = 1 + (n % 7), b = (n % 11) - 5, c = (n % 3), root = (n % 9) - 4;
    const d = a * root + b - c * root;
    let e = P(`${a}x + ${b} = ${c}x + ${d}`.replace(/\+ -/g, '- '));
    for (const [o, k, ch] of [['−', String(c || 1), X], ['+', '3', null], ['×', '2', null], ['÷', '-4', null]]) {
      e = op(e, o, k, ch);
      assert.ok(Math.abs(val(e, root)) < 1e-9, `${T(e)} at x = ${root}`);
    }
  }
});

/* ═══ round 2 ═══════════════════════════════════════════════════════════ */
/** the value of one side at x (exact items, as numbers) — to check that a step keeps the equation */
function evalSide(items, x) {
  const t = (m) => toNum(m.c) * (m.pi ? Math.PI : 1) * (m.p ? x ** m.p : 1);
  const poly = (P) => P.reduce((s, m) => s + t(m), 0);
  return items.reduce((s, it) => {
    if (it.r) return s + poly(it.num) / poly(it.den);
    if (it.g) return s + toNum(it.mul) * poly(it.inner);
    if (it.q) return s + toNum(it.k) * it.nf.reduce((a, P) => a * poly(P), 1) / it.df.reduce((a, P) => a * poly(P), 1);
    return s + t(it);
  }, 0);
}
const gap = (eq, x) => evalSide(eq.left, x) - evalSide(eq.right, x);
/** × a den chip: pick = index into denChoices (default: the last = the common one), n = the number in the box ('' = 1) */
function opDen(eq, pick = -1, n = '') {
  const ch = denChoices(eq);
  const c = ch[pick < 0 ? ch.length + pick : pick];
  const k = readOperand('×', n, null, false, { den: c.fs });
  assert.ok(!k.err, k.msg);
  const r = applyOp(eq, '×', k);
  assert.ok(!r.err, `× ${c.text} on ${T(eq)}: ${r.msg}`);
  return r;
}
/** tap one item (by its text) on a side and open it */
function open(eq, side, text) {
  const it = eq[side].find((x) => eqText({ left: [x], right: [] }).split(' = ')[0] === text);
  assert.ok(it, `no "${text}" on the ${side} of ${T(eq)}`);
  const r = simplifyPicked(eq, [it.id]);
  assert.ok(r && !r.err, `open ${text} on ${T(eq)}: ${r && r.msg}`);
  return r.eq;
}

test('item 5 — whole: only whole numbers in the box, and ÷ must leave whole coefficients', () => {
  assert.equal(readOperand('÷', '0.5', null, false, { whole: true }).err, 'whole');
  assert.equal(readOperand('×', '3/2', null, false, { whole: true }).err, 'whole');
  assert.ok(!readOperand('×', '−3', null, false, { whole: true }).err);
  const e = P('3x² + 4x = 2x² + 1');
  const bad = applyOp(e, '÷', readOperand('÷', '2'), { whole: true });
  assert.equal(bad.err, 'notWhole');
  assert.match(bad.msg, /מתחלקים ב-2/);
  // the same move without the option is fine (fractions are allowed elsewhere)
  assert.ok(!applyOp(e, '÷', readOperand('÷', '2')).err);
  // a ÷ that keeps whole numbers is fine
  const ok = applyOp(P('2x² + 4x = 6'), '÷', readOperand('÷', '2'), { whole: true });
  assert.equal(T(ok.eq), 'x² + 2x = 3');
  // the quadratic step-1 equation, whole numbers only all the way
  let q = P('3x²-6x-4=2x²-2x-4');
  for (const [o, n, ch] of [['−', '', X2], ['+', '2', X], ['+', '4', null]]) {
    const k = readOperand(o, n, ch, false, { whole: true });
    const r = applyOp(q, o, k, { whole: true }); assert.ok(!r.err, r.msg); q = r.eq;
  }
  assert.equal(T(q), '3x² − 6x − x² + 2x = 2x² − x²');
});

test('item 7 — a/(x + p) + b = c: × the denominator, open the brackets, solve; the domain is kept', () => {
  const e = P('6/(x+2) + 1 = 3');
  assert.equal(T(e), '6/(x + 2) + 1 = 3');
  assert.deepEqual(domainOf(e), [rat(-2)]);
  assert.deepEqual(denChoices(e).map((c) => c.text), ['(x + 2)']);
  const r = opDen(e);
  assert.equal(T(r.eq), '6 + x + 2 = 3(x + 2)');
  assert.match(descText(r.desc), /כופלים את שני האגפים ב-\(x \+ 2\), כאשר x ≠ −2/);
  for (const x of [-5, 0.5, 7]) assert.ok(Math.abs(gap(r.eq, x) - (x + 2) * gap(e, x)) < 1e-9);
  let q = open(r.eq, 'right', '3(x + 2)');
  q = simp(q, 'left', ['6', '2']);
  q = op(q, '−', '', X);
  q = simp(q, 'right', ['3x', '−x']);
  q = op(q, '−', '6');
  q = simp(q, 'left', ['8', '−6']);
  q = op(q, '÷', '2');
  const g = checkGoal(q, 'value');
  assert.equal(resultOf(g).text, 'x = 1');
  assert.equal(resultOf(g, domainOf(e)).outside, false);
});

test('item 7 — (x + r)/(x + p) = s/(x + p) + b: the solution can be the excluded value (flagged)', () => {
  const e = P('(x+1)/(x+3) = -2/(x+3) + 2', { noRatio: true });
  assert.equal(T(e), '(x + 1)/(x + 3) = −2/(x + 3) + 2');
  const r = opDen(e);
  assert.equal(T(r.eq), 'x + 1 = −2 + 2(x + 3)');
  let q = open(r.eq, 'right', '2(x + 3)');
  q = simp(q, 'right', ['−2', '6']);
  q = op(q, '−', '', X);
  q = simp(q, 'right', ['2x', '−x']);
  q = op(q, '−', '4');
  q = simp(q, 'left', ['1', '−4']);
  q = swapSides(q);
  const g = checkGoal(q, 'value');
  assert.equal(resultOf(g).text, 'x = −3');
  assert.equal(resultOf(g, domainOf(e)).outside, true);
  // without noRatio a lone fraction is a proportion (as before): no den chips there
  assert.equal(denChoices(P('(x+1)/(x+3) = 5')).length, 0);
});

test('item 7 — ch.5: x + a/x = b, kx + a/(x + p) = b, a/(x − p) + b/(x − q) = c', () => {
  const e1 = P('x + 6/x = 5');
  assert.deepEqual(denChoices(e1).map((c) => c.text), ['x']);
  const r1 = opDen(e1);
  assert.equal(T(r1.eq), 'x² + 6 = 5x');
  assert.deepEqual(domainOf(e1), [rat(0)]);
  // × (x + 1): kx(x + 1) stays a product to open
  const e2 = P('2x + 12/(x+1) = 10');
  const r2 = opDen(e2);
  assert.equal(T(r2.eq), '2x(x + 1) + 12 = 10(x + 1)');
  let q = open(r2.eq, 'left', '2x(x + 1)');
  q = open(q, 'right', '10(x + 1)');
  assert.equal(T(q), '2x² + 2x + 12 = 10x + 10');
  for (const x of [-3, 2.5, 4]) assert.ok(Math.abs(gap(q, x) - (x + 1) * gap(e2, x)) < 1e-9);
  // two denominators: the chips are each one and the common one
  const e3 = P('2/(x-1) + 3/(x+2) = 1');
  assert.deepEqual(denChoices(e3).map((c) => c.text), ['(x − 1)', '(x + 2)', '(x − 1)(x + 2)']);
  assert.deepEqual(domainOf(e3), [rat(1), rat(-2)]);
  const r3 = opDen(e3);
  assert.equal(T(r3.eq), '2(x + 2) + 3(x − 1) = (x − 1)(x + 2)');
  assert.match(descText(r3.desc), /x ≠ 1, x ≠ −2/);
  q = open(r3.eq, 'right', '(x − 1)(x + 2)');
  assert.equal(T(q), '2(x + 2) + 3(x − 1) = x² + x − 2');
  // one factor at a time works too, and stays exact
  const half = opDen(e3, 0).eq;
  assert.equal(T(half), '2 + 3(x − 1)/(x + 2) = x − 1');
  const full = opDen(half, 0).eq;
  for (const x of [-4, 0, 3.5]) assert.ok(Math.abs(gap(full, x) - (x - 1) * (x + 2) * gap(e3, x)) < 1e-9);
});

test('item 7 — squared brackets: (x + 3)²/x = 16 → × x → (x + 3)² = 16x (goal "clear"); opening (x + 3)²', () => {
  const e = P('(x+3)²/x = 16', { noRatio: true });
  assert.equal(T(e), '(x + 3)²/x = 16');
  assert.equal(checkGoal(e, 'clear'), null);
  const r = opDen(e);
  assert.equal(T(r.eq), '(x + 3)² = 16x');
  const g = checkGoal(r.eq, 'clear');
  assert.equal(g.kind, 'clear');
  assert.equal(resultOf(g).text, '(x + 3)² = 16x');
  assert.equal(T(open(r.eq, 'left', '(x + 3)²')), 'x² + 6x + 9 = 16x');
  assert.equal(T(opDen(P('(x+4)(x-4)/x = 6', { noRatio: true })).eq), '(x + 4)(x − 4) = 6x');
  assert.equal(T(P('(x-2)² = x')), '(x − 2)² = x');
  assert.equal(T(open(P('(x-2)² = x'), 'left', '(x − 2)²')), 'x² − 4x + 4 = x');
  // a fraction of a product: × the number first, then open
  const f = P('(x+2)²/4 - 1 = x');
  assert.equal(T(f), '(x + 2)²/4 − 1 = x');
  const it = f.left.find((x) => x.q);
  assert.equal(simplifyPicked(f, [it.id]).err, 'fracFirst');
  assert.equal(T(op(f, '×', '4')), '(x + 2)² − 4 = 4x');
});

test('item 7 — illegal: × an expression that is not a denominator, ÷ or + with it, tapping a fraction', () => {
  const e = P('6/(x+2) + 1 = 3');
  const other = readOperand('×', '', null, false, { den: [P('x+5=0').left] });
  assert.equal(applyOp(e, '×', other).err, 'exprMul');
  assert.equal(applyOp(e, '÷', { ...readOperand('÷', '2'), fs: denChoices(e)[0].fs }).err, 'exprOp');
  // the den chip only counts with ×: with + it is just the number
  assert.equal(readOperand('+', '2', null, false, { den: denChoices(e)[0].fs }).fs, null);
  const fr = e.left.find((x) => x.q);
  assert.equal(simplifyPicked(e, [fr.id]).err, 'denFirst');
  // + and − still work around a fraction; numbers scale it
  assert.equal(T(op(e, '−', '1')), '6/(x + 2) = 3 − 1');
  assert.equal(T(op(e, '×', '2')), '12/(x + 2) + 2 = 6');
  assert.equal(checkGoal(e, 'value'), null);
});

test('item 7 — random sweep: a/(x + p) + b = c and a/(x − p) + b/(x − q) = c stay exact after × the common denominator', () => {
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed % (b - a + 1)); };
  const nz = (a, b) => { let v = 0; while (!v) v = rnd(a, b); return v; };
  const sgn = (v) => (v < 0 ? `-${-v}` : `+${v}`);
  for (let i = 0; i < 120; i++) {
    const a = nz(-9, 9), b = rnd(-6, 6), c = rnd(-6, 6), p = nz(-6, 6), q = nz(-6, 6);
    const s1 = `${a}/(x${sgn(p)})${b ? sgn(b) : ''}=${c}`;
    const e1 = P(s1, { noRatio: true });
    const r1 = opDen(e1).eq;
    assert.ok(!checkGoal(e1, 'clear') && checkGoal(r1, 'clear'), s1);
    for (const x of [-7.5, 0.25, 3, 11]) if (x !== -p) assert.ok(Math.abs(gap(r1, x) - (x + p) * gap(e1, x)) < 1e-6, s1);
    if (p === q) continue;
    const s2 = `${a}/(x${sgn(-p)})${sgn(b || 1)}/(x${sgn(-q)})=${c}`;
    const e2 = P(s2);
    const r2 = opDen(e2).eq;
    for (const x of [-7.5, 0.25, 11.5]) assert.ok(Math.abs(gap(r2, x) - (x - p) * (x - q) * gap(e2, x)) < 1e-6, s2);
  }
});

test('item 8 — Greek letters are unknowns (θ, α, β), π stays a number', () => {
  const e = P('2θ + 10 = 70');
  assert.deepEqual(letters(e), ['θ']);
  let q = op(e, '−', '10');
  q = simp(q, 'right', ['70', '−10']);
  q = op(q, '÷', '2');
  assert.equal(resultOf(checkGoal(q, 'value')).text, 'θ = 30');
  assert.deepEqual(letters(P('3α = 12')), ['α']);
  assert.deepEqual(letters(P('β/4 + 1 = 3')), ['β']);
  assert.deepEqual(letters(P('πr² = 25π')), ['r']);
  // the circle's arc formula as a string: 12πθ/360 = 3π  (read as πθ/30 = 3π) → ÷ π → × 30
  let c = P('12πθ/360 = 3π');
  c = op(c, '÷', '', null, true);
  c = op(c, '×', '30');
  assert.equal(resultOf(checkGoal(c, 'value')).text, 'θ = 90');
});

test('item 9 — π typed in the number box is the π factor (like the π chip)', () => {
  assert.deepEqual(readOperand('÷', '2π'), { c: rat(2), p: 0, v: null, pi: 1, fs: null });
  assert.deepEqual(readOperand('÷', 'π'), { c: rat(1), p: 0, v: null, pi: 1, fs: null });
  assert.deepEqual(readOperand('÷', '−π').c, rat(-1));
  assert.equal(readOperand('÷', '2ππ').err, 'num');
  assert.equal(readOperand('÷', 'π2').pi, 1);
  // typed π and the chip together are still one π
  assert.equal(readOperand('÷', '2π', null, true).pi, 1);
  const r = applyOp(P('2πr = 14π'), '÷', readOperand('÷', '2π'));
  assert.ok(!r.err, r.msg);
  assert.equal(resultOf(checkGoal(r.eq, 'value')).text, 'r = 7');
});
