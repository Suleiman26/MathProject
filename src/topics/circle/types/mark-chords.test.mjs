// node --test src/topics/circle/types/mark-chords.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, step1, step2, list, TEXT, C, R, H, FIRST } from './mark-chords.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, maths } from './circ-testkit.mjs';
import { gradePick, pickAt, clearSpot, len, distLine, apart, TAG } from './pick-core.js';

const N = 2000, cards = sample(makeDeck, seeded(11), N);
const onRing = (p) => Math.abs(len(p, C) - R) < 0.01, atO = (p) => len(p, C) < 0.01, inside = (p) => len(p, C) < R - 25, outside = (p) => len(p, C) >= R + 20;
/** what the two ends of the drawn segment say: read from the picture, not from the kind */
function sort(l) {
  const { a, b } = l.parts[0], both = (f, g) => (f(a) && g(b)) || (f(b) && g(a)), d = distLine(C, l);
  if (both(onRing, onRing)) return d < 0.01 ? 'diam' : 'chord';
  if (both(atO, onRing)) return 'rad';
  if (both(atO, inside)) return 'short';
  if (both(atO, outside)) return 'outR';
  if (both(onRing, outside)) return 'outC';
  return Math.abs(d - R) < 0.01 ? 'tan' : '?';
}
test('every line is what it says it is, and the right sets follow from the picture', () => {
  for (const it of cards) {
    assert.equal(it.lines.length, 6); assert.deepEqual(it.lines.map((l) => l.id), [1, 2, 3, 4, 5, 6]);
    for (const l of it.lines) assert.equal(sort(l), l.kind);
    const ids = (...k) => it.lines.filter((l) => k.includes(sort(l))).map((l) => l.id);
    assert.deepEqual(it.chords, ids('diam', 'chord')); assert.deepEqual(it.radii, ids('rad'));
    assert.ok(it.chords.length >= 2 && it.chords.length <= 3 && it.radii.length >= 1 && it.radii.length <= 3 && ids('diam').length <= 1);
    // no two half lines from the centre that look like one, and a chord never passes close to the centre
    const rays = it.lines.flatMap((l) => l.rays.map((x) => [l.id, x]));
    rays.forEach(([i, x]) => rays.forEach(([j, y]) => { if (i !== j) assert.ok(apart(x, y) >= 32 && apart(x, y) <= 162); }));
    it.lines.filter((l) => /chord|outC/.test(l.kind)).forEach((l) => assert.ok(distLine(C, l) >= 30));
  }
});
test('every line and every number can be tapped and read (6 lines)', () => {
  let least = 99;
  for (const it of cards) for (const l of it.lines) {
    least = Math.min(least, clearSpot(it.lines, l)); assert.ok(l.tag[0] >= TAG + 2 && l.tag[0] <= 286 - TAG && l.tag[1] >= TAG + 2 && l.tag[1] <= H - TAG - 2);
    for (const [x, y] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) assert.equal(pickAt(it.lines, [l.tag[0] + x, l.tag[1] + y]).id, l.id);
    for (const o of it.lines) { assert.ok(distLine(l.tag, o) >= TAG + 4, 'a number on a line'); if (o !== l) { assert.ok(len(o.tag, l.tag) >= 2 * TAG + 8); assert.ok(distLine(l.tag, o) >= TAG + 9); } }
    assert.ok(Math.abs(len(l.tag, C) - R) >= TAG + 2, 'a number on the circle'); assert.ok(distLine(it.O, l) >= 9, 'O on a line');
  }
  console.log('cir-1-1-e least clear px', least.toFixed(1), 'most tries', Math.max(...cards.map((c) => c.tries))); assert.ok(least >= 28);
});
/** the claims in a message, checked against the kind read from the picture */
const TRUE = [
  [/מתחיל במרכז/, ['rad', 'short', 'outR']], [/קצה אחד שלו על המעגל/, ['rad']], [/רק נוגע במעגל/, ['tan']], [/בנקודה אחת/, ['tan']], [/ולא מגיע עד המעגל/, ['short']], [/לא מגיע עד המעגל/, ['short']],
  [/נגמר מחוץ למעגל/, ['outR', 'outC']], [/מתחיל על המעגל/, ['outC']], [/עובר דרך המרכז/, ['diam']], [/שני הקצוות שלו על המעגל/, ['diam', 'chord']], [/זה קוטר/, ['diam']], [/לא עובר במרכז/, ['chord', 'outC', 'tan']], [/ולא מגיע למרכז/, ['tan']],
];
test('messages: true for the line, only about a marked one, never the number of a missing line', () => {
  for (const it of cards) for (const s of [step1(it), step2(it)]) {
    [s.ask, s.solved, s.missing, s.label].forEach((t) => { lint(t); noStop(t); }); lint(s.missing, { fb: true }); assert.equal(maths(s.missing).length, 0);
    for (let m = 1; m < 64; m++) {
      const set = [1, 2, 3, 4, 5, 6].filter((i) => m & (1 << (i - 1))), g = gradePick(set, s);
      assert.equal(!!g.ok, set.join() === s.right.join());
      if (g.ok || g.mark === null) continue;
      assert.deepEqual(maths(g.msg), [String(g.mark)]); assert.ok(set.includes(g.mark) && !s.right.includes(g.mark)); lint(g.msg, { fb: true });
      const kind = sort(it.lines[g.mark - 1]); let n = 0;
      for (const [re, ok] of TRUE) if (re.test(g.msg)) { n++; assert.ok(ok.includes(kind), `${kind}: ${g.msg}`); }
      assert.ok(n > 0, g.msg);
    }
  }
});
test('a list of lines: every number apart, in the reading order of the sentence', () => {
  assert.equal(list([2]), '[[2]]'); assert.equal(list([1, 6]), '[[1]] ו-[[6]]'); assert.equal(list([4, 5, 6]), '[[4]], [[5]] ו-[[6]]');
  for (const it of cards) { assert.deepEqual(maths(step2(it).solved), it.radii.map(String)); assert.deepEqual(maths(step1(it).solved), [...it.chords, ...(it.diam ? [it.diam] : [])].map(String)); }
});
test('the mix of the cards, and what a shortcut is worth', () => {
  const has = (k) => (c) => c.kinds.includes(k), kind = (c, f) => c.lines.filter((l) => f(l)).map((l) => l.id).join();
  const s = {
    diameter: share(cards, has('diam')), 'chords = not the diameter': share(cards, (c) => kind(c, (l) => l.kind === 'chord') === c.chords.join()),
    'chords = all that miss the centre': share(cards, (c) => kind(c, (l) => !l.rays.length) === c.chords.join()), 'chords = all lines on the circle twice or more': share(cards, (c) => kind(c, (l) => l.ring.length === 2) === c.chords.join()),
    'radii = all that start at the centre': share(cards, (c) => kind(c, (l) => l.rays.length === 1) === c.radii.join()), 'radii = all that reach the centre': share(cards, (c) => kind(c, (l) => l.rays.length) === c.radii.join()),
    'radii = all the rest': share(cards, (c) => kind(c, (l) => !c.chords.includes(l.id)) === c.radii.join()),
  };
  console.log('cir-1-1-e', JSON.stringify(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, +v.toFixed(3)]))));
  assert.ok(Math.abs(s.diameter - 0.7) < 0.03);
  for (const k of ['chords = not the diameter', 'chords = all that miss the centre', 'radii = all that start at the centre', 'radii = all that reach the centre', 'radii = all the rest']) assert.ok(s[k] <= 0.55, k);
  for (const k of ['tan', 'short', 'outR', 'outC']) assert.ok(share(cards, has(k)) > 0.2, k);
  // no number is right more often than another
  for (let i = 1; i <= 6; i++) assert.ok(Math.abs(share(cards, (c) => c.chords.includes(i)) - 0.4) < 0.08, `number ${i}`);
  assert.deepEqual([...cards[0].kinds], FIRST); Object.values(TEXT).flat().forEach((t) => lint(t));
  cards.forEach((c, i) => i && assert.notEqual(c.sig, cards[i - 1].sig));
});
