/* qtypes st-1-1-g "מהחלק לשלם": node --test src/topics/statistics/part-whole.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pickEquation } from '../../components/eqbox/solve-steps.js';
import { make, makeDeck, check, msgFor, story, solvedLines, lesson, PCTS, askEq, checkEq, standardEq, eqLine } from './part-whole.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

test('data: whole numbers, N recomputed from k and p, percent recomputed, every p used', () => {
  const r = seeded(11), seen = new Set();
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    seen.add(it.p);
    assert.ok(PCTS.includes(it.p) && it.p !== 50);
    assert.ok(Number.isInteger(it.N) && it.N >= 16 && it.N <= 80);
    assert.equal(it.k * 100, it.p * it.N, 'k is p% of N (whole-number check)');
    assert.ok(Number.isInteger(it.k) && it.k >= 2 && it.k <= it.N - 4);
    assert.ok(it.m >= 2 && it.m !== it.k && it.k + it.m <= it.N - 2);
    assert.equal(Math.round(it.pct * 2 * it.N), 200 * it.m, 'pct = 100·m / N');
    assert.ok(Number.isInteger(it.pct * 2), 'pct is whole or .5');
    assert.ok(it.pct !== it.p && it.pct <= 60);
    assert.notEqual(it.A, it.B);
    assert.ok(!story(it).includes('משפחות'));
  }
  assert.equal(seen.size, PCTS.length);
});

test('checking: right answers in any writing; traps have their own message; notes not counted', () => {
  const r = seeded(12);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    assert.deepEqual(check(it, [String(it.N), String(it.pct)]).ok, [true, true]);
    assert.deepEqual(check(it, [` ${it.N} `, `${it.pct}%`]).ok, [true, true]);
    if (!Number.isInteger(it.pct)) assert.deepEqual(check(it, [String(it.N), String(it.pct).replace('.', ',')]).ok, [true, true]);
    assert.ok(check(it, ['', '']).empty);
    assert.match(check(it, [String(it.N), '']).note, /האחוז של/);
    assert.match(check(it, ['x', '5']).note, /מספר בלבד/);
    assert.match(msgFor(it, 0, it.k), /הם רק/);
    assert.match(msgFor(it, 0, it.k + it.m), /גם/);
    if (it.k * it.p !== it.N) assert.match(msgFor(it, 0, it.k * it.p), /לא כופלים/);
    assert.match(msgFor(it, 1, it.m), /מספר ה/);
    assert.match(msgFor(it, 1, (100 * it.m) / it.k), /חילקתם ב-/);
    assert.match(msgFor(it, 1, it.m / it.N), /עשרוני/);
    const wrongN = it.N + 4;
    assert.match(msgFor(it, 1, (100 * it.m) / wrongN, [wrongN]), /לפי/);
    const both = check(it, [String(it.k), String(it.m)]);
    assert.deepEqual(both.ok, [false, false]);
    assert.equal(both.msgs.length, 2);
  }
});

test('solved lines: every number shown is recomputed', () => {
  const r = seeded(13);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const [l1, l2, l3] = solvedLines(it);
    const [, a, b] = /\{(\d+)\|(\d+)\}/.exec(l1).map(Number);
    assert.equal(a * 100, it.p * b, 'p% = a/b');
    assert.equal(it.N * a, it.k * b, 'k = a/b of N');
    const nums = (l2.match(/\d+/g) || []).map(Number);
    if (a === 1) { assert.equal(nums[nums.length - 3] * nums[nums.length - 2], nums[nums.length - 1]); assert.equal(nums[nums.length - 1], it.N); }
    else { const [, , k1, a1, q, q2, b1, N1] = nums; assert.equal(k1 / a1, q); assert.equal(q2 * b1, N1); assert.equal(N1, it.N); }
    const m3 = /\{(\d+)\|(\d+)\} \* 100% = ([\d.,]+)%/.exec(l3);
    assert.equal(Number(m3[1]), it.m); assert.equal(Number(m3[2]), it.N);
    assert.equal(Number(m3[3].replace(/,/g, '')) * it.N, 100 * it.m);
    assert.ok(lesson(it).includes(`[[${it.N}]]`));
  }
});

test('deck: the story changes from one exercise to the next', () => {
  const d = makeDeck(seeded(14));
  let prev = d();
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.ctx, prev.ctx); prev = it; }
});

test('the equation (board #211): any right form, true messages; the story says that the others chose other answers (#210)', () => {
  const r = seeded(15);
  for (let t = 0; t < 1500; t++) {
    const it = make(r), { p, k, m, N } = it;
    assert.match(story(it), /ושאר המשתתפים בחרו בתשובות אחרות/); assert.ok(!story(it).includes(`[[${N}]]`));
    [standardEq(it), `${p}/100*x=${k}`, `${p}%*x=${k}`, `${p / 100}X = ${k}`, `${k}:x=${p}:100`, `x:100=${k}:${p}`, `x = ${k}+${100 - p}%*x`].forEach((s) => assert.ok(checkEq(it, s).ok, `${s} ${JSON.stringify(checkEq(it, s))}`));
    const no = (s, re, format) => { const x = checkEq(it, s); assert.ok(!x.ok && !!x.format === !!format, `${s} ${JSON.stringify(x)}`); assert.match(x.msg, re, s); };
    no(`x=${p}/100*${k}`, /כבר ה-/); [`${p}x=${k}`, `x/${k}=${p}/100`].forEach((s) => (p === 10 ? no(s, /בעזרת/) : 0)); if (p !== 10) no(`${p}x=${k}`, /ולא/); no(`${p}/100*x=${m}`, /שבחרו ב/); no(`x=${N}`, /כבר התוצאה/, true); no('4=4', /הנעלם/, true); no(`${p}/100*x=${k + 1000}`, /בעזרת/);
    const q = (eqLine(it).match(/\d+/g) || []).map(Number); assert.deepEqual(q, [p, 100, k, k, 100, p, N]); assert.equal((k * 100) / p, N);
    assert.match(askEq(it), /\[\[x\]\]/); assert.ok(pickEquation(standardEq(it), standardEq(it)).own);
  }
});
