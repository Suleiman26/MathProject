// node --test src/topics/triangles/types/drag-equal.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { deckRules, about, share, places, lint } from './tri-testkit.mjs';
import { area2, choice, inside, len, pictures, plain, same, textsOf } from './dots-testkit.mjs';
import { makeDeck, step1, PLACES, card, check, middle, TEXT } from './drag-equal.js';
import { SPOTS } from './dots.js';

const N = 6000, cards = []; { const d = makeDeck(seeded(5)); for (let i = 0; i < N; i++) cards.push(d()); }
const r = seeded(9), all = Object.entries(PLACES).flatMap(([k, l]) => l.map(([B, C]) => card(r, `${B}${C}`, k, B, C, ['A', 'B', 'C'])));
const want = (it, A) => (area2(A, it.B, it.C) === 0 ? 'note' : Math.abs(len(A, it.B) - len(A, it.C)) < 1e-9 ? 'ok' : 'bad');
const value = (t) => { const m = t.match(/^(\w)(\w) (=|≈) ([\d.]+)$/); assert.ok(m, t); return { to: m[2], exact: m[3] === '=', v: Number(m[4]) }; };

test('every place of BC, each of the 99 crossings: the check agrees with the lengths, the message is true', () => {
  let msgs = 0, few = 99;
  for (const it of all) {
    const ok = SPOTS.filter((A) => want(it, A) === 'ok'); few = Math.min(few, ok.length); assert.ok(ok.length >= 4);
    assert.equal(it.answer.length, 3); assert.equal(new Set(it.answer.map(String)).size, 3); assert.ok(check(it, it.answer).ok);
    for (const A of SPOTS) {
      if (same(A, it.B) || same(A, it.C)) continue;
      const [p, q] = ok.filter((x) => !same(x, A)), w = want(it, A), k = msgs % 3, pts = [p, q]; pts.splice(k, 0, A);
      const res = check(it, pts); assert.equal(res.ok ? 'ok' : res.empty ? 'note' : 'bad', w, `${it.sig} ${A}`);
      if (w === 'ok') continue;
      lint(res.note || res.msg); if (w === 'note') continue;
      msgs++; assert.ok(same(res.bad.p, A) && res.bad.i === k && res.more === 0);
      const [x, y] = inside(res.msg).map(value);
      for (const [t, to, P] of [[x, 'B', it.B], [y, 'C', it.C]]) { assert.equal(t.to, to); assert.ok(Math.abs(t.v - len(A, P)) <= 0.0051); assert.equal(t.exact, Math.abs(t.v - len(A, P)) < 1e-9); }
      assert.notEqual(x.v, y.v, res.msg);
    }
  }
  assert.equal(check(all[0], [[0, 0], [10, 8], [0, 8]].filter((q) => !same(q, all[0].B))).more >= 1, true);
  console.log(`${all.length} places of BC, ${msgs} messages, at least ${few} right crossings`);
});
test('the line of step 2 goes through every right crossing', () => {
  for (const it of all) { const [p, q] = middle(it).pts; for (const A of SPOTS) if (want(it, A) === 'ok') assert.ok(area2(A, p, q) < 1e-6); assert.ok(len(p, q) > 5); }
});
test('pictures and texts', () => {
  for (const it of all) {
    const p = step1(it), q = step1(it, true); textsOf(p); choice(it.two); lint(it.head);
    const o = SPOTS.filter((A) => !same(A, it.B) && !same(A, it.C)), sets = Array.from({ length: 25 }, () => [0, 1, 2].map(() => o[Math.floor(r() * o.length)])).filter((v) => new Set(v.map(String)).size === 3);
    pictures(p, it.sig, [it.answer, ...sets]); pictures(q, it.sig, [it.answer]);
  }
  lint(TEXT.lesson);
});
test('the deck and what a guess is worth', () => {
  const n = deckRules(cards.slice(2), 130); assert.ok(cards[0].kind === 'flat' && cards[1].kind === 'flat');
  about(share(cards, (c) => c.kind === 'tilt'), 0.5); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 4);
  const longest = share(cards, (c) => Math.max(...c.two.opts.map((o) => plain(o.text))) === plain(c.two.opts.find((o) => o.key === c.two.right).text));
  const ones = share(cards, (c) => check(c, [0, 1, 2].map(() => SPOTS[Math.floor(r() * 99)])).ok);
  console.log(`different ${n}; three random points right ${ones}; right option is the longest ${longest}`); assert.equal(longest, 0); assert.ok(ones < 0.01);
});
