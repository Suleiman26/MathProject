// node --test src/topics/equations-advanced/more-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, bag, deckOf, mulPoly, valAt, eqPoly, addPoly } from './more-kit.js';
import { toJs, ev } from './more-testkit.mjs';

test('bag: every round holds each kind exactly its weight', () => {
  const r = seeded(3); const next = bag(r, ['a', 'b', 'c'], [3, 1, 2]);
  for (let round = 0; round < 200; round++) {
    const got = Array.from({ length: 6 }, next); const c = (k) => got.filter((x) => x === k).length;
    assert.deepEqual([c('a'), c('b'), c('c')], [3, 1, 2]);
  }
});
test('deckOf: never the same card twice in a row', () => {
  const r = seeded(4); let last = '';
  const d = deckOf(r, () => 0, (rr, k, key) => ({ key, sig: String(Math.floor(rr() * 3)) }), 'z');
  for (let i = 0; i < 2000; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
test('polynomials and the test parser agree', () => {
  assert.deepEqual(mulPoly([1, 3], [1, -5]), [1, -2, -15]);
  assert.equal(valAt([1, -2, -15], 2), -15);
  assert.ok(eqPoly([0, 1, 2], [1, 2])); assert.deepEqual(addPoly([1, 2, 3], [1, 1], -1), [1, 1, 2]);
  assert.equal(ev('[[(x + 3)(x - 5)]]', 2), -15); assert.equal(ev('-x^2 - 10x', 1), -11); assert.equal(ev('(-x - 3)^2', 1), 16);
  assert.equal(ev('50^2 + 2 * 50 * 1 + 1^2'), 2601); assert.equal(ev('2,500 - 9'), 2491); assert.equal(ev('-2x(2x + 5)', 1), -14);
  assert.equal(toJs('3x(2x - 1)'), '3*x*(2*x - 1)');
});

import { pairBoxes, pairMsg, withFixed, par } from './more-kit.js';
test('pairBoxes: order-free, each answer used once, "+5" = 5, notes like checkBoxes', () => {
  const m = (i, v) => `m${v}`;
  assert.deepEqual(pairBoxes([3, -5], ['-5', '3'], m, ['a', 'b']).ok, [true, true]);
  assert.deepEqual(pairBoxes([3, -5], ['+3', '−5'], m, ['a', 'b']).ok, [true, true]);
  const r = pairBoxes([3, -5], ['3', '3'], m, ['a', 'b']); assert.deepEqual(r.ok, [true, false]); assert.deepEqual(r.msgs, ['m3']);
  assert.deepEqual(pairBoxes([3, -5], ['7', '7'], m, ['a', 'b']).msgs, ['m7'], 'equal messages once');
  assert.ok(pairBoxes([3, -5], ['', ''], m, ['a', 'b']).empty);
  assert.match(pairBoxes([3, -5], ['3', ''], m, ['מספר השני', 'b']).note || pairBoxes([3, -5], ['3', ''], m, ['a', 'מספר השני']).note, /השלימו/);
});
test('pairMsg: every branch is true for the pair typed', () => {
  for (let m = -9; m <= 9; m++) for (let n = -9; n <= 9; n++) {
    if (!m || !n || m === n || m === -n) continue;
    const s = m + n, c = m * n;
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b += 3) {
      if ((a === m && b === n) || (a === n && b === m)) continue;
      const t = pairMsg(c, s, a, b);
      const eqs = [...t.matchAll(/\[\[([^\]]*=[^\]]*)\]\]/g)].map((x) => x[1]);
      for (const e of eqs) { const [l, rr] = e.split(' = '); assert.equal(ev(l), ev(rr), t); }
      if (/המכפלה נכונה/.test(t)) { assert.equal(a * b, c); assert.notEqual(a + b, s); }
      else if (/הסכום נכון/.test(t)) { assert.equal(a + b, s); assert.notEqual(a * b, c); }
      else assert.match(t, /^מחפשים שני מספרים/);
    }
  }
  assert.equal(pairMsg(-15, -2, 2.5, 1), 'מחפשים מספרים שלמים');
  assert.match(pairMsg(-15, -2, 0, -2), /^מחפשים שני מספרים/);
  assert.equal(par(-3), '(-3)');
});
test('withFixed: each fixed card once, among the first 8', () => {
  for (let seed = 1; seed < 300; seed++) {
    let n = 0; const d = withFixed(seeded(seed), () => ({ sig: `r${n++}` }), [(k) => ({ sig: 'F1', k }), (k) => ({ sig: 'F2', k })]);
    const got = Array.from({ length: 40 }, d).map((x) => x.sig);
    assert.ok(got.indexOf('F1') >= 0 && got.indexOf('F1') < 8 && got.indexOf('F2') < 8 && got.indexOf('F2') >= 0);
    assert.equal(got.filter((x) => x === 'F1').length, 1);
  }
});

