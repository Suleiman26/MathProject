// node --test src/topics/quadrilaterals/types/two-conditions.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, step1, step2, card, PAIRS, TEXT } from './two-conditions.js';
import { SPOTS } from './g1-kit.js';
import { about, deckRules, inside, lint, look, share, texts3 } from './g1-testkit.mjs';

const N = 3000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const all = PAIRS.map((p, i) => card(`k${i}`, p)), wh = (p, q) => [Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])];
/** the area and the perimeter that the student reads in the question */
const want = (t) => ({ s: Number(t.match(/\[\[(\d+)\]\]\sסמ"ר/)[1]), p: Number(t.match(/\[\[(\d+)\]\]\sס"מ/)[1]) });
const pairs = SPOTS.flatMap((p, i) => SPOTS.slice(i + 1).map((q) => [p, q]));

test('every card, every two crossings (4,851): judged as the text says, every message true', () => {
  let msgs = 0, few = 1e9;
  for (const it of all) for (const p of [step1(it), step2(it)]) {
    const w = want(p.ask); let ok = 0; assert.ok(p.check(p.answer).ok); assert.ok(p.answer.every(([x, y]) => x >= 1 && x <= 9 && y >= 1 && y <= 7), it.sig);
    for (const v of pairs) {
      const [a, b] = wh(...v), r = p.check(v), s = a * b, per = 2 * (a + b);
      if (!s) { assert.ok(r.empty && r.note === TEXT.flat); continue; }
      assert.equal(!!r.ok, s === w.s && per === w.p); if (r.ok) { ok++; continue; }
      msgs++; const m = inside(r.msg).map(Number); if (msgs % 50 === 0) lint(r.msg);
      if (/^השטח נכון/.test(r.msg)) assert.ok(s === w.s && m[0] === per); else if (/^ההיקף נכון/.test(r.msg)) assert.ok(per === w.p && m[0] === s); else assert.ok(s !== w.s && per !== w.p && m[0] === s && m[1] === per);
    }
    few = Math.min(few, ok);
  }
  console.log(`${all.length} cards, ${msgs} messages, at least ${few} right pairs of corners`);
});
test('one condition stays, the other one changes; there is always more than one rectangle with the given perimeter or area', () => {
  for (const it of all) { const [a, b] = [want(it.ask1), want(it.ask2)]; assert.equal(a.p === b.p, it.stays === 'P'); assert.equal(a.s === b.s, it.stays === 'S'); assert.ok(it.ask2.startsWith(it.stays === 'P' ? 'עכשיו אותו היקף' : 'עכשיו אותו שטח')); }
});
test('pictures and texts', () => {
  const r = seeded(4);
  for (const it of all) for (const p of [step1(it), step2(it)]) {
    texts3(p); look(p.after(p.answer), p.answer, it.sig);
    for (let i = 0; i < 40; i++) { const v = pairs[Math.floor(r() * pairs.length)]; look(p.own(v), v, it.sig); if (wh(...v).every(Boolean)) look([...p.own(v), ...p.missed(v)], v, `${it.sig} wrong`); }
    const [a, b] = wh(...p.answer), w = want(p.ask), m = inside(p.solved(p.answer, false)); assert.ok(m.some((t) => t.endsWith(`= ${w.s}`)) && m.some((t) => t.endsWith(`= ${w.p}`)) && a * b === w.s);
    assert.deepEqual(p.own([[1, 1]]), []); 
  }
  lint(TEXT.head); lint(TEXT.flat); Object.values(TEXT.lesson).forEach((t) => lint(t));
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards, 60); assert.equal(cards[0].sig, '3,8-5,6'); about(share(cards, (c) => c.stays === 'P'), 2 / 3);
  let hit = 0; const r = seeded(8); for (const c of cards) if (step1(c).check(pairs[Math.floor(r() * pairs.length)]).ok) hit++;
  console.log(`different ${n}; two random points right ${(100 * hit / N).toFixed(1)}%; a square is asked in ${(100 * share(cards, (c) => c.rects.some(([a, b]) => a === b))).toFixed(0)}% of the cards`);
});
