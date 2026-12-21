// qtypes ineq-2-1-c "מה לא נכון כאן?": node --test src/topics/inequalities/whats-wrong.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, OPTS1, WHY1, given, wrong1, opts2, wrong2, why2, TEXT } from './whats-wrong.js';
import { relStr } from './iq-kit.js';
import { sat, setOf, clean, cardsOf, near, noRepeat, fixedEarly, pieces } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
const drawn = (it) => (x) => (it.left ? x < it.v : x > it.v) || (x === it.v && it.closed);

test('3500 cards: the verdict from the drawing and the shown answer, one right correction, shares, his card', () => {
  const cs = cards(31, 3500), k = {}, rel = {}; noRepeat(cs);
  for (const it of cs) {
    k[it.kind] = (k[it.kind] || 0) + 1; rel[it.rel] = (rel[it.rel] || 0) + 1;
    const f = drawn(it), g = sat(pieces(given(it))[0]);
    const dir = f(it.v + 1) !== g(it.v + 1), end = f(it.v) !== g(it.v);
    assert.equal(it.kind, dir && end ? 'BOTH' : dir ? 'DIR' : end ? 'END' : 'OK');
    assert.deepEqual(opts2(it).filter((o) => setOf(sat(o.text)) === setOf(f)).map((o) => o.key), [it.rel]);
    clean([given(it), WHY1[it.kind], why2(it)]);
    for (const o of OPTS1) if (o.key !== it.kind) {
      const t = wrong1(it, o.key), ls = t.split('\n'); clean(ls);
      const sd = o.key === 'DIR' || o.key === 'BOTH', se = o.key === 'END' || o.key === 'BOTH';
      assert.equal(ls.length, (sd !== dir) + (se !== end));
      if (it.kind !== 'OK') assert.ok(!pieces(t).includes(relStr(it.rel, it.v)), t);   // the fix is not printed
      for (const l of ls) {
        if (/הקו הצבוע/.test(l)) { assert.equal(/שמאלה/.test(l), it.left); assert.equal(/משמאל ל/.test(l), g(it.v - 1)); assert.equal(/הכיוון נכון/.test(l), !dir); }
        else { assert.equal(/מלא/.test(l), it.closed); assert.equal(!/לא כלול/.test(l), g(it.v)); assert.equal(/העיגול נכון/.test(l), !end); }
      }
    }
    if (it.kind !== 'OK') for (const o of opts2(it)) if (o.key !== it.rel) {
      const ls = wrong2(it, o.key).split('\n'); clean(ls);
      const h = sat(o.text); assert.equal(ls.length, (h(it.v + 1) !== f(it.v + 1)) + (h(it.v) !== f(it.v)));
      for (const l of ls) assert.ok(/הקו/.test(l) ? /שמאלה.*קטנים/.test(l) === it.left : /מלא/.test(l) === it.closed);
    }
  }
  for (const [x, w] of [['DIR', 2], ['END', 2], ['BOTH', 2], ['OK', 1]]) near(k[x] / 3500, w / 7, 0.03, x);
  for (const x of ['lt', 'le', 'gt', 'ge']) near(rel[x] / 3500, 0.25, 0.03, x);
  fixedEarly(cards, [(c) => c.v === 2 && c.left && c.closed && given(c) === 'התשובה של דנה: [[2 <= x]]']);
  clean([TEXT.head, TEXT.ask1, TEXT.ask2, TEXT.lesson]);
  assert.ok(OPTS1.every((o) => !/קצה/.test(o.text)));
});
