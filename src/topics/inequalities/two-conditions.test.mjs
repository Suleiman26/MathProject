// qtypes ineq-3-1-f "שני תנאים": node --test src/topics/inequalities/two-conditions.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, lesson, boxAt, FIXED, TEXT, BOXES } from './two-conditions.js';
import { sat, clean, cardsOf, near, noRepeat, noDashMinus, pieces, seeded } from './iq-testkit.mjs';
import { checkDeck } from '../../components/sort/sort-testkit.mjs';
const cards = cardsOf(makeDeck);
const lines = (it) => it.lines.map((l) => `[[${pieces(l)[0]}]]`);
const boxOf = (t, it, edit = (s) => s) => { const [a, b] = lines(it).map((l) => sat(edit(l))(Number(t))); return boxAt(a, b); };

test('3000 rounds: the box from the two shown lines, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf: (t, it) => boxOf(t, it),
    rules: {
      'between → both': (t, it) => { const [a, b] = it.conds.map((q) => q.n); return Number(t) >= Math.min(a, b) && Number(t) <= Math.max(a, b) ? 'both' : 'none'; },
      'one is enough': (t, it) => (boxOf(t, it) === 'none' ? 'none' : 'both'),
      'always both': () => 'both',
    },
  });
  assert.equal(out.empty, 1);                                       // one box always stays empty, not always the same one
  // an end always / never counts: sloppy about one card only, so high on single cards; it never solves a whole round
  checkDeck({ makeDeck: () => makeDeck(seeded(12)), spec, boxOf: (t, it) => boxOf(t, it), max: 0.9, rules: {
    'ends in': (t, it) => boxOf(t, it, (s) => s.replace(/<=?/g, '<=')), 'ends out': (t, it) => boxOf(t, it, (s) => s.replace(/<=/g, '<')),
  } });
});
test('kinds, the empty box, every reason and the closing line are true', () => {
  const cs = cards(5, 3000), kinds = {}, empty = {}; noRepeat(cs);
  const XS = Array.from({ length: 121 }, (_, i) => -30 + i / 2);
  for (const it of cs) {
    kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    for (const b of BOXES) if (!it.cards.some((c) => c.box === b.id)) empty[b.id] = (empty[b.id] || 0) + 1;
    const f = lines(it).map(sat), l = lesson(it); clean([...it.lines, l]);
    const both = XS.filter((x) => f[0](x) && f[1](x));
    if (pieces(l).length) assert.deepEqual(XS.filter(sat(`[[${pieces(l)[0]}]]`)), both); else assert.equal(both.length, 0);
    assert.ok(it.lines.every((t) => !/>/.test(t)));
    for (const c of it.cards) {
      assert.ok(Number.isInteger(c.x) && Math.abs(c.x) <= 12);
      assert.equal(c.note, `1: ${f[0](c.x) ? 'כן' : 'לא'}, 2: ${f[1](c.x) ? 'כן' : 'לא'}`);
      for (const b of BOXES) if (b.id !== c.box) {
        const w = why(it, c, b.id); clean([w]); noDashMinus([w, l]);
        const i = Number(/בתנאי (\d)/.exec(w)[1]) - 1, ok = f[i](c.x);
        assert.equal(!/וזה לא נכון/.test(w), ok); assert.equal(sat(`[[${pieces(w)[0]}]]`)(0), ok);
        assert.equal(/שוויון/.test(w), c.x === it.conds[i].n);
        assert.notEqual({ one: [1, 0], two: [0, 1], both: [1, 1], none: [0, 0] }[b.id][i] === 1, ok);   // it talks about a condition the student got wrong
      }
    }
  }
  near(kinds.MEET / 3000, 0.5, 0.02, 'MEET'); console.log('empty box', JSON.stringify(empty));
  assert.ok(Object.keys(empty).length === 4);
});
test('his example comes first', () => {
  const it = FIXED[0]('x'), of = (b) => it.cards.filter((c) => c.box === b).map((c) => c.x);
  assert.deepEqual([of('one'), of('two'), of('both'), of('none')], [[-3], [4, 6], [-1, 2, 0], []]);
  assert.equal(cards(4, 1)[0].sig, it.sig); assert.match(lesson(it), /\[\[-1 <= x < 4\]\]/); clean([TEXT.ask]);
});
