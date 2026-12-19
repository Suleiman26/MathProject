// node --test src/topics/parabola-practice/types/open-brackets.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check1, check2, line1, slip1, slip2, head, ask1, ask2, solved1, solved2, TEXT } from './open-brackets.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(2301); return Array.from({ length: N }, (_, i) => make(r, `o${i}`)); })();
const share = (f) => cards.filter(f).length / N;
const near = (v, want, tol = 0.02) => assert.ok(Math.abs(v - want) <= tol, `${v} vs ${want}`);
/** evaluate a math text side: "2·(-1)^2 - 12·(-1) + 5", "-2(1 - 3)^2 - 1" */
const ev = (s) => Function(`return (${s.replace(/·/g, '*').replace(/\^/g, '**').replace(/(\d)\(/g, '$1*(').replace(/^-\(/, '-1*(').replace(/\)\(/g, ')*(').replace(/\((-[\d.]+)\)\*\*/g, '(($1))**')});`)();
const lineOK = (msg, A, B, C) => {
  const g = /^עם מה שכתבתם, ב-\[\[x = (-?\d+)\]\] מקבלים \[\[(-?[\d.]+)\]\], אבל \[\[(.*)\]\] הוא \[\[(-?[\d.]+)\]\]$/.exec(msg);
  assert.ok(g, msg);
  const x = Number(g[1]);
  assert.ok(Math.abs(A * x * x + B * x + C - Number(g[2])) < 1e-9, msg);
  assert.ok(Math.abs(ev(g[3]) - Number(g[4])) < 1e-9, msg);
  assert.notEqual(g[2], g[4], msg);
  assert.ok([1, 2].includes(x), msg);
  for (const p of msg.matchAll(/\[\[(.*?)\]\]/g)) assert.ok(p[1].replace(/\^/g, '').length <= 18, `piece too wide at 320px: ${p[1]}`);
  return x;
};

test('cards: shapes, identities at 5 points, c ≠ 0, c ≠ p^2 (a ≠ 1), b / c never a number of the head', () => {
  for (const it of cards) {
    const { a, p, k } = it;
    assert.ok([1, -1, 2, -2].includes(a) && p !== 0 && Math.abs(p) <= 6 && Math.abs(a) * p * p <= 32 && k !== 0 && Math.abs(k) <= 9);
    for (const x of [-3, -1, 0, 2, 5]) {
      assert.equal((x - p) ** 2, x * x + it.m * x + it.n);
      assert.equal(a * (x - p) ** 2 + k, a * x * x + it.b * x + it.c);
    }
    assert.ok(it.c !== 0);
    if (a !== 1) assert.ok(it.c !== p * p);
    assert.ok(![a, p, -p, k].includes(it.b) && ![a, p, -p, k].includes(it.c));
    assert.deepEqual(check1(it, [String(it.m).replace('-', '−'), String(it.n)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(it.b), String(it.c)]).ok, [true, true]);
  }
});

test('shares and shortcuts: a = 1 40%; "b = m" = "ignore a" 40%; "c = n" 0%; "c = k" 0%; "m = −p" 0%; "n = −p^2" 0%', () => {
  near(share((it) => it.a === 1), 0.4);
  near(share((it) => it.b === it.m), 0.4);
  near(share((it) => it.b === it.m && it.c === it.n + it.k), 0.4);
  near(share((it) => it.b === -2 * it.p), 0.4);
  assert.equal(share((it) => it.c === it.n), 0);
  assert.equal(share((it) => it.c === it.k), 0);
  assert.equal(share((it) => it.m === -it.p || it.n === -it.p * it.p), 0);
});

test('step 1 messages: line 1 recomputed and separating; line 2 only on its real slip, fixed order', () => {
  for (const it of cards) {
    const { p } = it;
    const cases = [[0, it.n], [-p, it.n], [2 * p, it.n], [it.m, -p * p], [it.m, 2 * p], [it.m, -2 * p], [it.m + 1, it.n], [it.m, it.n + 3], [0, -p * p], [2.5, it.n]];
    for (const [m, n] of cases) {
      if (m === it.m && n === it.n) continue;
      const r = check1(it, [String(m), String(n)]);
      assert.deepEqual(r.ok, [m === it.m, n === it.n]);
      lineOK(r.msgs[0], 1, m, n);
      const s = slip1(it, m, n);
      if (m === 0) assert.match(s, /כפלו כל איבר/);
      else if (m === -p) assert.ok(s.includes(`[[(x ${p > 0 ? '-' : '+'} ${Math.abs(p)})(x ${p > 0 ? '-' : '+'} ${Math.abs(p)})]]`), s);
      else if (m === 2 * p) assert.match(s, /לסימן/);
      else if (n !== it.n && n === -p * p) assert.match(s, /לא שלילי/);
      else if (n !== it.n && Math.abs(n) === Math.abs(2 * p)) assert.match(s, /ריבוע, לא כפל/);
      else assert.equal(s, null);
      assert.equal(r.msgs.length, s ? 2 : 1);
      assert.ok(elCount(r.msgs.join(' '), 2) <= 40, r.msgs.join(' '));
    }
  }
});

