/* node --test src/topics/equation-solver/wrongLine.test.mjs  (qtypes es-4-2-c, board #188) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, checkLine, checkX, FAM_IDS, PLACES } from './wrongLine.js';
import { seeded } from '../new/core.js';
import { parseEquation, linearOf } from '../new/work.js';

const N = 12000;
const all = (() => { const r = seeded(42); return Array.from({ length: N }, () => make(r)); })();

/* Independent of the generator: each shown line is read back from its text by the site's own parser (./words.js)
   and solved. Two lines say the same thing exactly when they have the same solution. */
const root = (s) => { const p = parseEquation(s); assert.ok(p.ok, s); const l = linearOf(p.L, p.R); assert.ok(l && Math.abs(l.a) > 1e-9, s); return -l.b / l.a; };
const eqv = (a, b) => Math.abs(root(a) - root(b)) < 1e-9;
const nums = (s) => (s.match(/\d+(\.\d+)?/g) || []).map(Number);

test('exactly one line does not follow from the line above it, and it is the one the check accepts', () => {
  for (const ex of all) {
    const wrong = [];
    for (let i = 1; i < ex.lines.length; i++) {
      const same = eqv(ex.lines[i].s, ex.lines[i - 1].s);
      if (!same) wrong.push(i);
      assert.equal(checkLine(i, ex).ok, !same, `${ex.eq} line ${i}`);   // a right line is never called the mistake
    }
    assert.deepEqual(wrong, [ex.e], ex.lines.map((l) => l.s).join(' | '));
    assert.match(ex.lines.at(-1).s, /^x = -?\d+$/);
    assert.equal(root(ex.lines.at(-1).s), ex.xw);
    assert.notEqual(ex.xw, ex.x0);
  }
});

test('each line is also exactly what its written operation gives (not only an equal equation)', () => {
  // sides as a·x + b, read from the text
  const lin = (str) => { const p = parseEquation(`${str} = 0x + 0`); assert.ok(p.ok, str); const l = linearOf(p.L, p.R); return [l.a, l.b]; };
  const both = (s) => s.split(' = ').map(lin);
  for (const ex of all) {
    for (let i = 1; i < ex.lines.length; i++) {
      if (i === ex.e) continue;
      const op = ex.lines[i].op, want = both(ex.lines[i - 1].s), got = both(ex.lines[i].s);
      const m = /\[\[(-?\d*x?)\]\]/.exec(op);
      const k = m ? (m[1].endsWith('x') ? { x: Number(m[1] === 'x' ? 1 : m[1] === '-x' ? -1 : m[1].slice(0, -1)) } : { n: Number(m[1]) }) : null;
      const s = /^מחסירים/.test(op) ? -1 : 1;
      const f = /^מחלקים/.test(op) ? ([a, b]) => [a / k.n, b / k.n]
        : k ? ([a, b]) => [a + s * (k.x || 0), b + s * (k.n || 0)] : (v) => v;
      want.map(f).forEach((w, j) => w.forEach((v, z) => assert.ok(Math.abs(v - got[j][z]) < 1e-9, `${ex.lines[i - 1].s} | ${op} | ${ex.lines[i].s}`)));
    }
  }
});

test('solving right gives the stated answer: every line of the shown solution, and x in the equation', () => {
  for (const ex of all) {
    assert.ok(Math.abs(root(ex.eq) - ex.x0) < 1e-9, ex.eq);
    assert.equal(ex.left(ex.x0), ex.right(ex.x0));
    const lines = ex.steps.map((s) => /: \[\[(.*)\]\]$/.exec(s)[1]);
    for (const l of lines) assert.ok(Math.abs(root(l) - ex.x0) < 1e-9, `${ex.eq} | ${l}`);
    assert.equal(lines.length, ex.lines.length - 1);
    // the solution leaves the student's lines exactly at the wrong one
    lines.forEach((l, j) => { if (j + 1 < ex.e) assert.equal(l, ex.lines[j + 1].s); if (j + 1 === ex.e) assert.notEqual(l, ex.lines[j + 1].s); });
  }
});

test('whole numbers only, none zero, x reasonable', () => {
  for (const ex of all) {
    for (const l of ex.lines) for (const v of nums(l.s)) assert.ok(Number.isInteger(v) && v !== 0 && v <= 80, l.s);
    assert.ok(Math.abs(ex.x0) <= 10 && ex.x0 !== 0 && Math.abs(ex.xw) <= 30);
  }
});

