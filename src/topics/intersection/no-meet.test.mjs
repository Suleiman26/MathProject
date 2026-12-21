// qtypes ix-1-1-g "מתי הישרים לא נפגשים?": node --test src/topics/intersection/no-meet.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, head, msg1, check1, solved1, intro2, msg2, check2, solved2 } from './no-meet.js';
import { cards, deckRules, ok, pc, pieces, yOf } from './more-testkit.mjs';

const N = 4000, cs = cards(makeDeck, 11, N);

test('4000 cards: the shown lines give the answers, ranges, shares, fixed card', () => {
  const kinds = {}; let copy = 0;
  for (const it of cs) {
    kinds[it.form] = (kinds[it.form] || 0) + 1;
    const [t1, t2] = pieces(head(it)), f = yOf(t1);
    const g = (m, x) => yOf(t2.replace('mx', `(${m})*x`))(x);
    // parallel only at m₁: same height difference at every x
    assert.equal(f(5) - f(2), 3 * it.m1); assert.equal(g(it.m1, 5) - f(5), g(it.m1, 2) - f(2)); assert.notEqual(g(it.m1, 2), f(2));
    assert.equal(f(it.x), it.y); assert.equal(g(it.m2, it.x), it.y);
    assert.ok(Number.isInteger(it.x) && it.x && Math.abs(it.x) <= 6 && it.y && Math.abs(it.y) <= 20 && it.x !== it.y);
    assert.ok(![it.m1, -it.m1, 0].includes(it.m2) && ![it.b1, it.b2].some((b) => Math.abs(b) === Math.abs(it.m1)));
    assert.deepEqual(check1(it, [String(it.m1)]).ok, [true]);
    assert.deepEqual(check2(it, [String(it.x), String(it.y)]).ok, [true, true]);
    for (const t of [head(it), TEXT.intro1, solved1(it), intro2(it), solved2(it), TEXT.lesson]) ok(t);
    const c = /(-?)\s?(\d*)x/.exec(t1.replace('y = ', '').replace('+ ', '')); if (c && Number(`${c[1]}${c[2]}`) === it.m1) copy += 1;
  }
  assert.ok(Math.abs(pc(kinds.std, N) - 30) < 3 && Math.abs(pc(kinds.flip, N) - 20) < 3 && Math.abs(pc(kinds.left, N) - 50) < 3, JSON.stringify(kinds));
  console.log(`  ix-1-1-g: copy the number before x (with its sign) right ${pc(copy, N).toFixed(1)}% (the rule itself; 50% need y isolated first)`);
  deckRules(makeDeck, [FIXED[0]('k').sig]);
});

test('messages: true, never the slope or the point', () => {
  for (const it of cs.slice(0, 2000)) {
    for (let v = -9; v <= 9; v++) if (v !== it.m1) {
      const r = check1(it, [String(v)]); assert.deepEqual(r.ok, [false]); const t = r.msgs[0]; ok(t);
      assert.equal(t, msg1(it, v)); assert.equal(pieces(t).filter((p) => /\d/.test(p)).length, 0);
      if (/הפוכים/.test(t)) assert.equal(v, -it.m1);
      if (/חופשי/.test(t)) assert.ok(v === it.b1 || v === it.b2);
    }
    for (let v = -12; v <= 12; v++) if (v !== it.x) {
      const r = check2(it, [String(v), String(it.y + 1)]); assert.deepEqual(r.ok, [false, false]); assert.equal(r.msgs.length, 1);
      const [x, a, b] = pieces(r.msgs[0]); ok(r.msgs[0]); assert.equal(x, `x = ${v}`); assert.notEqual(a, b);
      assert.equal(Number(a), yOf(it.line1)(v)); assert.equal(Number(b), it.m2 * v + it.b2);
    }
    assert.match(check2(it, [String(it.x), String(it.y + 1)]).msgs[0], /הציבו/);
    assert.match(msg2(it, 0, 0.5, [0.5, 1]), /מספר שלם/);
    assert.ok(check1(it, ['']).empty); ok(check2(it, [String(it.x), '']).note); ok(check1(it, ['abc']).note);
  }
});
