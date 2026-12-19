/* qtypes lf-5-1-g "איזו רמפה תלולה יותר?": node --test src/topics/linear-function/ramps.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAIRS, make, rampLine, check1, msg1, solved1, msg2, why2, dec, TEXT } from './ramps.js';
import { makeDeck } from './more-kit.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const small = (s) => !/undefined|NaN|null/.test(s) && (s.match(/\[\[/g) || []).length <= 4 && s.length <= 170;
const N = 4000;

test('cards: buckets, guards, exact slopes, shortcut rates', () => {
  const r = seeded(51);
  const n = { eq: 0, hl: 0, ls: 0, hs: 0 };
  let higher = 0, shorter = 0, equal = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    n[it.bucket]++;
    const [A, B] = it.ramps;
    for (const q of it.ramps) {
      assert.ok(q.rise >= 1 && q.rise <= 9 && q.run >= 3 && q.run <= 30);
      assert.equal(q.rise * 100, q.s * q.run, 'slope exact to 2 places');
      assert.ok(q.s >= 10 && q.s <= 80);
      assert.equal(String(q.s / 100).split('.')[1]?.length <= 2 || Number.isInteger(q.s / 100), true);
    }
    assert.ok(A.rise !== B.rise && A.run !== B.run, 'rises differ and runs differ');
    if (it.bucket === 'eq') { assert.equal(A.s, B.s); assert.equal(it.steep, 'eq'); }
    else {
      assert.ok(Math.abs(A.s - B.s) >= 3);
      const st = A.s > B.s ? 'A' : 'B';
      assert.equal(it.steep, st);
    }
    const hiK = A.rise > B.rise ? 'A' : 'B', shK = A.run < B.run ? 'A' : 'B';
    if (hiK === it.steep) higher++;
    if (shK === it.steep) shorter++;
    if (it.steep === 'eq') equal++;
    for (const i of [0, 1]) assert.ok(small(rampLine(it, i)), rampLine(it, i));
    if (A.rise === 1) assert.match(rampLine(it, 0), /עולה מטר אחד/);
    assert.doesNotMatch(rampLine(it, 0) + rampLine(it, 1), /\[\[1\]\] מטרים/);
  }
  const near = (x, p) => Math.abs(x / N - p) <= 0.04;
  assert.ok(near(n.eq, 0.15) && near(n.hl, 0.35) && near(n.ls, 0.4) && near(n.hs, 0.1), JSON.stringify(n));
  assert.ok(near(higher, 0.45), `higher ${higher / N}`);
  assert.ok(near(shorter, 0.5), `shorter ${shorter / N}`);
  assert.ok(near(equal, 0.15), `equal ${equal / N}`);
  assert.ok(PAIRS.length > 20);
});

test('step 1: decimals and plain fractions by value; trap messages; notes', () => {
  const it = { bucket: 'ls', steep: 'B', ramps: [{ rise: 2, run: 10, s: 20 }, { rise: 3, run: 12, s: 25 }] };
  assert.deepEqual(check1(it, ['0.2', '0.25']).ok, [true, true]);
  assert.deepEqual(check1(it, ['2/10', '3/12']).ok, [true, true]);
  assert.deepEqual(check1(it, ['1/5', '1/4']).ok, [true, true]);
  assert.deepEqual(check1(it, ['0,2', '.25']).ok, [true, true]);
  assert.match(check1(it, ['5', '0.25']).msgs[0], /רמפה א: הפכתם/);
  assert.match(check1(it, ['2', '0.25']).msgs[0], /\[\[2\]\] הוא הגובה/);
  assert.match(check1(it, ['10', '0.25']).msgs[0], /האורך האופקי\./);
  assert.equal(check1(it, ['0.3', '0.25']).msgs[0], 'רמפה א: השיפוע הוא העלייה חלקי האורך האופקי');
  assert.doesNotMatch(check1(it, ['0.3', '0.25']).msgs[0], /\{/, 'the message does not hand out the fraction');
  assert.equal(check1(it, ['', '']).empty, true);
  assert.match(check1(it, ['0.2', '']).note, /השלימו גם את רמפה ב/);
  assert.match(check1(it, ['abc', '3/0']).note, /רמפה א ורמפה ב כתבו מספר עשרוני או שבר/);
  const r = seeded(52);
  for (let t = 0; t < 1500; t++) {
    const c = make(r);
    assert.deepEqual(check1(c, c.ramps.map((q) => dec(q.s))).ok, [true, true]);
    assert.deepEqual(check1(c, c.ramps.map((q) => `${q.rise}/${q.run}`)).ok, [true, true]);
    for (const i of [0, 1]) for (const v of [c.ramps[i].run / c.ramps[i].rise, c.ramps[i].rise, c.ramps[i].run, 0.99]) assert.ok(small(msg1(c, i, v)));
    solved1(c).forEach((l) => assert.ok(small(l)));
  }
});

test('step 2: every wrong choice has a true message; "higher but longer" only when it is so', () => {
  const r = seeded(53);
  for (let t = 0; t < 3000; t++) {
    const it = make(r);
    for (const k of ['A', 'B', 'eq']) {
      if (k === it.steep) continue;
      const m = msg2(it, k);
      assert.ok(small(m), m);
      if (/גבוהה יותר, אבל גם ארוכה יותר/.test(m)) {
        const ci = k === 'A' ? 0 : 1;
        assert.ok(it.ramps[ci].rise > it.ramps[1 - ci].rise && it.ramps[ci].run > it.ramps[1 - ci].run);
        assert.ok(it.ramps[ci].s < it.ramps[1 - ci].s);
      }
      if (it.steep === 'eq') assert.match(m, /שווים/);
      if (k === 'eq' && it.steep !== 'eq') assert.match(m, /שונים/);
    }
    assert.ok(small(why2(it)));
  }
  assert.ok(small(TEXT.lesson) && small(TEXT.intro1));
});

test('deck: no card twice in a row', () => {
  const deck = makeDeck(make, seeded(54));
  let last = null;
  for (let t = 0; t < 300; t++) { const it = deck(); assert.notEqual(it.sig, last); last = it.sig; }
});
