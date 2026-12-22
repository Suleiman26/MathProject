// node --test src/components/sort/sort-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyPlace, rightPlace, placeId, checkBoxes, checkOrder, seqOf, marksOf, boxMessage, orderMessage, tail, leftNote, samePlace, LOCK_FROM, splitBoxes, drawnLen } from './sort-core.js';
import { binsMove } from '../geo/interact-core.js';

const B = ['a', 'b', 'c'].map((x, i) => ({ id: `k${i}`, math: `y = ${i}x`, box: x })).concat({ id: 'k3', math: 'y = 9', box: 'a' });
const O = [2, 0, 3, 1].map((rank, i) => ({ id: `k${i}`, math: `${rank}`, rank }));
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

test('boxes: cards left, wrong ones in order, right', () => {
  assert.deepEqual(checkBoxes(B, emptyPlace(B)), { left: 4 });
  const p = rightPlace(B);
  assert.deepEqual(checkBoxes(B, p), { ok: true, wrong: [] });
  assert.deepEqual(checkBoxes(B, { ...p, k3: null }), { left: 1 });
  assert.deepEqual(checkBoxes(B, { ...p, k2: 'a', k1: 'c' }), { ok: false, wrong: ['k1', 'k2'] });
});
test('marks: only the first wrong card; right cards lock from the second wrong check on; every number of boxes alike', () => {
  const res = checkBoxes(B, { k0: 'b', k1: 'b', k2: 'b', k3: 'c' });
  assert.deepEqual(res.wrong, ['k0', 'k2', 'k3']);
  assert.deepEqual(marksOf(B, res, 1), { per: { k0: 'bad' }, fixed: [] });
  assert.deepEqual(marksOf(B, res, LOCK_FROM), { per: { k0: 'bad' }, fixed: ['k1'] });
});
test('message: names the maths card, its reason for the box it is in, then how many more', () => {
  const p = { k0: 'b', k1: 'b', k2: 'b', k3: 'a' };
  assert.equal(boxMessage(B, p, checkBoxes(B, p), (c, b) => `${c.id} ${b}`), '[[y = 0x]]: k0 b\nיש עוד כרטיס אחד שלא במקום');
  const T = [{ id: 't', text: 'גדר', box: 'a' }];
  assert.equal(boxMessage(T, { t: 'b' }, { wrong: ['t'] }, () => 'גדר היא קו'), 'גדר היא קו');
  assert.equal(tail(0), ''); assert.equal(tail(3), 'יש עוד 3 כרטיסים שלא במקום');
  assert.equal(leftNote(1), 'נשאר כרטיס אחד בחוץ'); assert.equal(leftNote(4), 'נשארו 4 כרטיסים בחוץ');
});
test('order: all 24 orders; every unsorted one has a pair that really is the wrong way round', () => {
  let ok = 0;
  for (const q of perms(O)) {
    const place = Object.fromEntries(q.map((c, i) => [c.id, placeId(i)]));
    assert.deepEqual(seqOf(O, place), q);
    const r = checkOrder(O, place);
    if (r.ok) { ok++; assert.deepEqual(place, rightPlace(O)); continue; }
    assert.ok(r.badPairs.length >= 1);
    orderMessage(O, place, r, (a, b) => { assert.ok(a.rank > b.rank); return 'x'; });
  }
  assert.equal(ok, 1);
  assert.deepEqual(checkOrder(O, { ...rightPlace(O), k1: null }), { left: 1 });
});
test('a full place swaps (cap 1): from the tray the old card goes back, from a place they trade', () => {
  const bins = O.map((_, i) => ({ id: placeId(i), cap: 1 }));
  let p = emptyPlace(O);
  p = binsMove(p, 'k0', 'p0', bins); p = binsMove(p, 'k1', 'p0', bins);
  assert.deepEqual([p.k0, p.k1], [null, 'p0']);
  p = binsMove(p, 'k0', 'p2', bins); p = binsMove(p, 'k0', 'p0', bins);
  assert.deepEqual([p.k0, p.k1], ['p0', 'p2']);
  assert.ok(samePlace(O, p, { k0: 'p0', k1: 'p2' }) && !samePlace(O, p, emptyPlace(O)));
});

test('answers as boxes: splitBoxes, drawnLen', () => {
  let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (const n of [5, 6]) {
    let three = 0, empty = 0;
    for (let i = 0; i < 4000; i++) {
      const v = Object.values(splitBoxes(r, ['a', 'b', 'c', 'd'], n));
      assert.equal(v.length, 4); assert.equal(v.reduce((a, b) => a + b, 0), n);
      assert.ok(Math.max(...v) <= 3 && v.filter(Boolean).length >= 3);
      if (Math.max(...v) === 3) three++; if (v.includes(0)) empty++;
    }
    assert.ok(Math.abs(three / 4000 - 0.25) < 0.03); assert.ok(empty / 4000 > 0.25 && empty / 4000 < 0.75);
  }
  assert.equal(drawnLen('x^2 + 81 = 18x'), 13);
  assert.equal(drawnLen('x + {6|x} = 5'), 9);
  assert.equal(drawnLen('{2|x - 3} + {5|2x - 6} = 1'), 18);
});
