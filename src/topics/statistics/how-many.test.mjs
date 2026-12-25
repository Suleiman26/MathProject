/* qtypes st-4-1-f "כמה הטלות צריך?": node --test src/topics/statistics/how-many.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, answerOf, above, approx, checkN, solvedLines, story, question, lesson, readout, readGuess, guessLine, N, TARGETS, TREE, treeSteps, treeAsk, treeRows, treeCheck, treeSolved, nearEnough, missApprox, P, Q } from './how-many.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: count all 6^n sequences (n ≤ 8) / exact rational with plain BigInt complement */
function brute(a, n) { let hit = 0; const tot = 6 ** n; for (let x = 0; x < tot; x++) { let y = x, ok = false; for (let k = 0; k < n; k++) { if (y % 6 < a) ok = true; y = Math.floor(y / 6); } if (ok) hit++; } return [hit, tot]; }
const gt = ([h, t], tn, td) => BigInt(h) * BigInt(td) > BigInt(tn) * BigInt(t);
function ans2(a, tn, td) { for (let n = 1; ; n++) { const t = 6n ** BigInt(n); const h = t - BigInt(6 - a) ** BigInt(n); if (BigInt(td) * h > BigInt(tn) * t) return n; } }

test('answers: known values, brute force for small n, BigInt complement for all', () => {
  const want = { '1|1/2': 4, '1|3/4': 8, '1|9/10': 13, '2|1/2': 2, '2|3/4': 4, '2|9/10': 6 };
  for (const a of [1, 2]) for (const [tn, td] of TARGETS) {
    const n = answerOf(a, tn, td);
    assert.equal(n, want[`${a}|${tn}/${td}`]);
    assert.equal(n, ans2(a, tn, td));
    assert.ok(n <= N);
    for (let k = 1; k <= Math.min(N, 7); k++) assert.equal(above(a, k, tn, td), gt(brute(a, k), tn, td), `a${a} n${k}`);
  }
});

test('shown decimals: right rounding, never 1, never equal to the target, on the right side of it', () => {
  for (const a of [1, 2]) for (const [tn, td] of TARGETS) for (let n = 1; n <= N; n++) {
    const s = approx(a, n, tn, td);
    assert.match(s, /^0\.\d{2,6}$/);
    const exact = 1 - ((6 - a) / 6) ** n;
    const k = s.length - 2;
    assert.ok(Math.abs(Number(s) - exact) <= 0.5 / 10 ** k + 1e-12, `${s} vs ${exact}`);
    assert.notEqual(Number(s), tn / td);
    assert.equal(Number(s) > tn / td, above(a, n, tn, td), `side a${a} n${n} ${tn}/${td} ${s}`);
  }
  assert.equal(approx(1, 4, 1, 2), '0.52');
  assert.equal(approx(1, 3, 1, 2), '0.42');
});

test('slider check: only the answer; below / above messages; shortcuts near chance', () => {
  const r = seeded(61);
  const T = 6000;
  let four = 0, half = 0, mult = 0;
  const seen = new Set();
  for (let t = 0; t < T; t++) {
    const it = make(r);
    seen.add(`${it.a}|${it.tn}/${it.td}`);
    if (it.a === 2) assert.ok(it.faces[0] < it.faces[1] && it.faces[1] <= 6);
    for (let n = 1; n <= N; n++) {
      const c = checkN(it, n);
      assert.equal(c.ok, n === it.ans);
      if (!c.ok) assert.match(c.msg, n < it.ans ? /צריך יותר/ : /נסו פחות/);
    }
    if (it.ans === 4) four++;
    if (it.ans === Math.round(6 / it.a / 2)) half++;
    if (it.ans === Math.round(6 / it.a * it.tn / it.td)) mult++;
  }
  assert.equal(seen.size, 6);
  for (const [name, v] of [['always 4', four], ['half of 1/p', half], ['1/p times target', mult]]) assert.ok(v / T < 0.36, `${name} ${v / T}`);
});

test('deck: never the same card twice in a row; guesses read', () => {
  const next = makeDeck(seeded(62));
  let prev = '';
  for (let t = 0; t < 2000; t++) { const it = next(); const s = `${it.a}|${it.tn}/${it.td}`; assert.notEqual(s, prev); prev = s; }
  assert.equal(readGuess(' 3 '), 3); assert.equal(readGuess('0'), null); assert.equal(readGuess('51'), null);
  assert.equal(readGuess('2.5'), null); assert.equal(readGuess('abc'), null); assert.equal(readGuess(''), null);
});

test('texts: clean, [[ ]] balanced, no full stop right after a math piece', () => {
  const r = seeded(63);
  for (let t = 0; t < 300; t++) {
    const it = make(r);
    const texts = [story(it), question(it), lesson(it), ...treeSteps(it).flatMap((k) => [treeAsk(it, k), ...treeSolved(it, k)]), guessLine(1), guessLine(7), ...solvedLines(it, it.ans), ...solvedLines(it, 1), ...solvedLines(it, 14)];
    for (let n = 1; n <= N; n++) { texts.push(readout(it, n)); const c = checkN(it, n); if (!c.ok) texts.push(c.msg); }
    for (const s of texts) {
      assert.ok(!/undefined|NaN|null/.test(s), s);
      assert.ok(!/ {2}/.test(s), s);
      assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
      assert.ok(!/\]\]\./.test(s), `full stop after math: ${s}`);
    }
  }
});

/* ── the tree part (fixes board #220) ── */
const CARDS = [[1, [1]], [2, [4, 6]]].flatMap(([a, faces]) => TARGETS.map(([tn, td]) => ({ a, faces, tn, td, ans: answerOf(a, tn, td) })));
const S = (f) => [f.map(String)];

