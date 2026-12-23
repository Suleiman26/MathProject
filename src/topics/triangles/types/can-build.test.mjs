// node --test src/topics/triangles/types/can-build.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, textBox, segBoxDist } from '../../../components/geo/geo-core.js';
import { dragOk } from '../../../components/geo/geodrag-testkit.mjs';
import { lint, deckRules, sample, nums, places, share, about, maths } from './tri-testkit.mjs';
import { B, BOX, C, CAN, OFF, PAD, PLACES, STAGE, TEXT, WORDS, anglesAt, makeDeck, paint } from './can-build.js';

const cards = sample(makeDeck, seeded(9), 3000), R = Math.PI / 180;
/** can it be built, and do these angles fit? Read from the words and numbers of the question alone */
function goal(ask) {
  const n = maths(ask).filter((p) => /,/.test(p)).flatMap((p) => p.match(/\d+/g).map(Number));
  if (n.length) { const w = [...n].sort((x, y) => x - y); return { can: n.reduce((s, x) => s + x) === 180, fits: (a) => [...a].sort((x, y) => x - y).every((x, i) => Math.abs(x - w[i]) <= 2) }; }
  const obtuse = (a) => a.filter((x) => x > 90).length, right = (a) => a.filter((x) => x === 90).length;
  if (/שתי זוויות קהות/.test(ask)) return { can: false, fits: () => false }; if (/ישרה וזווית קהה/.test(ask)) return { can: false, fits: () => false };
  if (/קהה אחת/.test(ask)) return { can: true, fits: (a) => obtuse(a) === 1 }; if (/שלוש זוויות חדות/.test(ask)) return { can: true, fits: (a) => !obtuse(a) && !right(a) };
  assert.match(ask, /זווית ישרה ושתי זוויות חדות/); return { can: true, fits: (a) => right(a) === 1 && !obtuse(a) };
}
test('the angles on the screen: whole, 180 together, within 1° of the truth, 90 only when it is', () => {
  for (const { at, a } of PLACES) {
    const real = [[at, B, C], [B, at, C], [C, at, B]].map(([v, p, q]) => { const x = [p[0] - v[0], p[1] - v[1]], y = [q[0] - v[0], q[1] - v[1]]; return Math.atan2(Math.abs(x[0] * y[1] - x[1] * y[0]), x[0] * y[0] + x[1] * y[1]) / R; });
    assert.equal(a[0] + a[1] + a[2], 180); a.forEach((v, i) => { assert.ok(Number.isInteger(v) && Math.abs(v - real[i]) <= 1.01, `${at} ${a} ${real}`); assert.equal(v === 90, Math.abs(real[i] - 90) < 1e-6); });
    assert.ok(a.filter((v) => v >= 90).length <= 1);
  }
});
test('every goal of numbers has at least three places in each order of its angles that fits the stage', () => {
  assert.equal(CAN.length, 37); let least = 99, orders = 0;
  for (const t of CAN) {
    let any = 0;
    for (const g of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => t[i]))) {
      const d = (20 * Math.sin(g[2] * R)) / Math.sin(g[0] * R), x = B[0] + d * Math.cos(g[1] * R), y = d * Math.sin(g[1] * R); if (x < BOX[0][0] + 0.5 || x > BOX[1][0] - 0.5 || y > BOX[1][1] - 0.5 || y < BOX[0][1] + 0.5) continue;
      any += 1; orders += 1; least = Math.min(least, PLACES.filter((p) => p.a.every((v, i) => Math.abs(v - g[i]) <= 2)).length);
    }
    assert.ok(any, `${t}`);
  }
  assert.ok(least >= 3); console.log(`37 goals, ${orders} orders, at least ${least} places each; ${OFF.length} goals with another sum`);
  for (const t of OFF) assert.ok([170, 190].includes(t[0] + t[1] + t[2]) && !PLACES.some((p) => [...p.a].sort((x, y) => y - x).every((v, i) => Math.abs(v - t[i]) <= 2)), `${t}`);
});
test('cards: judged from the text alone, true messages', () => {
  const seen = new Set();
  for (const c of cards) {
    if (seen.has(c.sig)) continue; seen.add(c.sig); const [a] = c.l;
    c.drag.rounds.forEach((r) => {
      const g = goal(r.ask); [r.ask, r.hint, r.solved({ [a]: c.start }, false), r.solved({}, true), r.none.msg || '-'].forEach((t) => lint(t)); assert.equal(r.none.right, !g.can);
      for (const p of PLACES) { const ok = r.check({ [a]: p.at }); assert.equal(ok, g.fits(p.a)); assert.ok(!(ok && !g.can)); }
      const m = r.msg({ [a]: c.start }); lint(m); assert.deepEqual(nums(m), anglesAt(c.start));
    });
    assert.equal(c.whys.length, c.goals.filter((g) => !g.can).length);
    c.whys.forEach((w) => { [w.ask, w.why, ...w.opts.map((o) => o.text), w.wrong('mir'), w.wrong('eq')].forEach((t) => lint(t)); assert.equal(new Set(w.opts.map((o) => o.text)).size, 3); });
    lint(c.drag.over);
  }
  lint(TEXT.lesson);
});
test('the green line is honest: the numbers on the screen, and "up to 2°" only when they are not the asked ones', () => {
  const seen = new Set(), near = new Map(), sorted = (x) => [...x].sort((p, q) => p - q);
  for (const c of cards) c.drag.rounds.forEach((r, i) => {
    const [a] = c.l, g = c.goals[i]; if (!g.can) { assert.equal(r.solved({}, true), 'אין משולש כזה'); return; }
    const want = maths(r.ask).filter((p) => /,/.test(p)).flatMap((p) => p.match(/\d+/g).map(Number));
    // "הצגת התשובה" stands on an exact place whenever one is left that is not also right for the second goal
    const shown = anglesAt(r.answer[a]); assert.ok(r.check(r.answer));
    if (want.length) { const free = PLACES.filter((p) => p.at[1] >= 4 && (i || !c.goals[1].fits(p.a)) && String(sorted(p.a)) === String(sorted(want))); assert.equal(String(sorted(shown)) === String(sorted(want)), free.length > 0, `${want} shown ${shown}`); near.set(String(want), free.length > 0); }
    if (seen.has(r.ask)) return; seen.add(r.ask);
    for (const p of PLACES) {
      if (!r.check({ [a]: p.at })) continue; const line = r.solved({ [a]: p.at }, false), n = nums(line); lint(line); assert.deepEqual(n.slice(0, 3), p.a);
      const off = want.length ? Math.max(...sorted(want).map((v, k) => Math.abs(v - sorted(p.a)[k]))) : 0;
      assert.ok(off <= 2); assert.deepEqual(n.slice(3), off ? [2] : [], line); assert.equal(/מהמטרה/.test(line), off > 0);
    }
  });
  console.log(`tasks ${seen.size}, tasks shown exactly ${[...near.values()].filter(Boolean).length} of ${near.size} orders`);
});
test('chapter 1 only: no kind of triangle is named, in any text; the examples add up', () => {
  const texts = [...Object.values(TEXT).flat(), ...Object.values(WORDS).flatMap((w) => [w.text, w.ok, w.pair]), ...cards.flatMap((c) => [c.drag.over, ...c.drag.rounds.flatMap((r) => [r.ask, r.hint, r.none.msg]), ...c.whys.flatMap((w) => [w.ask, w.why, ...w.opts.map((o) => o.text), w.wrong('mir'), w.wrong('eq')])])].filter(Boolean);
  for (const t of new Set(texts)) { assert.ok(!/שוקיים|צלעות|(חד|קהה|ישר) זווית/.test(t), t); const m = /למשל \[\[([^\]]+)/.exec(t); if (m) assert.equal(m[1].match(/\d+/g).reduce((s, x) => s + Number(x), 0), 180, t); }
});
test('the drag step keeps the kit\'s rules (but for the 8 px net: a goal is a patch of places here, not one place)', () => {
  for (const c of cards.slice(0, 25)) assert.deepEqual(dragOk({ ...c.drag, rounds: c.drag.rounds }).filter((x) => !/places 4\.0px apart/.test(x)), [], c.sig);
  const c = cards[0], L = layout(c.drag.fig, { H: STAGE, pad: PAD });
  for (const p of PLACES) { const s = paint(L, c.l, p.at); for (const t of s.texts) { const w = textBox(t.t, 15), box = [t.x - w.w / 2, t.y - w.h / 2, t.x + w.w / 2, t.y + w.h / 2]; for (const [q, z] of [...s.lines, [s.tri[1], s.tri[2]], ...s.marks.flatMap((m) => m.segs)]) assert.ok(segBoxDist(q, z, box) >= 2.4, `${t.t} at ${p.at}`); } }
});
test('the deck and the blind rates', () => {
  const n = deckRules(cards, 1500); for (const i of [0, 1]) about(share(cards, (c) => !c.goals[i].can), 0.4);
  const flat = cards.flatMap((c) => c.goals), words = flat.filter((g) => !g.list); about(share(words, (g) => !g.can), 0.5, 0.05);
  const whys = cards.flatMap((c) => c.whys); places(whys, (w) => w.opts.findIndex((o) => o.key === w.right), 3, 0.04);
  const big = (g) => Math.max(...g.list), num = flat.filter((g) => g.list);
  console.log(`cards ${n}; always "אי אפשר" ${share(flat, (g) => !g.can).toFixed(2)}; among words ${share(words, (g) => !g.can).toFixed(2)}; numbers with an obtuse angle ${share(num.filter((g) => big(g) > 90), (g) => !g.can).toFixed(2)}, without ${share(num.filter((g) => big(g) <= 90), (g) => !g.can).toFixed(2)}; with equal angles ${share(num.filter((g) => new Set(g.list).size < 3), (g) => !g.can).toFixed(2)}`);
  console.log(`second goal after an impossible first ${share(cards.filter((c) => !c.goals[0].can), (c) => !c.goals[1].can).toFixed(2)}, after a possible one ${share(cards.filter((c) => c.goals[0].can), (c) => !c.goals[1].can).toFixed(2)}`);
  const rnd = seeded(2), any = cards.reduce((s, c) => s + (c.goals[0].fits(PLACES[Math.floor(rnd() * PLACES.length)].a) ? 1 : 0), 0) / cards.length; console.log(`a place anywhere is right for the first goal ${any.toFixed(2)}`);
});
