// the shared number line: node --test src/components/line/line-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, BTN, cfgOf, tapAt, moveEnd, addEnd, dropEnd, setDot, flipPart, pressBtn, has, canon, sameSet, witness, marksToText, ray, pair, points, join, missing, NOTE } from './line-core.js';
import { drawings } from './line-testkit.mjs';

const P = { min: -6, max: 6, ends: 2 }, c = cfgOf(P), ALL = drawings({ ...P, extra: ['none', 'all'] });
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

test('witness: null exactly for the same set; else a number of the line on which the two really differ, in Fable\'s order', () => {
  const truths = [ray(4, true, false), ray(-2, false, true), pair(-1, false, true, 3, false), pair(-1, true, false, 4, true), pair(-4, false, false, 4, false), BTN.none, BTN.all, ray(-4, true, false), ray(4, false, false)];
  for (const t of truths) for (const d of ALL) {
    const w = witness(d, t, c), xs = Array.from({ length: 49 }, (_, i) => -6 + i / 4), diff = xs.filter((x) => has(d, x) !== has(t, x));
    assert.equal(!w, !diff.length); assert.equal(sameSet(d, t), !diff.length);
    if (!w) continue;
    assert.ok(w.x >= -6 && w.x <= 6 && diff.includes(w.x)); assert.notEqual(w.said, w.fits); assert.equal(w.said, has(d, w.x));
    const isEnd = (x) => [...d.ends, ...t.ends].some((e) => e.v === x), whole = diff.filter((x) => Number.isInteger(x) && !isEnd(x));
    if (whole.length) { assert.ok(whole.includes(w.x)); assert.equal(w.said, whole.some((x) => has(d, x)), 'a coloured number that does not fit comes first'); } else if (diff.some(isEnd)) assert.ok(isEnd(w.x)); else assert.equal(w.x % 1 === 0, false);
  }
  assert.equal(witness(ray(4, false, true), ray(3, false, false), c).x, 3.5);
  assert.deepEqual(witness(ray(3, true, false), ray(4, true, false), c), { x: 3, at: 'end', said: false, fits: true, own: { v: 3, full: false } });
});

test('hands: 20,000 random moves keep a legal value; a drag never colours, never crosses, never leaves the line', () => {
  const r = seeded(7); let v = blank();
  for (let t = 0; t < 20000; t++) {
    const was = v, k = Math.floor(r() * 7), i = Math.floor(r() * v.ends.length), x = -7 + 14 * r();
    if (k === 0) { const q = tapAt(v, x, c); v = q.val; if (v.ends.length) assert.ok(q.i >= 0 && q.i < v.ends.length); }
    else if (k === 1 && v.ends.length) { v = moveEnd(v, i, x, c); assert.deepEqual(v.on, was.on); assert.deepEqual(v.ends.map((e) => e.full), was.ends.map((e) => e.full)); }
    else if (k === 2) v = addEnd(v, c).val;
    else if (k === 3 && v.ends.length) v = dropEnd(v, i);
    else if (k === 4 && v.ends.length) v = setDot(v, i, r() < 0.5);
    else if (k === 5 && v.ends.length) v = flipPart(v, Math.floor(r() * v.on.length));
    else if (k === 6 && r() < 0.2) v = pressBtn(v, r() < 0.5 ? 'none' : 'all');
    assert.equal(v.on.length, v.ends.length + 1); assert.ok(v.ends.length <= 2);
    v.ends.forEach((e, j) => { assert.ok(Number.isInteger(e.v) && e.v >= -5 && e.v <= 5); if (j) assert.ok(e.v - v.ends[j - 1].v >= 2); });
    if (v.btn) assert.equal(v.ends.length, 0);
  }
});

test('a tap: places, takes the free place beside a close neighbour, then moves the nearest end; the circle starts undecided', () => {
  let v = tapAt(blank(), 1.2, c).val; assert.deepEqual(v, { ends: [{ v: 1, full: null }], on: [false, false], btn: null });
  assert.deepEqual(tapAt(v, 2.4, c).val.ends.map((e) => e.v), [1, 3]);
  v = flipPart(v, 1); const two = tapAt(v, 4, c); assert.deepEqual(two.val.on, [false, true, true]); assert.equal(two.i, 1);
  assert.deepEqual(tapAt(two.val, -3, c).val.ends.map((e) => e.v), [-3, 4]);
  assert.deepEqual(dropEnd(two.val, 1), { ...v });
  const one = cfgOf({ min: -10, max: 10, ends: 2, dots: 'full', parts: 'none' }); assert.deepEqual(tapAt(blank(), 10.4, one).val, points(10));
  assert.equal(tapAt(BTN.all, 2, c).val.btn, null); assert.equal(pressBtn(BTN.all, 'all').btn, null);
});

test('canon, join, text of the marks, notes', () => {
  assert.deepEqual(canon({ ends: [{ v: 1, full: true }, { v: 3, full: false }], on: [true, true, false], btn: null }), ray(3, true, false));
  assert.equal(canon({ ends: [{ v: 1, full: true }], on: [true, true], btn: null }).btn, 'all');
  assert.equal(join(ray(1, true, false), ray(4, false, false), 'and').btn, 'none');
  assert.deepEqual(join(ray(4, true, false), ray(-1, false, true), 'and'), pair(-1, true, false, 4, true));
  assert.equal(join(ray(4, true, false), ray(-1, false, true), 'or').btn, 'all');
  assert.equal(marksToText(ray(-2, false, true)), '-2 <= x'); assert.equal(marksToText(ray(3, true, null)), 'x ? 3'); assert.equal(marksToText(pair(-1, false, true, 3, true)), '-1 < x <= 3');
  assert.equal(marksToText(pair(-1, false, true, 3, false)), ''); assert.equal(marksToText(blank()), '');
  assert.equal(missing(ray(2, true, null), c), NOTE.dot); assert.equal(missing({ ...ray(2, true, true), on: [false, false] }, c), NOTE.part); assert.equal(missing(BTN.none, c), null);
});
