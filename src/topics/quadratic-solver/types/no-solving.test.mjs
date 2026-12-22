/* qtypes qs-3-1-e: node --test src/topics/quadratic-solver/types/no-solving.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDeck, spec, why, FIRST, BOXES, TEXT } from './no-solving.js';
import { seeded } from './qs-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';
import { sidesAt, isRoot, pieces, splitsOf } from '../../equations-advanced/match-testkit.mjs';

/** x^2 = n, read from the shown sides: d(x) = left - right = p·x^2 + q */
function nOf(t) { const d = (x) => { const [l, r] = sidesAt(t, x); return l - r; }, q = d(0), p = d(1) - q; assert.ok(p !== 0 && Math.abs(d(2) - 4 * p - q) < 1e-9 && d(-3) === d(3), t); return -q / p + 0; }
const idOf = (n) => (n > 0 ? 'two' : n === 0 ? 'one' : 'none');
const right = (t) => Number(t.split(' = ')[1]);

test('4000 rounds: boxes by value, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf: (t) => idOf(nOf(t)), n: 4000, max: 0.62,
    rules: {
      'the number on the right': (t) => idOf(right(t)),
      'a plus → none, a minus → two': (t) => (/\+/.test(t) ? 'none' : /-/.test(t) ? 'two' : null),
      'a minus → none, else two': (t) => (/-/.test(t) ? 'none' : 'two'),
      '= 0 → one': (t) => (/= 0$/.test(t) ? 'one' : null),
      'a square number is seen → two': (t) => (t.match(/(?<!\^)\d+/g).some((v) => +v && Number.isInteger(Math.sqrt(+v))) ? 'two' : 'none'),
      'always two': () => 'two',
    },
  });
  assert.ok(out.empty > 0.1 && out.empty < 0.4, 'the hint says a box may stay empty');
  // "the two numbers are the same → one" is the maths itself (x^2 + 7 = 7)
});
test('messages and notes are true, and never say how many', () => {
  const deal = makeDeck(seeded(3)), seen = new Set();
  for (let i = 0; i < 2500; i++) for (const c of deal().cards) {
    const n = nOf(c.math), w = why(c), p = pieces(w); seen.add(`${c.form}-${c.box}`);
    if (/אחרי שמבודדים/.test(w)) { assert.equal(p[0], `x^2 = ${n}`); assert.notEqual(c.math, p[0]); } else assert.match(c.math, /^x\^2 = -?\d+$/);
    if (n >= 0) assert.equal(p.at(-1), String(n), w);
    assert.equal(/שלילי\?$/.test(w), n < 0);
    assert.doesNotMatch(w, /שני|אחד|אין/);
    const q = pieces(c.note);
    if (/וגם/.test(c.note)) { assert.ok(isRoot(c.math, +q[0]) && isRoot(c.math, +q[1]) && +q[0] === -q[1]); } else if (q.length && /^x\^2/.test(q[0])) assert.equal(nOf(q[0]), n); else assert.equal(idOf(n), q.length ? 'one' : 'none');
  }
  assert.ok(seen.size >= 16, [...seen].join());
});
test('the rounds: his six first, words, the list entry', () => {
  console.log(JSON.stringify(splitsOf(makeDeck(seeded(5)), spec, 4000)));
  assert.deepEqual(FIRST[0].cards.map((c) => c.math), ['x^2 = 9', '3x^2 = 0', 'x^2 = -4', '2x^2 - 8 = 0', 'x^2 + 1 = 0', 'x^2 = 0']);
  [TEXT.ask, TEXT.lesson, TEXT.hint].forEach((t) => lint(t)); assert.equal(BOXES.length, 3);
  assert.match(readFileSync(new URL('../more.jsx', import.meta.url), 'utf8'), /id: 'qs-3-1-e'.*import\('\.\/types\/NoSolving'\)/);
});
