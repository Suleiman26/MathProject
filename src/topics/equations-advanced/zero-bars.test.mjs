// qtypes ea-2-2-f "איפה מתאפס?": node --test src/topics/equations-advanced/zero-bars.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIRST, TEXT, at, slider, frame, trail, head, ask1, check1, solved1, check2, solved2, facts, asks } from './zero-bars.js';
import { seeded, par } from './more-kit.js';
import { valuesOf } from '../../components/slide/slide-core.js';
import { checkLook } from '../../components/slide/slide-testkit.mjs';
import { deal, fresh, said, lint, ev, pieces, shortcuts, sums } from './sl2-testkit.mjs';

const cards = deal(makeDeck, seeded(6), 3000), all = [...new Map(cards.map((c) => [c.sig, c])).values()];
test('the slider never shows an answer, and step 1 needs it', () => {
  const out = checkLook({ makeDeck: () => makeDeck(seeded(9)), n: 2000, spec: (it) => ({ sliders: [slider(it)], shows: facts(it), asks: asks(it), needs: [asks(it)[0].q] }) });
  assert.equal(out.cards, 96);
});
test('cards: exactly one zero on the slider, the other one outside; both on it at the end', () => {
  fresh(cards); assert.equal(all.length, 96); assert.equal(FIRST.text, 'x^2 - 12x + 27');
  for (const it of all) {
    const f = (x) => ev(it.text, x), xs = valuesOf(slider(it)), z = []; for (let x = -40; x <= 40; x++) if (f(x) === 0) z.push(x);
    assert.equal(z.length, 2); assert.deepEqual(xs.filter((x) => f(x) === 0), [it.r1]); assert.ok(z.includes(it.r2) && !xs.includes(it.r2)); assert.ok(!z.includes(0)); assert.equal(xs.length, 6);
    xs.forEach((x) => assert.equal(at(it, x), f(x)));
    const o = valuesOf(slider(it, true)); assert.ok(z.every((x) => o.includes(x) && o[0] < x && o[o.length - 1] > x)); assert.ok(o.includes(0));
    for (const op of [false, true]) { const [lo, hi] = frame(it, op); assert.ok(lo <= 0 && hi >= 0 && hi > lo); valuesOf(slider(it, op)).forEach((x) => assert.ok(f(x) >= lo && f(x) <= hi)); }
    [ask1(it), solved1(it), solved2(it), `[[${it.text}]]`].forEach((t) => lint(t)); assert.equal(sums(solved1(it)), 1); assert.ok(solved1(it).includes(`[[x = ${it.r2}]]`));
    const [a, b] = pieces(solved2(it)); for (const x of [-3, 0, 4, 11]) assert.equal(ev(a, x) + 0, ev(b, x) + 0);
    assert.equal(trail(it, [0]).filter((c) => c.y !== undefined).length, 1); assert.deepEqual(pieces(ask1(it)).slice(0, 2), [`x = ${xs[0]}`, `x = ${xs[5]}`]);
  }
  [head, TEXT.lesson, TEXT.line2].forEach((t) => lint(t));
});
test('messages: true for the card and for what is on the screen, never the answer', () => {
  for (const it of all) {
    const f = (x) => ev(it.text, x), xs = valuesOf(slider(it));
    for (const got of [[0], xs]) for (const v of [it.r1, -it.r1, -it.r2, it.c - it.r1, it.s, -it.s, 0, 1, it.r2 + 1, it.r2 - 1, 2.5, 24, it.c, 12345, ...xs]) {
      const r = check1(it, [`${v}`], got); if (v === it.r2) { assert.deepEqual(r.ok, [true]); continue; }
      const m = said(r.msgs[0]); assert.ok(!m.includes(`x = ${it.r2}]]`), m);
      const a = /^ב-\[\[x = (-?[\d.]+)\]\] הטרינום שווה \[\[(-?[\d.]+)\]\]/.exec(m); if (a) { assert.equal(Number(a[1]), v); assert.ok(Math.abs(f(v) - Number(a[2])) < 1e-6 && f(v) !== 0); }
      const p = /^\[\[(.*) = (-?\d+)\]\], והמספר החופשי הוא \[\[(-?\d+)\]\]$/.exec(m); if (p) { assert.ok(got.includes(it.r1), 'the first zero was not on the screen'); assert.equal(p[1], `${it.r1} * ${par(v)}`); assert.equal(Number(p[3]), f(0)); assert.notEqual(p[2], p[3]); }
      if (/באמת מתאפס/.test(m)) assert.ok(f(v) === 0 && xs.includes(v)); if (/מצאו קודם/.test(m)) assert.ok(!got.includes(it.r1));
      assert.ok(a || p || /באמת מתאפס|מספר שלם/.test(m), m);
    }
    const A = -it.r1, B = -it.r2; assert.deepEqual(check2(it, [`${A}`, `${B}`]).ok, [true, true]); assert.deepEqual(check2(it, [`${B}`, `${A}`]).ok, [true, true]);
    for (const [a, b] of [[0, 0], [-A, -B], [A, -B], [-A, B], [A, A], [B, B], [0, B], [A, 0], [1, it.c], [2.5, B], [500, A], [it.s, it.c]]) {
      if ((a === A && b === B) || (a === B && b === A)) continue;
      const r = check2(it, [`${a}`, `${b}`]); assert.ok(r.ok.includes(false)); assert.equal(r.msgs.length, 1); const m = said(r.msgs[0]);
      const g = /^ב-\[\[x = (-?\d+)\]\] הביטוי \[\[(.*)\]\] שווה \[\[(-?\d+)\]\], ולא \[\[0\]\]$/.exec(m); if (g) { assert.equal(f(Number(g[1])), 0); assert.equal(ev(g[2], Number(g[1])), Number(g[3])); assert.notEqual(Number(g[3]), 0); assert.equal(ev(g[2], 1), (1 + a) * (1 + b)); }
    }
  }
  assert.equal(check1(FIRST, ['24'], [0, 1, 2, 3]).msgs[0], '[[3 * 24 = 72]], והמספר החופשי הוא [[27]]'); assert.equal(check2(FIRST, ['3', '9']).msgs[0], 'ב-[[x = 3]] הביטוי [[(x + 3)(x + 9)]] שווה [[72]], ולא [[0]]'); assert.equal(check2(FIRST, ['0', '0']).msgs[0], 'ב-[[x = 3]] הביטוי [[(x + 0)(x + 0)]] שווה [[9]], ולא [[0]]');
});
test('shortcuts', () => {
  const sg = Math.sign, out = shortcuts(cards, { 'always 9': (c) => c.r2 === 9, '-(middle)': (c) => c.r2 === -c.s, 'mirror of r1': (c) => c.r2 === -c.r1, 'the same side as r1': (c) => sg(c.r2) === sg(c.r1), 'step 2: the zeros as they are': (c) => c.r1 === -c.r1 });
  console.log('ea-2-2-f', JSON.stringify(out)); for (const [k, v] of Object.entries(out)) assert.ok(v < (/side/.test(k) ? 0.56 : 0.25), k);
});
