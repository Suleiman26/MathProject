// node --test src/topics/circle/types/pizza.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, POOL, TEXT, OPTS, head, areas, check, msg, solved, compare } from './pizza.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(41), 4000);
const COUNT = { 'שתי': 2, 'שלוש': 3, 'ארבע': 4 };
const read = (it) => { const h = head(it), [D, d] = maths(h).map(Number); return [D / 2, COUNT[/או (\S+) פיצות/.exec(h)[1]], d / 2]; };

test('right answers, from the shown text; exactly one option is right', () => {
  deckRules(makeDeck, seeded, 1);
  for (const k of ['BIG', 'SMALL']) for (const n of [2, 3, 4]) assert.ok(POOL[k].filter((c) => c[1] === n).length >= 5, `${k} ${n}: ${POOL[k].filter((c) => c[1] === n).length}`);
  console.log(`cir-4-1-a: cards BIG ${POOL.BIG.length}, SMALL ${POOL.SMALL.length}, EQ ${POOL.EQ.length}`);
  for (const it of cards) {
    const [R, n, r] = read(it), a = R * R, b = n * r * r;
    assert.ok(n * r > R && r >= 8);
    assert.ok(passes(check(it, [a, r * r, b].map(String))));
    assert.equal(it.kind, a > b ? 'BIG' : a < b ? 'SMALL' : 'EQ');
    assert.equal(OPTS.filter((o) => o.key === it.kind).length, 1);
    const c = compare(it);
    if (a !== b) { const [x, y] = maths(c)[0].split(' < ').map((s) => parseInt(s, 10)); assert.ok(x < y && [x, y].sort().join() === [a, b].sort().join()); assert.equal(c.startsWith('בפיצה הגדולה'), a > b); }
    else assert.equal(maths(c)[0], `${a}π`);
  }
});
test('wrong ideas get true messages', () => {
  for (const it of cards) {
    const [R, n, r] = read(it), ok = areas(it).map(String);
    const at = (i, v) => { const x = ok.slice(); x[i] = String(v); const z = check(it, x); assert.equal(z.ok[i], false, `${it.sig} ${i} ${v}`); return z.msgs[0]; };
    [[0, R], [1, r]].forEach(([i, q]) => { assert.match(at(i, 2 * q), /ההיקף/); assert.match(at(i, 4 * q * q), /הקוטר בריבוע/); assert.match(at(i, q), /צריך את הרדיוס/); });
    assert.match(at(2, r * r), /אחת בלבד/); assert.match(at(2, (n * r) ** 2), /לא מחברים רדיוסים/); assert.match(at(2, 1), /מספר הפיצות/);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved(it), compare(it)].forEach((s) => lint(s)); noStop(compare(it));
    lint(compare(it), { fb: true });
    for (const i of [0, 1, 2]) for (const v of [2 * it.R, 4 * it.r ** 2, it.r ** 2, (it.n * it.r) ** 2, 1]) { const s = msg(it, i, v); lint(s, { fb: true }); noStop(s); }
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'BIG'), 0.4); about(share(cards, (it) => it.kind === 'SMALL'), 0.4); about(share(cards, (it) => it.kind === 'EQ'), 0.2);
  const byN = [2, 3, 4].reduce((s, n) => { const c = cards.filter((it) => it.n === n); return s + Math.max(...OPTS.map((o) => c.filter((it) => it.kind === o.key).length)); }, 0) / cards.length;
  console.log(`cir-4-1-a: always "small" 0.40 (= add the diameters), best guess by the number of pizzas ${byN.toFixed(3)}`);
  assert.ok(byN <= 0.55);
});
