// node --test src/components/geo/geotap.test.mjs
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { tapNext, tapCheck, rightSets, keyOfTap, NONE } from './geotap-core.js';
import { miniLayout, miniErrors, MINI } from './mini-core.js';
import { multiText } from './steps-core.js';
import { MINI_QUADS } from './geotap-samples.js';
import { honestyIssues } from './geo-core.js';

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
  assert.deepEqual(rightSets(['a', 'b']), [['a', 'b']]);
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
