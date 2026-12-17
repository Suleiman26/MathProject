/* qtypes st-2-5-c "בנו רשימה לפי מדדים": node --test src/topics/statistics/build-list.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, solvedLine, shownLine, measures, KINDS, TEXT } from './build-list.js';
import { q } from './exact.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|\[object|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s); };
/* independent: whole numbers in halves (x2) so plain integer arithmetic */
function plain(xs) {
  const s = xs.slice().sort((a, b) => a - b);
  const c = {}; xs.forEach((v) => { c[v] = (c[v] || 0) + 1; });
  const top = Math.max(...Object.values(c));
  const modes = Object.keys(c).filter((k) => c[k] === top).map(Number);
  return { median: s[2], range: s[4] - s[0], mode: top > 1 && modes.length === 1 ? modes[0] : null };
}
const txt = (h) => (h % 2 ? `${(h - 1) / 2}.5` : String(h / 2)); // halves → text
const neg = (h) => (h < 0 ? `-${txt(-h)}` : txt(h));

test('every card: measures read from its hidden list; the list passes; kinds', () => {
  const r = seeded(11);
  for (let t = 0; t < 4000; t++) {
    const kind = KINDS[t % 3];
    const it = make(r, kind);
    const p = plain(it.list);
    assert.equal(p.mode, it.M); assert.equal(p.median, it.Md); assert.equal(p.range, it.R);
    assert.ok(it.R >= 6 && it.R <= 20 && it.list.every((v) => v >= 1 && v <= 30 && Number.isInteger(v)));
    assert.ok(kind === 'lo' ? it.M < it.Md : kind === 'hi' ? it.M > it.Md : it.M === it.Md);
    const sh = it.list.slice().sort(() => r() - 0.5).map(String);
    const res = check(it, sh);
    assert.equal(res.ok, true); assert.deepEqual(res.conds, [true, true, true]);
    clean(solvedLine(res.m.sorted)); clean(shownLine(it));
  }
});

test('checker = independent brute force on random lists (whole, halves, negatives)', () => {
  const r = seeded(7); const it = make(r, 'lo');
  let pass = 0;
  for (let t = 0; t < 20000; t++) {
    const h = Array.from({ length: 5 }, () => Math.floor(r() * 30) * (t % 4 ? 2 : 1) - (t % 7 === 0 ? 10 : 0)); // in halves
    const p = plain(h);
    const want = [p.mode !== null && p.mode === 2 * it.M, p.median === 2 * it.Md, p.range === 2 * it.R];
    const res = check(it, h.map(neg));
    assert.deepEqual(res.conds, want, h.join(','));
    assert.equal(res.msgs.length, want.filter((x) => !x).length);
    res.msgs.forEach(clean);
    if (res.ok) pass++;
  }
  console.log('random lists that pass', pass);
});

test('notes and the three mode messages', () => {
  const it = { M: 4, Md: 6, R: 10, list: [4, 4, 6, 8, 14] };
  assert.ok(check(it, ['', '', '', '', '']).empty);
  assert.equal(check(it, ['4', '', '6', '8', '14']).note, TEXT.empty);
  assert.equal(check(it, ['4', 'x', '6', '8', '14']).note, TEXT.bad);
  assert.match(check(it, ['1', '2', '6', '8', '11']).msgs[0], /אין שכיח/);
  assert.match(check(it, ['4', '4', '6', '8', '8']).msgs[0], /אין שכיח אחד/);
  assert.match(check(it, ['5', '5', '6', '8', '15']).msgs[0], /השכיח הוא \[\[5\]\]/);
  assert.equal(check(it, ['14', '6', '4', '8', '4']).ok, true);
  assert.equal(check(it, ['4', '7', '4', '6', '14']).ok, true);
  assert.equal(check(it, ['4', '4', '6', '6.5', '14']).ok, true);
  assert.equal(measures([q(1), q(1), q(2), q(2), q(3)]).mode.kind, 'tie');
});

test('deck: the three kinds in turn (each kind once per three cards)', () => {
  const d = makeDeck(seeded(3));
  for (let b = 0; b < 50; b++) { const ks = [d(), d(), d()].map((x) => x.kind).sort(); assert.deepEqual(ks, ['hi', 'lo', 'mid']); }
});
