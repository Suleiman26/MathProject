// node --test src/topics/circle/types/perimeter-area.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, spec, POOL, OBJ, FIRST, TEXT, ask2, answers, check, solved, msg } from './perimeter-area.js';
import { seeded } from './circ-kit.js';
import { passes, noStop, lint as circLint } from './circ-testkit.mjs';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';

// the right box by hand, apart from the pool: the first word of each text says what is measured
const LINE = /^(גדר|תחרה|גומי|מסגרת|סרט|הקפה|כמה מתקדם|חוט)/;
const AROUND = /סביב|לאורך|שפת/;

test('3000 rounds: one box each, reasons', () => {
  checkDeck({ makeDeck: () => makeDeck(seeded(21)), spec, boxOf: (t) => (LINE.test(t) ? 'C' : 'S'), rules: { 'always היקף': () => 'C', 'always שטח': () => 'S' } });
});
test('every round: both cards of one object, at most one "סביב", a length without a word of "around"', () => {
  const r = seeded(8);
  let words = 0, cards = 0;
  const objs = {};
  for (let t = 0; t < 4000; t++) {
    const it = t ? make(r, null, `t${t}`) : FIRST[0];
    objs[it.obj] = (objs[it.obj] || 0) + 1;
    assert.equal(it.cards.length, 6);
    assert.deepEqual(it.cards.filter((c) => c.obj === it.obj).map((c) => c.box).sort(), ['C', 'S']);
    assert.ok(it.cards.filter((c) => /סביב/.test(c.text)).length <= 1);
    assert.ok(it.cards.some((c) => c.box === 'C' && !AROUND.test(c.text)));
    it.cards.forEach((c) => { cards++; if ((AROUND.test(c.text) ? 'C' : 'S') === c.box) words++; });
  }
  console.log(`cir-4-1-f: by the words סביב / לאורך / שפת alone ${(words / cards).toFixed(3)} of the cards (whole rounds: 0), pairs ${JSON.stringify(objs)}`);
});
test('the pool: short texts, each reason names its own thing', () => {
  for (const [box, list] of Object.entries(POOL)) for (const [t, , w] of list) {
    assert.ok(t.length <= 30, t); lint(w); assert.equal(/היקף$/.test(w), box === 'C'); assert.equal(/זה שטח$/.test(w), box === 'S');
  }
});
test('step 2: values from the shown text, true messages', () => {
  const r = seeded(4);
  for (let t = 0; t < 2000; t++) {
    const it = make(r, null, 'x'), R = Number(/\[\[(\d+)\]\]/.exec(ask2(it))[1]);
    assert.ok(OBJ[it.obj].r.includes(R) && R > 2);
    assert.deepEqual(answers(it), [2 * R, R * R]);
    assert.ok(passes(check(it, [String(2 * R), String(R * R)])));
    const z = check(it, [String(R * R), String(2 * R)]);
    assert.deepEqual(z.ok, [false, false]);
    assert.match(z.msgs[0], /שייך לשטח/); assert.match(z.msgs[1], /זה ההיקף/);
    for (const i of [0, 1]) for (const v of [R, 2 * R, R * R, 4 * R * R, 1]) if (v !== answers(it)[i]) { const m = msg(it, i, v); circLint(m, { fb: true }); noStop(m); }
    circLint(ask2(it)); circLint(solved(it));
  }
  lint(TEXT.lesson);
});
