/* qtypes ea-6-5-f: node --test src/topics/equations-advanced/what-remains.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, FIRST, TEXT, pairOf, PAIRS } from './what-remains.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { calc, sidesAt, sameExpr, pieces, listed } from './match-testkit.mjs';

const quad = (f) => (f(1) + f(-1)) / 2 - f(0), lin = (f) => (f(1) - f(-1)) / 2;
const diff = (t) => (x) => { const [l, r] = sidesAt(t, x); return l - r; };
const boxOf = (t) => { const d = diff(t); assert.ok(quad(d) || lin(d), t); return quad(d) ? 'quad' : 'lin'; };
const seenSq = (s) => /x\^2|\)\^2|x\(/.test(s);

test('4000 rounds: boxes by value, reasons, shortcuts', () => {
  checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf, n: 4000, piece: 24,
    rules: {
      'x^2 on both sides → linear': (t) => (t.split(' = ').every(seenSq) ? 'lin' : 'quad'),
      'x^2 is printed → quadratic': (t) => (/x\^2/.test(t) ? 'quad' : 'lin'),
      'brackets squared → quadratic': (t) => (/\)\^2/.test(t) ? 'quad' : 'lin'),
      'x outside the brackets → linear': (t) => (/x\(/.test(t) ? 'lin' : 'quad'),
      'any minus → linear': (t) => (/-/.test(t) ? 'lin' : 'quad'),
      '2x^2 or 2x( is seen → quadratic': (t) => (/2x\^2|2x\(/.test(t) ? 'quad' : 'lin'),
      'the longer card → quadratic': (t) => (t.length > 18 ? 'quad' : 'lin'),
    },
  });
});
test('reasons and notes are true; a whole solution; a pair of look-alikes in every round', () => {
  const deal = makeDeck(seeded(4)), seen = new Set();
  for (let i = 0; i < 2500; i++) {
    const it = deal(); assert.ok(Object.values(PAIRS).some((p) => p.every((f) => it.cards.some((c) => c.form === f))));
    assert.ok(i === 0 || it.cards.filter((c) => pairOf(c.form) === 'TWO').length < 2);
    for (const c of it.cards) {
      const d = diff(c.math), [l, r] = c.math.split(' = '), L = quad((x) => calc(l, x)), R = quad((x) => calc(r, x)), w = why(c); lint(w); seen.add(c.form);
      assert.ok(Math.abs(d(c.x0)) < 1e-9, c.math);
      if (/יש \[\[(2?)x\^2\]\] בכל אגף/.test(w)) assert.ok(L === R && L === (/2x\^2/.test(w) ? 2 : 1), w);
      else if (/מינוס/.test(w)) assert.ok(L === 1 && R === -1 && /- x\^2$/.test(r), w);
      else if (/באגף שמאל יש \[\[2?x\^2\]\] ובאגף ימין/.test(w)) { const k = pieces(w).map((p) => calc(p, 1)); assert.deepEqual(k, [L, R]); } else if (/אין \[\[x\^2\]\]/.test(w)) assert.ok(L === 1 && R === 0 && /x/.test(r));
      else { assert.equal(R, 0); assert.equal(L, /מתחברים|מחברים/.test(w) ? 2 : 0, `${c.math} ${w}`); }
      if (/מהריבועים/.test(w)) assert.equal(l.match(/\)\^2/g).length, 2);
      assert.equal(c.box === 'lin', /[^א]הם מתבטלים/.test(w) && !/לא מתבטלים/.test(w), w);
      // the note is the same equation, opened and collected
      const n = c.note.slice(2, -2), k = [-3, 1, 2, 7].map((x) => [d(x), diff(n)(x)]).find(([p]) => p); const q = k[1] / k[0];
      assert.ok(q && [-4, -1, 0, 3, 6].every((x) => Math.abs(diff(n)(x) - q * d(x)) < 1e-9), `${c.math} → ${n}`);
      assert.equal(/x\^2/.test(n), c.box === 'quad');
    }
  }
  assert.equal(seen.size, 14); assert.ok(sameExpr('(x + 2)^2', 'x^2 + 4x + 4'));
});
test('his cards first, words, the list entry', () => {
  for (const q of ['(x + 2)^2 - (x - 1)^2 = 9', '(x + 2)^2 + (x - 1)^2 = 9', '(x + 2)^2 = x^2 + 8']) assert.ok(FIRST[0].cards.some((c) => c.math === q), q);
  [TEXT.ask, TEXT.lesson].forEach((t) => lint(t));
  assert.ok(listed('ea-6-5-f', 'WhatRemains'));
});
