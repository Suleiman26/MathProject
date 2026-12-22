// qtypes ea-6-5-e "הפרש שגדל": node --test src/topics/equations-advanced/growing-gap.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIRST, PAIRS, TEXT, slider, trail, line, head, check1, solved1, ask2, check2, solved2, lesson, facts, asks, gapAt } from './growing-gap.js';
import { seeded } from './more-kit.js';
import { valuesOf } from '../../components/slide/slide-core.js';
import { checkLook } from '../../components/slide/slide-testkit.mjs';
import { deal, fresh, said, lint, ev, pieces, shortcuts, sums } from './sl2-testkit.mjs';

const cards = deal(makeDeck, seeded(4), 3000), all = [...new Map(cards.map((c) => [c.sig, c])).values()];
/** the difference from the two sides written in the head */
const truth = (it) => { const [a, b] = pieces(head(it)); return (x) => ev(`(${a})^2`, x) - ev(`(${b})^2`, x); };
test('the slider never shows an answer, and both answers need it', () => {
  const out = checkLook({ makeDeck: () => makeDeck(seeded(9)), n: 2000, spec: (it) => ({ sliders: [slider(it)], shows: facts(it), asks: asks(it), needs: asks(it).map((a) => a.q) }) });
  assert.ok(out.cards > 300);
});
test('cards: four places, both sides positive, the same growth everywhere, one answer', () => {
  assert.equal(fresh(cards) > 300, true); assert.deepEqual([FIRST.d0, FIRST.g, FIRST.D, FIRST.target], [24, 8, 104, 12]); assert.equal(PAIRS.length, 40);
  for (const it of all) {
    const f = truth(it), xs = valuesOf(slider(it)); assert.equal(xs.length, 4); lint(head(it)); lint(solved1(it)); lint(ask2(it)); lint(lesson(it));
    for (const x of xs) { assert.ok(x + it.q > 0 && x + it.p > x + it.q); assert.equal(gapAt(it, x), f(x)); assert.equal(f(x + 1) - f(x), it.g); const l = line(it, x); assert.equal(ev(l.a.replace(' =', '')), Number(l.hot)); lint(`[[${l.a} ${l.hot}]]`); }
    assert.equal(f(it.target), it.D); assert.ok(it.target - xs[3] >= 6 && it.target - xs[3] <= 12); assert.notEqual(it.D / it.g, it.target);
    solved2(it).forEach((t) => { lint(t); sums(t); }); assert.ok(solved2(it)[1].endsWith(`= ${it.target}]]`)); assert.ok(sums(solved2(it)[0]) === 1);
    const L = pieces(lesson(it))[0]; for (const x of [3, 7, 11]) assert.equal(ev(L, x), f(x));
    assert.equal(solved1(it), `בכל צעד ההפרש גדל ב-[[${f(9) - f(8)}]]`);
  }
  lint(TEXT.ask1);
});
test('the table: fills with the walk; step 2 ends with the asked difference, its place only when the exercise is over', () => {
  const show = (o) => trail(FIRST, o).map((c) => `${c.x}:${c.y ?? ''}`).join(' ');
  assert.equal(show({ far: 2 }), '2:24 3: 4: 5:'); assert.equal(show({ far: 4, open: false }), '2:24 3:32 4:40 5:'); assert.equal(show({ far: 5, goal: true }), '2:24 3:32 4:40 5:48 undefined: ?:104'); assert.equal(show({ far: 5, goal: true, open: true }), '2:24 3:32 4:40 5:48 undefined: 12:104');
  for (const it of all) { const f = truth(it), t = trail(it, { far: it.x0, goal: true }); assert.ok(!t.some((c) => c.x === it.target) && t[5].y === it.D); assert.equal(f(trail(it, { far: it.x0, goal: true, open: true })[5].x), it.D); }
});
test('messages: true for the card and for what is on the screen, never the answer', () => {
  for (const it of all) {
    const f = truth(it), xs = valuesOf(slider(it));
    for (let n = 1; n <= 4; n++) {
      const got = xs.slice(0, n), tries = [...xs.map(f), it.p - it.q, 2 * it.g, 3 * it.g, -it.g, 0, 1, it.g + 1, it.D];
      for (const v of tries) {
        const r = check1(it, [`${v}`], got); if (v === it.g) { assert.deepEqual(r.ok, [true]); continue; }
        const m = said(r.msgs[0]); assert.ok(!m.includes(`[[${it.g}]]`), m);
        if (n < 2) { assert.match(m, /הזיזו קודם/); continue; } assert.doesNotMatch(m, /הזיזו קודם/);
        const a = /הוא ההפרש ב-\[\[x = (\d+)\]\]/.exec(m); if (a) { assert.equal(f(Number(a[1])), v); assert.ok(got.includes(Number(a[1]))); }
        const k = /אחרי \[\[(\d)\]\] צעדים/.exec(m); if (k) { assert.equal(f(xs[0] + Number(k[1])) - f(xs[0]), v); assert.ok(n > Number(k[1])); }
        if (/בין הצלעות/.test(m)) assert.equal(v, it.p - it.q);
      }
    }
    for (const v of [it.D / it.g, it.target - it.x0, it.target + 1, it.target - 1, it.x0, xs[3], -7, -it.q, 2.5, 0, 99, it.D]) {
      const r = check2(it, [`${v}`]); if (v === it.target) { assert.deepEqual(r.ok, [true]); continue; }
      const m = said(r.msgs[0]); assert.ok(!m.includes(`[[x = ${it.target}]]`), m);
      const a = /^ב-\[\[x = (-?\d+)\]\] ההפרש הוא \[\[(-?\d+)\]\]/.exec(m); if (a) { assert.equal(Number(a[1]), v); assert.equal(f(v), Number(a[2])); assert.notEqual(f(v), it.D); }
      if (/אין ריבוע קטן/.test(m)) assert.ok(ev(pieces(head(it))[1], v) <= 0); if (/מספר הצעדים/.test(m)) assert.equal(v, it.target - it.x0);
    }
  }
  assert.equal(check2(FIRST, ['13']).msgs[0], 'ב-[[x = 13]] ההפרש הוא [[112]], ולא [[104]] (שימו לב: הוא לא מתחיל מ-[[0]], כבר ב-[[x = 2]] הוא [[24]])');
});
test('shortcuts', () => {
  const out = shortcuts(cards, { 'step 1: a shown difference': (c) => valuesOf(slider(c)).some((x) => gapAt(c, x) === c.g), 'step 1: p - q': (c) => c.p - c.q === c.g, 'step 1: always 8': (c) => c.g === 8, 'step 2: D : step': (c) => c.D / c.g === c.target, 'step 2: steps': (c) => (c.D - c.d0) / c.g === c.target, 'step 2: always 12': (c) => c.target === 12, 'step 2: last + 9': (c) => c.target === c.x0 + 12 });
  console.log('ea-6-5-e', all.length, 'cards', JSON.stringify(out)); Object.values(out).forEach((v) => assert.ok(v < 0.25));
});
