import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POOL, waysOf, makeCard, makeDeck, judge, equals, lesson, TEXT, expr } from './bracket-ways.js';
import { fillings, placeValues } from './tile-template-core.js';

const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const clean = (m) => { assert.ok(!/undefined|NaN|null/.test(m), m); assert.ok(!/ {2}/.test(m), m); assert.equal((m.match(/\[\[/g) || []).length, (m.match(/\]\]/g) || []).length, m); assert.ok(!/\]\]\./.test(m), `full stop after math: ${m}`); };

test('the pool = every target with 2–3 ways, E ≤ 12, C ≤ 729 (enumerated)', () => {
  const all = [];
  for (let C = 2; C <= 729; C++) for (let E = 2; E <= 12; E++) { const n = waysOf(C, E).length; if (n >= 2 && n <= 3) all.push(`${C},${E}`); }
  assert.deepEqual(all.sort(), POOL.map((x) => x.join()).sort());
  for (const [C, E] of POOL) for (const w of waysOf(C, E)) { assert.ok(w.c > 1 && w.i >= 1 && w.o >= 2); assert.equal(w.c ** w.o, C); assert.equal(w.i * w.o, E); }
  assert.deepEqual(waysOf(64, 6), [{ c: 8, i: 3, o: 2 }, { c: 4, i: 2, o: 3 }, { c: 2, i: 1, o: 6 }]);
});

test('brute force: every value-correct filling of the tray is a listed way, every way can be built', () => {
  for (let s = 1; s <= 500; s++) {
    const r = seeded(s);
    const card = makeCard(r, s % POOL.length);
    assert.ok(card.tiles.includes(1), 'tile 1 always there');
    assert.ok(!card.tiles.includes(card.C), 'never the tile C');
    const need = new Set(card.ways.flatMap((w) => [w.c, w.i, w.o]));
    assert.ok(card.tiles.every((x) => need.has(x) || x <= 32), `distractors ≤ 32: ${card.tiles}`);
    assert.ok(card.ways.length >= 2 && card.ways.length <= 3);
    const extra = card.tiles.length - [...new Set(card.ways.flatMap((w) => [w.c, w.i, w.o]))].length;
    assert.ok(extra >= 2 && extra <= 5, `distractors ${card.tiles}`);
    const right = fillings(card.tiles, 3).filter((f) => equals(card, f));
    assert.deepEqual(right.map((f) => f.join()).sort(), card.ways.map((w) => [w.c, w.i, w.o].join()).sort());
    for (const w of card.ways) assert.ok(placeValues(card.tiles, [w.c, w.i, w.o]), 'buildable');
    for (const f of fillings(card.tiles, 3)) {
      const j = judge(card, f, []);
      assert.equal(j.kind, equals(card, f) ? 'new' : 'wrong', f.join());
      clean(j.msg);
    }
  }
});

test('a round: new, new, duplicate, last; the messages count down', () => {
  const card = { ...makeCard(seeded(3), 3) }; // 64, 6
  assert.equal(card.C, 64);
  const v = card.v;
  const a = judge(card, [8, 3, 2], []);
  assert.equal(a.kind, 'new'); assert.match(a.msg, /נשארו עוד 2 דרכים$/);
  const b = judge(card, [4, 2, 3], [2]);
  assert.match(b.msg, /נשארה עוד דרך אחת$/);
  assert.equal(judge(card, [8, 3, 2], [2, 3]).kind, 'dup');
  const c = judge(card, [2, 1, 6], [2, 3]);
  assert.equal(c.kind, 'new'); assert.ok(c.msg.includes(`(2${v})^6`), 'inner exponent 1 is written as the letter alone');
  assert.ok(!c.msg.includes('נשאר'));
  assert.match(judge(card, [4, 3, 2], []).msg, /המקדם יוצא \[\[16\]\] ולא \[\[64\]\]/);
  assert.match(judge(card, [32, 3, 2], []).msg, /מעלים בחזקה, לא כופלים/);
  assert.match(judge(card, [8, 4, 2], []).msg, /כופלים את המעריכים, לא מחברים/);
  lesson(card).forEach(clean);
});

test('deck: no target twice within the 17 cards of a round (500 seeds)', () => {
  for (let s = 1; s <= 500; s++) {
    const d = makeDeck(seeded(s));
    const keys = Array.from({ length: POOL.length }, () => { const c = d(); return `${c.C},${c.E}`; });
    assert.equal(new Set(keys).size, POOL.length);
    const next = d(); assert.notEqual(`${next.C},${next.E}`, keys[keys.length - 1], 'never twice in a row');
  }
});

test('texts are clean', () => {
  for (const x of Object.values(TEXT)) clean(typeof x === 'function' ? `${x(2)} ${x(3)}` : x);
  assert.equal(expr('x', 2, 1, 10), '(2x)^{10}');
});
