// node --test src/components/slide/slide-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { lint } from './slide-testkit.mjs';
import { valuesOf, controlOf, ticksOf, crossesZero, startOf, part, withPart, positions, sameValue, passed, further, windowAt, show } from './slide-core.js';
import { noSubset, checkSlide, checkLook } from './slide-testkit.mjs';

const K = { label: 'k', min: -6, max: 6, start: 0 };
const S = { label: 'x', stops: [1, 1.5, 1.8, 1.9, 2.1, 3], start: 1 };
test('values, the native control, ticks', () => {
  assert.equal(valuesOf(K).length, 13); assert.deepEqual(valuesOf({ min: 0, max: 0.3, step: 0.1 }), [0, 0.1, 0.2, 0.3]);
  assert.deepEqual([controlOf(K).min, controlOf(K).to(-3), controlOf(K).from(-3)], [-6, -3, -3]);
  const c = controlOf(S); assert.deepEqual([c.min, c.max, c.to(1.9), c.from(3)], [0, 5, 3, 1.9]);
  assert.deepEqual(ticksOf(K), [{ v: -6, text: '−6' }, { v: 0, text: '0' }, { v: 6, text: '6' }]);
  assert.equal(ticksOf(S).length, 6); assert.equal(ticksOf({ min: 2, max: 36 }).length, 2); assert.equal(ticksOf({ ...K, every: true }).length, 13);
  assert.ok(crossesZero(K) && !crossesZero(S) && !crossesZero({ min: 0, max: 5 }));
  assert.equal(show(0.1 + 0.2), '0.3'); assert.equal(show(-2), '−2');
});
test('one slider = a number, two = by key; a locked one never moves', () => {
  assert.equal(startOf([K]), 0); assert.equal(withPart([K], 0, 0, 4), 4); assert.equal(part([K], 4, 0), 4);
  const two = [{ ...K, key: 'a', min: 1, max: 3, start: 2 }, { ...K, key: 'c' }];
  assert.deepEqual(startOf(two), { a: 2, c: 0 }); assert.deepEqual(withPart(two, { a: 2, c: 0 }, 1, 5), { a: 2, c: 5 }); assert.equal(part(two, { a: 2, c: 5 }, 1), 5);
  assert.equal(positions(two).length, 39); assert.equal(positions([{ ...two[0], lock: true }, two[1]]).length, 13);
  assert.ok(sameValue({ a: 1, c: 2 }, { a: 1, c: 2 }) && !sameValue({ a: 1, c: 2 }, { a: 1, c: 3 }) && sameValue(0.3, 0.1 + 0.2));
});
test('a walk: skipped places count as passed, both directions', () => {
  const st = [5, 6, 7, 8];
  assert.deepEqual(passed(st, 8, 6), [6, 7, 8]); assert.deepEqual(passed([-8, -7, -6, -5], -8, -6), [-8, -7, -6]); assert.deepEqual(passed(st, 8, 8), [8]);
  assert.equal(further(st, 8, 6, 7), 6); assert.equal(further(st, 8, 6, 5), 5);
  const w = Array.from({ length: 13 }, (_, i) => i - 4);
  assert.deepEqual(windowAt(w, 8), [4, 5, 6, 7, 8]); assert.deepEqual(windowAt(w, 0), [-2, -1, 0, 1, 2]); assert.deepEqual(windowAt(w, -4), [-4, -3, -2, -1, 0]);
});
test('the testkit catches what it is there for', () => {
  const card = (k) => ({ sig: `${k}`, k });
  const spec = (over = {}) => (it) => ({
    sliders: [K], answer: it.k, solved: `[[k = ${it.k}]]`, says: `k = ${it.k}`, other: { ...it, k: it.k + 1 }, line: (v) => ({ a: 'y = x^2', hot: `+ ${Math.abs(v)}` }),
    pic: ({ v }) => ({ mark: v }), check: (v) => (v === it.k ? { ok: true } : { msg: `עם [[${v}]] זה לא מגיע` }), truth: (v, m) => m.includes(`[[${v}]]`), ...over(it),
  });
  const run = (over) => () => checkSlide({ makeDeck: () => () => card(2), spec: spec(over), n: 3 });
  assert.equal(run(() => ({}))().places, 13);
  assert.throws(run(() => ({ sliders: [{ ...K, start: 2 }] })), /start is right/);
  assert.throws(run(() => ({ sliders: [{ ...K, min: -4, max: 4 }] })), /9 places/);
  assert.throws(run((it) => ({ pic: ({ v }) => ({ mark: v, k: it.k }) })), /knows the answer/);
  assert.throws(run(() => ({ pic: () => ({}), line: undefined })), /stand still/);
  assert.throws(run((it) => ({ check: (v) => (v === it.k ? { ok: true } : { msg: `[[${v}]]: צריך [[k = 2]]` }) })), /holds the answer/);
  assert.throws(run(() => ({ truth: () => false })), /untrue/);
  const look = (shows, needs = ['y at 0']) => () => checkLook({ makeDeck: () => () => card(1), n: 2, spec: () => ({ sliders: [S], shows, asks: [{ q: 'y at 0', value: 8 }], needs }) });
  assert.equal(look((v) => [{ q: `y at ${v}`, value: 8 }])().cards, 1);
  assert.throws(look(() => [{ q: 'y at 0', value: 8 }]), /prints the answer/); assert.throws(look(() => [], []), /needs the slider/);
  const ints = Array.from({ length: 41 }, (_, i) => i - 20);
  assert.throws(() => noSubset((c) => c < 1, [(c) => c < 0], ints), /also true/); noSubset((c) => c < 1, [(c) => 9 < c, (c) => c < 9, (c) => 1 < c], ints);
});
test('the lint stops every Hebrew dash before a minus, and only that', () => {
  for (const bad of ['מה ש-[[-2x^2]] נותן', 'ב-[[-3]]', 'כש-[[-1]]']) assert.throws(() => lint(bad), /touches a minus/);
  for (const ok of ['ב-[[x = -3]]', 'מה שהביטוי [[-2x^2]] נותן', 'ש-[[x]] גדל']) lint(ok);
});
