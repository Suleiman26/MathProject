// qtypes ineq-4-1-a "קודם לסדר": node --test src/topics/inequalities/tidy-first.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, GEN, TEXT, LESSON, wrong1, why1, ask2, check2, solved2, wrong3, why3, lesson } from './tidy-first.js';
import { sat, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, pieces, fx, HALVES } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);

test('3000 cards: one right option in steps 1 and 3 by the shown text, roots, true messages, shares, his two cards', () => {
  const cs = cards(81, 3000), k = {}; noRepeat(cs); let right = 0, strict = 0;
  assert.ok(GEN.length >= 50, String(GEN.length));
  for (const it of cs) {
    k[it.kind] = (k[it.kind] || 0) + 1; right += it.xRight ? 1 : 0; strict += it.strict ? 1 : 0;
    const f = sat(it.text), want = setOf(f), L = fx(it.tidy);
    assert.deepEqual(it.opts1.filter((o) => setOf(sat(o.text)) === want).map((o) => o.key), ['ok']);
    assert.equal(new Set(it.opts1.map((o) => o.text)).size, 4);
    assert.deepEqual(it.opts3.filter((o) => setOf(sat(o.text)) === want).map((o) => o.key), [it.right3]);
    assert.deepEqual(HALVES.filter((x) => L(x) === 0), [it.r1, it.r2]);
    // the traps carry the root left after dividing by x / taking a root: never the 0 of a FACT card
    assert.equal(new Set(it.opts3.map((o) => o.text)).size, 4);
    if (it.kind === 'FACT') for (const o of it.opts3) if (o.key === 'lt' || o.key === 'gt') assert.equal(Number(pieces(o.text)[0].split(' ').at(-1)), it.r1 || it.r2);
    assert.equal(setOf(sat(it.turned)), want);
    assert.ok(check2(it, [String(it.r2), String(it.r1)]).ok.every(Boolean));
    clean([`[[${it.text}]]`, why1(it), ask2(it), solved2(it), why3(it), lesson(it), ...it.opts1.map((o) => o.text), ...it.opts3.map((o) => o.text)]);
    for (const o of it.opts1) if (o.key !== 'ok') { const t = wrong1(it, o.key); clean(t.split('\n')); assert.equal(/מתהפך$/.test(t.split('\n').at(-1)) || o.key === 'term', it.xRight || o.key === 'term'); }
    for (const v of [it.r1 + 1, -it.r1, 0, 12, 2.5]) if (v !== it.r1 && v !== it.r2) for (const r of [check2(it, [String(v), String(it.r2)])]) {
      assert.deepEqual(r.ok, [false, true]); clean(r.msgs);
      if (v % 1) assert.match(r.msgs[0], /שלמים/); else { const q = pieces(r.msgs[0]); assert.equal(q[1], it.tidy); assert.equal(Number(q[2]), L(v)); assert.notEqual(L(v), 0); }
    }
    assert.match(check2(it, [String(it.r1), String(it.r1)]).msgs[0], /פעמיים/); assert.match(check2(it, [String(it.r1), '']).note, /השורש השני/);
    for (const o of it.opts3) if (o.key !== it.right3) {
      const t = wrong3(it, o.key), q = pieces(t), x = Number(q[0]), h = sat(o.text); clean([t]);
      assert.notEqual(h(x), f(x)); assert.ok(x !== it.r1 && x !== it.r2);
      if (/כוללת/.test(t)) { assert.ok(h(x)); assert.equal(Number(q[2]), L(x)); assert.ok(L(x) !== 0 && (/לא קטן/.test(t) ? L(x) > 0 : L(x) < 0)); } else assert.ok(f(x));
    }
  }
  near(k.SQ / 3000, 0.4, 0.03, 'SQ'); near(k.FACT / 3000, 0.4, 0.03, 'FACT'); near(right / 3000, 0.5, 0.03, 'x² right'); near(strict / 3000, 0.75, 0.03, 'strict');
  fixedEarly(cards, [(c) => c.text === 'x^2 > 3x', (c) => c.text === 'x^2 < 9']);
  clean([TEXT.ask1, TEXT.ask3, ...Object.values(LESSON)]);
});

test('shortcuts', () => {
  let keep = 0, seen = 0, inn = 0, trap = 0;
  const cs = cards(82, 3000);
  for (const it of cs) {
    const s = it.text.match(/<=|>=|<|>/)[0];
    if (it.opts1.find((o) => o.key === 'ok').o === s) keep += 1;
    if ((s[0] === '<' ? 'in' : 'out') === it.right3) seen += 1;
    if (it.right3 === 'in') inn += 1;
    if (['lt', 'gt'].includes(it.right3)) trap += 1;
  }
  console.log(`  ineq-4-1-a: step 1 keep the seen sign ${pct(keep / 3000)}; step 3 by the first seen sign ${pct(seen / 3000)}, always "between" ${pct(inn / 3000)}; traps right ${trap}`);
  for (const v of [keep, seen, inn]) assert.ok(v / 3000 < 0.55);
  assert.equal(trap, 0);
});
