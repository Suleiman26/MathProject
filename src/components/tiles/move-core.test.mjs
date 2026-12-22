import test from 'node:test';
import assert from 'node:assert/strict';
import { movesOf, tapsOf, endOf, tryKey, joined, piecesOf } from './move-core.js';
import { walk, blindRun } from './move-testkit.mjs';
import { rng } from './tile-step-testkit.mjs';

const p = (id, extra) => ({ id, math: id, say: id, tap: true, ...extra });
// take away 2 or 3 until 0 or 1 is left; ends alone
const one = {
  start: (it) => ({ n: it.n }), view: (s) => ({ lead: '9', line: [{ id: 'n', math: String(s.n) }], tray: [p('2'), p('3')] }),
  move: (s, [id]) => (s.n >= +id ? { state: { n: s.n - id } } : { err: `אי אפשר להוריד [[${id}]] כאן` }),
  done: (s) => s.n < 2, fin: () => 'end',
};
const two = {
  picks: 2, start: (it) => ({ a: it.a }), view: (s) => ({ line: [{ id: 'r', root: joined(s.a.map((v, i) => p(`f${i}`, { math: String(v) }))) }] }),
  move: (s, ids) => { const [i, j] = ids.map((x) => +x.slice(1)); return s.a[i] === s.a[j] ? { state: { a: s.a.filter((_, k) => k !== i && k !== j) } } : { err: 'שונים' }; },
  done: (s) => new Set(s.a).size === s.a.length, early: () => 'נשאר עוד זוג', fin: (s) => s.a,
};
test('taps and moves: single taps, pairs once, signs are not pressed', () => {
  assert.deepEqual(movesOf(one, { n: 5 }, {}), [['2'], ['3']]);
  assert.deepEqual(tapsOf(two.view({ a: [2, 2, 3] })), ['f0', 'f1', 'f2']);
  assert.deepEqual(movesOf(two, { a: [2, 2, 3] }, {}), [['f0', 'f1'], ['f0', 'f2'], ['f1', 'f2']]);
  assert.equal(piecesOf(two.view({ a: [2, 2, 3] })).filter((x) => x.look === 'op').length, 2);
});
test('endOf reaches the end; the walk accepts both kinds of step', () => {
  assert.deepEqual(endOf(two, { a: [2, 2, 3, 3, 5] }, {}), { a: [5] });
  assert.equal(walk(one, { n: 9 }).end, 'end');
  assert.deepEqual(walk(two, { a: [2, 3, 2, 3, 5] }).end, [5]);
});
test('the walk catches a wrong end, a wrong finish and a move that changes the old state', () => {
  assert.throws(() => walk({ ...one, fin: (s) => s.n }, { n: 9 }), /different ends/);
  assert.throws(() => walk({ ...two, done: (s) => s.a.length < 4 }, { a: [2, 2, 3, 3, 5] }), /right moves/);
  assert.throws(() => walk({ ...one, move: (s, [id]) => { s.n -= id; return { state: s }; } }, { n: 9 }), /old state|right moves/);
});
test('the same wrong move is one try; blind students make mistakes', () => {
  assert.equal(tryKey({ n: 1 }, 'a'), tryKey({ n: 1 }, 'a')); assert.notEqual(tryKey({ n: 1 }, 'a'), tryKey({ n: 2 }, 'a'));
  const r = rng(4); let n = 0; for (let i = 0; i < 200; i++) n += blindRun(two, { a: [2, 2, 3, 3, 5] }, r);
  assert.ok(n > 200);
});
