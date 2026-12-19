// node --test src/topics/parabola-practice/types/half-vertex.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, readHalf, check1, check2, msg1, msg2, head, solved1, solved2, subst, TEXT } from './half-vertex.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(2501); return Array.from({ length: N }, (_, i) => make(r, `v${i}`)); })();
const share = (f) => cards.filter(f).length / N;
const near = (v, want, tol = 0.02) => assert.ok(Math.abs(v - want) <= tol, `${v} vs ${want}`);
const y = (it, x) => it.a * x * x + it.b * x + it.c;
const frac = (v) => ((v % 1) + 1) % 1;

test('cards: h = −b/2a, k = y(h) by formula and by brute force (step 0.25); h, k never whole; k ≠ h, k ≠ c; |k| ≤ 20', () => {
  for (const it of cards) {
    assert.equal(it.h, -it.b / (2 * it.a));
    assert.ok(Math.abs(it.k - (it.c - it.b * it.b / (4 * it.a))) < 1e-9);
    let best = null;
    for (let x = -10; x <= 10; x += 0.25) { const v = y(it, x); if (best === null || (it.a > 0 ? v < best.v : v > best.v)) best = { x, v }; }
    assert.ok(Math.abs(best.x - it.h) < 1e-9 && Math.abs(best.v - it.k) < 1e-9);
    assert.ok(!Number.isInteger(it.h) && !Number.isInteger(it.k));
    assert.ok(Math.abs(it.k - it.h) > 1e-9 && it.k !== it.c && Math.abs(it.k) <= 20 && Math.abs(it.c) <= 9);
    assert.deepEqual(check1(it, [String(it.h)]).ok, [true]);
    assert.deepEqual(check2(it, [String(it.k).replace('-', '−')]).ok, [true]);
  }
});

test('reader (Fable MUST 2): fractions and decimals; "1 1/2", "3/0", "3/", "1.5/1", "−¼" rejected (a note)', () => {
  const want = { '3/2': 1.5, '6/4': 1.5, '−3/2': -1.5, '3/-2': -1.5, '1.5': 1.5, '1,5': 1.5, '1.50': 1.5, '.5': 0.5, '+1.5': 1.5, '-0.25': -0.25, '-1/4': -0.25, ' 3 / 2 ': 1.5 };
  for (const [s, v] of Object.entries(want)) assert.equal(readHalf(s), v, s);
  for (const s of ['1 1/2', '3/0', '3/', '1.5/1', '−¼', '1 5', 'x']) assert.equal(readHalf(s), null, s);
  const it = cards[0];
  assert.match(check1(it, ['1 1/2']).note, /כתבו מספר בלבד/);
  assert.deepEqual(check1(it, ['']), { empty: true });
  const f = cards.find((c) => c.h === 1.5);
  assert.deepEqual(check1(f, ['3/2']).ok, [true]);
  assert.deepEqual(check1(f, ['1,5']).ok, [true]);
});

test('shares and shortcuts: a 35/25/20/20; "−b/2, a ignored" 35%; "c − b²/4" 35%; k mod 1 by a; rounding 0%', () => {
  near(share((it) => it.a === 1), 0.35);
  near(share((it) => it.a === -1), 0.25);
  near(share((it) => it.a === 2), 0.2);
  near(share((it) => it.a === -2), 0.2);
  near(share((it) => it.h === -it.b / 2), 0.35);
  near(share((it) => Math.abs(it.k - (it.c - it.b * it.b / 4)) < 1e-9), 0.35);
  for (const it of cards) assert.equal(frac(it.k), it.a === 1 ? 0.75 : it.a === -1 ? 0.25 : 0.5);
  for (const m of [0.25, 0.5, 0.75]) assert.ok(share((it) => frac(it.k) === m) <= 0.45);
  assert.equal(share((it) => Math.round(it.h) === it.h || Math.round(it.k) === it.k), 0);
});