import { makeDeck as d1 } from './product-sum.js';
import { makeDeck as d2 } from './solve-eq.js';
import { makeDeck as d3 } from './missing-sq.js';
import { makeDeck as d4 } from './cf-formula.js';
import { makeDeck as d5 } from './cf-trinomial.js';
import { makeDeck as d6 } from './which-method.js';
test('batch-2 decks: every card has its own key (a repeated key kept the old step open in the browser)', () => {
  for (const mk of [d1, d2, d3, d4, d5, d6]) for (let seed = 1; seed < 40; seed++) {
    const d = mk(seeded(seed)); const keys = Array.from({ length: 30 }, () => d().key);
    assert.equal(new Set(keys).size, keys.length, keys.join());
  }
});
test('batch-2 decks: never the same exercise twice in a row, also next to a fixed card (3000 decks)', () => {
  for (const mk of [d1, d2, d3, d4, d5]) for (let seed = 1; seed < 600; seed++) {
    const d = mk(seeded(seed)); let last = '';
    for (let i = 0; i < 12; i++) { const it = d(); assert.notEqual(it.sig, last, `seed ${seed} card ${i}`); last = it.sig; }
  }
});

import { sqStr, sqCoefs, dsqStr, sqMsg, minusAll, minusLine, ratStr, NOSIGN as NOSIGN3, POS_WHOLE } from './more-kit.js';
import { fx } from './more-testkit.mjs';
test('batch 3: squares, sqMsg, minusAll, ratStr, and the test parser reads {a|b}', () => {
  assert.equal(sqStr(3), '(x + 3)^2'); assert.equal(sqStr(-3), '(x - 3)^2'); assert.equal(dsqStr(2), '(x + 2)(x - 2)');
  for (const p of [-7, -2, 1, 5]) for (const x of [-3, 0, 2, 7]) {
    assert.equal(fx(sqStr(p))(x), sqCoefs(p).reduce((a, c) => a * x + c, 0));
  }
  assert.equal(sqMsg(3, 'mid', 3), 'זו המכפלה של [[x]] ו-[[3]], ובאיבר האמצעי היא מופיעה פעמיים');
  assert.equal(sqMsg(-3, 'mid', 3), 'זו המכפלה של [[x]] ו-[[3]], ובאיבר האמצעי היא מופיעה פעמיים');
  assert.match(sqMsg(3, 'mid', 9), /פעמיים המכפלה/); assert.match(sqMsg(3, 'const', 6), /בריבוע/);
  assert.equal(sqMsg(3, 'const', -9), NOSIGN3); assert.equal(sqMsg(3, 'mid', 2.5), POS_WHOLE); assert.equal(sqMsg(3, 'mid', 0), POS_WHOLE);
  for (const t of [sqMsg(3, 'mid', 3), sqMsg(3, 'mid', 9), sqMsg(3, 'const', 1)]) assert.doesNotMatch(t, /\]\]\.|\./);
  assert.equal(minusLine([1, -6, 9]), '[[-(x^2 - 6x + 9) = -x^2 + 6x - 9]]');
  assert.equal(minusLine([1, -3]), '[[-(x - 3) = -x + 3]]'); assert.match(minusAll([1, 0, -4]), /-\(x\^2 - 4\) = -x\^2 \+ 4/);
  for (const c of [[1, -6, 9], [1, 3], [1, 0, -4]]) { const [l, r] = minusLine(c).slice(2, -2).split(' = '); for (const x of [-2, 1, 3]) assert.ok(fx(l)(x) === fx(r)(x)); }
  assert.equal(ratStr(4, 2), '2'); assert.equal(ratStr(8, 6), '{4|3}'); assert.equal(ratStr(1, -2), '-{1|2}');
  assert.equal(fx('{3|x} + {2|x + 1}')(1), 4); assert.equal(fx('-{1|2}')(0), -0.5); assert.equal(fx('{3(x + 1) + 2x|x(x + 1)}')(1), 4);
  assert.equal(fx('{x^3 + 2x^2|x}')(2), 8); assert.equal(fx('x != 3')(2), true);
});

