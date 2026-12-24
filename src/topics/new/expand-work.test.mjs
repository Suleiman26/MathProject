/* node --test src/topics/new/expand-work.test.mjs
   Board #175: opening brackets in two written steps — what counts as a right step 1 (every term of the opened
   brackets, any order, not collected) and a right step 2 (the same value, one term of each kind, any order). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTerms, checkExpand, checkCombine, termsText, coefsOf } from './expand-work.js';

// Sulaiman's example: (x − 2)(3x + 4)
const T = [[3, 2], [4, 1], [-6, 1], [-8, 0]];
const RES = [3, -2, -8];
const ok1 = (s, want = T, expr = '') => checkExpand(s, want, expr);
const ok2 = (s, res = RES) => checkCombine(s, res);

test('reading: x², x^2, a real minus, × and · and *, spaces, brackets around one term', () => {
  assert.deepEqual(readTerms('3x² + 4x − 6x − 8').terms, T);
  assert.deepEqual(readTerms('3x^2+4x-6x-8').terms, T);
  assert.deepEqual(readTerms('3x·x + 4x – 6x − 8').terms, T);
  assert.deepEqual(readTerms('3*x^2 + 4x + (−6x) + (−8)').terms, T);
  assert.deepEqual(readTerms('X² - x').terms, [[1, 2], [-1, 1]]);
  assert.deepEqual(readTerms('-x^2').terms, [[-1, 2]]);
  assert.equal(termsText(T), '3x^2 + 4x - 6x - 8');
  assert.deepEqual(coefsOf(T), RES);
});

test('reading: what is not an expression in x is a note, never a crash', () => {
  for (const s of ['', '   ', '3x2', 'x^3', '3y + 2', '(x + 2', 'x + = 3', '3x² + 4x = 0', 'x + + 2', '3x + ', 'שלוש', '2π', '6/x', '5 5']) {
    const r = readTerms(s);
    assert.equal(r.ok, false, s);
    assert.ok(typeof r.msg === 'string' && r.msg.length > 5, s);
  }
});

test('step 1: exactly the opened terms, in any order', () => {
  assert.equal(ok1('3x² + 4x − 6x − 8').ok, true);
  assert.equal(ok1('−8 − 6x + 4x + 3x²').ok, true);
  assert.equal(ok1('4x + 3x² − 8 − 6x').ok, true);
  assert.equal(ok1('3x*x + 4x - 6x - 8').ok, true);                       // x·x is x²
  assert.deepEqual(ok1('−6x + 3x^2 + 4x − 8').terms, [[-6, 1], [3, 2], [4, 1], [-8, 0]]);   // shown in the student's order
});

test('step 1: already collected (the same value, fewer terms) is a note, not a mistake', () => {
  for (const s of ['3x² − 2x − 8', '3x^2-2x-8', '-2x + 3x^2 - 8']) {
    const r = ok1(s);
    assert.equal(r.ok, false, s); assert.equal(r.format, true, s); assert.match(r.msg, /כבר כינסתם/, s);
  }
});

test('step 1: brackets left are a note', () => {
  for (const s of ['(x − 2)(3x + 4)', 'x(3x + 4) − 2(3x + 4)', '3x² + 4x − (6x + 8)']) {
    const r = ok1(s);
    assert.equal(r.ok, false, s); assert.equal(r.format, true, s); assert.match(r.msg, /סוגריים/, s);
  }
});

test('step 1: a sign error, a missing term, a wrong product are mistakes, with a message that names the trouble', () => {
  let r = ok1('3x² + 4x + 6x − 8');
  assert.equal(r.ok, false); assert.notEqual(r.format, true); assert.match(r.msg, /הסימן של \[\[6x\]\]/);
  r = ok1('3x² + 4x − 6x + 8');
  assert.equal(r.format, undefined); assert.match(r.msg, /הסימן של \[\[8\]\]/);
  r = ok1('3x² + 4x − 8');
  assert.equal(r.ok, false); assert.notEqual(r.format, true); assert.match(r.msg, /חסרים/);
  r = ok1('3x² + 4x − 5x − 8');
  assert.equal(r.ok, false); assert.notEqual(r.format, true); assert.match(r.msg, /\[\[-5x\]\]/);
  r = ok1('3x² + 2x − 8');                                                 // collected AND wrong
  assert.equal(r.ok, false); assert.notEqual(r.format, true);
  r = ok1('x² + 4x − 6x − 8');                                             // 3x · x is 3x², not x²
  assert.equal(r.ok, false); assert.notEqual(r.format, true);
});

test('step 1: a term outside the brackets is part of the line (it is copied as it is)', () => {
  // (x + 3)(x − 5) + 4x
  const W = [[1, 2], [-5, 1], [3, 1], [-15, 0], [4, 1]];
  assert.equal(ok1('x² − 5x + 3x − 15 + 4x', W).ok, true);
  assert.equal(ok1('4x + x² − 5x + 3x − 15', W).ok, true);
  const r = ok1('x² − 5x + 3x − 15', W);
  assert.equal(r.ok, false); assert.match(r.msg, /חסרים/);
  // (x + 2)(x + 3) − x(x + 4): the minus before the second product changes every sign in it
  const S = [[1, 2], [3, 1], [2, 1], [6, 0], [-1, 2], [-4, 1]];
  assert.equal(ok1('x² + 3x + 2x + 6 − x² − 4x', S).ok, true);
  const m = ok1('x² + 3x + 2x + 6 − x² + 4x', S, '(x + 2)(x + 3) - x(x + 4)');
  assert.equal(m.ok, false); assert.match(m.msg, /מינוס שלפני סוגריים/);
  assert.doesNotMatch(ok1('3x² + 4x + 6x − 8', T, '(x - 2)(3x + 4)').msg, /מינוס שלפני סוגריים/);   // (x − 2): a sign inside, not before
});

test('step 1: two equal products are both needed', () => {
  // (2x + 4)(x + 2) = 2x² + 4x + 4x + 8
  const E = [[2, 2], [4, 1], [4, 1], [8, 0]];
  assert.equal(ok1('2x² + 4x + 4x + 8', E).ok, true);
  assert.equal(ok1('2x² + 8x + 8', E).format, true);
  assert.equal(ok1('2x² + 4x + 8', E).ok, false);
});

test('step 2: collected, in any order', () => {
  for (const s of ['3x² − 2x − 8', '−2x + 3x² − 8', '-8 + 3x^2 - 2x', '3x*x - 2x - 8']) assert.equal(ok2(s).ok, true, s);
});

test('step 2: right value but still uncollected is a note', () => {
  for (const s of ['3x² + 4x − 6x − 8', '3x² − 2x − 4 − 4', '3x² − 2x − 8 + 0x']) {
    const r = ok2(s);
    assert.equal(r.ok, false, s); assert.equal(r.format, true, s); assert.match(r.msg, /איברים דומים/, s);
  }
});

test('step 2: wrong collecting is a mistake that names the kind of term', () => {
  let r = ok2('3x² + 2x − 8');
  assert.equal(r.ok, false); assert.notEqual(r.format, true); assert.match(r.msg, /האיברים עם \[\[x\]\]/);
  r = ok2('3x² − 2x + 8');
  assert.match(r.msg, /המספרים/);
  r = ok2('3x² + 2x + 8');
  assert.match(r.msg, /האיברים עם \[\[x\]\] והמספרים/);
  // (x + a)(x + b) − x(x + c): the x² terms cancel
  r = checkCombine('x² + 5x + 6', [0, 5, 6]);
  assert.equal(r.ok, false); assert.match(r.msg, /מבטלים/);
  assert.equal(checkCombine('5x + 6', [0, 5, 6]).ok, true);
  assert.equal(checkCombine('x² − x² + 5x + 6', [0, 5, 6]).format, true);
});

test('board #182: a number before each bracket (no x²): the messages speak of that, never of x² or of brackets × brackets', () => {
  // 2(x − 3) + 3(x − 5) = 2x − 6 + 3x − 15 = 5x − 21
  const terms = [[2, 1], [-6, 0], [3, 1], [-15, 0]], res = [0, 5, -21], expr = '2(x - 3) + 3(x - 5)';
  assert.equal(checkExpand('2x − 6 + 3x − 15', terms, expr).ok, true);
  assert.equal(checkExpand('5x − 21', terms, expr).format, true);
  const miss = checkExpand('2x + 3x − 15', terms, expr);
  assert.ok(!miss.ok && !miss.format); assert.match(miss.msg, /המספר שלפני הסוגריים/);
  assert.equal(checkExpand('2x − 3 + 3x − 5', terms, expr).ok, false);   // only the first term multiplied
  assert.equal(checkCombine('5x − 21', res, true).ok, true);
  const note = checkCombine('5x − 6 − 15', res, true);
  assert.equal(note.format, true); assert.doesNotMatch(note.msg, /x\^2/);
  assert.equal(checkCombine('5x + 21', res, true).ok, false);
});
