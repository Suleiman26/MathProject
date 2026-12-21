// node --test src/topics/circle/types/diam-circ.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, check1, check2, msg1, msg2, solved1, solved2 } from './diam-circ.js';
import { seeded, near } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, PIS, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(31), 3000);
/** the circumference's number, from the shown head only */
const fromHead = (it) => { const n = Number(maths(head(it))[0]); return head(it).startsWith('קוטר') ? n : 2 * n; };

test('right answers, from the shown text', () => {
  deckRules(makeDeck, seeded, 1);
  for (const it of cards) {
    const c = fromHead(it);
    assert.ok(passes(check1(it, [String(c)])) && passes(check1(it, [`${c}π`])));
    for (const p of PIS) assert.ok(passes(check2(it, [(p * c).toFixed(2)])));
  }
  assert.ok(cards.some((it) => it.sig === 'D7' && solved2(it) === '[[7π]] הם בערך [[21.98]] ס"מ'));
});
test('wrong ideas: never accepted, each gets one true message', () => {
  for (const it of cards) {
    const c = fromHead(it), g = it.g, D = it.kind === 'D';
    const ideas = D ? { double: 2 * g, radius: g / 2, area: (g / 2) ** 2 } : { r: g, area: g * g, four: 4 * g };
    const vals = Object.values(ideas).filter((v) => v !== c);
    assert.equal(new Set(vals).size, vals.length, `two messages fit one number on ${it.sig}`);
    for (const [k, v] of Object.entries(ideas)) {
      if (v === c) continue;
      const r = check1(it, [String(v)]);
      assert.deepEqual(r.ok, [false]); assert.equal(r.msgs[0], msg1(it, v));
      assert.match(r.msgs[0], { double: /לא כופלים שוב/, radius: /זה הרדיוס/, area: /שטח/, r: /שכחתם/, four: /אין צורך לכפול שוב/ }[k]);
    }
    for (const v of [3 * c, c]) { const r = check2(it, [String(v)]); assert.ok(r.ok && !r.ok[0], `${it.sig} ${v}`); assert.equal(r.msgs[0], msg2(it, v)); }
    for (const v of [6.28 * c, 1.57 * c]) assert.ok(!near(v, c));
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it)].forEach((s) => { lint(s); noStop(s); });
    for (const v of [2 * it.g, it.g / 2, (it.g / 2) ** 2, it.g, it.g ** 2, 4 * it.g, 999]) { lint(msg1(it, v), { fb: true }); noStop(msg1(it, v)); }
    for (const v of [3 * it.c, it.c, 999]) { lint(msg2(it, v), { fb: true }); noStop(msg2(it, v)); }
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'D'), 0.5);
  const copy = share(cards, (it) => passes(check1(it, [String(it.g)]))), dbl = share(cards, (it) => passes(check1(it, [String(2 * it.g)])));
  console.log(`cir-3-1-c: copy the given number ${copy.toFixed(3)}, always double ${dbl.toFixed(3)}`);
  assert.ok(copy <= 0.55 && dbl <= 0.55);
});
