// node --test src/topics/triangles/types/side-per-area.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, TEXT } from './side-per-area.js';
import { sample, deckRules, lint, figOk, len, rightAt, printed, maths, passes, refused, distinct } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(14), 4000);
const read = (c) => { const m = maths(c.text), R = m[1], g = m.slice(2).map((x) => x.split(' = ')).map(([n, v]) => [n, +v]); return { name: m[0], R, g }; };
test('the truth from the text: side, perimeter, area', () => {
  for (const c of cards) {
    const { name, R, g } = read(c), legs = g.filter(([n]) => n.includes(R)).map(([, v]) => v), hyp = g.find(([n]) => !n.includes(R));
    const third = hyp ? Math.sqrt(hyp[1] ** 2 - legs[0] ** 2) : Math.hypot(...legs), all = [...g.map(([, v]) => v), third], two = hyp ? [legs[0], third] : legs;
    assert.ok(Number.isInteger(third)); assert.ok(passes(c.check1([String(third)])));
    const P = all.reduce((a, b) => a + b, 0), S = two[0] * two[1] / 2; assert.ok(passes(c.check2([String(P)])) && passes(c.check3([String(S)])), c.sig);
    assert.equal(rightAt(c.fig), R); for (const [n, v] of g) { assert.equal(printed(c.fig, n), String(v)); assert.ok(Math.abs(len(c.fig, n) - v) < 1e-6); }
    assert.ok(!g.some(([n]) => n === c.miss) && [...c.miss].every((l) => name.includes(l))); assert.equal(printed(c.fig, c.miss), String(third)); assert.ok(Math.abs(len(c.fig, c.miss) - third) < 1e-6);
  }
});
test('wrong values: the message fits the value, and never names the answer', () => {
  const by = new Map(cards.map((c) => [c.sig, c]));
  for (const c of by.values()) {
    const { g } = read(c), [x, y] = g.map(([, v]) => v), leg = c.kind === 'leg', hyp = leg ? y : c.ans;
    for (let v = -3; v <= 1300; v += 0.5) if (v !== c.ans) {
      const [t] = refused(c.check1([String(v)])), n = maths(t).map(Number);
      assert.ok(!n.includes(c.ans), t); if (/הוא היתר, ולכן/.test(t)) assert.ok(v >= hyp); if (/ארוכה מ-/.test(t)) assert.ok(v <= n[0] && n[0] < c.ans);
      if (/חיברתם את האורכים/.test(t)) assert.equal(v, x + y); if (/חיסרתם את האורכים/.test(t)) assert.equal(v, y - x); if (/הוא הריבוע של/.test(t)) assert.equal(v, c.ans ** 2);
    }
    const [a, b] = leg ? [x, c.ans] : [x, y];
    for (let v = 0; v <= 1000; v += 0.5) {
      if (v !== c.P) { const [t] = refused(c.check2([String(v)])); if (/רק שתי צלעות/.test(t)) assert.ok([a + b, a + hyp, b + hyp].includes(v)); if (/זה השטח/.test(t)) assert.equal(v, c.S); }
      if (v !== c.S) { const [t] = refused(c.check3([String(v)])); if (/המלבן השלם/.test(t)) assert.equal(v, a * b); if (/זה ההיקף/.test(t)) assert.equal(v, c.P); if (/היתר אינו ניצב/.test(t)) assert.ok([a * hyp, b * hyp, a * hyp / 2, b * hyp / 2].includes(v)); }
    }
    assert.ok(c.check1(['']).empty && c.check2(['']).empty && c.check3(['']).empty && c.check3(['x']).note);
  }
});
test('drawings, texts, deck', () => {
  lint(TEXT.lesson);
  for (const c of cards.slice(0, 2000)) {
    lint(c.text); c.solved1.forEach((t) => lint(t)); lint(c.ask2); lint(c.ask3); [...c.solved2, ...c.solved3].forEach((t) => lint(t, 22));
    figOk(c.fig, { at: c.sig, shown: c.kind === 'hyp' ? read(c).g.map(([n]) => n) : [] });
  }
  const n = deckRules(cards, 31, (c) => c.kind); assert.equal(n, 31);
  console.log('number cards', n, 'with letters and turns', distinct(cards, (c) => c.text + JSON.stringify(c.fig.points)));
});
