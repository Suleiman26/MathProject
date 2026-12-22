// node --test src/topics/triangles/types/around-segment.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { deckRules, about, share, places, lint } from './tri-testkit.mjs';
import { area2, choice, deg, everyPlace, inside, isRight, pictures, plain, same, textsOf } from './dots-testkit.mjs';
import { makeDeck, step1, step2, PLACES, card, TEXT } from './around-segment.js';
import { SPOTS } from './dots.js';

const N = 6000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const r = seeded(9), all = PLACES.map((p, i) => card(r, `k${i}`, i % 2 ? 'hyp' : 'leg', p, ['A', 'B', 'C']));
const angles = (it, C) => ({ A: deg(it.A, it.B, C), B: deg(it.B, it.A, C), C: deg(C, it.A, it.B) });
const want = (role) => (it) => (C) => { if (area2(it.A, it.B, C) === 0) return 'note'; const g = angles(it, C); return (role === 'hyp' ? isRight(g.C) : isRight(g.A) || isRight(g.B)) ? 'ok' : 'bad'; };
function truth(it, role) {
  return (msg, C) => {
    const g = angles(it, C), right = Object.keys(g).find((k) => isRight(g[k])), said = inside(msg), near = (t, k) => Math.abs(parseFloat(t) - g[k]) <= 0.5 && t !== '90°';
    if (right) return msg.includes(`ליד [[${right}]]`) && msg.includes(role === 'hyp' ? 'ניצב' : 'היתר');
    if (role === 'hyp') return said[0] === 'C' && near(said[1], 'C');
    return said.length === 3 && said.slice(1).every((t) => near(t.split(' = ')[1], t[1]));
  };
}
test('every segment, each of the 99 crossings: the check agrees with the angles, the message is true', () => {
  const n = { hyp: [], leg: [] };
  for (const it of all) { n.hyp.push(everyPlace(step1(it), want('hyp')(it), truth(it, 'hyp'), it.sig)); n.leg.push(everyPlace(step2(it), want('leg')(it), truth(it, 'leg'), it.sig)); }
  for (const k of ['hyp', 'leg']) console.log(`${k}: ${Math.min(...n[k])} to ${Math.max(...n[k])} right crossings; a random crossing ${(n[k].reduce((a, b) => a + b, 0) / n[k].length / 97 * 100).toFixed(1)}%`);
  assert.ok(Math.min(...n.hyp) >= 2 && Math.min(...n.leg) >= 3);
});
test('pictures and texts', () => {
  let seen = 0, lost = 0;
  all.forEach((it, i) => { for (const p of [step1(it), step2(it)]) { textsOf(p); const n = pictures(p, it.sig, i % 5 ? SPOTS.filter((q) => p.check([q]).ok).map((q) => [q]) : undefined); seen += n.seen; lost += n.lost; } choice(it.three); });
  console.log(`the student's letter has no place in ${lost} of ${seen} drawings`); assert.ok(lost / seen < 0.012);
  lint(TEXT.lesson);
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 300, (c) => c.role); places(cards, (c) => c.three.opts.findIndex((o) => o.key === c.three.right), 3);
  about(share(cards, (c) => c.three.right === 'far'), 0.5);
  const long = share(cards, (c) => Math.max(...c.three.opts.map((o) => plain(o.text))) === plain(c.three.opts.find((o) => o.key === c.three.right).text));
  const middle = [step1, step2].map((f) => share(cards, (c) => !same(c.A, [5, 4]) && !same(c.B, [5, 4]) && !!f(c).check([[5, 4]]).ok));
  console.log(`different ${n}; the middle of the paper right ${middle.map((x) => x.toFixed(3))}; longest option right ${long}`); assert.ok(middle.every((x) => x < 0.15)); assert.equal(long, 0);
});
