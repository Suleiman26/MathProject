// qtypes ineq-2-1-a "שני קצוות": node --test src/topics/inequalities/two-ends.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, check1, solved1, opts2, wrong2, why2, answer, TEXT, rows } from './two-ends.js';
import { sat, setOf, clean, cardsOf, near, noRepeat, fixedEarly, pieces } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
const inside = (it) => (x) => (x > it.lo && x < it.hi) || (x === it.lo && it.cl) || (x === it.hi && it.ch);

test('3000 cards: one right option, ranges, shares, his card', () => {
  const cs = cards(21, 3000), k = {}; noRepeat(cs);
  for (const it of cs) {
    assert.ok(it.lo >= -9 && it.hi <= 10 && it.hi - it.lo >= 2 && it.hi - it.lo <= 6);
    k[it.right] = (k[it.right] || 0) + 1;
    const want = setOf(inside(it));
    assert.deepEqual(opts2(it).filter((o) => setOf(sat(o.text)) === want).map((o) => o.key), [it.right]);
    assert.equal(setOf(sat(answer(it))), want);
    assert.ok(check1(it, [String(it.lo), String(it.hi)]).ok.every(Boolean));
    clean([solved1(it), why2(it), ...opts2(it).map((o) => o.text)]);
    for (const o of opts2(it)) if (o.key !== it.right) {
      const ls = wrong2(it, o.key).split('\n'); clean(ls);
      for (const l of ls) { const v = Number(pieces(l)[0]); assert.equal(/מלא/.test(l), inside(it)(v)); assert.equal(/לא שייך/.test(l), !inside(it)(v)); assert.notEqual(sat(o.text)(v), inside(it)(v)); }
      assert.equal(ls.length, [it.lo, it.hi].filter((v) => sat(o.text)(v) !== inside(it)(v)).length);
    }
  }
  for (const c of ['oo', 'oc', 'co', 'cc']) near(k[c] / 3000, 0.25, 0.03, c);
  fixedEarly(cards, [(c) => answer(c) === '-2 < x <= 3']);
  clean([TEXT.head, TEXT.ask1, TEXT.ask2, TEXT.lesson]); assert.equal(rows.length, 2);
});

test('step 1 messages are true and never name the right number', () => {
  const kinds = new Set();
  for (const it of cards(22, 400)) for (let a = -11; a <= 11; a++) for (const b of [it.hi, it.lo, -it.hi, a + 1, 2.5]) {
    if (a === it.lo && b === it.hi) continue;
    const r = check1(it, [String(a), String(b)]);
    assert.deepEqual(r.ok, [a === it.lo, b === it.hi]); assert.ok(r.msgs.length >= 1 && r.msgs.length <= 2); clean(r.msgs);
    for (const m of r.msgs) {
      const left = /השמאלי/.test(m), want = left ? it.lo : it.hi, got = left ? a : b;
      if (/קטן יותר/.test(m)) { assert.ok(a === it.hi && b === it.lo); kinds.add('swap'); }
      else if (/לא נמצא מעל/.test(m)) { assert.equal(Number(pieces(m)[0]), got); assert.notEqual(got, want); kinds.add('other'); }
      else { assert.ok(want !== 0 && got === -want); assert.equal(/שלילי/.test(m), want < 0); assert.equal(/משמאל ל/.test(m), want < 0); kinds.add('sign'); }
    }
  }
  assert.equal(kinds.size, 3);
  assert.ok(check1({ lo: 1, hi: 3 }, ['1', '']).note.includes('הקצה הימני'));
});
