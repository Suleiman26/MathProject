// node --test src/topics/triangles/types/three-areas.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { positions } from '../../../components/slide/slide-core.js';
import { lint, deckRules, sample, nums } from './tri-testkit.mjs';
import { sceneErrors } from './b5-kit.js';
import { AREAS, H, TEXT, judge, makeDeck, nextOf, pairsOf, sameLegs, scene, slidersOf } from './three-areas.js';

const cards = sample(makeDeck, seeded(5), 4000), all = positions(slidersOf(cards[0], [2, 3]));
test('every place of the two sliders is judged by the area alone, every message is true', () => {
  assert.equal(all.length, 19 * 19); assert.deepEqual(AREAS, [12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90]);
  for (const S of AREAS) {
    const it = cards.find((c) => c.S === S), found = []; assert.ok(pairsOf(S).length >= 3);
    for (let k = 0; k < 3; k++) {
      let right = 0;
      for (const v of all) {
        const area = (v.a * v.b) / 2, old = found.some((f) => sameLegs(f, [v.a, v.b])), res = judge(it, found, v);
        assert.equal(!!res.ok, area === S && !old); right += res.ok ? 1 : 0;
        if (old) { assert.ok(res.empty); lint(res.note); assert.deepEqual(nums(res.note), [v.a, v.b]); }
        else if (!res.ok) { lint(res.msg); assert.equal(nums(res.msg)[0], v.a * v.b === S ? S : area); assert.equal(/המכפלה/.test(res.msg), v.a * v.b === S); }
      }
      assert.ok(right >= 1); const n = nextOf(it, found); assert.ok(judge(it, found, n).ok); found.push([n.a, n.b]);
    }
  }
});
test('the picture: one scale, inside the stage, no letter or number on a line, at every place', () => {
  for (const flip of [false, true]) for (const was of [null, { a: 20, b: 2 }]) for (const v of all) assert.deepEqual(sceneErrors(scene({ flip, l: ['K', 'M', 'L'] }, [v.a, v.b], { was })).filter((e) => !(was && /was line/.test(e))), [], `${v.a} ${v.b} ${flip}`);
  // on the way between two places too
  for (let i = 0; i < 400; i++) { const r = seeded(i), a = 2 + 18 * r(), b = 2 + 18 * r(); assert.deepEqual(sceneErrors(scene({ flip: i % 2, l: ['D', 'E', 'F'] }, [a, b])), []); }
  console.log(`stage ${H}px`);
});
test('cards', () => {
  const n = deckRules(cards, AREAS.length, (c) => c.S);
  for (const c of cards) { [c.text, ...c.solved].forEach((t) => lint(t)); const [a, b] = c.start; assert.ok(!judge(c, [], { a, b }).ok); assert.ok(c.order.every((p) => !p.includes(a) && !p.includes(b))); }
  lint(TEXT.lesson);
  const hit = new Map(); for (const c of cards) for (const v of all) if (judge(c, [], v).ok) hit.set(`${v.a}-${v.b}`, (hit.get(`${v.a}-${v.b}`) || 0) + 1 / cards.length);
  const [k, v] = [...hit].sort((x, y) => y[1] - x[1])[0]; console.log(`areas ${n}, exercises with the order of the finds ${new Set(cards.map((c) => c.sig + c.order.slice(0, 3))).size}; blind: always ${k} ${(v * 100).toFixed(1)}%`); assert.ok(v < 0.2);
});
