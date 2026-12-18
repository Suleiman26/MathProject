/* node --test src/topics/powers-roots/one-or-not.test.mjs
   "אחד או לא אחד?" (qtypes pr-3-5-f): every shown expression is read by an independent exact reader (./pow-eval.mjs)
   at many letter values (no base 0): "= 1" cards are 1 at every value; "≠ 1" cards are not always 1 and equal the
   value the message says. Rounds: five and five, no duplicate, never 4 of the same answer in a row. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ } from './pow-eval.mjs';
import { ONE, NOT, PAIRS, CHOICES, card, draw, deal, wrongText, reveal, TEXT } from './one-or-not.js';
import { longestRun } from './sprint-core.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const VALS = [[2, 3], [5, -7], [-3, 4], [11, 13], [-2, -9]]; // never 0, never v + w = 0
const one = { n: 1n, d: 1n };

function check(c) {
  const env = ([p, q]) => ({ [c.v]: BigInt(p), [c.w]: BigInt(q) });
  const vals = VALS.map((pq) => evaluate(c.key, env(pq)));
  const said = VALS.map((pq) => evaluate(c.val, env(pq)));
  vals.forEach((x, i) => assert.ok(eqQ(x, said[i]), `${c.key} should be ${c.val}`));
  if (c.answer === 0) assert.ok(vals.every((x) => eqQ(x, one)), `${c.key} = 1`);
  else assert.ok(vals.some((x) => !eqQ(x, one)), `${c.key} is not always 1`);
}

test('every template, every number: the answer matches the value; the message says the real value', () => {
  for (const [v, w] of PAIRS) for (const t of [...ONE, ...NOT]) for (let k = 2; k <= 9; k++) for (let a = 2; a <= 7; a++) {
    const c = card(t, v, w, k, a);
    assert.equal(c.answer, NOT.includes(t) ? 1 : 0);
    check(c);
    const m = wrongText(c);
    if (c.answer === 0) assert.ok(m.startsWith('לא: שווה 1, כי'), m);
    else {
      const shown = /[a-z]|^-/.test(c.val) ? `לא: שווה [[${c.val}]], כי` : `לא: שווה ${c.val}, כי`;
      assert.ok(m.startsWith(shown), `${m} / ${shown}`);
    }
    assert.ok(reveal(c).endsWith(`= ${c.val}`));
  }
});

test('with letters greater than 1 (the note), every "not 1" card is never 1: letters 2..6', () => {
  assert.equal(TEXT.note, 'בכל הביטויים כאן האותיות הן מספרים גדולים מ-1');
  for (const [v, w] of PAIRS) for (const t of NOT) for (let k = 2; k <= 9; k++) for (let a = 2; a <= 7; a++) {
    const c = card(t, v, w, k, a);
    for (let p = 2; p <= 6; p++) for (let q = 2; q <= 6; q++) {
      const x = evaluate(c.key, { [v]: BigInt(p), [w]: BigInt(q) });
      assert.ok(!eqQ(x, one), `${c.key} is 1 at ${v}=${p}, ${w}=${q}`);
    }
  }
});

test("the idea's examples", () => {
  const ex = [card('E1', 'x', 'y', 5, 2), card('N1', 'x', 'y', 5, 2), card('E2', 'x', 'y', 5, 6), card('N2', 'x', 'y', 5, 2)];
  assert.deepEqual(ex.map((c) => c.key), ['(5x^2y)^0', '5x^0', 'x^6 ÷ x^6', 'x^0 + y^0']);
  assert.deepEqual(ex.map((c) => CHOICES[c.answer]), ['שווה 1', 'לא שווה 1', 'שווה 1', 'לא שווה 1']);
  assert.deepEqual(ex.map((c) => c.val), ['1', '5', '1', '2']);
  assert.equal(card('N3', 'x', 'y', 5, 2).key, '-5^0');
  assert.equal(card('E4', 'x', 'y', 5, 2).key, '(-5)^0');
});

test('500 rounds: ten cards, five and five, no duplicate, never 4 in a row, all templates show up', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 500; seed++) {
    const round = deal(seeded(seed));
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((c) => c.key)).size, 10, `seed ${seed}`);
    assert.equal(round.filter((c) => c.answer === 0).length, 5);
    assert.ok(longestRun(round) <= 3);
    round.forEach((c) => { seen.add(c.t); check(c); });
  }
  assert.equal(seen.size, ONE.length + NOT.length);
});

test('look rules stay near chance', () => {
  const r = seeded(42); const all = [];
  for (let i = 0; i < 400; i++) all.push(...deal(r));
  const share = (f) => { const hit = all.filter(f); return [hit.filter((c) => c.answer === 0).length / hit.length, hit.length]; };
  const rules = {
    'has ^0': (c) => c.key.includes('^0'),
    'starts with a number': (c) => /^\d/.test(c.key),
    'has + or −': (c) => /[+]|\s-\s/.test(c.key),
    'has · or ÷': (c) => /[·÷]/.test(c.key),
    'a fraction': (c) => c.key.startsWith('{'),
    'ends with )^0': (c) => /\)\^0$/.test(c.key),
  };
  for (const [name, f] of Object.entries(rules)) {
    const [p, n] = share(f);
    assert.ok(n > 100 && p > 0.25 && p < 0.75, `${name}: ${p.toFixed(2)} of ${n}`);
  }
});

test('messages: one line, no full stop after math, no broken text; the note and texts', () => {
  for (const [v, w] of PAIRS) for (const t of [...ONE, ...NOT]) {
    const m = wrongText(card(t, v, w, 7, 3));
    assert.ok(!/undefined|NaN| {2}/.test(m), m);
    assert.ok(!/\]\]\./.test(m) && !/\.$/.test(m), m);
    assert.equal((m.match(/\[\[/g) || []).length, (m.match(/\]\]/g) || []).length);
    assert.ok(m.length < 80, `${m.length}: ${m}`);
  }
  for (const s of Object.values(TEXT)) assert.ok(!/\]\]\./.test(s));
});
