/* node --test src/topics/powers-roots/group-close.test.mjs
   "מקבצים וסוגרים" (qtypes pr-1-1-d): every row is fair and inside chapter 1's numbers; every message is read back
   against the exercise (true, never on a right writing); guessing (one number everywhere, the bases as exponents,
   a split group) never passes; the deck never repeats an exercise twice in a row. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDEA, makeDeck, countsOf, fair, closeTray, check, closedMath, lesson, rowMath } from './group-close.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const right = (it) => it.counts.map(([b, c]) => ({ b, n: c, v: String(c) }));
const ev = (m) => m.split(' · ').reduce((p, x) => { const [b, e] = x.split('^').map(BigInt); return p * (e === undefined ? b : b ** e); }, 1n);
const items = [];
for (let s = 1; s <= 60; s++) { const d = makeDeck(seeded(s), { idea: s % 3 === 0 }); for (let i = 0; i < 40; i++) items.push(d()); }

test('every row: fair, bases 2–9, exponents 2–5, at most 9 factors, the idea first', () => {
  assert.ok(fair(IDEA));
  const d = makeDeck(seeded(7), { idea: true });
  assert.deepEqual(d().row, IDEA);
  for (const it of items) {
    assert.ok(fair(it.row), rowMath(it.row));
    for (const [b, c] of it.counts) { assert.ok(b >= 2 && b <= 9); assert.ok(c >= 2 && c <= 5); }
    assert.ok(it.row.length <= 9);
    // the closed writing is the same number as the row
    assert.equal(ev(closedMath(it.counts)), ev(rowMath(it.row)));
  }
});

test('the right writing passes in any order; every message is true and never on a right writing', () => {
  for (const it of items) {
    const ok = right(it);
    assert.ok(check(it, 0, ok).ok);
    assert.ok(check(it, 0, ok.slice().reverse()).ok);
    // every wrong exponent of every power
    for (let i = 0; i < ok.length; i++) {
      const { b, n } = ok[i];
      for (let x = 0; x <= 12; x++) {
        if (x === n) continue;
        const p = ok.map((q, j) => (j === i ? { ...q, v: String(x) } : q));
        const r = check(it, 0, p);
        assert.ok(r.err && !r.ok && r.bad === i, `${b}: ${x}`);
        if (x === b) assert.ok(r.err.includes('את הגורם עצמו'));
        else {
          assert.ok(r.err.includes(`כתבתם במעריך ${x}`));
          assert.ok(r.err.includes(n > x ? 'יש יותר גורמים' : 'יש פחות גורמים'), r.err);
        }
        assert.ok(r.err.includes(`של ${b}`));
      }
      const bad = check(it, 0, ok.map((q, j) => (j === i ? { ...q, v: '2.5' } : q)));
      assert.ok(bad.err.includes('מספר שלם') && bad.bad === i);
    }
  }
});

test('notes: factors left, a mixed tray, empty boxes (none counted)', () => {
  const it = { row: IDEA, counts: countsOf(IDEA) };
  assert.ok(check(it, 1, right(it)).warn);
  assert.ok(check(it, 0, right(it).map((p) => ({ ...p, v: '' }))).empty);
  assert.ok(check(it, 0, right(it).map((p, i) => (i ? { ...p, v: '' } : p))).warn);
  assert.equal(closeTray([2, 2, 2]).ok, true);
  const w = closeTray([2, 5, 2]).warn;
  assert.ok(w && w.includes('גם 2 וגם 5'));
  assert.ok(closeTray([3, 5, 7]).warn.includes('גם 3, גם 5 וגם 7'));
});

test('anti-guessing: one number everywhere, the bases as exponents and a split group never pass', () => {
  for (const it of items) {
    for (let x = 1; x <= 9; x++) assert.ok(!check(it, 0, it.counts.map(([b, c]) => ({ b, n: c, v: String(x) }))).ok);
    assert.ok(!check(it, 0, it.counts.map(([b, c]) => ({ b, n: c, v: String(b) }))).ok);
    const [b, c] = it.counts[0];
    const split = [{ b, n: 1, v: '1' }, { b, n: c - 1, v: String(c - 1) }, ...right(it).slice(1)];
    const r = check(it, 0, split);
    assert.ok(r.err && r.err.includes(`הגורם ${b} נסגר ליותר מחזקה אחת`) && r.bad === -1);
  }
});

test('deck: never the same exercise twice in a row; lesson true', () => {
  for (let s = 1; s <= 30; s++) {
    const d = makeDeck(seeded(s));
    let last = '';
    for (let i = 0; i < 50; i++) {
      const it = d();
      const k = it.counts.map(([b, c]) => `${b}:${c}`).sort().join(',');
      assert.notEqual(k, last); last = k;
    }
  }
  for (const it of items.slice(0, 200)) {
    const L = lesson(it.counts);
    for (const [b, c] of it.counts) assert.ok(L.includes(`[[${b}^${c}]] כי ${b} מופיע ${c} פעמים`));
    assert.ok(!/\]\]\.\s*\[\[/.test(L) && !/ {2}|\s[,.:?!]/.test(L));
  }
});
