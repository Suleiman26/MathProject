/* node --test src/topics/powers-roots/coef-roots.test.mjs
   "מקדמים וריבוע" (qtypes pr-4-3-b): every chain exact by squares; every message's claim true; shares. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, items, question, solvedLine, lesson, check, makeDeck, TEXT } from './coef-roots.js';
import { chainTrue, textOk, seeded } from './root-eval.mjs';

test('every item: the question equals the whole-number answer; chain and lesson true; answer accepted', () => {
  for (const kind of KINDS) for (const it of items(kind)) {
    assert.ok(chainTrue(`${question(it)} = ${it.N}`), question(it));
    assert.ok(chainTrue(solvedLine(it)), solvedLine(it));
    textOk(assert, lesson(it));
    assert.ok(check(it, [String(it.N)]).ok);
    if (kind === 'PAIR') assert.ok(it.b !== it.d && it.s * it.s === it.b * it.d);
  }
});

test('every wrong v 0–1000: a true message; the special ones only when they apply', () => {
  for (const kind of KINDS) for (const it of items(kind)) for (let v = 0; v <= 1000; v += (v < 200 ? 1 : 7)) {
    if (v === it.N) continue;
    const res = check(it, [String(v)], v % 2);
    assert.ok(res.msg, `${kind} ${v}`);
    textOk(assert, res.msg);
    const { a, b, c } = it;
    if (res.msg.startsWith('העליתם')) assert.equal(v, a * b);
    if (res.msg.startsWith('שכחתם')) assert.equal(v, a * c);
    if (/^\[\[\(√\d+\)\^2/.test(res.msg)) assert.equal(v, a * a * b * b);
  }
  const it = items('SQ')[0];
  assert.ok(check(it, ['']).empty);
  assert.equal(check(it, ['1.5']).note, TEXT.int);
});

test('deck: kinds one third each (±3%), no item twice within 10 of its kind', () => {
  const d = makeDeck(seeded(5));
  const n = { SQ: 0, SAME: 0, PAIR: 0 };
  const seen = { SQ: [], SAME: [], PAIR: [] };
  const N = 3000;
  for (let i = 0; i < N; i++) {
    const { it } = d();
    n[it.kind]++;
    const id = question(it);
    assert.ok(!seen[it.kind].slice(-10).includes(id));
    seen[it.kind].push(id);
  }
  for (const k of KINDS) assert.ok(Math.abs(n[k] / N - 1 / 3) < 0.03, `${k} ${n[k]}`);
});

test('review fix: an unknown wrong product shows the split from the card on the first try', () => {
  for (const it of items('PAIR').concat(items('SAME'))) {
    const m = check(it, ['1'], 0).msg; assert.ok(m.includes(`${it.a}√${it.b}`) && m.includes('√'), m); textOk(assert, m);
    assert.ok(!m.includes(`= ${it.N}`), m);
  }
});
