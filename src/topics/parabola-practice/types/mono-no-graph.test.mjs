// node --test src/topics/parabola-practice/types/mono-no-graph.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { make, makeDeck, FIXED, head, wrong2, why2, rangeMsg, solved, TEXT } from './mono-no-graph.js';
import { rng, elCount } from './pp-kit.js';

/* his monoSide / monoRow / monoCheck, read from ../extras.jsx as they are (the file has JSX, so node cannot import it) */
const SRC = readFileSync(new URL('../extras.jsx', import.meta.url), 'utf8');
const fn = (name) => { const i = SRC.indexOf(`export function ${name}(`); assert.ok(i >= 0, name); const j = SRC.indexOf('\n}\n', i); return SRC.slice(i + 7, j + 2); };
const isNumSrc = SRC.match(/const isNum = .*\n/)[0];
// eslint-disable-next-line no-new-func
const { monoRow, monoCheck } = new Function(`${fn('monoSide')}\n${isNumSrc}${fn('monoRow')}\n${fn('monoCheck')}\nreturn { monoRow, monoCheck };`)();

const N = 5000;
const cards = (() => { const r = rng(23); return Array.from({ length: N }, (_, i) => make(r, `n${i}`)); })();
const y = (it, x) => it.a * x * x + it.b * x + it.c;
const row = (l, r) => ({ l, r });
const ok = (it) => (it.up ? [row(String(it.h), 'x'), row('x', String(it.h))] : [row('x', String(it.h)), row(String(it.h), 'x')]);

test('cards: ranges, c = 0 on about 20% (drawn without "+ 0"), ∪ / ∩ 50 / 50', () => {
  for (const it of cards) {
    assert.ok([1, -1, 2, -2].includes(it.a) && Math.abs(it.h) >= 1 && Math.abs(it.h) <= 5 && Math.abs(it.c) <= 9);
    assert.equal(-it.b / (2 * it.a), it.h);
    if (it.c === 0) assert.ok(!/\+ 0|- 0\]/.test(head(it)) && !/ 0\]\]$/.test(head(it)), head(it));
  }
  const c0 = cards.filter((it) => it.c === 0).length / N, up = cards.filter((it) => it.up).length / N;
  console.log(`pp-9-1-a: c = 0 ${c0.toFixed(3)}, ∪ ${up.toFixed(3)} (= the share where "rising is always h < x" wins)`);
  assert.ok(Math.abs(c0 - 0.2) < 0.02 && Math.abs(up - 0.5) < 0.02);
});

test('the fixed card y = −x^2 + 4x (h = 2, ∩): rises x < 2, falls 2 < x; dealt within the first 8', () => {
  const f = FIXED[0]('t');
  assert.equal(head(f), 'בלי גרף: [[y = -x^2 + 4x]]');
  assert.equal(solved(f), 'עולה כאשר [[x < 2]], ויורדת כאשר [[2 < x]]');
  const [R, F] = ok(f);
  assert.equal(monoCheck(f.a, f.h, R, F).code, 'ok');
  for (let s = 1; s <= 30; s++) { const d = makeDeck(rng(s)); assert.equal(Array.from({ length: 8 }, () => d()).filter((it) => it.key.startsWith('fixed')).length, 1); }
});

test('his monoCheck codes for typed pairs (right, swapped, same side, wrong number, x twice, 2.0, −2, 4/2, X)', () => {
  for (const it of cards.slice(0, 800)) {
    const [R, F] = ok(it);
    const h = String(it.h);
    assert.equal(monoCheck(it.a, it.h, R, F).code, 'ok');
    assert.equal(monoCheck(it.a, it.h, F, R).code, 'dir');                         // swapped
    assert.equal(monoCheck(it.a, it.h, R, R).code, 'dir');                         // both rows the same side
    assert.equal(monoCheck(it.a, it.h, row(R.l === 'x' ? 'x' : String(it.h + 1), R.r === 'x' ? 'x' : String(it.h + 1)), F).code, 'num');
    assert.equal(monoCheck(it.a, it.h, row('x', 'x'), F).code, 'form');
    assert.equal(monoCheck(it.a, it.h, row('', ''), F).code, 'empty');
    const alt = (v) => [row(R.l === 'x' ? 'x' : v, R.r === 'x' ? 'x' : v), row(F.l === 'x' ? 'x' : v, F.r === 'x' ? 'x' : v)];
    assert.equal(monoCheck(it.a, it.h, ...alt(`${h}.0`)).code, 'ok');
    assert.equal(monoCheck(it.a, it.h, ...alt(`${2 * it.h}/2`)).code, 'ok');
    assert.equal(monoCheck(it.a, it.h, ...alt(h.replace('-', '−'))).code, 'ok');
    assert.equal(monoCheck(it.a, it.h, row(R.l === 'x' ? 'X' : h, R.r === 'x' ? 'X' : h), F).code, 'ok');
    if (it.h > 0) assert.equal(monoCheck(it.a, it.h, ...alt(`-${h}`)).code, 'num');
  }
});

test('messages: dir values are the real y and really go the stated way; the row as read; ≤ 40 elements; no answer in num', () => {
  for (const it of cards.slice(0, 2000)) {
    const [R, F] = ok(it);
    const variants = [[F, R], [R, R], [F, F], [row(R.l === 'x' ? 'x' : `${it.h}.004`, R.r === 'x' ? 'x' : `${it.h}.004`), R]];
    for (const [a, b] of variants) {
      const res = monoCheck(it.a, it.h, a, b);
      if (res.code !== 'dir') continue;
      const m = rangeMsg(it, res, monoRow(a), monoRow(b));
      assert.equal(m.kind, 'err');
      const ln = m.lines[0];
      const g = ln.match(/היא (עולה|יורדת) כאשר \[\[(.+?)\]\], אבל מ-\[\[x = (-?\d+)\]\] ל-\[\[x = (-?\d+)\]\] הערך (עולה|יורד) מ-\[\[(-?\d+)\]\] ל-\[\[(-?\d+)\]\]$/);
      assert.ok(g, ln);
      const [, claim, rowTxt, p, q, went, y1, y2] = g;
      assert.equal(Number(y1), y(it, Number(p))); assert.equal(Number(y2), y(it, Number(q)));
      assert.ok(Number(p) < Number(q));
      assert.equal(went === 'עולה', Number(y2) > Number(y1));
      assert.notEqual(claim === 'עולה', went === 'עולה', 'the claim fails');
      const wrongRow = !res.rise ? monoRow(a) : monoRow(b);
      assert.ok(rowTxt.includes(String(Math.round(wrongRow.n * 1000) / 1000)), rowTxt);
      // both points on the side the row names
      if (wrongRow.dir === 'gt') assert.ok(Number(p) > it.h); else assert.ok(Number(q) < it.h);
      assert.ok(elCount(ln, 1) + 1 <= 40, ln);
    }
    const nm = rangeMsg(it, { code: 'num', rise: false, fall: true }, null, null);
    assert.ok(nm.lines[0].includes(`x = ${it.h}`));
    for (const code of ['empty', 'form']) assert.equal(rangeMsg(it, { code }, null, null).kind, 'warn');
    assert.ok(wrong2(it).includes(it.a < 0 ? 'שלילי' : 'חיובי'));
    assert.ok(why2(it).includes(it.a < 0 ? '[[a < 0]]' : '[[0 < a]]'));
    for (const s of [head(it), wrong2(it), why2(it), solved(it), TEXT.lesson]) { assert.ok(!/\]\]\./.test(s)); assert.ok(!/>/.test(s)); }
  }
});
