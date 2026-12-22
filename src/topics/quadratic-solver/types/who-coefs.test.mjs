// qtypes qs-4-1-d "מי המקדמים?": node --test src/topics/quadratic-solver/types/who-coefs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, check, msg, usual, abc, POS_A } from './who-coefs.js';
import { deal, okText, sidesOf, pieces, share, near, noRepeat, keysUnique, fixedDealt, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 21, 4000);
/* a, b, c of left - right of the SHOWN equation; the sign with a > 0 for step 2 */
const read = (eq, pos) => { const [l, r] = sidesOf(eq), f = (x) => l(x) - r(x), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2, s = pos && a < 0 ? -1 : 1; return [a, b, c].map((v) => s * v || 0); };
/* the printed terms, left to right: [power, signed number] */
const terms = (side) => [...side.replace(/ /g, '').matchAll(/([+-]?)(\d*)(x\^2|x)?/g)].filter((m) => m[0]).map((m) => [m[3] === 'x^2' ? 2 : m[3] ? 1 : 0, (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2])]);
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));

test('4000 cards: the answer from the shown equation, one answer, his two equations, texts', () => {
  for (const it of cs) {
    for (const [q, pos] of [[it.one, false], [it.two, true]]) {
      assert.deepEqual(q.co, read(q.eq, pos), q.eq);
      assert.equal(q.co.reduce(g), 1, q.eq);
      assert.deepEqual(check(q, q.co.map(String)).ok, [true, true, true]);
      for (const t of [`[[${q.eq}]]`, usual(q)]) okText(t, true);
      okText(abc(q));
    }
    assert.ok(it.two.co[0] > 0 && it.two.eq.split(' = ').every((s) => s !== '0') && it.one.eq.endsWith(' = 0'));
    const o = terms(it.one.eq.split(' = ')[0]).map((t) => t[0]); assert.ok(o.some((d, i) => i && o[i - 1] < d), it.one.eq);
  }
  Object.values(TEXT).forEach((t) => okText(t));
  noRepeat(cs); keysUnique(cs); fixedDealt(makeDeck, (c) => c.one.eq === '5 - 3x + 2x^2 = 0' && c.two.eq === 'x^2 = 4x - 1');
  near(share(cs, (c) => [...c.one.co, ...c.two.co].includes(0)), 0.25);
});
test('shortcuts: reading in a row, copying the printed signs: never a whole step', () => {
  let row = 0, back = 0, copy = 0, boxRow = 0;
  for (const it of cs) {
    const t1 = terms(it.one.eq.split(' = ')[0]), fill = (a) => [0, 1, 2].map((i) => (a[i] === undefined ? 0 : a[i]));
    const l = fill(t1.map((t) => t[1])), b = fill([...t1].reverse().map((t) => t[1]));
    if (l.every((v, i) => v === it.one.co[i])) row++; if (b.every((v, i) => v === it.one.co[i])) back++;
    boxRow += l.filter((v, i) => v === it.one.co[i]).length / 3;
    const p = [0, 0, 0]; it.two.eq.split(' = ').forEach((s) => terms(s).forEach(([d, v]) => { p[2 - d] = v; }));
    if (p.every((v, i) => v === it.two.co[i])) copy++;
  }
  console.log(`  qs-4-1-d: left to right ${pct(row / 4000)} of steps (${pct(boxRow / 4000)} of boxes), from the end ${pct(back / 4000)}, printed signs ${pct(copy / 4000)}`);
  assert.equal(copy, 0); assert.ok(row / 4000 < 0.02 && back / 4000 < 0.45);
});
test('messages: every wrong value −9…9 in every box says something true', () => {
  for (const it of cs.slice(0, 900)) for (const q of [it.one, it.two]) for (let i = 0; i < 3; i++) for (let v = -9; v <= 9; v++) {
    const right = q.co[i]; if (v === right) continue;
    const t = msg(q, i, v), vals = q.co.map(String); vals[i] = String(v); okText(t, true);
    assert.deepEqual(check(q, vals), { ok: [0, 1, 2].map((k) => k !== i), msgs: [t] });
    const p = pieces(t); assert.ok(p.includes('abc'[i]), t);                    // it names the letter
    const [l, r] = q.eq.split(' = ').map(terms), at = [...l, ...r].find(([d]) => d === 2 - i);
    if (t === POS_A) { assert.ok(q === it.two && v < 0); continue; }
    if (/אין איבר|אין מספר/.test(t)) assert.ok(!at || q.eq.endsWith(' = 0') && i === 2 && right === 0);
    if (/שייך לו/.test(t)) assert.ok(q === it.one && at[1] === right && v === -right);
    if (/מתהפך/.test(t)) assert.ok(at[1] === -right && v === at[1] && terms(p[1])[0][1] === at[1]);
    if (/לא משתנה/.test(t)) assert.ok(at[1] === right && v === -right && terms(p[1])[0][1] === at[1]);
    if (/לא כתוב לידו מספר/.test(t)) assert.ok(v === 0 && Math.abs(at[1]) === 1);
    if (right) assert.ok(!new RegExp(`(^|\\D)${Math.abs(right)}(\\D|$)`).test(p.filter((x) => !/x/.test(x)).join(' ')) || /האיבר/.test(t), t);
  }
  const q = cs[0].one;
  okText(check(q, ['', '1', '']).note); okText(check(q, ['z', '1', '2']).note); assert.ok(check(q, ['', '', '']).empty);
});
