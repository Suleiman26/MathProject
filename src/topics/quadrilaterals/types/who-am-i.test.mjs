// node --test src/topics/quadrilaterals/types/who-am-i.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { honestyIssues, interiorAngles } from '../../../components/geo/geo-core.js';
import { miniErrors, miniLayout } from '../../../components/geo/mini-core.js';
import { makeDeck, spec, TEXT, BOXES, MARKS, SHAPE, TILTS, figure } from './who-am-i.js';
import { textOk, different } from './qd-testkit.mjs';

/* what the marks say → the most exact name among the boxes of the step (own reading, from the figure's marks only) */
function boxOf(_, it, c) {
  const o = c.fig.polys[0].pts, side = (i) => c.fig.sides.find((s) => [s.a, s.b].sort().join() === [o[i], o[(i + 1) % 4]].sort().join()) || {}, S = [0, 1, 2, 3].map(side);
  const same = (k, i, j) => !!S[i][k] && S[i][k] === S[j][k], right = c.fig.angles.some((a) => a.right);
  const all = same('ticks', 0, 1) && same('ticks', 1, 2) && same('ticks', 2, 3);
  const opp = (k) => same(k, 0, 2) && same(k, 1, 3), adj = (same('ticks', 0, 1) && same('ticks', 2, 3)) || (same('ticks', 1, 2) && same('ticks', 3, 0));
  const isPar = all || opp('ticks') || opp('par') || c.fig.angles.filter((a) => a.right).length >= 3;
  const name = all && right ? 'sq' : all ? 'rh' : isPar && right ? 're' : isPar ? 'pa' : adj ? 'ki' : same('par', 0, 2) !== same('par', 1, 3) ? 'tr' : null;
  assert.ok(name && (it.k ? BOXES[1] : BOXES[0]).some((b) => b.id === name), `${c.say}: ${name}`);
  return name;
}
const FULL = { sq: 'ABCD', re: 'ABCD' };
test('every way of marking × every measure × tilt × flip: the drawing is what its marks say, and never looks like more; readable on a card', () => {
  let n = 0;
  for (const box of Object.keys(MARKS)) for (const mark of Object.keys(MARKS[box])) for (const sh of SHAPE[box]) for (const tilt of TILTS) for (const flip of [false, true]) {
    if (mark === 'both' && !sh[1]) continue;
    const f = figure(box, mark, sh, tilt, flip), at = `${box} ${mark} ${sh} ${tilt} ${flip}`; n++;
    // in a square or a rectangle one marked right angle makes the other three right too
    assert.deepEqual(honestyIssues(f, { allow: f.allow, shown: [...(FULL[box] || '')] }), [], at);
    assert.deepEqual(miniErrors(f), [], at); assert.deepEqual(miniLayout(f).errors.filter((e) => !/letter/.test(e)), [], at);
    const ang = interiorAngles(f.polys[0].pts.map((p) => f.points[p])); assert.ok(ang.every((a) => a < 170 && a > 30), at);
  }
  console.log(`drawings ${n}`);
});
for (const k of [0, 1]) test(`step ${k + 1}: every card in the box of its marks, every reason true`, () => {
  const deal = (seed) => { const d = makeDeck(seeded(seed)); return () => ({ ...d(), k }); };
  const has = (c, what) => (what === 'right' ? c.fig.angles.length > 0 : c.fig.sides.some((s) => s[what]));
  checkDeck({ makeDeck: () => deal(51 + k), grid: !k, spec: (it) => spec(it, k), boxOf, n: 3000, max: 0.7, rules: k
    ? { 'arrows → trapezoid': (t, it, c) => (has(c, 'par') ? 'tr' : null), 'lines → kite': (t, it, c) => (has(c, 'ticks') ? 'ki' : null), 'right angle → trapezoid': (t, it, c) => (has(c, 'right') ? 'tr' : null) }
    : { 'right angle → rectangle': (t, it, c) => (has(c, 'right') ? 're' : null), 'arrows → parallelogram': (t, it, c) => (has(c, 'par') ? 'pa' : null), 'lines → rhombus': (t, it, c) => (has(c, 'ticks') ? 'rh' : null) } });
});
test('texts and many rounds', () => {
  const d = makeDeck(seeded(53)), cards = []; for (let i = 0; i < 3000; i++) cards.push(d());
  textOk(TEXT.text, TEXT.ask, TEXT.lesson);
  for (const it of cards) { assert.equal(it.one.length, 5); assert.equal(it.two.length, 4); }
  console.log(`different rounds ${different(cards)} of ${cards.length}`);
});
