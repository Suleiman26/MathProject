/* qtypes ea-6-3-d + ea-2-3-f: node --test src/topics/equations-advanced/same-expr.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, spec, why, boxesFor, KINDS, FIRST, TEXT } from './same-expr.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { sameExpr, calc, pieces, splitsOf, listed } from './match-testkit.mjs';

const boxOf = (t, it) => { const f = it.boxes.filter((b) => sameExpr(t, b.math)); assert.equal(f.length, 1, t); return f[0].id; };
/* the signs of the term with x and of the number, as printed */
const sg = (t, re) => { const m = re.exec(` + ${t}`.replace('+ -', '- ')); return m ? m[1] : null; };
const mid = (t) => sg(t, /([+-]) \d*x(?!\^)/), free = (t) => sg(t, /([+-]) \d+(?!\d*x)/);

test('4500 rounds: boxes by value, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf, n: 4500,
    rules: {
      'trinomials: copy the two signs': (t, it) => (it.kind !== 'TRI' ? null : { '++': 'pp', '-+': 'mp', '+-': 'pm', '--': 'mm' }[mid(t) + free(t)]),
      'trinomials: the signs in the order they are printed': (t, it) => { if (it.kind !== 'TRI') return null; const s = [...` + ${t}`.replace('+ -', '- ').matchAll(/([+-]) (?!x\^2)/g)].map((m) => m[1]); return { '++': 'pp', '-+': 'mp', '+-': 'pm', '--': 'mm' }[s.join('')]; },
      'squares: only the first sign': (t, it) => (it.kind !== 'SQ' ? null : t.startsWith('-') ? 'mm' : /^\S+ -/.test(t) ? 'mm' : 'pp'),
      'squares: a minus at the front → the last box': (t, it) => (it.kind !== 'SQ' ? null : t.startsWith('-') ? 'rev' : /-/.test(t) ? 'mm' : 'pp'),
      'x outside: any minus → x − k': (t, it) => (it.kind !== 'COM' ? null : /-/.test(t) ? 'xm' : 'xp'),
    },
  });
  assert.ok(out.empty > 0.1);
});
test('the reason opens the chosen box and is true for the card', () => {
  const r = seeded(9); const seen = new Set();
  for (let t = 0; t < 3000; t++) {
    const it = make(r, KINDS[t % 3]);
    for (const c of it.cards) for (const b of it.boxes) {
      if (b.id === c.box) continue;
      const w = why(it, c, b.id), p = pieces(w), at = (x) => calc(c.math, x), n0 = at(0), lead = (at(1) + at(-1)) / 2 - n0, m = (at(1) - at(-1)) / 2;
      assert.ok(sameExpr(p[0], p[1]) && p[0] === b.math && !sameExpr(p[1], c.math), w);
      const say = w.split('וכאן ')[1], q = (x) => calc(p[1], x), qLead = (q(1) + q(-1)) / 2 - q(0);
      if (/^יש מינוס/.test(say)) assert.ok(lead < 0 && qLead > 0, w);
      else if (/^אין מינוס/.test(say)) assert.ok(lead > 0 && qLead < 0, w);
      else if (/^המספר החופשי/.test(say)) assert.ok(Number(p[2]) === n0 && q(0) !== n0, w);
      else if (/^אין מספר/.test(say)) assert.ok(n0 === 0 && q(0) !== 0, w);
      else { assert.match(say, /^האיבר עם \[\[x\]\] הוא/); assert.ok(calc(p[3], 1) === m && m !== 0, w); }
      seen.add(say.replace(/\[\[.*?\]\]/g, '#'));
    }
  }
  assert.equal(seen.size, 5);
});
test('the rounds: families 1 : 1 : 1, one card out of order, the last box is used, his first', () => {
  const deal = makeDeck(seeded(5)), n = {}; const s = splitsOf(deal, spec, 4500); console.log(JSON.stringify(s));
  assert.ok(s.three > 0.12 && s.three < 0.3);
  const d2 = makeDeck(seeded(8));
  for (let t = 0; t < 3003; t++) {
    const it = d2(); n[it.kind] = (n[it.kind] || 0) + 1;
    if (t < 3) assert.equal(it.cards.length, 6);
    assert.ok(it.cards.some((c) => c.odd));
    if (it.kind === 'SQ') assert.ok(it.cards.some((c) => c.box === 'rev'));
    it.cards.forEach((c) => { const note = pieces(c.note)[0]; assert.ok(sameExpr(note, c.math), `${note} ≠ ${c.math}`); });
  }
  assert.deepEqual(Object.values(n), [1001, 1001, 1001]);
  const shown = FIRST.map((f) => f.cards.map((c) => c.math));
  for (const q of ['x^2 - 12x + 36', 'x^2 - 36', 'x^2 + 12x + 36', '36 - x^2']) assert.ok(shown[0].includes(q));
  for (const q of ['x^2 - x - 6', 'x^2 + 5x + 6']) assert.ok(shown[1].includes(q));
  assert.ok(shown[2].includes('x^2 - 6x'));
  boxesFor('SQ', 9).forEach((b) => lint(`[[${b.math}]]`)); lint(TEXT.ask); lint(TEXT.lesson);
  assert.ok(listed('ea-6-3-d', 'SameExpr'));
});
