/* node --test src/topics/powers-roots/into-root.test.mjs
   "מכניסים לשורש" (qtypes pr-4-2-g): every chain exact by squares; every message's claim true. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { items, solvedLine, lesson, check, makeDeck, TEXT } from './into-root.js';
import { chainTrue, textOk, seeded } from './root-eval.mjs';

const isFree = (r) => { for (let k = 2; k * k <= r; k++) if (r % (k * k) === 0) return false; return true; };

test('every item: a√b = √(a²b), chain and lesson true, answer accepted', () => {
  const all = items();
  assert.ok(all.length >= 30, `${all.length}`);
  for (const it of all) {
    assert.ok(isFree(it.b) && it.a >= 2 && it.N <= 300);
    assert.ok(chainTrue(`${it.a}√${it.b} = √${it.N}`));
    assert.ok(chainTrue(solvedLine(it)), solvedLine(it));
    textOk(assert, lesson(it));
    assert.ok(check(it, [String(it.N)]).ok);
  }
});

test('every wrong v 0–400: a true message, the special ones only when they apply', () => {
  for (const it of items()) for (let v = 0; v <= 400; v++) {
    if (v === it.N) continue;
    const res = check(it, [String(v)], v % 2);
    assert.ok(res.msg, `${v}`);
    textOk(assert, res.msg);
    const { a, b, s, N } = it;
    if (res.msg.startsWith('כפלתם')) assert.equal(v, a * b);
    else if (res.msg.startsWith('בתוך השורש כופלים')) assert.ok(v === a + b || v === s + b);
    else if (res.msg.startsWith('שכחתם')) assert.equal(v, s);
    else {
      assert.ok(v !== a * b && v !== a + b && v !== s + b && v !== s);
      assert.ok(res.msg.includes(v < N ? 'קטן מ-' : 'גדול מ-'), res.msg);
    }
    if (v % 2) assert.ok(res.msg.includes('בדקו:'));
  }
  const it = items()[0];
  assert.ok(check(it, ['']).empty);
  assert.equal(check(it, ['4.5']).note, TEXT.int);
  assert.equal(check(it, ['-45']).note, TEXT.pos);
});

test('deck: no item twice within 10, every item reachable', () => {
  const d = makeDeck(seeded(11));
  const seen = [];
  const hit = new Set();
  for (let i = 0; i < 3000; i++) {
    const c = d();
    const id = `${c.it.a}|${c.it.b}`;
    assert.ok(!seen.slice(-10).includes(id), id);
    seen.push(id); hit.add(id);
    assert.equal(c.steps[0].row[1].t, 'root');
  }
  assert.equal(hit.size, items().length);
});

test('review fix: typing a² (forgot b) is "forgot b" even when a + b = a² (3√6 typed 9)', () => {
  for (const it of items()) if (it.a * it.b !== it.s) assert.match(check(it, [String(it.s)]).msg, /שכחתם את/);
});
