// node --test src/topics/parabola-practice/types/find-bc.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, head, msg1, msg2, check1, check2, solved1, solved2, TEXT } from './find-bc.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(33); return Array.from({ length: N }, (_, i) => make(r, `c${i}`)); })();
const f = (it, x, b = it.b) => it.a * x * x + b * x + it.c;
const rate = (g) => cards.filter(g).length / N;

test('cards: both points on the curve, y1 ≠ c, ranges; the y-axis point first on about half', () => {
  for (const it of cards) {
    assert.equal(f(it, 0), it.c); assert.equal(f(it, it.x1), it.y1);
    assert.notEqual(it.y1, it.c); assert.ok(Math.abs(it.y1) <= 30);
    assert.ok([1, -1, 2, -2].includes(it.a) && it.b && Math.abs(it.b) <= 6 && it.c && Math.abs(it.c) <= 9 && [1, 2, 3].includes(Math.abs(it.x1)));
    assert.ok(it.chips.includes(`(0, ${it.c})`) && it.chips.includes(`(${it.x1}, ${it.y1})`));
  }
  const first = rate((it) => it.axisFirst), a1 = rate((it) => it.a === 1);
  assert.ok(Math.abs(first - 0.5) < 0.03 && Math.abs(a1 - 0.5) < 0.03);
});

test('the fixed card: y = x^2 + bx + c through (0, −4) and (1, 0): c = −4, b = 3', () => {
  const it = FIXED[0]('t');
  assert.equal(head(it), 'הפרבולה [[y = x^2 + bx + c]] עוברת דרך שתי הנקודות:');
  assert.deepEqual(it.chips, ['(0, -4)', '(1, 0)']);
  assert.deepEqual(check1(it, ['−4']).ok, [true]); assert.deepEqual(check2(it, ['3']).ok, [true]);
  // typed 0 is both y1 and "0": the y1 line wins (Fable MUST 1)
  assert.match(msg1(it, 0)[1], /לא על ציר/);
  for (let s = 1; s <= 30; s++) { const d = makeDeck(rng(s)); assert.equal(Array.from({ length: 8 }, () => d()).filter((x) => x.key.startsWith('fixed')).length, 1); }
});

test('step 1 messages: true, never hand c over (no c, no (0, c)); ≤ 40 elements', () => {
  for (const it of cards) for (const t of [it.y1, 0, -it.c, it.c + 1, it.x1, 2.5]) {
    if (t === it.c) continue;
    const m = msg1(it, t);
    assert.ok(m[0].includes(`(0, ${Math.round(t * 1000) / 1000})`) && /וזו לא אחת משתי הנקודות/.test(m[0]));
    const all = m.join(' ');
    assert.ok(!all.includes(`(0, ${it.c})`) && !new RegExp(`\\[\\[${it.c}\\]\\]`).test(all) && !all.includes(`c = ${it.c}]`), all);
    if (t === it.y1) assert.match(m[1], /לא על ציר/);
    else if (t === 0) assert.match(m[1], /שיעור ה-/);
    else assert.equal(m.length, 1);
    for (const ln of m) { assert.ok(elCount(ln, 1) + 1 <= 40, ln); assert.ok(!/\]\]\./.test(ln)); }
  }
});

test('step 2 messages: the sum recomputed; "forgot a·x^2"; the sign line only when x1 < 0 (Fable MUST 2); ≤ 40 elements', () => {
  let longest = 0;
  for (const it of cards) for (const t of [(it.y1 - it.c) / it.x1, -it.b, it.y1 - it.c, it.b + 1, 0.5]) {
    if (t === it.b) continue;
    const m = msg2(it, t);
    const g = m[0].match(/= (-?[\d.]+)\]\], ולא \[\[(-?\d+)\]\]$/);
    assert.ok(g, m[0]);
    assert.equal(Number(g[1]), Math.round(f(it, it.x1, t) * 1000) / 1000);
    assert.equal(Number(g[2]), it.y1);
    const expr = m[0].match(/: \[\[(.+) = -?[\d.]+\]\]/)[1].replace(/·/g, '*').replace(/\^2/g, '**2');
    assert.ok(Math.abs(Function(`return ${expr}`)() - f(it, it.x1, t)) < 1e-9, expr);
    if (t === (it.y1 - it.c) / it.x1) assert.match(m[1], /מקבל ערך/);
    else if (t === -it.b && it.x1 < 0) assert.match(m[1], /לסימן/);
    else assert.equal(m.length, 1, m.join('|'));
    if (it.x1 > 0) assert.ok(!m.join('').includes('לסימן'));
    for (const ln of m) { const n = elCount(ln, 1) + 1; longest = Math.max(longest, n); assert.ok(n <= 40, ln); assert.ok(!/\]\]\./.test(ln)); }
  }
  for (const it of cards.slice(0, 50)) assert.ok(!/\]\]\./.test(solved1(it) + solved2(it) + head(it)));
  assert.ok(!/\]\]\./.test(TEXT.lesson));
  console.log(`pp-7-1-b: longest step-2 message ${longest} elements`);
});

test('shortcuts (5000 cards; numbers in the report)', () => {
  const firstChip = rate((it) => Number(it.chips[0].match(/, (-?\d+)\)/)[1]) === it.c);
  const diff = rate((it) => it.y1 - it.c === it.b);
  const diffA = rate((it) => it.y1 - it.c - it.a === it.b);
  const perX = rate((it) => (it.y1 - it.c) / it.x1 === it.b);
  console.log(`pp-7-1-b: c = y of the first chip ${firstChip.toFixed(3)}, b = y1 − c ${diff.toFixed(3)}, b = y1 − c − a ${diffA.toFixed(3)}, b = (y1 − c)/x1 ${perX.toFixed(3)}`);
  assert.ok(Math.abs(firstChip - 0.5) < 0.03);
  assert.ok(diff <= 0.1 && diffA <= 0.2);
  assert.equal(perX, 0);
});
