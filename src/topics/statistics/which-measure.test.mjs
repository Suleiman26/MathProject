/* qtypes st-2-5-f "איזה מדד עונה?": node --test src/topics/statistics/which-measure.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, BANK, MEASURES, TEXT, lesson } from './which-measure.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); };
const KEYS = MEASURES.map((m) => m.key);

test('bank: 6 per measure, unique ids and texts, each a question, clean', () => {
  for (const k of KEYS) assert.equal(BANK.filter((b) => b.m === k).length, 6);
  assert.equal(new Set(BANK.map((b) => b.id)).size, BANK.length);
  assert.equal(new Set(BANK.map((b) => b.text)).size, BANK.length);
  for (const b of BANK) { clean(b.text); assert.ok(b.text.endsWith('?'), b.text); assert.ok(!/שכיח|ממוצע|חציון|טווח/.test(b.text), `names its measure: ${b.text}`); }
  Object.values(TEXT).forEach(clean); clean(lesson);
});

test('cards: 4 different questions, 3–4 measures, none 3 times; no question again on the next card; check', () => {
  const d = makeDeck(seeded(31));
  let prev = [], four = 0;
  const per = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const N = 6000;
  for (let t = 0; t < N; t++) {
    const it = d();
    assert.equal(it.qs.length, 4);
    assert.equal(new Set(it.qs.map((q) => q.id)).size, 4);
    const c = {}; it.qs.forEach((q) => { c[q.m] = (c[q.m] || 0) + 1; per[q.m]++; });
    const kinds = Object.keys(c).length;
    assert.ok(kinds >= 3 && Object.values(c).every((x) => x <= 2));
    if (kinds === 4) four++;
    for (const q of it.qs) assert.ok(!prev.includes(q.id));
    prev = it.qs.map((q) => q.id);
    const truth = it.qs.map((q) => q.m);
    assert.deepEqual(check(it, truth).ok, [true, true, true, true]);
    const wrong = truth.map((m) => KEYS[(KEYS.indexOf(m) + 1) % 4]);
    const res = check(it, wrong);
    assert.deepEqual(res.ok, [false, false, false, false]);
    assert.equal(res.msgs.length, 4); res.msgs.forEach(clean);
    res.msgs.forEach((m, i) => assert.ok(m.startsWith(`שאלה [[${i + 1}]]:`)));
  }
  assert.ok(Math.abs(four / N - 0.5) < 0.03, `all four ${four / N}`);
  for (const k of KEYS) assert.ok(Math.abs(per[k] / (4 * N) - 0.25) < 0.02, `${k} ${per[k] / (4 * N)}`);
  for (const k of KEYS) for (const s of KEYS) if (s !== k) clean(msgFor(0, s));
});

test('guessers: random and a keyword reader stay far from a sure win', () => {
  const r = seeded(77);
  const g = seeded(78);
  const kw = (text) => {
    if (/הכי הרבה/.test(text)) return 'mode';
    if (/אמצע|חצי/.test(text)) return 'median';
    if (/שווה|מחלקים/.test(text)) return 'mean';
    if (/הפרש/.test(text)) return 'range';
    return KEYS[Math.floor(g() * 4)];
  };
  const most = (it) => it.qs.map(() => KEYS[Math.floor(g() * 4)]);
  // "a permutation, as if each measure came once": the elimination guesser
  const perm = (it) => { const a = KEYS.slice(); for (let i = 3; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = 40000;
  let rnd = 0, key = 0, pm = 0, hk = 0;
  for (let t = 0; t < N; t++) {
    const it = make(r);
    const ok = (p) => check(it, p).ok.every(Boolean);
    if (ok(most(it))) rnd++;
    if (ok(it.qs.map((q) => kw(q.text)))) key++;
    if (ok(perm(it))) pm++;
    // "הכי" → שכיח, else random
    if (ok(it.qs.map((q) => (/הכי/.test(q.text) ? 'mode' : KEYS[Math.floor(g() * 4)])))) hk++;
  }
  console.log('random', (rnd / N).toFixed(4), 'keyword reader', (key / N).toFixed(4), 'one-of-each guess', (pm / N).toFixed(4), '"הכי"→שכיח', (hk / N).toFixed(4));
  assert.ok(rnd / N < 0.01);
  assert.ok(pm / N < 0.03);
  assert.ok(key / N < 0.2);   // board #215: the average questions say "divide equally" plainly; seeing that IS knowing the average
  assert.ok(hk / N < 0.02);
});
