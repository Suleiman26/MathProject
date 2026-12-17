/* qtypes st-2-3-c "ממוצע של שתי כיתות": node --test src/topics/statistics/two-class.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, story, ask2, why2, wrong2, solvedLines, lesson, SAME_SHARE } from './two-class.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

test('every number recomputed: the mean of all (whole), the middle, the bigger class, the reasons', () => {
  const r = seeded(13);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const S = it.n1 * it.m1 + it.n2 * it.m2;
    assert.equal(it.S, S);
    assert.equal(S % (it.n1 + it.n2), 0);
    assert.equal(it.all, S / (it.n1 + it.n2));
    assert.equal(it.mid.n * 2, (it.m1 + it.m2) * it.mid.d);
    const sameSize = it.n1 === it.n2;
    assert.equal(it.big, sameSize ? -1 : it.n1 > it.n2 ? 0 : 1);
    if (sameSize) assert.equal(it.all * 2, it.m1 + it.m2);
    else {
      assert.notEqual(it.all * 2, it.m1 + it.m2);
      const nearer = Math.abs(it.all - it.m1) < Math.abs(it.all - it.m2) ? 0 : 1;
      assert.equal(nearer, it.big, 'the mean is nearer the bigger class');
      assert.ok(it.opts.find((o) => o.key === 'right').text.includes(it.names[it.big]));
    }
    assert.equal(it.opts.filter((o) => o.key === 'right').length, 1);
    assert.deepEqual(check(it, [String(it.all)]).ok, [true]);
    const all = [story(it), ask2(it), why2(it), wrong2(it, 'hi'), wrong2(it, 'other'), wrong2(it, 'always'), ...solvedLines(it), lesson(it), ...it.opts.map((o) => o.text)];
    for (const s of all) { assert.ok(!/undefined|NaN|  |\]\] \[\[/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); }
  }
});

test('the "middle of the two means" trap and others get their own message', () => {
  const r = seeded(8); let it; do it = make(r); while (it.big < 0);
  assert.match(msgFor(it, { n: it.m1 + it.m2, d: 2 }), /האמצע/);
  assert.match(msgFor(it, { n: it.S, d: 1 }), /סכום/);
  assert.match(msgFor(it, { n: Math.max(it.m1, it.m2) + 1, d: 1 }), /בין/);
  assert.ok(check(it, ['?']).note);
});

test('anti-guessing: same size ≈ 20%; "pick class A", "pick B", "higher mean", "first option" all near chance', () => {
  const r = seeded(31); const T = 6000;
  let same = 0, a = 0, b = 0, hi = 0, first = 0, mixed = 0;
  for (let t = 0; t < T; t++) {
    const it = make(r);
    if (it.big < 0) { same++; continue; }
    mixed++;
    if (it.big === 0) a++; else b++;
    if (it.big === it.hi) hi++;
    if (it.opts[0].key === 'right') first++;
  }
  assert.ok(Math.abs(same / T - SAME_SHARE) < 0.03, `same ${same / T}`);
  assert.ok(Math.abs(a / mixed - 0.5) < 0.04 && Math.abs(b / mixed - 0.5) < 0.04, `${a / mixed}`);
  assert.ok(Math.abs(hi / mixed - 0.5) < 0.04, `hi ${hi / mixed}`);
  assert.ok(first / mixed < 0.38, `first ${first / mixed}`);
});

test('deck: never the same test twice in a row', () => {
  const d = makeDeck(seeded(6)); let last = '';
  for (let t = 0; t < 200; t++) { const it = d(); assert.notEqual(it.test, last); last = it.test; }
});
