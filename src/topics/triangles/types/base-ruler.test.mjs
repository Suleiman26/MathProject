// node --test src/topics/triangles/types/base-ruler.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues, textBox, segBoxDist } from '../../../components/geo/geo-core.js';
import { lint, deckRules, sample, nums, passes, share, about } from './tri-testkit.mjs';
import { apart, span } from './b5-kit.js';
import { blindSlide, rulesOf } from './b5-testkit.mjs';
import { LIFT, POOL, ROOM, TEXT, UNIT, drawn, makeDeck } from './base-ruler.js';

const cards = sample(makeDeck, seeded(6), 4000), places = (l) => span(l.min, l.max, 0.5), D = (p, q) => Math.abs(p - q);
test('the places, recomputed from the texts', () => {
  for (const c of cards) {
    const [B1, C1] = nums(c.ask1), [B2, M2] = nums(c.ask2);
    for (const x of places(c.line1)) { const r = c.check1(x); assert.equal(!!r.ok, D(x, B1) === D(x, C1)); if (r.ok) continue; lint(r.msg); assert.ok(!nums(r.msg).includes(c.one.m) || [D(x, B1), D(x, C1)].includes(c.one.m)); const n = nums(r.msg); if (/יש/.test(r.msg)) assert.deepEqual(n, [D(x, B1), D(x, C1)]); else assert.equal(x, D(B1, C1) / 2); }
    for (const x of places(c.line2)) {
      const r = c.check2(x); assert.equal(!!r.ok, x !== B2 && D(x, M2) === D(B2, M2)); if (r.ok) continue; lint(r.msg);
      if (/עד הנקודה שלכם/.test(r.msg)) { assert.deepEqual(nums(r.msg), [D(B2, M2), D(x, M2)]); assert.ok((x - M2) * (B2 - M2) < 0); } else if (/משני הצדדים/.test(r.msg)) assert.ok((x - M2) * (B2 - M2) > 0); else if (/כאן נמצאת/.test(r.msg)) assert.equal(x, M2); else assert.equal(x, D(B2, M2));
    }
    assert.ok(c.check1(c.answer1.ends[0].v).ok && c.check2(c.answer2.ends[0].v).ok);
    for (const [l, lo, hi, a] of [[c.line1, Math.min(B1, C1), Math.max(B1, C1), c.one.m], [c.line2, Math.min(B2, c.two.c), Math.max(B2, c.two.c), c.two.c]]) assert.ok(lo - l.min >= 3 && l.max - hi >= 3 && apart(l.min, l.max, a, 0.12) && l.min >= 0);
    for (let v = -1; v < 40; v += 0.5) { const r = c.check3([String(v)]); if (v === D(B2, c.two.c)) assert.ok(passes(r)); else { lint(r.msgs[0]); assert.ok(!nums(r.msgs[0]).includes(c.base)); } }
    [c.text, c.ask1, c.ask2, c.ask3, c.solved1, c.solved2, c.solved3].forEach((t) => lint(t));
  }
  lint(TEXT.lesson);
});
test('the drawing over the axis: honest, nothing asked is drawn before the check, letters clear', () => {
  const y = 34 + ROOM, ax = 54 + ROOM + LIFT;
  for (const c of cards) for (const [t, l, given] of [[c.one, c.line1, [c.l[1], c.l[2]]], [c.two, c.line2, [c.l[1], c.l[3]]]]) {
    const toX = (v) => 24 + (v - l.min) * UNIT, [a, b, k, m] = c.l;
    for (const all of [false, true]) {
      const d = drawn(c.l, t, given, { toX, y, all }), asked = t === c.one ? t.m : t.c, seen = [...d.lines.flatMap(([p, q]) => [p[0], q[0]]), ...d.dots.map((p) => p[0]), ...d.letters.map((x) => x.x)];
      if (!all) assert.ok(seen.every((x) => D(x, toX(asked)) > 2), 'the open picture shows the answer');
      const segs = [...d.lines.map(([p, q]) => [p, q]), ...d.dots.map(([x]) => [[x, y], [x, ax]])];
      d.letters.forEach((q, i) => {
        const w = textBox(q.n, 15), box = [q.x - w.w / 2, q.y - w.h / 2, q.x + w.w / 2, q.y + w.h / 2]; assert.ok(box[0] > 1 && box[1] > 1 && box[2] < 287 && box[3] < ax - 4, `${q.n} ${box}`);
        for (const [p, z] of segs) assert.ok(segBoxDist(p, z, box) >= 2.3, `${q.n} on a line ${segBoxDist(p, z, box)}`);
        d.letters.slice(0, i).forEach((o) => assert.ok(D(o.x, q.x) > 15 || D(o.y, q.y) > 17, 'two letters'));
      });
    }
    const X = { [a]: [toX(t.m), t.tall], [b]: [toX(t.b), 0], [k]: [toX(t.c), 0], [m]: [toX(t.m), 0] };
    assert.deepEqual(honestyIssues({ points: X, polys: [{ id: 't', pts: [a, b, k] }], sides: [{ a, b, ticks: 1 }, { a, b: k, ticks: 1 }] }), [], `${t.b} ${t.c}`);
    assert.deepEqual(honestyIssues({ points: X, polys: [{ id: 'h', pts: [a, b, m] }], angles: [{ v: m, a, b, right: true }] }, { allow: [`${a}${b}=${a}${m}`, `${a}${b}=${b}${m}`] }), [], `half ${t.b} ${t.m}`);
  }
});
test('the deck and the blind rates', () => {
  const n = deckRules(cards, 1000); about(share(cards, (c) => c.kind === 'half'), 1 / 3);
  about(share(cards, (c) => c.one.b < c.one.c), 0.5); about(share(cards, (c) => c.two.b < c.two.c), 0.5, 0.05);
  console.log(`cards ${n}; places for M ${POOL.whole.length} whole + ${POOL.half.length} with halves; half of the cards with a half ${share(cards, (c) => nums(c.ask1 + c.ask2).some((v) => v % 1)).toFixed(2)}`);
  console.log('step 1', blindSlide(cards.map((c) => ({ vals: places(c.line1), answers: [c.one.m], start: null })))); console.log('step 2', blindSlide(cards.map((c) => ({ vals: places(c.line2), answers: [c.two.c], start: null }))));
  console.log('rules', JSON.stringify(rulesOf(cards, (c) => c.two.c, { 'twice M': (c) => 2 * c.two.m, 'B + M': (c) => c.two.b + c.two.m, 'M - B': (c) => c.half })), JSON.stringify(rulesOf(cards, (c) => c.base, { C: (c) => c.two.c, half: (c) => c.half, M: (c) => c.two.m, 'base of the first triangle': (c) => D(c.one.b, c.one.c) })));
});
