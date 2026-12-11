/* node --test src/topics/systems/two-balances.test.mjs
   "שני מאזניים" (qtypes sy-1-2-d): every card is two true balances with ב inside א; taking ב out leaves k of one
   fruit only; the deck keeps its shares; the words agree in number and gender; the checkers' traps say true
   things and never fire on a right answer; the steps end with the weights. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import {
  PAIRS, make, makeDeck, cnt, and, weighs, both, doLine, weightLine, fullMsg, WHY, subLine, leftEq, legend, ask2, check2,
  check3, prefilled, answer, link, steps, pile, LOOK, FRUIT, DISH, NUM_MSG, eqStr,
} from './two-balances.js';

const N = 5000;
const clean = (t) => { assert.ok(!/[{}]|undefined|NaN| {2}/.test(t.replace(/\[\[[^\]]*\]\]/g, 'M')), t); assert.ok(!/undefined|NaN/.test(t), t); };
const P0 = PAIRS[0];

test('cards: 5,000 per k are true, ב inside א, one kind left, inside the ranges', () => {
  const R = makeR(seeded(7));
  for (const k of [1, 2, 3]) {
    for (let i = 0; i < N; i++) {
      const pair = PAIRS[i % 3], c = make(pair, k, i % 2, R);
      const { w, cntA, cntB, WA, WB, L, O } = c;
      assert.equal(cntA[0] * w[0] + cntA[1] * w[1], WA);
      assert.equal(cntB[0] * w[0] + cntB[1] * w[1], WB);
      assert.ok(cntB[0] >= 1 && cntB[1] >= 1, 'both kinds on ב');
      assert.ok(cntA[0] >= cntB[0] && cntA[1] >= cntB[1], 'ב inside א');
      assert.equal(cntA[L] - cntB[L], k); assert.equal(cntA[O] - cntB[O], 0);
      assert.equal(c.left, k * w[L]);
      pair.f.forEach((f, j) => assert.ok(w[j] % 10 === 0 && w[j] >= f.lo && w[j] <= f.hi));
      assert.ok(Math.abs(w[0] - w[1]) >= 20);
      assert.ok(cntA[0] + cntA[1] <= 6 && cntB[0] + cntB[1] <= 5 && WA <= 990);
      assert.notEqual(cntA[0] * cntB[1] - cntB[0] * cntA[1], 0, 'det');
      assert.equal((WB - cntB[L] * w[L]) / cntB[O], w[O], 'back-substitution');
    }
  }
});

test('deck: k shares 50/30/20 ± 3%, L 50/50, no pair twice in a row, no repeat within 10', () => {
  const next = makeDeck(seeded(11));
  const M = 6000, ks = { 1: 0, 2: 0, 3: 0 }, Ls = [0, 0]; let last = null; const seen = [];
  for (let i = 0; i < M; i++) {
    const c = next();
    ks[c.k]++; Ls[c.L]++;
    assert.notEqual(c.pair, last); last = c.pair;
    assert.ok(!seen.includes(c.key), 'repeat within 10'); seen.push(c.key); if (seen.length > 9) seen.shift();
  }
  for (const [k, p] of [[1, 0.5], [2, 0.3], [3, 0.2]]) assert.ok(Math.abs(ks[k] / M - p) <= 0.03, `k=${k}`);
  assert.ok(Math.abs(Ls[0] / M - 0.5) <= 0.03);
});

test('count words and agreement', () => {
  const [ap, ba] = P0.f;
  assert.equal(cnt(ap, 1), 'תפוח אחד'); assert.equal(cnt(ba, 1), 'בננה אחת'); assert.equal(cnt(ba, 2), '2 בננות');
  assert.equal(and(cnt(ba, 1)), 'ובננה אחת'); assert.equal(and(cnt(ba, 2)), 'ו-2 בננות');
  assert.equal(weighs(ba, 3), 'שוקלות'); assert.equal(weighs(ap, 2), 'שוקלים'); assert.equal(weighs(ba, 1), 'שוקלת');
  assert.equal(both(P0, [1, 1]), 'תפוח אחד ובננה אחת');
});

// the idea's card: 2 apples + banana = 700, apple + banana = 450
const IDEA = { pair: 'apple-banana', k: 1, L: 0, O: 1, w: [250, 200], cntA: [2, 1], cntB: [1, 1], WA: 700, WB: 450, left: 250 };
// k = 3, y left: 2 apples + 4 lemons… (peach-lemon pair, lemon left)
const Y3 = { pair: 'peach-lemon', k: 3, L: 1, O: 0, w: [170, 120], cntA: [1, 4], cntB: [1, 1], WA: 650, WB: 290, left: 360 };
// k = 1, y left: orange + 2 pears = 600, orange + pear = 400
const Y1 = { pair: 'orange-pear', k: 1, L: 1, O: 0, w: [200, 200 - 0], cntA: [1, 2], cntB: [1, 1], WA: 600, WB: 400, left: 200 };
Y1.w = [220, 180]; Y1.WA = 220 + 360; Y1.WB = 400; Y1.left = 180;
// k = 3, x left, ב with 2 of the other: 4 peaches + 2 lemons = 920, peach + 2 lemons = 410
const X3 = { pair: 'peach-lemon', k: 3, L: 0, O: 1, w: [170, 120], cntA: [4, 2], cntB: [1, 2], WA: 920, WB: 410, left: 510 };
// x left, ב with 2 of the left fruit: 3 apples + 2 bananas = 950, 2 apples + 2 bananas = 720
const X2L = { pair: 'apple-banana', k: 1, L: 0, O: 1, w: [230, 130], cntA: [3, 2], cntB: [2, 2], WA: 950, WB: 720, left: 230 };

test('fixtures are true balances', () => {
  for (const c of [IDEA, Y3, Y1, X3, X2L]) {
    assert.equal(c.cntA[0] * c.w[0] + c.cntA[1] * c.w[1], c.WA);
    assert.equal(c.cntB[0] * c.w[0] + c.cntB[1] * c.w[1], c.WB);
    assert.equal(c.left, c.WA - c.WB);
  }
});

test('step 2: right first, every trap on its sample', () => {
  assert.ok(check2(IDEA, '250').ok);
  assert.equal(check2(IDEA, '1150').kind, 'added');
  assert.equal(check2(IDEA, '700').kind, 'whole-A');
  assert.equal(check2(IDEA, '450').kind, 'whole-B');
  assert.equal(check2(IDEA, '240').kind, 'gen');
  assert.equal(check2(X3, '170').kind, 'one-fruit');
  assert.ok(check2(IDEA, '').empty);
  assert.equal(check2(IDEA, '2.5').msg, NUM_MSG);
  assert.equal(check2(IDEA, 'abc').msg, NUM_MSG);
  assert.match(check2(IDEA, '700').msg, /היו בכף לפני שהוצאנו/);
  assert.match(check2(X3, '170').msg, /נשארו 3 אפרסקים\. כמה גרם נשארו בכף השנייה\?/);
  assert.match(ask2(IDEA), /^בכף אחת נשאר תפוח אחד, ובכף השנייה \[\[700 - 450\]\] גרם/);
  assert.match(ask2(Y1), /^בכף אחת נשאר אגס אחד/);
});

test('step 3: right first, swap, locks, every trap on its sample (x left and y left)', () => {
  assert.ok(check3(IDEA, ['250', '200']).ok);
  assert.equal(check3(IDEA, ['200', '250']).kind, 'swap');
  assert.ok(check3(IDEA, ['', '']).empty);
  assert.equal(check3(IDEA, ['250', '']).warn, true);
  assert.equal(check3(IDEA, ['250', '']).msg, 'כתבו את המשקל של בננה אחת.');   // k = 1: the only open box, no "גם"
  assert.equal(check3(X3, ['170', '']).msg, 'כתבו גם את המשקל של לימון אחד.');
  // L right, O not divided (ב has 2 lemons)
  let r = check3(X3, ['170', '240']);
  assert.equal(r.kind, 'O-not-divided'); assert.deepEqual(r.lock, [true, false]);
  assert.match(r.msg, /\[\[240\]\] גרם הם המשקל של 2 לימונים יחד\. כמה שוקל לימון אחד\?/);
  // L right, only one L taken off (ב has 2 apples): (720 - 230) / 2 = 245
  r = check3(X2L, ['230', '245']); assert.equal(r.kind, 'O-one-L-only');
  assert.match(r.msg, /\[\[2 \* 230 = 460\]\]/);
  r = check3(X2L, ['230', '100']); assert.equal(r.kind, 'lock-L');
  assert.match(r.msg, /\[\[x = 230\]\].*\[\[2x \+ 2y = 720\]\].*\[\[y\]\]/);
  // k = 1: the left fruit is prefilled, so its line has no "נכון"
  assert.ok(prefilled(IDEA)); assert.ok(!/נכון/.test(check3(IDEA, ['250', '190']).msg));
  // L typed as the whole left weight (k = 3), the other locks when right
  r = check3(X3, ['510', '120']); assert.equal(r.kind, 'L-not-divided'); assert.deepEqual(r.lock, [false, true]);
  assert.match(r.msg, /\[\[510\]\] גרם הם המשקל של 3 אפרסקים יחד\. כמה שוקל אפרסק אחד\?/);
  r = check3(X3, ['160', '120']); assert.equal(r.kind, 'lock-O'); assert.match(r.msg, /3 אפרסקים שוקלים \[\[510\]\] גרם/);
  // fits ב only: peach 210, lemon 100 → 210 + 200 = 410 (ב) but 840 + 200 ≠ 920
  r = check3(X3, ['210', '100']); assert.equal(r.kind, 'only-B');
  r = check3(X3, ['150', '110']); assert.equal(r.kind, 'gen');
  // y left, k = 3
  assert.ok(check3(Y3, ['170', '120']).ok);
  r = check3(Y3, ['150', '360']); assert.equal(r.kind, 'L-not-divided');
  assert.match(r.msg, /3 לימונים יחד\. כמה שוקל לימון אחד\?/);
  r = check3(Y3, ['100', '120']); assert.equal(r.kind, 'lock-L'); assert.deepEqual(r.lock, [false, true]);
  assert.match(r.msg, /\[\[y = 120\]\].*\[\[x\]\]/);
  // y left, k = 1
  assert.ok(check3(Y1, ['220', '180']).ok);
  assert.equal(check3(Y1, ['200', '180']).kind, 'lock-L');
});

test('the line under א, the link and the steps flip with the fruit that is left', () => {
  assert.equal(subLine(IDEA), '(2x + y) - (x + y) = 700 - 450');
  assert.equal(leftEq(IDEA), 'x = 250');
  assert.equal(leftEq(Y3), '3y = 360');
  assert.match(link(IDEA), /המקדמים של \[\[y\]\] שווים \(\[\[1\]\] ו-\[\[1\]\]\)/);
  assert.match(link(Y3), /המקדמים של \[\[x\]\] שווים .*ונשאר \[\[3y = 360\]\]\./);
  const s = steps(X3);
  assert.match(s[1], /\[\[3x = 510\]\], ולכן \[\[x = 170\]\]/);
  assert.match(s[2], /\[\[170 \+ 2y = 410\]\], ולכן \[\[2y = 240\]\] ו-\[\[y = 120\]\]/);
  const t = steps(Y3);
  assert.match(t[1], /המקדמים של \[\[x\]\] שווים.*\[\[3y = 360\]\], ולכן \[\[y = 120\]\]/);
  assert.match(t[2], /\[\[x \+ 120 = 290\]\], ולכן \[\[x = 170\]\]/);
  assert.equal(steps(IDEA)[3], 'תשובה: תפוח אחד שוקל 250 גרם, ובננה אחת שוקלת 200 גרם.');
  assert.equal(answer(IDEA), 'תפוח אחד שוקל [[250]] גרם, ובננה אחת שוקלת [[200]] גרם.');
});

test('texts: no braces, undefined, NaN or double spaces; right is never a trap (2,000 deck cards)', () => {
  const next = makeDeck(seeded(3));
  for (let i = 0; i < 2000; i++) {
    const c = next();
    const all = [doLine(c), weightLine(c), fullMsg(c, 0), fullMsg(c, 1), WHY, ask2(c), answer(c), link(c), ...steps(c), ...legend(c)];
    all.forEach(clean);
    assert.ok(check2(c, String(c.left)).ok);
    assert.ok(check3(c, c.w.map(String)).ok);
    assert.equal(check2(c, String(c.WA + c.WB)).kind, 'added');
    if (c.k >= 2) { const v = [0, 0]; v[c.L] = c.left; v[c.O] = 1; assert.equal(check3(c, v.map(String)).kind, 'L-not-divided'); }
    for (const t of ['added', 'whole-A', 'whole-B', 'one-fruit', 'gen']) {
      const vals = { added: c.WA + c.WB, 'whole-A': c.WA, 'whole-B': c.WB, 'one-fruit': c.w[c.L], gen: c.left + 10 };
      const r = check2(c, String(vals[t]));
      if (!r.ok) clean(r.msg);
    }
    assert.equal(eqStr(c.cntA, c.WA).includes('undefined'), false);
  }
});

test('pile: every fruit stays inside the dish', () => {
  for (const n of [1, 2, 3, 4, 5, 6]) for (const img of Object.keys(LOOK)) {
    const imgs = Array(n).fill(img), pts = pile(imgs, 60, 163);
    pts.forEach((p, i) => { const L = LOOK[imgs[i]], hw = FRUIT * L[0] * L[2]; assert.ok(p.x - hw >= 60 - DISH - 1e-9 && p.x + hw <= 60 + DISH + 1e-9); });
  }
});
