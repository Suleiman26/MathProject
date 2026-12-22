// node --test src/components/geo/geotap.test.mjs
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { tapNext, tapCheck, rightSets, keyOfTap, NONE, tapStates, foundBefore, ambigOf } from './geotap-core.js';
import { miniLayout, miniErrors, MINI } from './mini-core.js';
import { multiText } from './steps-core.js';
import { MINI_QUADS } from './geotap-samples.js';
import { honestyIssues, layout } from './geo-core.js';
import { tapMeaning } from './interact-core.js';
import { tapOk } from './geotap-testkit.mjs';

test('a tap: need 1 moves the choice, need 2 marks, unmarks and lets go of the oldest', () => {
  assert.deepEqual(tapNext([], 's:AB'), ['s:AB']);
  assert.deepEqual(tapNext(['s:AB'], 's:AC'), ['s:AC']);
  assert.deepEqual(tapNext(['s:AB'], 's:AB'), ['s:AB']);
  assert.deepEqual(tapNext([NONE], 's:AB'), ['s:AB']);
  assert.deepEqual(tapNext(['a'], 'b', 2), ['a', 'b']);
  assert.deepEqual(tapNext(['a', 'b'], 'a', 2), ['b']);
  assert.deepEqual(tapNext(['a', 'b'], 'c', 2), ['b', 'c']);
});
test('right in every form, in any order', () => {
  assert.deepEqual(rightSets('a'), [['a']]);
  assert.deepEqual(rightSets(['a', 'b'], 2), [['a', 'b']]);
  assert.deepEqual(rightSets(['a', 'b']), [['a'], ['b']]);          // need 1: either one
  for (const id of ['a', 'b']) assert.equal(tapCheck([id], { right: ['a', 'b'], msg: 'x' }).ok, true);
  assert.equal(tapCheck(['c'], { right: ['a', 'b'], msg: 'x' }).ok, false);
  assert.equal(tapCheck([NONE], { right: NONE, msg: 'x' }).ok, true);
  assert.deepEqual(rightSets([['a', 'b'], ['c', 'd']]), [['a', 'b'], ['c', 'd']]);
  assert.deepEqual(rightSets(undefined), []);
  assert.equal(keyOfTap(['b', 'a']), keyOfTap(['a', 'b']));
  const o = { need: 2, right: [['a', 'b'], ['c', 'd']], msg: (ids) => `no ${ids}`, empty: 'קודם לחצו' };
  assert.equal(tapCheck(['b', 'a'], o).ok, true);
  assert.equal(tapCheck(['d', 'c'], o).ok, true);
  assert.deepEqual(tapCheck(['a', 'c'], o), { ok: false, msg: 'no a,c' });
  assert.deepEqual(tapCheck([], o), { empty: true, note: 'קודם לחצו' });
  assert.equal(tapCheck(['a'], o).empty, true);
  assert.equal(tapCheck([NONE], o).ok, false);
  assert.equal(tapCheck([NONE], { need: 2, right: NONE, msg: 'x' }).ok, true);
  assert.deepEqual(tapCheck(['a'], { check: () => ({ ok: false, msg: 'שלי' }), msg: 'x' }), { ok: false, msg: 'שלי' });
  assert.deepEqual(tapCheck(['a'], { check: () => false, msg: 'x' }), { ok: false, msg: 'x' });
});
test('small figures: the widest cards of qd-6-2-f at every turn are readable at 96 × 64', () => {
  assert.ok(MINI_QUADS.length >= 15);
  for (const q of MINI_QUADS) {
    assert.deepEqual(miniErrors(q.fig), [], q.say);
    assert.deepEqual(honestyIssues(q.fig, { allow: ['AB=CD', 'BC=DA'] }), [], q.say);   // both pairs parallel: the opposite sides ARE equal
    const L = miniLayout(q.fig);
    assert.equal(L.texts.length, 0, q.say);
    for (const p of Object.values(L.pts)) assert.ok(p[0] >= MINI.pad - 0.1 && p[0] <= MINI.W - MINI.pad + 0.1 && p[1] >= MINI.pad - 0.1 && p[1] <= MINI.H - MINI.pad + 0.1, q.say);
  }
});
test('MultiStep: its own message gets the ticked keys; nothing to say (or no msg) = the general line', () => {
  const right = ['a', 'b'];
  assert.equal(multiText(['a', 'c'], right, (p) => `סימנתם ${p.length}`), 'סימנתם 2');
  for (const say of [undefined, () => null, () => '']) {
    assert.equal(multiText(['a', 'c'], right, say), 'אחד הסימונים לא נכון');
    assert.equal(multiText(['c', 'd'], right, say), 'יש סימונים לא נכונים');
    assert.equal(multiText(['a'], right, say), 'חסר עוד סימון');
  }
});
test('a small card figure opts out of mp-runtime\'s sliding (data-mp-keep)', () => {
  assert.match(readFileSync(new URL('./MiniFig.jsx', import.meta.url), 'utf8'), /className="gk-mf"[^\n]*data-mp-keep=""/);
});
test('a shown answer is only marked: no green, no ✓, not in the next rounds either', () => {
  assert.deepEqual(tapStates(['a'], { ok: false }), { a: 'selected' });                       // shown (locked) or just tapped
  assert.deepEqual(tapStates(['a'], { ok: true }), { a: 'ok' });
  assert.deepEqual(tapStates(['a', NONE], { bad: true, found: ['b'], states: { c: 'dim' } }), { a: 'bad', b: 'ok', c: 'dim' });
  const ends = [{ how: 'done', ids: ['a'] }, { how: 'shown', ids: ['b'] }, { how: 'done', ids: ['c'] }];
  assert.deepEqual([0, 1, 2, 3].map((i) => foundBefore(ends, i)), [[], ['a'], ['a'], ['a', 'c']]);
});
test('need 1: the nearer part is taken from 4px on; need 2: the kit asks up to 10px as before', () => {
  const fig = { points: { A: [0, 3], B: [0, 0], C: [4, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }] }, L = layout(fig, { H: 200 });
  const ids = ['s:AB', 's:BC'], B = L.pts.B, at = (x, y) => [B[0] + x, B[1] - y];           // x from AB, y from BC
  assert.equal(ambigOf(1), 4); assert.equal(ambigOf(2), undefined);
  assert.equal(tapMeaning(L, at(3, 10), ids, undefined, ambigOf(1)).pick, 's:AB');
  assert.equal(tapMeaning(L, at(3, 6), ids, undefined, ambigOf(1)).choose.length, 2);
  assert.equal(tapMeaning(L, at(3, 10), ids, undefined, ambigOf(2)).choose.length, 2);
  assert.deepEqual(tapMeaning(L, at(3, 10), ids), tapMeaning(L, at(3, 10), ids, undefined, 10));
});
test('tapOk finds what would leave a student without an answer', () => {
  const fig = { points: { A: [0, 3], B: [0, 0], C: [4, 0] }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }] };
  const base = { fig, h: 'snug', targets: [{ id: 's:AB', name: 'AB' }, { id: 's:BC', name: 'BC' }, { id: 'p:A', name: 'A' }] };
  assert.deepEqual(tapOk({ ...base, right: 's:AB' }), []);
  assert.deepEqual(tapOk({ ...base, right: ['s:AB', 's:BC'] }), []);
  assert.deepEqual(tapOk({ ...base, need: 2, right: ['s:AB', 's:BC'] }), []);
  assert.deepEqual(tapOk({ ...base, none: 'אין', right: NONE }), []);
  assert.deepEqual(tapOk({ ...base, check: ([id]) => id === 'p:A', answer: ['p:A'] }), []);
  for (const wrong of [{ check: () => true }, { check: ([id]) => id === 'p:A', answer: ['s:AB'] }, { right: 's:AC' }, { right: NONE }, { right: [['s:AB', 's:BC']] }, { need: 2, right: 's:AB' },
    { right: 's:AB', targets: [...base.targets, { id: 's:XY', name: 'XY' }] }]) assert.ok(tapOk({ ...base, ...wrong }).length, JSON.stringify(wrong));
  assert.equal(tapOk({ ...base, rounds: [{ label: '1', right: 's:AB' }, { label: '2', right: 's:QQ' }] }).filter((x) => x.startsWith('2')).length, 1);
});
