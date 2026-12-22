// node --test src/topics/triangles/types/height-outside.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { deckRules, about, share, places, lint } from './tri-testkit.mjs';
import { area2, choice, deg, everyPlace, inside, isRight, len, pictures, plain, textsOf } from './dots-testkit.mjs';
import { makeDeck, step1, TEXT } from './height-outside.js';

const N = 4000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const seen = [...new Map(cards.map((c) => [c.sig, c])).values()];
const between = (p, a, b) => Math.abs(len(a, p) + len(p, b) - len(a, b)) < 1e-9;
/** the angle at H that is on the screen: between A and the farther end of BC; at the obtuse corner itself, the obtuse angle */
const farOf = (it, H) => (len(H, it.B) > len(H, it.C) ? 1 : 2), lean = (it, H) => deg(H, it.A, farOf(it, H) === 1 ? it.B : it.C);

test('every card, each of the 99 crossings: one right place, the message is true', () => {
  for (const it of seen) {
    const [a, b, c] = it.l, p = step1(it), onLine = (H) => area2(H, it.B, it.C) === 0;
    const ok = everyPlace(p, (H) => (onLine(H) && isRight(lean(it, H)) ? 'ok' : 'bad'), (msg, H) => {
      if (!onLine(H)) return msg.includes('צריכה להיות על הישר') && msg.includes(`[[${b}${c}]]`);
      const [name, v] = inside(msg).pop().split(' = '); return name === `∢${a}H${it.l[farOf(it, H)]}` && msg.includes(`[[${a}H]] לא מאונך`) && v !== '90°' && Math.abs(parseFloat(v) - lean(it, H)) <= 0.5;
    }, it.sig);
    assert.equal(ok, 1);
  }
});
test('the triangle is clearly obtuse, both feet are where the texts say', () => {
  for (const it of seen) {
    const g = { A: deg(it.A, it.B, it.C), B: deg(it.B, it.A, it.C), C: deg(it.C, it.A, it.B) }, L = { A: it.l[0], B: it.l[1], C: it.l[2] };
    assert.ok(g[it.at] >= 100 && Object.values(g).every((x) => x >= 15));
    assert.equal(between(it.H, it.B, it.C), it.at === 'A'); if (it.at !== 'A') { assert.ok(len(it.H, it[it.at]) < len(it.H, it[it.at === 'B' ? 'C' : 'B'])); assert.ok(it.solved1.includes(`מעבר ל-[[${L[it.at]}]]`)); }
    assert.ok(isRight(deg(it.K, it.C, len(it.K, it.A) > len(it.K, it.B) ? it.A : it.B)));
    const k = between(it.K, it.A, it.B) ? 'in' : len(it.K, it.A) < len(it.K, it.B) ? 'A' : 'B'; assert.equal(it.two.right, k); assert.equal(k, it.at === 'C' ? 'in' : it.at);
  }
});
test('pictures and texts', () => {
  let all = 0, lost = 0;
  seen.forEach((it, i) => { const p = step1(it); textsOf(p); choice(it.two); const n = pictures(p, it.sig, i % 12 ? [[it.H]] : undefined); all += n.seen; lost += n.lost; pictures(step1(it, true), it.sig, [[it.H]]); });
  console.log(`the student's letter has no place in ${lost} of ${all} drawings`); assert.ok(lost / all < 0.012);
  lint(TEXT.head); lint(TEXT.lesson);
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 1000); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3);
  for (const k of ['in', 'A', 'B']) about(share(cards, (c) => c.two.right === k), 1 / 3); about(share(cards, (c) => c.at !== 'A'), 2 / 3);
  about(share(cards, (c) => c.flat === 'tilt'), 0.25);
  const long = share(cards, (c) => plain(c.two.opts.find((o) => o.key === c.two.right).text) < Math.max(...c.two.opts.map((o) => plain(o.text))));
  const hit = {}; cards.forEach((c) => { hit[c.H] = (hit[c.H] || 0) + 1; });
  console.log(`different ${n}; the best single place ${(100 * Math.max(...Object.values(hit)) / N).toFixed(1)}%; the right option is shorter than the longest ${long.toFixed(2)}`);
});
