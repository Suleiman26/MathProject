// node --test src/topics/triangles/types/equal-side.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { about, angle, deckRules, lint, len, sample, share } from './tri-testkit.mjs';
import { drawingOk, rate, tapStep } from './b3-testkit.mjs';
import { KINDS, makeDeck, SCALENE, TEXT } from './equal-side.js';

const cards = sample(makeDeck, seeded(35), 2560);
const parts = (c) => [[c.one, c.steps[0]], [c.two, c.steps[1]]];
const sides = (p) => p.targets.map((t) => t.name);

test('deck', () => { console.log('cards', deckRules(cards, 2500), 'scalene', SCALENE.length, 'kinds', KINDS.length); lint(TEXT.lesson); });
test('the right side is as long as the one in focus, measured in the drawing', () => {
  for (const c of cards) for (const [p] of parts(c)) {
    const same = sides(p).filter((s) => s !== p.focus && Math.abs(len(p.fig, s) - len(p.fig, p.focus)) < 1e-6);
    assert.deepEqual(same, p.right ? [p.right] : []);
  }
});
test('what is marked or printed is true, and the arcs / two numbers are all there is', () => {
  for (const c of cards) {
    const deg = (p, v) => angle(p.fig, v, ...p.names.filter((n) => n !== v));
    const arcs = c.one.fig.angles.map((a) => { assert.equal(a.arcs, 1); return deg(c.one, a.v); });
    assert.equal(arcs.length, 2); assert.ok(Math.abs(arcs[0] - arcs[1]) < 1e-6);
    assert.equal(c.two.fig.angles.length, 2); c.two.fig.angles.forEach((a) => { assert.equal(a.value, `${c.two.angs[a.v]}°`); assert.ok(Math.abs(parseInt(a.value, 10) - deg(c.two, a.v)) < 1e-6); });
    assert.notEqual(c.two.fig.angles[0].value, c.two.fig.angles[1].value);
  }
});
test('messages: true for the tapped side', () => {
  for (const c of cards) parts(c).forEach(([p, s], i) => {
    const wrong = tapStep(s, { rightName: p.right });
    assert.equal(wrong.length, 3);
    for (const [id, m, r] of wrong) {
      if (id.slice(2) === p.focus) { assert.ok(r.empty); continue; }
      assert.ok(m.includes(`[[${p.focus}]]`) || m.includes(`[[${id.slice(2)}]]`), m);
      if (i === 1) for (const v of Object.values(p.angs)) assert.ok(!m.includes(`${v}°`), m);
      const f = m.match(/\[\[(\w\w)\]\] נמצאת מול \[\[∢(\w)\]\]/); if (f) assert.ok(!f[1].includes(f[2]));
    }
  });
});
test('every drawing', () => { for (const c of cards.slice(0, 1200)) for (const [p] of parts(c)) { assert.ok(p.h, 'no height'); drawingOk(JSON.stringify(p.fig), p.fig, { h: p.h, targets: p.targets, allow: p.right ? [`${p.focus}=${p.right}`, `${p.right}=${p.focus}`] : p.top ? [0, 1].map((k) => { const e = sides(p).filter((s) => s !== p.focus); return `${e[k]}=${e[1 - k]}`; }) : [] }); } });
test('blind', () => {
  parts(cards[0]).forEach((_, i) => {
    const P = (c) => parts(c)[i][0], f = (g) => rate(cards, (c) => g(P(c)) === (P(c).right || 'none'));
    about(share(cards, (c) => !P(c).right), 0.25);
    const rest = (p) => sides(p).filter((s) => s !== p.focus);
    console.log(i + 1, 'none', f(() => 'none'), 'first', f((p) => rest(p)[0]), 'longer', f((p) => rest(p).sort((a, b) => len(p.fig, b) - len(p.fig, a))[0]), 'shorter', f((p) => rest(p).sort((a, b) => len(p.fig, a) - len(p.fig, b))[0]));
  });
});