import { subMsg, rootBoxes, MOVE_SIGN, SQ_NEVER_NEG } from './more-kit.js';
test('batch 4: subMsg, rootBoxes (order-free, twice, whole, extra), constants without a full stop', () => {
  assert.equal(subMsg(3, 6, 0), 'בהצבה של [[x = 3]] אגף שמאל שווה [[6]], לא [[0]]');
  assert.equal(subMsg(-2, [9, 2], 4, 'הביטוי [[x^2]]'), 'בהצבה של [[x = -2]] הביטוי [[x^2]] שווה [[{9|2}]], לא [[4]]');
  const f = (x) => x * x - x; // roots 0, 1
  assert.deepEqual(rootBoxes([0, 1], ['1', '0'], f, 0, ['פתרון הראשון', 'פתרון השני']).ok, [true, true]);
  assert.deepEqual(rootBoxes([0, 1], ['+1', '0'], f, 0, ['א', 'ב']).ok, [true, true]);
  const twice = rootBoxes([0, 1], ['1', '1'], f, 0, ['א', 'ב']);
  assert.deepEqual(twice.ok, [true, false]); assert.deepEqual(twice.msgs, ['את אותו ערך כתבתם פעמיים']);
  assert.deepEqual(rootBoxes([0, 1], ['2', '0'], f, 0, ['א', 'ב']).msgs, ['בהצבה של [[x = 2]] אגף שמאל שווה [[2]], לא [[0]]']);
  assert.deepEqual(rootBoxes([0, 1], ['0.5', '0'], f, 0, ['א', 'ב']).msgs, ['מחפשים מספרים שלמים']);
  assert.deepEqual(rootBoxes([0, 1], ['4', '0'], f, 0, ['א', 'ב'], (i, v) => (v === 4 ? 'ארבע' : null)).msgs, ['ארבע']);
  const blank = rootBoxes([0, 1], ['1', ''], f, 0, ['פתרון הראשון', 'פתרון השני']);
  assert.match(blank.note, /השלימו גם את הפתרון השני/);
  assert.ok(rootBoxes([0, 1], ['', ''], f, 0, ['א', 'ב']).empty);
  for (const t of [MOVE_SIGN, SQ_NEVER_NEG]) assert.doesNotMatch(t, /\.|\[\[/);
});

import { LINE_TEXT, lineOpts, lineWrong, lineStep } from './more-kit.js';
import { chainOk, lineLen, lineShares, lintW } from './more-testkit.mjs';
test('batch T1: the tap-a-line step: options in solution order, early / late messages, chainOk names the first problem', () => {
  assert.deepEqual(lineOpts(['2x = 10', '[[x = 0]] או [[x = 3]]']), [{ key: '1', text: '[[2x = 10]]' }, { key: '2', text: '[[x = 0]] או [[x = 3]]' }]);
  const w = lineWrong(3); assert.deepEqual(['1', '2', '4'].map(w), [LINE_TEXT.early, LINE_TEXT.early, LINE_TEXT.late]);
  const s = lineStep({ lines: ['a', 'b'], bad: 2, why: 'ככה' }); assert.deepEqual([s.kind, s.lines, s.right, s.why, s.opts.length], ['choice', true, '2', 'ככה', 2]);
  assert.equal(chainOk(['a', 'b', 'c'], (i) => i !== 1, 2), true); assert.match(chainOk(['a', 'b'], () => true, 2), /should be wrong/); assert.match(chainOk(['a', 'b'], () => false, 2), /line 1/);
  assert.equal(lineLen('x = {-3 ± 5|4}'), 10); assert.equal(lineLen('[[x = 0]] או [[x = 3]]'), 14);
  assert.deepEqual(lineShares([{ lines: [1, 2], bad: 1 }, { lines: [1, 2], bad: 2 }]), [0.5, 0.5]);
  for (const t of Object.values(LINE_TEXT)) assert.deepEqual(lintW(t), []);
});