test('the place of the mistake: a third first, a third in the middle, a third last; looks do not tell', () => {
  const by = { first: 0, middle: 0, last: 0 };
  let big = 0, minus = 0;
  for (const ex of all) {
    const n = ex.lines.length - 1;
    const p = ex.e === 1 ? 'first' : ex.e === n ? 'last' : 'middle';
    assert.equal(p, ex.place);
    by[p] += 1;
    let best = 1, bv = -1;
    for (let i = 1; i <= n; i++) { const m = Math.max(...nums(ex.lines[i].s)); if (m > bv) { bv = m; best = i; } }
    if (best === ex.e) big += 1;
    const w = /-/.test(ex.lines[n].s) ? n : /-/.test(ex.lines[n - 1].s) ? n - 1 : 1;
    if (w === ex.e) minus += 1;
  }
  for (const p of PLACES) assert.ok(by[p] / N > 0.31 && by[p] / N < 0.36, `${p}: ${by[p] / N}`);
  assert.ok(big / N < 0.5, `largest number: ${big / N}`);
  assert.ok(minus / N < 0.5, `sign shortcut: ${minus / N}`);
});

test('the deck: even in every six, never three times in a row, not predictable from the last place', () => {
  const after = {};
  for (let seed = 1; seed <= 300; seed++) {
    const d = deck(seeded(seed));
    const got = [];
    let prev = null;
    for (let i = 0; i < 24; i++) { const ex = d(); assert.notEqual(ex.eq, prev); prev = ex.eq; assert.equal(ex.n, i + 1); got.push(ex.place); }
    for (let i = 0; i < 24; i += 6) for (const p of PLACES) assert.equal(got.slice(i, i + 6).filter((q) => q === p).length, 2);
    for (let i = 2; i < 24; i++) assert.ok(!(got[i] === got[i - 1] && got[i] === got[i - 2]), got.join(' '));
    for (let i = 1; i < 24; i++) { const k = got[i - 1]; after[k] ??= {}; after[k][got[i]] = (after[k][got[i]] || 0) + 1; }
  }
  for (const k of PLACES) {
    const tot = Object.values(after[k]).reduce((a, b) => a + b, 0);
    for (const q of PLACES) assert.ok(after[k][q] / tot > 0.15 && after[k][q] / tot < 0.5, `${k} → ${q}: ${after[k][q] / tot}`);
  }
});

test('every family, every place and every kind of mistake appears', () => {
  const seen = new Set(all.map((e) => `${e.fam}:${e.place}`));
  for (const f of FAM_IDS) for (const p of PLACES) assert.ok(seen.has(`${f}:${p}`), `${f}:${p}`);
  const kinds = new Set(all.map((e) => `${e.step}:${e.kind}`));
  for (const k of ['open:forgot', 'open:sign', 'open:add', 'combine:abs', 'combine:flip', 'combine:cancel', 'combine:one', 'combine:mult',
    'moveX:coef', 'moveX:one', 'moveN:plus', 'moveN:flip', 'divide:quot', 'divide:sub']) assert.ok(kinds.has(k), k);
});

test('the reason: a true equality, and the number it calls wrong is the one on the wrong line', () => {
  const v = (s, x) => { const p = parseEquation(`${s.replace(/\{(.*?)\|(.*?)\}/, '($1)/($2)')} = 0x`); assert.ok(p.ok, s); const l = linearOf(p.L, p.R); return l.a * x + l.b; };
  for (const ex of all) {
    const m = /: \[\[(.*) = (.*)\]\] ולא \[\[(.*)\]\]$/.exec(ex.win);
    assert.ok(m, ex.win);
    for (const x of [1.7, -2.3]) assert.ok(Math.abs(v(m[1], x) - v(m[2], x)) < 1e-9, ex.win);
    assert.ok(Math.abs(v(m[1], 1.7) - v(m[3], 1.7)) > 1e-9 || Math.abs(v(m[1], -2.3) - v(m[3], -2.3)) > 1e-9, ex.win);
    assert.ok(` ${ex.lines[ex.e].s} `.includes(` ${m[3].replace(/^-/, '')} `) || ex.lines[ex.e].s.includes(m[3]), `${ex.win} | ${ex.lines[ex.e].s}`);
  }
});

test('x: right, the student\'s wrong x, another number, format', () => {
  for (const ex of all.slice(0, 500)) {
    assert.ok(checkX(String(ex.x0), ex).ok);
    assert.ok(checkX(`x=${ex.x0}`, ex).ok);
    assert.ok(checkX(String(ex.x0).replace('-', '−'), ex).ok);
    const w = checkX(String(ex.xw), ex);
    assert.ok(!w.ok && !w.format && /לתלמיד/.test(w.msg));
    const o = checkX(String(ex.x0 + 1), ex);
    assert.ok(!o.ok && !o.format);
    assert.ok(checkX('', ex).format);
    assert.ok(checkX('2x', ex).format);
  }
});

test('Hebrew: no full stop right after a math piece; no substitution step left', () => {
  for (const ex of all.slice(0, 600)) {
    for (const t of [ex.win, ex.fix, ex.ask2, ...ex.steps, checkX(String(ex.xw), ex).msg, checkX(String(ex.x0 + 1), ex).msg, checkLine(ex.e === 1 ? 2 : 1, ex).msg]) {
      assert.ok(!/\]\]\./.test(t), t);
      assert.ok(!/undefined|NaN|\+ -|- -/.test(t), t);
    }
  }
});
