// node --test src/topics/parabola-practice/types/high-point.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, yOf, check1, check2, msg2, distLine, heightLine, head, ask1, ask2, solved1, solved2, title, SLIPS, TEXT, WORDS } from './high-point.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(2307); return Array.from({ length: N }, (_, i) => make(r, `h${i}`)); })();
const share = (f) => cards.filter(f).length / N;
const near = (v, want, tol = 0.02) => assert.ok(Math.abs(v - want) <= tol, `${v} vs ${want}`);

test('cards: y(0) = 0; (p, k) is the maximum (x step 0.01); heights ≤ 16 (tunnel) / 18 (fountain); d rules of the review', () => {
  for (const it of cards) {
    const { a, p, k, d, story } = it;
    assert.equal(yOf(it, 0), 0);
    for (let x = 0; x <= 2 * p + 1e-9; x += 0.01) assert.ok(yOf(it, x) <= k + 1e-9);
    assert.ok(k <= (story === 'tunnel' ? 16 : 18) && p <= 4);
    assert.ok(d >= 1 && d <= 2 * p - 1 && d !== p);
    if (a === -1) assert.notEqual(d, 2 * p - 1, 'MUST 1: height = distance');
    if (p >= 3) assert.notEqual(d, p + 1, 'MUST 2: forgot the square right by luck');
    if (p === 4) assert.notEqual(d, 2, 'SHOULD: d = p / 2');
    const y = yOf(it, d);
    assert.ok(![0, p, k, d, 1].includes(y), `${a} ${p} ${d} → ${y}`);
    assert.deepEqual(check1(it, [String(p), String(k)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(y)]).ok, [true]);
  }
});

test('shares: stories 50 / 50, a = −1 60%, d = 1 ≤ 55%, |d − p| ≥ 2 on about 2/3 of p ≥ 3 cards; k − y(d) ≥ 4 values, none above 40%', () => {
  near(share((it) => it.story === 'tunnel'), 0.5);
  near(share((it) => it.a === -1), 0.6);
  const d1 = share((it) => it.d === 1);
  assert.ok(d1 <= 0.55, String(d1));
  const big = cards.filter((it) => it.p >= 3);
  near(big.filter((it) => Math.abs(it.d - it.p) >= 2).length / big.length, 2 / 3, 0.03);
  const gaps = {};
  for (const it of cards) { const g = it.k - yOf(it, it.d); gaps[g] = (gaps[g] || 0) + 1; }
  assert.ok(Object.keys(gaps).length >= 4, JSON.stringify(gaps));
  assert.ok(Math.max(...Object.values(gaps)) / N <= 0.4, JSON.stringify(gaps));
  assert.ok(share((it) => it.k - 1 === yOf(it, it.d)) <= 0.3);
  // "first number = height" never on a = −2 cards; slips right by luck only on p = 2 arches (reported)
  for (const it of cards.filter((c) => c.a === -2)) assert.notEqual(it.a, it.k);
  const lucky = cards.filter((it) => Object.values(SLIPS).some((f) => f(it) !== null && f(it) === yOf(it, it.d) && f !== SLIPS.top));
  assert.ok(lucky.every((it) => it.p === 2), 'a lucky slip only on p = 2 arches');
  console.log(`  d = 1: ${(d1 * 100).toFixed(1)}%, k − y(d): ${JSON.stringify(gaps)}, a slip right by luck: ${(lucky.length / N * 100).toFixed(1)}% (all p = 2)`);
});

