import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, makeDeck, TEXT, ask2, check1, check2, check3, msg1, msg2, msg3, solved1, solved2, solved3, lesson, picLabel } from './part-bar.js';
import { ev, lintW, pieces } from './more-testkit.mjs';
import { rng, lintText } from '../../components/tiles/tile-step-testkit.mjs';

const DECK = 3000;
/** every equality printed in a message is true, unless it says "= v" about the student's own number */
const sums = (m) => pieces(m).filter((p) => / = /.test(p) && !/x/.test(p)).forEach((p) => { const s = p.split(' = '); assert.ok(s.every((q) => Math.abs(ev(q) - ev(s[0])) < 1e-9), p); });

test(`${DECK} cards: one solution, every message true, no answer printed, rates`, () => {
  const r = rng(41), deal = makeDeck(r), n = { a: {}, part: {}, x: {} }, copy = { b: 0, c: 0, cb: 0, ac: 0 };
  let last = '';
  for (let i = 0; i < DECK; i++) {
    const it = deal();
    assert.notEqual(it.sig, last); last = it.sig;
    const { a, b, c, part, x } = it;
    assert.ok(a >= 2 && a <= 6 && b >= 1 && b <= 9 && part >= 2 && part <= 9 && c <= 15 && x <= 40);
    const [l, rr] = it.eq.split(' = ');
    for (let v = 1; v <= 60; v++) assert.equal(Math.abs(ev(l, v) - ev(rr)) < 1e-9, v === x, `${it.eq} at ${v}`); // from the printed equation
    assert.equal(new Set([a, b, c]).size, 3); assert.notEqual(part, a); assert.notEqual(part, b);
    for (const [k, chk, msg, ans] of [['a', check1, msg1, a], ['part', check2, msg2, part], ['x', check3, msg3, x]]) {
      assert.deepEqual(chk(it, [String(ans)]).ok, [true]);
      assert.ok(chk(it, ['']).empty && chk(it, ['x']).note); lintText(chk(it, ['x']).note);
      for (const v of [...Array(70).keys(), -ans, 2.5]) {
        if (v === ans) continue;
        const res = chk(it, [String(v)]); assert.deepEqual(res.ok, [false]);
        const m = msg(it, v); assert.deepEqual(res.msgs, [m]); lintText(m); assert.deepEqual(lintW(m), [], m); sums(m);
        if (v > 0 && !/אגף שמאל/.test(m)) /* there it is the value of the left side */ pieces(m).forEach((p) => assert.ok(p !== String(ans) && !(k !== 'part' && new RegExp(`= ${ans}$`).test(p)), `answer ${ans} in: ${m} (${it.eq}, typed ${v})`));
        if (k === 'a') { if (/מה שמוסיפים/.test(m)) assert.equal(v, b); else if (/שיוצא/.test(m)) assert.equal(v, c); }
        if (k === 'part' && /יחד עם/.test(m)) assert.equal(v, part + b);
        if (k === 'x') { if (/^זה חלק/.test(m)) assert.equal(v, part); if (/כולל/.test(m)) assert.equal(v, a * (part + b)); }
      }
      n[k][ans] = (n[k][ans] || 0) + 1;
    }
    if (x === b * a) copy.b += 1; if (x === a * c) copy.ac += 1; if (part === c + b) copy.cb += 1; if (x === c) copy.c += 1;
    [TEXT.ask1, ask2(it), TEXT.ask3, solved1(it), lesson(it)].forEach(lintText);
    [solved2(it), solved3(it)].forEach((t) => { assert.deepEqual(lintW(t, 26), []); });
    assert.ok(Math.abs(ev(pieces(solved2(it))[0].split(' = ')[0], x) - part) < 1e-9); sums(`[[${pieces(solved2(it))[0].split(' = ').slice(1).join(' = ')}]]`);
    assert.equal(ev(pieces(solved3(it))[0].split(' = ')[1]), x);
    [0, 1, 2, 3].forEach((d) => assert.equal(new RegExp(`(^|\\D)${x}(\\D|$)`).test(picLabel(it, d)) && ![a, b, c, part].includes(x), d === 3 && ![a, b, c, part].includes(x), 'x is in the label only at the end'));
  }
  const top = (o) => Math.max(...Object.values(o)) / DECK;
  assert.ok(top(n.a) < 0.21 && top(n.part) < 0.3 && top(n.x) < 0.2);
  assert.deepEqual(copy, { b: 0, c: 0, cb: 0, ac: 0 });
  console.log('ea-4-1-e best fixed answer: parts', top(n.a), '· one part', top(n.part), '· x', top(n.x), '· cards', CARDS.length);
});