test('step 1 messages: line 1 recomputed and true for every t ≠ h; "כמעט" by the printed values; line 2 by kind', () => {
  for (const it of cards) {
    const { a, b, h } = it;
    for (const t of [-h, 2 * h, -b / 2, h + 0.5, h - 0.5, Math.round(h + 3), 0, h + 0.3]) {
      if (Math.abs(t - h) < 1e-9) continue;
      const ms = msg1(it, t);
      const g = /^אם הקודקוד ב-\[\[x = (-?[\d.]+)\]\], אז ב-\[\[x = (-?[\d.]+)\]\] וב-\[\[x = (-?[\d.]+)\]\] יש אותו ערך\. אבל שם \[\[(-?[\d.]+)\]\] ו-\[\[(-?[\d.]+)\]\]$/.exec(ms[0]);
      assert.ok(g, ms[0]);
      assert.ok(Math.abs(Number(g[4]) - y(it, t - 1)) < 1e-3 && Math.abs(Number(g[5]) - y(it, t + 1)) < 1e-3);
      assert.notEqual(g[4], g[5]);
      if (Math.abs(t + h) < 1e-9) assert.match(ms[1], /למינוס/);
      else if (Math.abs(t - 2 * h) < 1e-9) assert.match(ms[1], /במכנה/);
      else if (Math.abs(a) !== 1 && Math.abs(t + b / 2) < 1e-9) assert.match(ms[1], /גם \[\[a\]\]/);
      else if (Number.isInteger(t) && Math.abs(Math.abs(t - h) - 0.5) < 1e-9) assert.match(ms[1], /לא חייב להיות מספר שלם/);
      else assert.equal(ms.length, 1, ms.join(' | '));
      assert.ok(elCount(ms.join(' '), 2) <= 40, ms.join(' '));
    }
    assert.deepEqual(msg1(it, it.h + 0.00001), ['כמעט: כתבו את המספר המדויק']);
  }
});

test('step 2 messages: every slip value ≠ k; first that fits; else-line substitution evaluates to k; ≤ 40 elements', () => {
  let longest = 0;
  for (const it of cards) {
    const { a, b, c, h, k } = it;
    const slips = [y(it, h - 0.5), -a * h * h + b * h + c, 2 * a * h + b * h + c, ...(Math.abs(a) === 2 ? [h * h + b * h + c] : []), c, h];
    for (const t of slips) assert.ok(Math.abs(t - k) > 1e-9, `${t} vs ${k}`);
    for (const t of [...slips, k + 7, -k]) {
      const m = msg2(it, t);
      if (!m.startsWith('[[') && m.includes('הציבו [[x =')) {
        const e = /: \[\[(.*)\]\]$/.exec(m);
        if (e) assert.ok(Math.abs(Function(`return ${e[1].replace(/·/g, '*').replace(/\^/g, '**')};`)() - k) < 1e-9, m);
      }
      assert.ok(!m.includes(`[[${k}]]`) && !m.includes(`= ${k}`), m);
      longest = Math.max(longest, elCount(m, 1));
    }
    assert.match(msg2(it, y(it, h + 0.5)), /המדויק/);
    if (h < 0) assert.match(msg2(it, -a * h * h + b * h + c), /מספר חיובי/);
    assert.ok(subst(it, h).startsWith(`${a}·`));
  }
  assert.ok(longest <= 40, String(longest));
});

test('texts: no ">", no "^" outside math, no full stop right after math; fixed card x^2 − 3x + 2 → (1.5, −0.25)', () => {
  for (const it of cards.slice(0, 500)) {
    for (const t of [head(it), solved1(it), solved2(it), TEXT.lesson, TEXT.ask1, TEXT.ask2]) {
      assert.ok(!/[>≥]/.test(t) && !/\]\]\./.test(t) && !t.includes('+ -') && !t.replace(/\[\[.*?\]\]/g, '').includes('^'), t);
    }
  }
  const f = Array.from({ length: 8 }, ((d) => () => d())(makeDeck(rng(8)))).find((c) => c.key.startsWith('fixed'));
  assert.equal(head(f), 'מצאו את הקודקוד של הפרבולה [[y = x^2 - 3x + 2]]');
  assert.equal(solved2(f), 'הקודקוד: [[(1.5, -0.25)]]');
  assert.equal(msg2(f, 3), 'הציבו [[x = 1.5]] במשוואה: [[1·1.5^2 - 3·1.5 + 2]]');
});