test('step 1 messages: one line per wrong box; never print p or k unless the student typed it', () => {
  for (const it of cards) {
    const { p, k, a } = it;
    for (const t of [-1, 0, 1, p - 1, 2 * p, 2 * p + 3, k, -a, 2.5]) {
      if (t === p) continue;
      const m = distLine(it, t);
      if (t < 0) assert.match(m, /שלילי/);
      else if (t === 2 * p) assert.ok(m.includes(`[[${t}]] מטרים הגובה [[0]]`) && yOf(it, t) === 0);
      else if (t > 2 * p) assert.ok(yOf(it, t) < 0 && m.includes(WORDS[it.story].after));
      else assert.ok(m.includes(`[[${a === -1 ? '-' : '-2'}(x - ${p})^2]] הוא [[0]] או שלילי`));
      assert.ok(!m.includes(`[[${p}]]`) && !m.includes(`[[${k}]]`) || t === k, m);
    }
    for (const t of [p, -2, k + 1, k + 7, 0, k - 1, -a, 1]) {
      if (t === k) continue;
      const m = heightLine(it, t);
      if (t === p) assert.match(m, /הוא מרחק, לא גובה/);
      else if (a === -2 && t === -2) assert.match(m, /שלפני הסוגריים/);
      else if (t > k) assert.ok(m.includes(`[[${t}]] מטרים`));
      else assert.match(m, /מה נשאר/);
      if (t !== p) assert.ok(!m.includes(`[[${p}]]`) && !m.includes(`[[${k}]]`), m);
    }
    const both = check1(it, [String(k), String(p)]);
    assert.deepEqual(both.ok, [false, false]);
    assert.equal(both.msgs.length, 2);
    assert.ok(elCount(both.msgs.join(' '), 2) <= 40);
  }
});

test('step 2 messages: every named slip ≠ y(d) off the p = 2 arches; first that fits; ≤ 40 elements', () => {
  for (const it of cards) {
    const y = yOf(it, it.d);
    for (const [name, f] of Object.entries(SLIPS)) {
      const t = f(it);
      if (t === null || t === y) continue;
      const r = check2(it, [String(t)]);
      assert.deepEqual(r.ok, [false]);
      const m = r.msgs[0];
      if (name === 'top') assert.ok(m.includes('הגובה הכי גדול') || t !== it.k);
      assert.ok(elCount(m, 1) <= 40, m);
      assert.ok(!m.includes(`= ${y}]]`), m);
    }
    assert.equal(msg2(it, y + 100), `הציבו [[x = ${it.d}]] בנוסחה`);
    if (it.p >= 3) for (const f of Object.values(SLIPS)) if (f(it) !== null && f !== SLIPS.top) assert.notEqual(f(it), y);
  }
});

test('texts: "מטר אחד" for d = 1, never "[[1]] מטרים"; no "קודקוד", ">", "^" outside math, full stop after math; fixed card', () => {
  for (const it of cards) {
    const all = [title(it), head(it), ask1(it), ask2(it), solved1(it), solved2(it), TEXT.lesson, TEXT.label1, TEXT.label2,
      msg2(it, it.k), msg2(it, -50), distLine(it, 2 * it.p), heightLine(it, it.k + 2)];
    for (const t of all) {
      assert.ok(!t.includes('קודקוד') && !t.includes('[[1]] מטרים') && !/[>≥]/.test(t) && !/\]\]\./.test(t) && !t.includes('+ -'), t);
      assert.ok(!t.replace(/\[\[.*?\]\]/g, '').includes('^'), t);
      assert.ok(elCount(t, 1) <= 40, t);
    }
    if (it.d === 1) assert.ok(ask2(it).includes('מטר אחד') && solved2(it).startsWith('במרחק מטר אחד:'));
    assert.ok(Math.abs(Number(/= (-?\d+)\]\] מטרים$/.exec(solved2(it))[1]) - yOf(it, it.d)) < 1e-9);
  }
  const f = Array.from({ length: 8 }, ((d) => () => d())(makeDeck(rng(4)))).find((c) => c.key.startsWith('fixed'));
  assert.equal(head(f), 'גובה התקרה של מנהרה, במטרים, במרחק [[x]] מטרים מהקיר השמאלי: [[y = -(x - 3)^2 + 9]]');
  assert.equal(ask2(f), 'מה גובה התקרה במרחק מטר אחד מהקיר?');
  assert.equal(solved1(f), 'הכי גבוה במרחק [[3]] מטרים, בגובה [[9]] מטרים');
  assert.equal(solved2(f), 'במרחק מטר אחד: [[-(1 - 3)^2 + 9 = 5]] מטרים');
});
