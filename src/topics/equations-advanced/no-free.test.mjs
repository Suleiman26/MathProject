// qtypes ea-7-3-d "בלי מספר חופשי": node --test src/topics/equations-advanced/no-free.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIRST, ALL, TEXT, slider, left, line, trail, head, free, check1, solved1, ask2, check2, solved2, rest, lesson, facts, asks } from './no-free.js';
import { seeded } from './more-kit.js';
import { valuesOf } from '../../components/slide/slide-core.js';
import { checkLook } from '../../components/slide/slide-testkit.mjs';
import { deal, fresh, said, lint, ev, pieces, shortcuts, near } from './sl2-testkit.mjs';

const cards = deal(makeDeck, seeded(14), 3000), all = [...new Map(cards.map((c) => [c.sig, c])).values()];
const lineText = (l) => [l.a, l.hot, l.b].filter(Boolean).join(' ');
test('the slider never shows an answer, and step 1 needs it', () => {
  const out = checkLook({ makeDeck: () => makeDeck(seeded(9)), n: 2000, spec: (it) => ({ sliders: [slider(it)], shows: facts(it), asks: asks(it), needs: [asks(it)[0].q] }) });
  assert.ok(out.cards > 150);
});
test('cards: the arranged equation is the shown one times d, at every place', () => {
  fresh(cards); assert.equal(ALL.length, 192); assert.deepEqual(valuesOf(slider(FIRST)).map((c) => free(FIRST, c)), [18, 15, 12, 9, 6]); assert.equal(FIRST.c, 3); assert.equal(left(FIRST), '{(x + 3)^2|3} + 2x');
  for (const it of all) {
    const xs = valuesOf(slider(it)), o = valuesOf(slider(it, true)); lint(`[[${left(it)} = ${xs[0]}]]`); assert.equal(xs.length, 5); assert.ok([2, 3, 4].includes(it.c - xs[4])); assert.ok(o.includes(it.c) && o[o.length - 1] > it.c && o.length <= 10);
    for (const c of o) {
      const t = lineText(line(it, c)); lint(`[[${t}]]`); assert.equal(line(it, c).b, '= 0');
      for (const x of [-4, 0, 3, 7]) assert.ok(near(it.d * (ev(left(it), x) - c), ev(t.replace(' = 0', ''), x)), `${it.sig} ${c}`);
      assert.equal(ev(t.replace(' = 0', ''), 0) === 0, c === it.c); assert.equal(ev(t.replace(' = 0', ''), 0) + 0, free(it, c) + 0);
    }
    const last = trail(it, { v: xs[0], far: xs[0] }); assert.deepEqual(last[last.length - 1], { x: '?', y: 0, axis: true }); assert.equal(last.filter((q) => q.y !== undefined).length, 2);
    const w = trail(it, { v: it.c, far: xs[4], open: true }); assert.equal(w.length, 5); assert.ok(w.some((q) => q.x === it.c && q.y === 0 && q.axis));
    [solved1(it), ask2(it), solved2(it)].forEach((t) => lint(t)); assert.equal(rest(it), lineText(line(it, it.c)));
    const [p, r0, r1] = pieces(solved2(it)); for (const x of [-3, 2, 5]) assert.equal(ev(p.replace(' = 0', ''), x) + 0, ev(rest(it).replace(' = 0', ''), x) + 0); assert.equal(r0, 'x = 0'); assert.equal(ev(rest(it).replace(' = 0', ''), Number(r1.slice(4))) + 0, 0);
  }
  [head, lesson, TEXT.ask1].forEach((t) => lint(t));
});
test('messages: true for the card, never the answer', () => {
  for (const it of all) {
    const f0 = (c) => it.d * (ev(left(it), 0) - c); assert.deepEqual(check1(it, [`${it.c}`]).ok, [true]);
    for (const v of [it.a * it.a, -it.c, 0, it.c + 1, it.c - 1, it.c - 2, it.d, it.a, 2.5, 777]) {
      if (v === it.c) continue; const m = said(check1(it, [`${v}`]).msgs[0]); assert.ok(!m.includes(`c = ${it.c}]]`), m);
      const g = /^עם \[\[c = (-?\d+)\]\] המספר החופשי הוא \[\[(-?\d+)\]\], ולא \[\[0\]\]$/.exec(m); if (g) { assert.equal(Number(g[1]), v); assert.ok(near(f0(v), Number(g[2])) && Number(g[2]) !== 0); } else assert.ok(!Number.isInteger(v), m);
    }
    const q = (x) => ev(rest(it).replace(' = 0', ''), x), B = -it.b; for (const p of [['0', `${B}`], [`${B}`, '0']]) assert.deepEqual(check2(it, p).ok, [true, true]);
    for (const [a, b] of [[0, -B], [B, -B], [-B, B], [B, B], [0, 0], [0, it.c], [1, 2], [B, 1], [0, 2.5]]) {
      if ((a === 0 && b === B) || (a === B && b === 0)) continue; const r = check2(it, [`${a}`, `${b}`]); assert.ok(r.ok.includes(false)); lint(r.msgs.join(' ; '), { fb: true });
      for (const m of r.msgs) { said(m); assert.ok(!/x = 0\]\]/.test(m) && !m.includes(`x = ${B}]]`), m); const g = /^בהצבה של \[\[x = (-?\d+)\]\] אגף שמאל שווה \[\[(-?\d+)\]\], לא \[\[0\]\]$/.exec(m); if (g) { assert.equal(q(Number(g[1])), Number(g[2])); assert.notEqual(Number(g[2]), 0); } else assert.match(m, /גורם משותף|פעמיים|שלמים/); if (/גורם משותף/.test(m)) assert.ok((a === B || b === B) && a !== 0 && b !== 0); }
    }
  }
  assert.equal(check1(FIRST, ['9']).msgs[0], 'עם [[c = 9]] המספר החופשי הוא [[-18]], ולא [[0]]');
});
test('shortcuts', () => {
  const out = shortcuts(cards, { 'a^2': (c) => c.a * c.a === c.c, '|a|': (c) => Math.abs(c.a) === c.c, d: (c) => c.d === c.c, 'last place + 2': (c) => c.away === 2, 'last place + 3': (c) => c.away === 3, 'last place + 4': (c) => c.away === 4, 'always 9': (c) => c.c === 9 });
  console.log('ea-7-3-d', all.length, 'cards', JSON.stringify(out)); assert.equal(out['a^2'], 0); Object.values(out).forEach((v) => assert.ok(v < 0.4));
});
