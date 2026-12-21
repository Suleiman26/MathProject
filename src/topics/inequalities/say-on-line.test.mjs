// qtypes ineq-2-2-d "משפט על הציר": node --test src/topics/inequalities/say-on-line.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, lesson, TEXT } from './say-on-line.js';
import { checkLine, lint } from '../../components/line/line-testkit.mjs';
import { seeded, sat, cardsOf, near, pct, noRepeat } from './iq-testkit.mjs';
import { marksToText } from '../../components/line/line-core.js';

const words = (t) => t.replace(/\[\[x\]\]/, 'x').replace(/\[\[.*?\]\]/g, '#');
/** the sentence read on its own (not from the generator) */
export function read(text) {
  const n = Number(/\[\[(-?\d+)\]\]/.exec(text)?.[1] ?? 0), s = words(text);
  if (/לא שלילי/.test(s)) return (x) => x >= 0;
  if (/לא חיובי/.test(s)) return (x) => x <= 0;
  if (/חיובי/.test(s)) return (x) => x > 0;
  if (/שלילי/.test(s)) return (x) => x < 0;
  if (/לא פחות|לפחות|או יותר/.test(s)) return (x) => x >= n;
  if (/לא יותר|לכל היותר|או פחות/.test(s)) return (x) => x <= n;
  if (/גדול/.test(s)) return (x) => x > n;
  if (/קטן/.test(s)) return (x) => x < n;
  throw new Error(text);
}
test('every card × every drawing: only the right set passes, every message is true and never says the sign', () => {
  const out = checkLine({ makeDeck: () => makeDeck(seeded(3)), specs: (it) => [spec(it)], fits: (it) => read(it.text), says: (it) => [it.signs, '<'] });
  for (const it of out.list) {
    lint(it.text); assert.doesNotMatch(it.text, /-\[\[-/); assert.ok(it.text.includes('[[x]]')); lint(lesson(it));
    for (const x of [-6, -2, -0.5, 0, 0.5, 3, 6]) assert.equal(sat(`[[${it.signs}]]`)(x), read(it.text)(x));
    assert.equal(marksToText(it.truth), it.signs); assert.ok(Math.abs(it.n) <= 4);
  }
  console.log(`  ineq-2-2-d: ${out.cards} cards, ${out.messages} messages`);
});
test('shares and shortcuts', () => {
  const cs = cardsOf(makeDeck)(5, 4000), rel = {}; let side = 0, whole = 0, strict = 0, zero = 0; noRepeat(cs);
  for (const it of cs) {
    const s = words(it.text), less = /פחות|קטן|שלילי/.test(s), left = it.rel === 'lt' || it.rel === 'le', shut = it.rel === 'le' || it.rel === 'ge';
    rel[it.rel] = (rel[it.rel] || 0) + 1; if (it.zero) zero += 1;
    if (less === left) { side += 1; if (shut === / או /.test(s)) whole += 1; if (!shut) strict += 1; }
  }
  const p = (v) => v / 4000;
  near(p(rel.ge), 0.3, 0.02, 'ge'); near(p(rel.le), 0.3, 0.02, 'le'); near(p(rel.gt), 0.2, 0.02, 'gt'); near(p(zero), 0.2, 0.02, 'zero');
  console.log(`  ineq-2-2-d: the word gives the side ${pct(p(side))}; side + "או = full" ${pct(p(whole))}; side + empty circle ${pct(p(strict))}; blind 25%`);
  assert.ok(p(side) < 0.55 && p(whole) < 0.55 && p(strict) <= 0.45);
  assert.ok(cs.slice(0, 8).some((it) => it.text === 'המספר [[x]] הוא לפחות [[-2]]')); lint(TEXT.ask);
});