test('step 2 messages: line 1 recomputed; every slip value ≠ the right value; line 2 a true fact by kind', () => {
  let longest = 0;
  for (const it of cards) {
    const { a, p, k } = it;
    const slips = [[2 * a * p, it.c], [it.b, -a * p * p + k], [-2 * p, it.c], [it.b, p * p + k], [it.b, a * p * p], [it.b, a * p * p - k], [it.b, a * a * p * p + k], [it.m, it.n + k], [it.b + 1, it.c], [it.b, it.c - 2]];
    for (const [b, c] of slips) {
      if (b === it.b && c === it.c) continue;
      const r = check2(it, [String(b), String(c)]);
      lineOK(r.msgs[0], a, b, c);
      const s = slip2(it, b, c);
      if (s && s.includes('המינוס')) assert.ok(a < 0);
      if (s && s.includes('כופל כל איבר')) assert.ok(Math.abs(a) === 2 && s.includes(`[[${a}]]`));
      if (s && s.includes('נכנס ל-')) assert.ok(c === a * p * p && s.includes(`[[${k}]]`));
      if (s && s.includes('כפול הריבוע')) assert.ok(Math.abs(a) === 2 && c === a * a * p * p + k);
      if (s) assert.ok(!s.includes(`[[${it.b}]]`) && !s.includes(`[[${it.c}]]`) || [a, k].includes(it.b) || [a, k].includes(it.c), s);
      longest = Math.max(longest, elCount(r.msgs.join(' '), 2));
    }
    // slip values differ from the right value on their card kinds (so line 2 never fires on a right box)
    assert.ok(2 * a * p !== it.b && -a * p * p + k !== it.c && a * p * p !== it.c && a * p * p - k !== it.c);
    if (a !== 1) assert.ok(-2 * p !== it.b && p * p + k !== it.c);
    if (Math.abs(a) === 2) assert.ok(a * a * p * p + k !== it.c);
  }
  assert.ok(longest <= 40, String(longest));
  const it = { ...make(rng(1)), a: -2, p: -4, k: 9 };
  Object.assign(it, { m: 8, n: 16, b: -16, c: -23 });
  const r = check2(it, ['3', '1']);
  assert.ok(elCount(r.msgs.join(' '), 2) <= 40);
});

test('texts: no "קודקוד", no "+ -", no "1x", no ">", no full stop after math, ≤ 40 elements; fixed card', () => {
  for (const it of cards) {
    for (const t of [head(it), ask1(it), ask2(it), solved1(it), solved2(it), TEXT.lesson, TEXT.label1, TEXT.label2]) {
      assert.ok(!t.includes('קודקוד') && !t.includes('+ -') && !t.includes('- -') && !/(^|[^\d.])1x/.test(t) && !/[>≥]/.test(t) && !/\]\]\./.test(t), t);
      assert.ok(elCount(t, 1) <= 40, t);
    }
  }
  const f = Array.from({ length: 8 }, ((d) => () => d())(makeDeck(rng(9)))).find((c) => c.key.startsWith('fixed'));
  assert.equal(head(f), 'פותחים את הסוגריים של [[y = (x - 2)^2 - 1]]');
  assert.equal(solved1(f), '[[(x - 2)^2 = x^2 - 4x + 4]]');
  assert.equal(solved2(f), '[[y = x^2 - 4x + 3]]');
  assert.equal(line1(f, 1, -2, 4), 'עם מה שכתבתם, ב-[[x = 1]] מקבלים [[3]], אבל [[(1 - 2)^2]] הוא [[1]]');
  assert.ok(ask2({ ...f, a: 2 }).includes('[[y = 2x^2 + bx + c]]') && ask2({ ...f, a: -1 }).includes('[[y = -x^2 + bx + c]]'));
});
