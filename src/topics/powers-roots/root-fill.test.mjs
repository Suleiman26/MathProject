import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAMS, MUL, DIV, TILES, reach, makeCard, makeDeck, holds, note, lesson, TEXT, cardKey } from './root-fill.js';
import { fillings, placeValues, values } from './tile-template-core.js';

const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const clean = (m) => { assert.ok(!/undefined|NaN|null|\d\.\d/.test(m), m); assert.ok(!/ {2}/.test(m), m); assert.equal((m.match(/\[\[/g) || []).length, (m.match(/\]\]/g) || []).length, m); assert.ok(!/\]\]\./.test(m), `full stop after math: ${m}`); };

/* an independent reader: x^e as a number at x = 3 and x = 5 (exponents may be fractions: x^(a/2) = √x^a) */
const num = { RM: (a, b) => a / 2 + b, PM: (a, b) => a / 2 + b, RS: (a, b) => (a + b) / 2, RR: (a, b) => a / 2 + b / 2, RD: (a, b) => a / 2 - b, PD: (a, b) => a / 2 - b, RQ: (a, b) => (a - b) / 2, XR: (a, b) => a - b / 2 };
const sameValue = (fam, a, b, T) => [3, 5].every((x) => Math.abs(Math.log(x ** num[fam](a, b)) - Math.log(x ** T)) < 1e-9);

test('the example from the idea', () => {
  assert.deepEqual(reach('RM').get(6), [[8, 2]]);
  assert.deepEqual(reach('PD').get(1).map(String).sort(), ['10,4', '6,2']);
});

test('every family: whole exponents only (every root is of an even power), every T ≥ 1 reachable', () => {
  for (const f of [...MUL, ...DIV]) {
    assert.ok(reach(f).size >= 3, f);
    for (const [a, b] of fillings(TILES, 2)) {
      const steps = note({ fam: f, v: 'x', T: 1, rhs: 'x' }, [a, b]);
      assert.ok(!/\d\.\d/.test(steps), `${f} ${a},${b}: ${steps}`);
      clean(steps);
    }
  }
});

test('brute force over all tile assignments: the checker accepts exactly the true fillings (500 seeds)', () => {
  for (let s = 1; s <= 500; s++) {
    const card = makeCard(seeded(s));
    assert.equal(card.temps.length, 2);
    assert.notEqual(FAMS[card.temps[0].fam].op, FAMS[card.temps[1].fam].op, 'one multiply, one divide');
    for (const tp of card.temps) {
      assert.ok(tp.T >= 1 && Number.isInteger(tp.T));
      assert.ok(tp.sols.length >= 1, 'solvable');
      for (const sol of tp.sols) assert.ok(placeValues(tp.tiles, sol), 'buildable');
      const all = fillings(tp.tiles, 2);
      assert.equal(all.length, 20);
      for (const f of all) {
        assert.equal(holds(tp, f), sameValue(tp.fam, f[0], f[1], tp.T), `${tp.fam} T=${tp.T} ${f}`);
        assert.equal(holds(tp, f), tp.sols.some((x) => x.join() === f.join()));
      }
      assert.equal(holds(tp, [4, 4]), false, 'the same tile twice never counts');
    }
    lesson(card, card.temps.map((t) => t.sols[0])).forEach(clean);
  }
});

test('deck: no card twice within 10 (500 seeds)', () => {
  for (let s = 1; s <= 500; s++) {
    const d = makeDeck(seeded(s));
    const keys = Array.from({ length: 10 }, () => cardKey(d()));
    assert.equal(new Set(keys).size, 10);
  }
});

test('lesson offers another right filling, never the one built or its mirror', () => {
  const card = { v: 'x', temps: [{ fam: 'PD', T: 1, rhs: 'x', sols: [[6, 2], [10, 4]] }, { fam: 'RS', T: 5, rhs: 'x^5', sols: [[2, 8], [8, 2]] }] };
  const l = lesson(card, [[6, 2], [2, 8]]);
  assert.equal(l.length, 2); assert.ok(l[1].includes('(√x)^{10} ÷ x^4'));
  assert.equal(lesson({ v: 'x', temps: [card.temps[1]] }, [[2, 8]]).length, 1);
  void values;
});

test('a note that ends in x^0 ends in 1', () => {
  const n = note({ fam: 'RD', v: 'x', T: 1, rhs: 'x' }, [4, 2]);
  assert.ok(n.includes('= x^2 ÷ x^2 = 1]]'), n);
  assert.ok(!/x\^0/.test(n));
});

test('texts are clean', () => {
  for (const x of Object.values(TEXT)) clean(typeof x === 'function' ? `${x(1)} ${x(2)}` : x);
});
