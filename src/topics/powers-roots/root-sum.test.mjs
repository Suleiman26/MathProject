/* node --test src/topics/powers-roots/root-sum.test.mjs
   "שורש של סכום" (qtypes pr-4-3-a): exact BigInt checks of every row, every message and the deck. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUM_PAIRS, DIFF_PAIRS, PROD_PAIRS, row, shown, makeDeck, checkSides, sidesLine, judgeLine, judgeWrong, lesson, TEXT } from './root-sum.js';

const B = BigInt;
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const isqrt = (n) => { let x = B(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) ** 2n <= n) x++; return x; };
const clean = (t) => {
  assert.ok(!/undefined|NaN|null/.test(t), t);
  assert.ok(!/ {2}/.test(t), `double space: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  assert.ok(!/\]\]\. \[\[/.test(t), t);
};
/* an independent evaluator: whole numbers, √n (must be exact), √(…), ^2, · + - left to right (· first) */
function ev(s) {
  s = s.replace(/ /g, ' ').trim();
  const terms = [];
  let depth = 0, cur = '', ops = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (depth === 0 && (c === '+' || c === '-') && s[i - 1] === ' ') { terms.push(cur); ops.push(c); cur = ''; continue; }
    cur += c;
  }
  terms.push(cur);
  const fac = (f) => {
    f = f.trim();
    let m = /^√\((.+)\)$/.exec(f);
    if (m) { const v = ev(m[1]); const r = isqrt(v); assert.equal(r * r, v, `not exact √(${m[1]})`); return r; }
    m = /^√(\d+)$/.exec(f);
    if (m) { const v = B(m[1]); const r = isqrt(v); assert.equal(r * r, v, `not exact √${m[1]}`); return r; }
    m = /^(\d+)\^2$/.exec(f);
    if (m) return B(m[1]) ** 2n;
    assert.match(f, /^\d+$/, `cannot read ${f}`);
    return B(f);
  };
  const split0 = (t) => { const out = []; let d = 0, c = ''; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (ch === '(') d++; if (ch === ')') d--; if (d === 0 && t.startsWith(' · ', i)) { out.push(c); c = ''; i += 2; continue; } c += ch; } out.push(c); return out; };
  const term = (t) => split0(t).map(fac).reduce((a, b) => a * b, 1n);
  let v = term(terms[0]);
  ops.forEach((o, i) => { v = o === '+' ? v + term(terms[i + 1]) : v - term(terms[i + 1]); });
  return v;
}
function mathTrue(m) {
  m = m.replace(/ /g, ' ');
  if (m.includes(' != ')) { const [a, b] = m.split(' != '); assert.notEqual(ev(a), ev(b), m); return; }
  const parts = m.split(' = ');
  for (let i = 1; i < parts.length; i++) assert.equal(ev(parts[i - 1]), ev(parts[i]), `false: ${m}`);
}
const allMath = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);

const ROWS = [...SUM_PAIRS.flatMap(([p, q]) => [row('SUM', p, q), row('SUM', q, p)]), ...DIFF_PAIRS.map(([p, q]) => row('DIFF', p, q)),
  ...PROD_PAIRS.map(([p, q]) => row('PROD', p, q)), ...[[3, 4], [5, 3]].map(([p, q]) => row('PROD', p, q))];

test('every row: inside is a square ≤ 225 (PROD) / any (SUM, DIFF); values exact; truth = (left = right)', () => {
  for (const r of ROWS) {
    const [l, rr] = shown(r).split(' = ');
    assert.equal(ev(l), B(r.left), shown(r));
    assert.equal(ev(rr), B(r.right), shown(r));
    assert.equal(r.truth, r.kind === 'PROD');
    assert.ok(r.inner <= 225 && r.left >= 1 && r.right >= 1, shown(r));
    assert.notEqual(r.left, r.inner);
  }
});

test('typing: right, notes, every wrong message is true and never shows both answers', () => {
  for (const r of ROWS) {
    assert.ok(checkSides(r, String(r.left), String(r.right)).ok);
    assert.ok(checkSides(r, '', '').empty);
    assert.equal(checkSides(r, '5', '').note, TEXT.both);
    assert.equal(checkSides(r, '5.5', '3').note, TEXT.whole);
    for (let l = 0; l <= 240; l += (l < 40 ? 1 : 7)) for (let v = 0; v <= 40; v++) {
      if (l === r.left && v === r.right) continue;
      const res = checkSides(r, String(l), String(v));
      assert.ok(res.msg, `${shown(r)} ${l} ${v}`);
      clean(res.msg);
      allMath(res.msg).forEach(mathTrue);
    }
  }
});

test('choice and lesson texts: true math, clean', () => {
  const d = makeDeck(seeded(5), { idea: true });
  for (let i = 0; i < 400; i++) {
    const c = d();
    for (const r of c.rows) for (const t of [sidesLine(r), judgeLine(r), judgeWrong(r)]) { clean(t); allMath(t).forEach(mathTrue); }
    clean(lesson(c)); allMath(lesson(c)).forEach(mathTrue);
  }
});

test('deck: the idea first; one PROD + one false row; order 50% ±4; same numbers when they fit', () => {
  const d = makeDeck(seeded(11), { idea: true });
  const f = d();
  assert.deepEqual(f.rows.map(shown), ['√(9 · 16) = √9 · √16', '√(9 + 16) = √9 + √16'].map((s) => s.replace(/ /g, ' ')));
  let prodFirst = 0, same = 0, fits = 0;
  const N = 3000;
  const last = [];
  for (let i = 0; i < N; i++) {
    const c = d();
    const g = c.rows.find((x) => x.kind === 'PROD');
    const b = c.rows.find((x) => x.kind !== 'PROD');
    assert.ok(g && b && c.rows.length === 2);
    if (c.rows[0] === g) prodFirst++;
    if (b.p * b.q <= 15) { fits++; if (g.p === b.p && g.q === b.q) same++; }
    const k = [b.kind, Math.max(b.p, b.q), Math.min(b.p, b.q)].join();
    assert.ok(!last.slice(-5).includes(k), `repeat ${k}`);
    last.push(k);
  }
  assert.ok(Math.abs(prodFirst / N - 0.5) < 0.04, `${prodFirst / N}`);
  assert.equal(same, fits);
});