test('tree: every right answer is counted here from all the sequences of throws, over ALL cards', () => {
  for (const it of CARDS) {
    const hit = (x) => x < it.a;                                             // which of the 6 numbers count (how many is what matters)
    let one = 0, never = 0, some = 0;
    for (let x = 0; x < 6; x++) { if (hit(x)) one++; for (let y = 0; y < 6; y++) { if (!hit(x) && !hit(y)) never++; if (hit(x) || hit(y)) some++; } }
    assert.equal(it.faces.length, it.a);
    assert.equal(P(it)[0] * 6, one * P(it)[1]); assert.equal(Q(it)[0] * 6, (6 - one) * Q(it)[1]);
    assert.deepEqual(treeCheck(it, 'one', [[String(one), '6'], [String(6 - one), '6']]).ok, [true, true]);
    assert.deepEqual(treeCheck(it, 'one', [P(it).map(String), Q(it).map(String)]).ok, [true, true]);
    for (const [k, w] of [['two', never], ['some', some]]) {
      assert.deepEqual(treeCheck(it, k, S([w, 36])).ok, [true]);
      for (let n = 0; n <= 40; n++) for (let d = 1; d <= 40; d++) {
        const c = treeCheck(it, k, S([n, d]));
        assert.equal(c.ok[0], n * 36 === w * d, `${k} ${n}/${d}`);
        if (!c.ok[0]) assert.ok(c.msgs[0] && !/undefined|NaN/.test(c.msgs[0]));
      }
    }
    assert.deepEqual(treeSteps(it), it.ans > 2 ? ['one', 'two', 'some', 'many', 'end'] : ['one', 'two', 'some']);
    if (it.ans === 2) { assert.ok(some / 36 > it.tn / it.td && one / 6 <= it.tn / it.td); continue; }
    for (let v = 0; v <= 20; v++) assert.equal(treeCheck(it, 'many', [String(v)]).ok[0], v === it.ans);
    // the last box: 1 − the calculator's number is the shown probability; what passes is within a hundredth of the exact value
    const exact = 1 - ((6 - it.a) / 6) ** it.ans;
    assert.equal((1 - Number(missApprox(it))).toFixed(2), Number(approx(it.a, it.ans, it.tn, it.td)).toFixed(2));
    assert.ok(treeCheck(it, 'end', [(1 - Number(missApprox(it))).toFixed(2)]).ok[0]);
    for (const d of [2, 3, 4, 6]) assert.ok(treeCheck(it, 'end', [exact.toFixed(d)]).ok[0]);
    for (let c = 0; c <= 100; c++) {
      const v = c / 100;
      if (nearEnough(it, v)) assert.ok(Math.abs(v - exact) < 0.01 && v > it.tn / it.td, `${v} ${exact}`);
      else assert.ok(Math.abs(v - exact) > 0.0049);
    }
    assert.match(treeCheck(it, 'end', [missApprox(it)]).msgs[0], /אף פעם/);
    assert.match(treeCheck(it, 'end', [`${Math.round(exact * 100)}%`]).note, /לא אחוזים/);
    assert.match(treeCheck(it, 'end', [`${Math.round(exact * 100)}`]).note, /לא אחוזים/);
    assert.match(treeCheck(it, 'end', ['3']).msgs[0], /בין/);
    assert.ok(treeCheck(it, 'end', ['']).empty); assert.match(treeCheck(it, 'end', ['a']).note, /מספר/);
  }
});

test('tree: a named hint is true for what was written, and no hint or question gives the answer', () => {
  for (const it of CARDS) {
    const q = Q(it), p = P(it), D = q[1] ** 2;
    const say = (k, n, d) => treeCheck(it, k, S([n, d])).msgs[0];
    assert.deepEqual(treeCheck(it, 'one', [q.map(String), p.map(String)]).msgs, ['החלפתם בין ההסתברויות של שני הענפים.']);
    assert.match(say('two', q[0], q[1]), /הטלה אחת/);
    assert.match(say('two', 2 * q[0], q[1]), /חיברתם/);
    assert.match(say('some', q[0] ** 2, D), /אף פעם/);
    assert.match(say('some', p[0] ** 2, D), /בשתי ההטלות/);
    const res = { two: `{${q[0] ** 2}|${D}}`, some: `{${D - q[0] ** 2}|${D}}` };
    for (const k of ['two', 'some']) {
      assert.ok(!treeAsk(it, k).includes(res[k]));
      for (let n = 0; n <= 12; n++) for (let d = 1; d <= 12; d++) { const c = treeCheck(it, k, S([n, d])); if (!c.ok[0]) assert.ok(!c.msgs[0].includes(res[k]), c.msgs[0]); }
    }
    for (const k of treeSteps(it)) assert.ok(TREE[k] && treeRows(it, k).length && treeSolved(it, k).length);
    // the slider step says the number of throws but keeps the calculation for the student
    assert.ok(!solvedLines(it, 3).join(' ').includes('^'));
  }
});

test('tree: every shown "≈" is right to two digits', () => {
  for (const it of CARDS) for (const k of treeSteps(it)) for (const s of [treeAsk(it, k), ...treeSolved(it, k)]) {
    for (const m of s.matchAll(/(1 - )?\(\{(\d)\|(\d)\}\)\^(\d+) ≈ (0\.\d+)/g)) {
      const pow = (m[2] / m[3]) ** m[4], v = m[1] ? 1 - pow : pow;
      assert.ok(Math.abs(v - Number(m[5])) <= 0.005, m[0]);
    }
  }
});
