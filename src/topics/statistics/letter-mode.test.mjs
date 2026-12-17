/* qtypes st-2-2-f "האות השכיחה": node --test src/topics/statistics/letter-mode.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK, make, makeDeck, check, msgFor, wrong1, solvedLine, ask2, times } from './letter-mode.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent counter: codepoints 0x5D0–0x5EA, finals either merged (by their position before the regular form) or apart */
const FIN = new Map([[0x5DA, 0x5DB], [0x5DD, 0x5DE], [0x5DF, 0x5E0], [0x5E3, 0x5E4], [0x5E5, 0x5E6]]);
function tally(s, merge) {
  const m = new Map();
  for (const ch of Array.from(s)) {
    let c = ch.codePointAt(0);
    if (c < 0x5D0 || c > 0x5EA) continue;
    if (merge && FIN.has(c)) c = FIN.get(c);
    m.set(c, (m.get(c) || 0) + 1);
  }
  return m;
}
const top = (m) => { const e = [...m.entries()].sort((a, b) => b[1] - a[1]); return { c: e[0][0], k: e[0][1], second: e[1][1] }; };

test('every sentence: one mode, the same with finals merged or apart, recomputed independently', () => {
  assert.equal(BANK.length, 30);
  const modes = new Set();
  BANK.forEach((s, idx) => {
    const a = top(tally(s, true)), b = top(tally(s, false));
    assert.ok(a.k > a.second && b.k > b.second, `single mode: ${s}`);
    assert.equal(a.c, b.c, s); assert.equal(a.k, b.k, s);
    assert.ok(a.k >= 3 && a.k <= 6, s);
    const it = make(seeded(idx + 1), 'k', idx);
    assert.equal(it.mode.codePointAt(0), a.c, s);
    assert.equal(it.k, a.k);
    assert.equal(it.total, [...tally(s, false).values()].reduce((x, y) => x + y, 0));
    assert.equal(new Set(it.opts).size, 4); assert.ok(it.opts.includes(it.mode));
    modes.add(it.mode);
    assert.deepEqual(check(it, [String(it.k)]).ok, [true]);
    for (const t of [wrong1(it, it.opts.find((o) => o !== it.mode)), solvedLine(it), ask2(it), msgFor(it, it.k + 1), msgFor(it, it.total), msgFor(it, it.words.length)]) {
      assert.ok(!/undefined|NaN|null|  /.test(t), t);
      assert.ok(!/\]\]\./.test(t), `no full stop right after math: ${t}`);
    }
  });
  assert.ok(modes.size >= 12, `mode letters ${modes.size}`);
});

test('anti-guessing: first letter of the sentence, always the same letter', () => {
  const r = seeded(7); const T = 6000; let first = 0; const by = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    const f = it.s[0];
    const pick = it.opts.includes(f) ? f : it.opts[Math.floor(r() * 4)];
    if (pick === it.mode) first++;
    by[it.mode] = (by[it.mode] || 0) + 1;
  }
  console.log('first-letter shortcut', (first / T).toFixed(3), 'max letter share', Math.max(...Object.values(by)) / T); assert.ok(first / T <= 0.32, `first letter ${first / T}`);
  for (const [l, c] of Object.entries(by)) assert.ok(c / T <= 0.25, `${l} ${c / T}`);
});

test('typing: notes, words, other letters', () => {
  const it = make(seeded(3), 'k', 0); // אבא של אלה אוכל אבטיח: א 5
  assert.equal(it.mode, 'א'); assert.equal(it.k, 5);
  assert.ok(check(it, ['5.5']).note); assert.ok(check(it, ['']).empty);
  assert.match(msgFor(it, 3), /ל׳/); // ל appears 3 times
  assert.match(msgFor(it, 17), /כל האותיות/); assert.match(msgFor(it, 6), /שוב/);
  assert.equal(times(2), 'פעמיים');
});

test('deck: never the same sentence within 10', () => {
  const d = makeDeck(seeded(11)); const seen = [];
  for (let t = 0; t < 300; t++) { const it = d(); assert.ok(!seen.slice(-10).includes(it.idx)); seen.push(it.idx); }
});
