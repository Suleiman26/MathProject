/* qtypes st-2-5-b "כולם קיבלו 5 נקודות": node --test src/topics/statistics/plus-all.test.mjs
   Independent: the shifted data set is built here and its measures recomputed by other means. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, tag, story, ask, solvedLines, lesson, CONTEXTS, TEXT } from './plus-all.js';
import { th } from './num-check.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
function peel(xs) {
  const rest = [...xs];
  while (rest.length > 2) { rest.splice(rest.indexOf(Math.min(...rest)), 1); rest.splice(rest.indexOf(Math.max(...rest)), 1); }
  return rest.length === 2 ? (rest[0] + rest[1]) / 2 : rest[0];
}
const avg = (xs) => { let s = 0; for (const x of xs) s += x; return s / xs.length; };
const spread = (xs) => { let lo = Infinity, hi = -Infinity; for (const x of xs) { if (x < lo) lo = x; if (x > hi) hi = x; } return hi - lo; };
const close = (a, b) => Math.abs(a - b) < 1e-9;

test('measures: shown = measures of the data, answers = measures of the shifted data; realistic bounds', () => {
  const r = seeded(1);
  for (const ctx of CONTEXTS) {
    for (let t = 0; t < 1500; t++) {
      const it = make(r, 'x', ctx);
      const { xs, k } = it;
      assert.ok(close(it.old[0], avg(xs)) && close(it.old[1], peel(xs)) && close(it.old[2], spread(xs)));
      const ys = xs.map((v) => v + k);
      assert.ok(close(it.ans[0], avg(ys)) && close(it.ans[1], peel(ys)) && close(it.ans[2], spread(ys)));
      // the rule itself
      assert.ok(close(it.ans[0], it.old[0] + k) && close(it.ans[1], it.old[1] + k) && close(it.ans[2], it.old[2]));
      assert.ok(close(it.old[0] * 10, Math.round(it.old[0] * 10)), 'mean has at most one decimal');
      assert.equal(new Set(it.old.map(String)).size, 3);
      if (ctx === 'quiz') { assert.ok(k >= 3 && k <= 10); assert.ok(Math.max(...ys) <= 100 && Math.min(...xs) >= 45); assert.ok(xs.length >= 8 && xs.length <= 12); }
      if (ctx === 'ages') { assert.ok(k >= 2 && k <= 5); assert.ok(xs.every((a) => a >= 11 && a <= 16)); }
      if (ctx === 'prices') { assert.ok([-5, -10, -15].includes(k)); assert.ok(Math.min(...ys) >= 20); assert.ok(xs.every((p) => p % 5 === 0)); }
    }
  }
});

test('checking: right answers, traps (unchanged / range moved / wrong direction) get their own messages', () => {
  const r = seeded(2);
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    const k = Math.abs(it.k);
    assert.deepEqual(check(it, it.ans.map(String)).ok, [true, true, true]);
    assert.ok(check(it, ['', '', '']).empty);
    assert.ok(check(it, [String(it.ans[0]), '', '']).note);
    // "add k to all three" fails the range only
    const naive = check(it, it.old.map((v) => String(v + it.k)));
    assert.deepEqual(naive.ok, [true, true, false]);
    assert.match(naive.msgs[0], /המרחק ביניהם לא השתנה/);
    // "nothing changes" fails mean and median
    const still = check(it, it.old.map(String));
    assert.deepEqual(still.ok, [false, false, true]);
    assert.match(still.msgs[0], /לא נשאר/);
    assert.match(msgFor(it, 0, it.old[0] - it.k), it.k < 0 ? /ירדו ולא עלו/ : /גדלו ולא קטנו/);
    assert.ok(msgFor(it, 2, 0).includes(`[[${k}]]`));
  }
});

test('texts: clean, solved lines right, every context in each round of three', () => {
  const d = makeDeck(seeded(3));
  for (let round = 0; round < 300; round++) {
    const seen = new Set();
    for (let j = 0; j < 3; j++) {
      const it = d();
      seen.add(it.ctx);
      const lines = solvedLines(it);
      const a = /\[\[([\d.,]+) ([+-]) (\d+) = ([\d.,]+)\]\]/.exec(lines[0]);
      const v = (s) => Number(s.replace(/,/g, ''));
      assert.ok(a && close(v(a[1]) + (a[2] === '+' ? 1 : -1) * v(a[3]), v(a[4])) && close(v(a[4]), it.ans[0]), lines[0]);
      assert.ok(lines[2].includes(`[[${th(it.ans[2])}]]`));
      for (const s of [tag(it), story(it), ask, ...lines, lesson(it), msgFor(it, 0, 1), msgFor(it, 1, 1), msgFor(it, 2, 1)]) {
        assert.ok(!/undefined|NaN|null|Infinity/.test(s), s);
        assert.ok(!/ {2}/.test(s), s);
        assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
      }
    }
    assert.equal(seen.size, 3);
  }
  assert.ok(Object.values(TEXT).every((x) => typeof x === 'string' && x.length));
});
