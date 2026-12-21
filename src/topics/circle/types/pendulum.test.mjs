// node --test src/topics/circle/types/pendulum.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, check1, check2, msg1, msg2, solved1, solved2 } from './pendulum.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(52), 4000);
const given = (it) => { const h = head(it), [r, a] = maths(h).map((s) => parseInt(s, 10)); return { r, a, c: (r * a) / 180, two: h.includes('הלוך ושוב') ? 2 : 1 }; };
test('right answers, from the shown text, with every usual π', () => {
  deckRules(makeDeck, seeded, 1);
  for (const it of cards) {
    const { r, a, c, two } = given(it);
    assert.ok(Number.isInteger(c) && c >= 4, head(it)); assert.equal(c * 180, a * r);
    assert.ok(passes(check1(it, [String(c)]))); assert.ok(passes(check1(it, [`${c}π`])));
    for (const p of PIS) for (const f of [1, 2]) assert.ok(passes(check2(it, [(p * c * two).toFixed(f)])));
  }
  const f = cards.find((it) => it.sig === 'PENDONE60|30'); assert.equal(f.c, 10); assert.match(solved2(f), /31\.4\]/);
});
test('wrong ideas: never accepted, each gets a true message', () => {
  for (const it of cards) {
    const { r, c, two } = given(it);
    const say1 = (v) => { const x = check1(it, [String(v)]); assert.deepEqual(x.ok, [false], `${it.sig} ${v}`); return x.msgs[0]; };
    assert.match(say1(2 * r), /ההיקף כולו/); assert.match(say1(c / 2), /שכחתם/); assert.match(say1((r * c) / 2), /שטח הגזרה/);
    if (two === 2) assert.match(say1(2 * c), /כבר הדרך הלוך ושוב/); else assert.doesNotMatch(say1(2 * c), /הלוך/);
    const say2 = (v) => { const x = check2(it, [String(v)]); assert.deepEqual(x.ok, [false], `${it.sig} ${v} ${JSON.stringify(x)}`); return x.msgs[0]; };
    for (const p of PIS) assert.match(say2((p * c * (3 - two)).toFixed(2)), two === 2 ? /רק כיוון אחד/ : /כיוון אחד בלבד/);
    assert.match(say2(c * two), /3\.14/); assert.match(say2(3 * c * two), /לא \[\[3\]\]/);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) assert.ok(head(it).includes(TEXT.title[it.story]), it.sig);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it)].forEach((s) => { lint(s); noStop(s); });
    [1, 2 * it.r, 2 * it.c, it.c / 2, (it.r * it.c) / 2].forEach((v) => { const s = msg1(it, v); lint(s, { fb: true }); noStop(s); });
    [1, 3.14 * it.c, 6.28 * it.c, it.t, 3 * it.t].forEach((v) => { const s = msg2(it, v); lint(s, { fb: true }); noStop(s); });
  }
});
test('rates', () => {
  about(share(cards, (it) => it.story === 'PEND'), 0.5); about(share(cards, (it) => it.kind === 'ONE'), 0.5);
  console.log(`cir-5-1-a: ${new Set(cards.map((it) => it.sig)).size} cards, "x 3.14 and done" in step 2 ${share(cards, (it) => passes(check2(it, [String(3.14 * it.c)]))).toFixed(3)} (after the real step)`);
});
