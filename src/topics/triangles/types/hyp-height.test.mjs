// node --test src/topics/triangles/types/hyp-height.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './hyp-height.js';
import { sample, deckRules, lint, figOk, len, rightAt, maths, passes, refused, distinct } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(15), 4000), near = (a, b) => Math.abs(a - b) < 1e-6;
/** the numbers as the text names them */
const read = (c) => { const n = maths(c.text).filter((x) => /^\d/.test(x)).map(Number); return c.kind === 'h' ? { a: n[0], b: n[1], c: n[2] } : { c: n[0], h: n[1], a: n[2] }; };
test('the truth from the text: the area both ways, then the height or the leg', () => {
  for (const c of cards) {
    const t = read(c), S = c.kind === 'h' ? t.a * t.b / 2 : t.c * t.h / 2, x = c.kind === 'h' ? 2 * S / t.c : 2 * S / t.a;
    if (c.kind === 'h') assert.ok(near(t.a ** 2 + t.b ** 2, t.c ** 2)); else assert.ok(near(t.a ** 2 + x ** 2, t.c ** 2));
    assert.ok(passes(c.check1([String(S)]))); assert.ok(passes(c.check2([String(Math.round(x * 1e6) / 1e6)]))); assert.ok(near(Math.round(x * 10), x * 10));
    const R = rightAt(c.fig), [p, q] = c.fig.polys[0].pts.filter((v) => v !== R), val = (a, b) => { const s = c.fig.sides.find((z) => [z.a, z.b].sort().join() === [a, b].sort().join()); return +(s.value ?? s.ask ?? s.expr); };
    for (const [a, b] of [[R, p], [R, q], [p, q]]) assert.ok(near(len(c.fig, a + b), val(a, b)));
    assert.ok(near(Math.hypot(...c.fig.points._H), val(R, '_H')));
    const open = c.fig.sides.filter((s) => s.ask || s.expr); assert.equal(open.length, 1); assert.ok(near(+(open[0].ask || open[0].expr), x));
  }
});
test('wrong values: the message fits the value, and never names the answer', () => {
  for (const c of new Map(cards.map((x) => [x.sig, x])).values()) {
    const t = read(c), S = c.S, low = c.kind === 'h' ? Math.min(t.a, t.b) : 0;
    for (let v = -2; v <= 2600; v += 0.5) if (!near(v, S)) {
      const [m] = refused(c.check1([String(v)])); assert.ok(!maths(m).map(Number).includes(S), m);
      if (/חצי ממנ[הו]/.test(m)) assert.ok(near(v, 2 * S)); if (/אינו מאונך ליתר/.test(m)) assert.ok(near(v, t.a * t.c) || near(v, t.a * t.c / 2)); if (/ולא לניצב/.test(m)) assert.ok(near(v, t.a * t.h) || near(v, t.a * t.h / 2));
    }
    for (let k = -10; k <= 1300; k++) { const v = k / 10; if (near(v, c.ans)) continue;
      const [m] = refused(c.check2([String(v)])); assert.ok(!maths(m).map(Number).includes(c.ans), m);
      if (/פעמיים השטח/.test(m)) assert.ok(near(v * (c.kind === 'h' ? t.c : t.a), S)); if (/קצר משני/.test(m)) assert.ok(v > low); if (/הוא היתר/.test(m)) assert.ok(v >= t.c); if (/גובה לניצב השני/.test(m)) assert.ok(v === t.a || v === t.b);
    }
  }
});
test('drawings, texts, deck', () => {
  lint(TEXT.lesson); lint(TEXT.note);
  for (const c of cards.slice(0, 2000)) { lint(c.text); lint(c.solved1, 20); c.solved2.forEach((t) => lint(t)); figOk(c.fig, { at: c.sig }); }
  const n = deckRules(cards, 30, (c) => c.kind); assert.equal(n, 30);
  console.log('number cards', n, 'with letters and turns', distinct(cards, (c) => c.text + JSON.stringify(c.fig.points)));
});
