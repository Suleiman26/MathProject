// qtypes ineq-2-1-b "ממילים לסימן": node --test src/topics/inequalities/words-sign.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, opts, wrong, why, TEXT } from './words-sign.js';
import { sat, HALVES, setOf, clean, cardsOf, near, pct, noRepeat, fixedEarly, pieces } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);
/* the sentence read on its own (not from the generator) */
export function read(text) {
  const n = Number(pieces(text).at(-1)), s = text.replace(/\[\[.*?\]\]/g, '#');
  if (/לא פחות מ|לפחות|או יותר/.test(s)) return (x) => x >= n;
  if (/לא יותר מ|לכל היותר|או פחות/.test(s)) return (x) => x <= n;
  if (/גדול מ/.test(s)) return (x) => x > n;
  if (/קטן מ/.test(s)) return (x) => x < n;
  throw new Error(text);
}

test('4000 cards: one right option (by the sentence), true messages, shares, his three cards', () => {
  const cs = cards(11, 4000), rel = {}; let same = 0; noRepeat(cs);
  for (const it of cs) {
    assert.ok(it.n >= 1 && it.n <= 20);
    assert.notEqual(it.two[0].text, it.two[1].text);
    if (it.two[0].rel === it.two[1].rel) same += 1;
    it.two.forEach((s, k) => {
      const f = read(s.text), XS = [...HALVES, 20.5, 21, 22, 23], want = setOf(f, XS);
      rel[s.rel] = (rel[s.rel] || 0) + 1;
      const right = opts(it).filter((o) => setOf(sat(o.text), XS) === want);
      assert.deepEqual(right.map((o) => o.key), [s.rel]);
      clean([s.text, why(it, k), ...opts(it).map((o) => o.text)]);
      assert.equal(/וגם/.test(why(it, k)), f(it.n));
      for (const o of opts(it)) if (o.key !== s.rel) {
        const t = wrong(it, k, o.key), v = Number(pieces(t)[0]); clean([t]);
        if (/לא מקיים/.test(t)) { assert.ok(f(v) && !sat(pieces(t)[1])(v), t); assert.equal(pieces(t)[1], pieces(o.text)[0]); }
        else { assert.equal(v, it.n); assert.equal(/לא מתאים/.test(t), !f(v)); assert.notEqual(sat(o.text)(v), f(v)); }
      }
    });
  }
  near(rel.ge / 8000, 0.3, 0.03, 'ge'); near(rel.le / 8000, 0.3, 0.03, 'le'); near(rel.gt / 8000, 0.2, 0.03, 'gt'); near(rel.lt / 8000, 0.2, 0.03, 'lt');
  near(same / 4000, 0.2, 0.03, 'both the same');
  fixedEarly(cards, [(c) => c.two[0].text === 'המספר [[x]] הוא לפחות [[18]]', (c) => c.two[0].text === 'המספר [[x]] קטן מ-[[5]]', (c) => c.n === 3 && c.two[0].rel === 'le' && c.two[1].rel === 'le']);
  clean([TEXT.lesson, TEXT.head]);
});

test('shortcut: the word alone (פחות / קטן → x < n, יותר / גדול → n < x; with "או" → the equal sign too)', () => {
  let hit = 0, best = 0, dir = 0, n = 0;
  for (const it of cards(12, 4000)) for (const s of it.two) {
    n += 1;
    const less = /פחות|קטן/.test(s.text);
    if (s.rel === (less ? 'lt' : 'gt')) hit += 1;
    if (s.rel === (/ או /.test(s.text) ? (less ? 'le' : 'ge') : less ? 'lt' : 'gt')) best += 1;
    if (/^l/.test(s.rel) === less) dir += 1;
  }
  console.log(`  ineq-2-1-b: word only ${pct(hit / n)}; word + "או" ${pct(best / n)}; direction by the word ${pct(dir / n)}; blind 25%, always ≥ 30%`);
  assert.ok(hit / n <= 0.45);
});
