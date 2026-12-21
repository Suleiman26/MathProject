// node --test src/topics/circle/types/grow-r.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, WHY, NAMES, head, askRow, check, msg, solved, ask3, opts3, right3, wrong3, right } from './grow-r.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(33), 3000);
test('right answers, from the shown text', () => {
  deckRules(makeDeck, seeded, 1);
  for (const it of cards) {
    const [k, a, a2, b, b2] = maths(head(it)).map(Number);
    [[a, a2, 0], [b, b2, 1]].forEach(([x, y, n]) => {
      assert.equal(y - x, k);
      assert.deepEqual(maths(askRow(it, n)).map(Number), [x, y]);
      assert.ok(passes(check(it, n, [2 * x, 2 * y, 2 * y - 2 * x].map(String))));
    });
    const [p, q] = maths(ask3(it)).map(Number), o = opts3(it);
    assert.equal(new Set(o.map((x) => x.text)).size, 4);
    assert.equal(o.filter((x) => x.text === `[[${2 * (q - p)}π]]`).length, 1);
    assert.equal(o.find((x) => x.key === right3(it)).text, `[[${2 * (q - p)}π]]`);
  }
});
test('wrong ideas get true messages', () => {
  for (const it of cards) for (const n of [0, 1]) {
    const r = it.circles[n], R = r + it.k, ok = right(it, n).map(String);
    const at = (i, v) => { const x = ok.slice(); x[i] = String(v); const z = check(it, n, x); assert.equal(z.ok[i], false, `${it.sig} ${i} ${v}`); assert.equal(z.msgs.length, 1); return z.msgs[0]; };
    assert.match(at(0, r), /שכחתם/); assert.match(at(0, r * r), /שטח/); assert.match(at(1, R), /שכחתם/); assert.match(at(1, R * R), /שטח/);
    assert.match(at(1, 2 * r + it.k), new RegExp(`הרדיוס \\[\\[${R}\\]\\]`));
    assert.match(at(2, it.k), /לרדיוס/); assert.match(at(2, 999), /פחות/);
  }
  for (const it of cards) {
    const m = (v) => wrong3(it, String(v));
    if (it.opts.includes(2 * it.r3)) assert.match(m(2 * it.r3), /לפני ההגדלה/); else assert.match(m(it.k3), new RegExp(`הקוטר גדל ב-\\[\\[${2 * it.k3}\\]\\]`)); if (it.opts.includes(4 * it.k3) && 4 * it.k3 !== 2 * it.k) assert.match(m(4 * it.k3), /לכפול שוב/); else assert.match(m(2 * it.k), new RegExp(`כשהרדיוס גדל ב-\\[\\[${it.k}\\]\\]`)); assert.match(m(2 * (it.r3 + it.k3)), /אחרי ההגדלה/);
  }
});
test('texts', () => {
  [TEXT.lesson, WHY].forEach((s) => lint(s)); assert.equal(NAMES.length, 3);
  for (const it of cards) {
    [head(it), ask3(it), askRow(it, 0), askRow(it, 1), solved(it, 0), solved(it, 1), ...opts3(it).map((o) => o.text)].forEach((s) => lint(s));
    for (const n of [0, 1]) for (const i of [0, 1, 2]) for (const v of [it.circles[n], it.circles[n] ** 2, 2 * it.circles[n] + it.k, it.k, 999]) { const s = msg(it, n, i, v); lint(s, { fb: true }); noStop(s); }
    for (const o of it.opts) if (o !== 2 * it.k3) { lint(wrong3(it, String(o)), { fb: true }); noStop(wrong3(it, String(o))); }
  }
});
test('rates', () => {
  about(share(cards, (it) => it.k === 1), 0.5); about(share(cards, (it) => it.k === 2), 0.25);
  const rank = [0, 1, 2, 3].map((j) => share(cards, (it) => [...it.opts].sort((a, b) => a - b)[j] === 2 * it.k3));
  const pos = [0, 1, 2, 3].map((j) => share(cards, (it) => it.opts[j] === 2 * it.k3));
  console.log(`cir-3-1-b: step 3 by place ${pos.map((x) => x.toFixed(2))}, by size ${rank.map((x) => x.toFixed(2))}`);
  pos.forEach((x) => about(x, 0.25, 0.04));
  assert.ok(Math.max(...rank) <= 0.56);
});
