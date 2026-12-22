/* qtypes lf-7-1-e: node --test src/topics/linear-function/by-slope.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, why, card, FIRST, TEXT } from './by-slope.js';
import { makeDeck } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/** the slope, read back from the shown equation by putting numbers in: left − right = py + qx + c */
function slope(text) {
  const js = (s) => s.replace(/(\d)([xy])/g, '$1*$2');
  const [l, rr] = text.split(' = ');
  const f = Function('x', 'y', `return (${js(l)}) - (${js(rr)})`);
  return -(f(1, 0) - f(0, 0)) / (f(0, 1) - f(0, 0));
}
const near = (a, b) => Math.abs(a - b) < 1e-9;
const boxFor = (m, k) => (near(m, k) ? 'pos' : near(m, -k) ? 'neg' : near(m, 1 / k) ? 'part' : null);
const boxOf = (t, it) => boxFor(slope(t), it.k);
/** the number next to x as it is written */
const seenX = (t) => { const [, s, n] = /(^|[-+] |= -?|-)?(\d*)x/.exec(t); return (/-/.test(s || '') ? -1 : 1) * (n === '' ? 1 : +n); };

test('4000 rounds: boxes from the shown equation, messages, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deck(makeDeck(make, seeded(5))), spec, boxOf, n: 4000,
    rules: {
      'the number next to x': (t, it) => boxFor(seenX(t), it.k),
      'k is seen': (t, it) => (new RegExp(`(^|\\D)${it.k}(\\D|$)`).test(t) ? 'pos' : null),
      'a minus → negative': (t) => (/-/.test(t) ? 'neg' : 'pos'),
      'x and y on one side → turn the sign only': (t, it) => { const [l] = t.split(' = '); return boxFor(/x/.test(l) ? -seenX(t) : seenX(t), it.k); },
    },
  });
  assert.ok(out.empty > 0.03 && out.empty < 0.2);
});
test('his example comes first; at most 12 characters; the reasons lead to the right slope', () => {
  assert.deepEqual(FIRST[0].cards.map((c) => c.math).sort(), ['2y = 4x - 6', '2y = x + 4', '4x + 2y = 1', 'x - 2y = 3', 'y + 2x = 5', 'y - 2x = 1']);
  assert.match(why(card('pos', 'neg', 2, 2, 5)), /לפני \[\[y\]\] יש מינוס: אחרי שמעבירים את \[\[2x\]\], מחלקים את כל האיברים במספר \[\[-1\]\]/);
  assert.match(why(card('part', 'neg', 3, 2, 5)), /יש \[\[-3\]\]: אחרי שמעבירים את \[\[x\]\], .* במספר \[\[-3\]\]/);
  // doing exactly what the message says gives the slope, on every card of 2000 rounds
  const r = seeded(11);
  for (let t = 0; t < 2000; t++) {
    const it = make(r);
    for (const c of it.cards) {
      assert.ok(c.math.length <= 12);
      const num = (s) => (s === 'x' ? 1 : s === '-x' ? -1 : parseInt(s, 10));
      const m = (c.move ? -num(c.move) : num(c.x)) / (c.minus || c.by || 1);
      assert.ok(near(m, slope(c.math)), `${c.math} → ${m}`);
    }
  }
  lint(TEXT.lesson); lint(TEXT.ask);
});
