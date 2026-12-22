// node --test src/topics/triangles/types/sure-or-not.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { honestyIssues, angleDeg } from '../../../components/geo/geo-core.js';
import { miniErrors } from '../../../components/geo/mini-core.js';
import { makeDeck, spec, TEXT, BOXES, MAKE } from './sure-or-not.js';

const N = 6000, cards = []; { const d = makeDeck(seeded(3)); for (let i = 0; i < N; i++) cards.push(d()); }
const nums = (t) => (t.match(/\d+/g) || []).map(Number);
const two = (l) => new Set(l).size < l.length;
/** the box, from what the student sees: the two lines of the card, or the drawing and its marks */
export function boxOf(shown, it, c) {
  if (c.fig) {
    const P = c.fig.points;
    if (c.fig.sides.length) { const [p, q] = c.fig.sides; assert.equal(p.ticks, q.ticks); assert.ok(Math.abs(Math.hypot(P[p.a][0] - P[p.b][0], P[p.a][1] - P[p.b][1]) - Math.hypot(P[q.a][0] - P[q.b][0], P[q.a][1] - P[q.b][1])) < 1e-9); return 'yes'; }
    if (c.fig.angles.length) { assert.ok(Math.abs(angleDeg(P.A, P.B, P.C) - angleDeg(P.A, P.C, P.B)) < 1e-9); return 'yes'; }
    return 'unk';
  }
  const v = nums(shown);
  if (shown.includes('זוויות')) { const a = [...v, 180 - v[0] - v[1]]; assert.equal(v.length, 2); assert.ok(a.every((x) => x > 0)); return two(a) ? 'yes' : 'no'; }
  if (shown.includes('שלוש צלעות')) { const s = [...v].sort((p, q) => p - q); assert.equal(s.length, 3); assert.ok(s[0] + s[1] > s[2], shown); return two(s) ? 'yes' : 'no'; }
  if (shown.includes('שתי צלעות')) { const [a, b] = [...v].sort((p, q) => p - q); assert.ok(a !== b && 2 * a > b, `${shown}: the third side could not be ${a}`); return 'unk'; }
  if (shown.includes('זווית אחת')) { assert.ok(v.length === 1 && v[0] > 0 && v[0] < 180); return 'unk'; }
  assert.ok(shown.includes('היקף') && v.length === 1); return 'unk';
}
const testSpec = (it) => { const s = spec(it); return { ...s, cards: s.cards.map((c) => (c.fig ? { ...c, art: true } : { ...c, text: c.say })) }; };

test('every card in its box, every reason clean and without the name of the right box', () => {
  checkDeck({
    makeDeck: () => makeDeck(seeded(21)), spec: testSpec, boxOf, n: 4000,
    rules: {
      'a drawing = yes': (t, it, c) => (c.fig ? 'yes' : null),
      'every card: cannot know': () => 'unk',
    },
  });
});
test('a student who reads everything but never works out the third angle solves no round', () => {
  const r = checkDeck({
    makeDeck: () => makeDeck(seeded(22)), spec: testSpec, boxOf, n: 4000, max: 0.85,
    rules: { 'only what is printed': (t, it, c) => { const v = nums(t); return c.fig ? (c.kind === 'looks' ? 'unk' : 'yes') : v.length < 2 || t.includes('שתי צלעות') ? 'unk' : two(v) ? 'yes' : 'no'; } },
  });
  assert.equal(r.rules['only what is printed'].round, 0);
});
test('six cards, one to three in a box, two drawings at most, the unmarked drawing comes often', () => {
  let looks = 0; const kinds = {};
  for (const it of cards) {
    assert.equal(it.cards.length, 6);
    for (const b of BOXES) { const n = it.cards.filter((c) => c.box === b.id).length; assert.ok(n >= 1 && n <= 3); }
    assert.ok(it.cards.filter((c) => c.fig).length <= 2);
    if (it.cards.some((c) => c.kind === 'looks')) looks++;
    it.cards.forEach((c) => { kinds[c.kind] = (kinds[c.kind] || 0) + 1; });
  }
  assert.deepEqual(Object.keys(kinds).sort(), Object.keys(MAKE).sort());
  assert.ok(looks / N > 0.7);
  const faces = new Set(cards.flatMap((it) => it.cards.map((c) => (c.fig ? c.kind : c.say))));
  console.log(`different rounds ${new Set(cards.map((c) => c.sig)).size} of ${N}; the unmarked drawing in ${(looks / N).toFixed(2)}; ${faces.size} different faces; kinds ${JSON.stringify(kinds)}`);
});
test('the drawings: exact, readable, honest (the unmarked one is meant to look isosceles)', () => {
  const seen = new Map(cards.flatMap((it) => it.cards.filter((c) => c.fig).map((c) => [`${c.kind}${c.d}`, c])));
  for (const c of seen.values()) {
    assert.deepEqual(miniErrors(c.fig), [], `${c.kind} ${c.d}`);
    assert.deepEqual(honestyIssues(c.fig, { allow: ['AB=AC'] }), [], `${c.kind} ${c.d}`);
    const P = c.fig.points; assert.ok(Math.abs(Math.hypot(P.A[0] - P.B[0], P.A[1] - P.B[1]) - Math.hypot(P.A[0] - P.C[0], P.A[1] - P.C[1])) < 1e-9);
  }
});
test('the deck', () => {
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); assert.equal(new Set(c.cards.map((x) => (x.fig ? `${x.kind}` : x.say))).size, 6); });
  for (const t of [TEXT.ask, TEXT.lesson, ...BOXES.map((b) => b.title)]) assert.deepEqual(lintW(t), []);
});
