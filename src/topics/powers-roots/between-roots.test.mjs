/* node --test src/topics/powers-roots/between-roots.test.mjs
   "בין אילו מספרים?" (qtypes pr-4-1-b): exact BigInt checks of every item, every message and the deck. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allItems, item, makeDeck, check1, solved1, wrong2, after2, lesson, TEXT } from './between-roots.js';

const B = BigInt;
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const clean = (t) => {
  assert.ok(!/undefined|NaN|null/.test(t), t);
  assert.ok(!/ {2}/.test(t), `double space: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  assert.ok(!/\]\]\. \[\[/.test(t), t);
};
/* an independent reader of "a < b < c" / "x^2 = y" / "√n" claims inside [[ ]] (exact) */
const num = (s) => {
  s = s.replace(/ /g, ' ').trim();
  let m = /^√(\d+)$/.exec(s);
  if (m) return { root: B(m[1]) };
  m = /^(\d+)\^2$/.exec(s);
  if (m) return { v: B(m[1]) ** 2n };
  m = /^(\d+) - (\d+)$/.exec(s);
  if (m) return { v: B(m[1]) - B(m[2]) };
  assert.match(s, /^\d+$/, `cannot read ${s}`);
  return { v: B(s) };
};
// compare two readable values exactly (a root against a whole number by squares)
function cmp(x, y) {
  if (x.root !== undefined && y.root === undefined) { const q = y.v * y.v; return x.root < q ? -1 : x.root > q ? 1 : 0; }
  if (y.root !== undefined && x.root === undefined) return -cmp(y, x);
  if (x.root !== undefined) return x.root < y.root ? -1 : x.root > y.root ? 1 : 0;
  return x.v < y.v ? -1 : x.v > y.v ? 1 : 0;
}
function mathTrue(s) {
  const parts = s.replace(/ /g, ' ').split(/ (<|=) /);
  for (let i = 1; i < parts.length; i += 2) {
    const c = cmp(num(parts[i - 1]), num(parts[i + 1]));
    assert.ok(parts[i] === '<' ? c < 0 : c === 0, `false: ${s}`);
  }
}
const allMath = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
// Hebrew claims "X גדול מ-Y" / "X קטן מ-Y" right after the math
function claims(t) {
  for (const m of t.matchAll(/\[\[([^\]]+)\]\] (?:עדיין |גם )?(גדול|קטן) (?:גם )?מ-\[\[([^\]]+)\]\]/g)) {
    const left = m[1].includes(' = ') ? m[1].split(' = ').pop() : m[1];
    const c = cmp(num(left), num(m[3]));
    assert.ok(m[2] === 'גדול' ? c > 0 : c < 0, `claim false: ${m[0]}`);
  }
}

test('every item: a² < N < (a+1)², closer side exact by BigInt', () => {
  const all = allItems();
  assert.ok(all.length > 180);
  for (const it of all) {
    const n = B(it.n), a = B(it.a);
    assert.ok(a * a < n && n < (a + 1n) * (a + 1n));
    // √N < a + ½  ⇔  4N < (2a+1)²
    const lower = 4n * n < (2n * a + 1n) ** 2n;
    assert.notEqual(4n * n, (2n * a + 1n) ** 2n, 'no tie');
    assert.equal(it.near === 'lo', lower, `N=${it.n}`);
    // the rule told to the student: closer square ⇔ closer root
    assert.equal(n - a * a < (a + 1n) ** 2n - n, lower);
  }
});

test('step 1: right, notes, and every wrong message is true', () => {
  for (const it of allItems()) {
    assert.ok(check1(it, String(it.a), String(it.a + 1)).ok);
    assert.ok(check1(it, '', '').empty);
    assert.equal(check1(it, '7', '').note, TEXT.both);
    assert.equal(check1(it, '7.5', '8').note, TEXT.whole);
    assert.equal(check1(it, '0', '8').note, TEXT.pos);
    for (let lo = 1; lo <= 16; lo++) for (let hi = 1; hi <= 16; hi++) {
      const r = check1(it, String(lo), String(hi), (lo + hi) % 2);
      if (lo === it.a && hi === it.a + 1) continue;
      assert.ok(r.msg, `${it.n} ${lo} ${hi}`);
      clean(r.msg);
      allMath(r.msg).forEach(mathTrue);
      claims(r.msg);
    }
  }
});

test('step 2 and the lesson: true math, clean texts', () => {
  for (const it of allItems()) {
    for (const t of [wrong2(it), after2(it), lesson(it), ...solved1(it).map((s) => `[[${s}]]`)]) {
      clean(t);
      allMath(t).forEach(mathTrue);
    }
    // the "closer" sentence names the right whole number
    const x = it.near === 'lo' ? it.a : it.a + 1;
    assert.ok(after2(it).endsWith(`קרוב יותר ל-[[${x}]].`));
  }
});

test('deck: √50 first, lower/upper 50% ±3, no N within 20, no a twice in a row', () => {
  const d = makeDeck(seeded(7), { idea: true });
  const first = d();
  assert.equal(first.n, 50);
  assert.equal(first.near, 'lo');
  let lo = 0, lastA = first.a;
  const seen = [first.n];
  const N = 4000;
  for (let i = 0; i < N; i++) {
    const it = d();
    assert.notEqual(it.a, lastA);
    assert.ok(!seen.slice(-20).includes(it.n));
    seen.push(it.n); lastA = it.a;
    if (it.near === 'lo') lo++;
  }
  assert.ok(Math.abs(lo / N - 0.5) < 0.03, `lower share ${lo / N}`);
  assert.equal(item(50).a, 7);
});
