/* qtypes lf-1-1-d: node --test src/topics/linear-function/which-quadrant.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, spec, why, card, boxAt, LAYOUT, FIRST, TEXT } from './which-quadrant.js';
import { makeDeck } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const read = (t) => /^\((-?\d+), (-?\d+)\)$/.exec(t).slice(1).map(Number);
const QUADS = { '+,+': 'I', '-,+': 'II', '-,-': 'III', '+,-': 'IV' };
const boxOf = (t) => { const [x, y] = read(t); return !y ? 'X' : !x ? 'Y' : QUADS[`${x > 0 ? '+' : '-'},${y > 0 ? '+' : '-'}`]; };

test('4000 rounds: boxes from the shown text, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deck(makeDeck(make, seeded(11))), spec, boxOf, n: 4000,
    rules: {
      'x and y swapped': (t) => { const [x, y] = read(t); return boxAt(y, x); },
      '0 first = on the x axis': (t) => { const [x, y] = read(t); return !x ? 'X' : !y ? 'Y' : null; },
    },
  });
  assert.ok(out.empty > 0.1);
});
test('the two kinds, his points first, the boxes lie as on the plane', () => {
  const r = seeded(3), kinds = { QUAD: 0, AXES: 0 };
  for (let t = 0; t < 4000; t++) {
    const it = make(r); kinds[it.kind]++;
    assert.ok(it.cards.every((c) => (c.x || c.y) && Math.abs(c.x) <= 9 && Math.abs(c.y) <= 9 && LAYOUT[it.kind].includes(c.box)));
    if (it.kind === 'AXES') assert.ok([3, 4].includes(it.cards.filter((c) => !c.x || !c.y).length));
  }
  assert.ok(Math.abs(kinds.QUAD / 4000 - 0.5) < 0.04);
  assert.deepEqual(LAYOUT.QUAD, ['II', 'I', 'III', 'IV']);
  const his = ['(3, -2)', '(-4, 0)', '(0, 5)', '(-1, -1)', '(-2, 6)', '(4, 1)'], shown = FIRST.flatMap((f) => f.cards.map((c) => c.math));
  assert.ok(his.every((p) => shown.includes(p)));
});
test('the reasons say the directions', () => {
  assert.match(why(card(-3, 5), 'IV'), /שמאלה ולמעלה$/);
  assert.match(why(card(-3, 5), 'X'), /^אין כאן שיעור \[\[0\]\], ולכן לא על ציר\. .*שמאלה ולמעלה$/);
  assert.match(why(card(0, -5), 'X'), /לא זזים ימינה או שמאלה/);
  lint(TEXT.lesson); lint(TEXT.ask);
});
