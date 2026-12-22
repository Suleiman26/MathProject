/* qtypes lf-6-2-e: node --test src/topics/linear-function/rise-fall.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, why, card, FIRST, TEXT } from './rise-fall.js';
import { makeDeck } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/** m, read back from the shown text by putting numbers in */
function slope(text) {
  const f = Function('x', `return ${text.replace(/^y = /, '').replace(/(\d)x/g, '$1*x')}`);
  return f(1) - f(0);
}
const boxOf = (t) => (slope(t) > 0 ? 'up' : slope(t) < 0 ? 'down' : 'flat');

test('3000 rounds: boxes from the shown text, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deck(makeDeck(make, seeded(5))), spec, boxOf,
    rules: {
      'first sign': (t) => (/x/.test(t) ? (/^y = -/.test(t) ? 'down' : 'up') : 'flat'),
      'any minus': (t) => (/x/.test(t) ? (/-/.test(t) ? 'down' : 'up') : 'flat'),
      'middle sign': (t) => (/x/.test(t) ? (/ - /.test(t) ? 'down' : 'up') : 'flat'),
      'free number, other sign': (t) => { const b = /^y = (-?)\d+ [+-]/.exec(t) || /x ([+-]) /.exec(t); return !/x/.test(t) ? 'flat' : !b ? null : b[1] === '-' ? 'up' : 'down'; },
      'always up': () => 'up',
    },
    max: 0.8,   // each trick fails on at least one card of every dealt round (round: 0)
  });
  assert.ok(out.empty > 0.03);
});
test('his example comes first; every card keeps m and b; the reasons', () => {
  assert.deepEqual(FIRST[0].cards.slice(0, 5).map((c) => c.math), ['y = 2x - 3', 'y = -x + 4', 'y = 5', 'y = 3 - 2x', 'y = -4 + x']);
  assert.equal(why(card(1, 0), 'down'), 'לפני [[x]] אין מספר ואין מינוס: כשה-[[x]] גדל, גם [[y]] גדל');
  assert.match(why(card(-0.5, 3), 'up'), /\[\[-0.5\]\], שלילי/);
  assert.match(why(card(0, -2), 'down'), /תמיד \[\[-2\]\]/);
  lint(TEXT.lesson); lint(TEXT.ask);
});
