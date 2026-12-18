/* qtypes st-2-2-b "כמה צריך להוסיף?": node --test src/topics/statistics/add-mode.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, ask, ask2, opts2, why2, wrong2, solvedLine } from './add-mode.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
/* independent: the modes after adding T k times, by counting */
function modesAfter(list, T, k) {
  const c = {};
  for (const v of [...list, ...Array(k).fill(T)]) c[v] = (c[v] || 0) + 1;
  const top = Math.max(...Object.values(c));
  return Object.keys(c).filter((v) => c[v] === top).map(Number).sort((x, y) => x - y);
}
const texts = (it) => [ask(it), ask2(it), why2(it), wrong2(it), solvedLine(it), ...opts2(it).map((o) => o.text)];

test('every answer recomputed by counting: the least k with T the only mode; step 2 outcome', () => {
  const r = seeded(7);
  for (let t = 0; t < 4000; t++) {
    const it = make(r);
    const m0 = modesAfter(it.list, it.T, 0);
    assert.deepEqual(m0, [it.M], 'one clear mode at the start');
    let least = 0;
    while (!(modesAfter(it.list, it.T, least).length === 1 && modesAfter(it.list, it.T, least)[0] === it.T)) least++;
    assert.equal(it.ans, least);
    assert.equal(it.list.filter((v) => v === it.M).length, it.a);
    assert.equal(it.list.filter((v) => v === it.T).length, it.b);
    assert.ok(it.k >= 1);
    const after = modesAfter(it.list, it.T, it.k);
    const o = after.length === 2 && after.includes(it.M) && after.includes(it.T) ? 'both' : after.length === 1 && after[0] === it.M ? 'M' : after.length === 1 && after[0] === it.T ? 'T' : 'x';
    assert.equal(o, it.outcome);
    assert.ok(it.list.length >= 7 && it.list.length <= 10);
    assert.ok(!it.list.every((v, i) => i === 0 || it.list[i - 1] <= v), 'never sorted');
    const ok = check(it, [String(it.ans)]); assert.deepEqual(ok.ok, [true]);
    for (const s of texts(it)) { assert.ok(!/undefined|NaN|  |\]\] \[\[/.test(s), s); assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length); assert.ok(!/\]\]\. \[\[/.test(s), s); }
  }
});

test('wrong answers: the "two modes" trap and others get their own message; not a number → a note', () => {
  const it = make(seeded(3));
  const v = (x) => check(it, [String(x)]);
  assert.match(v(it.ans - 1).msgs[0], /שני שכיחים/);
  assert.match(v(it.ans + 1).msgs[0], /אפשר פחות|לא מתחילים מאפס/); // a + 1 when b = 1: forgot the ones already there
  assert.equal(v(it.ans + 0.5).ok[0], false);
  assert.ok(check(it, ['abc']).note);
  assert.ok(check(it, ['']).empty);
  for (let x = 0; x < 12; x++) if (x !== it.ans) assert.ok(msgFor(it, { n: x, d: 1 }).length > 10);
});

test('anti-guessing: step 2 answers about a third each; "a − b" and "a" shortcuts lose', () => {
  const r = seeded(11); const T = 6000; const o = { M: 0, T: 0, both: 0 };
  let aMinusB = 0, a = 0, bigger = 0;
  for (let t = 0; t < T; t++) {
    const it = make(r); o[it.outcome]++;
    if (it.a - it.b === it.ans) aMinusB++;
    if (it.a === it.ans) a++;
    if (it.k >= it.ans && it.outcome === 'T') bigger++;
  }
  for (const k of Object.keys(o)) assert.ok(Math.abs(o[k] / T - 1 / 3) < 0.03, JSON.stringify(o));
  assert.equal(aMinusB, 0);
  assert.ok(a / T < 0.4, `a ${a / T}`);
});

test('deck: never the same pair twice in a row', () => {
  const d = makeDeck(seeded(5)); let last = '';
  for (let t = 0; t < 300; t++) { const it = d(); assert.notEqual(`${it.M}${it.T}`, last); last = `${it.M}${it.T}`; }
});

test('review fix: step 2 of a "T" card never repeats step 1 (k ≠ the least); every message can be reached', () => {
  const r = seeded(77);
  for (let t = 0; t < 3000; t++) { const it = make(r); if (it.outcome === 'T') assert.ok(it.k > it.ans); }
  let it; do it = make(r); while (it.b < 2);
  assert.match(msgFor(it, { n: it.a, d: 1 }), /לא מתחילים מאפס/);
  assert.match(msgFor(it, { n: it.a + 1, d: 1 }), /לא מתחילים מאפס/);
  do it = make(r); while (it.b !== 0);
  const z = msgFor(it, { n: 0, d: 1 });
  assert.match(z, /עדיין לא יופיע בכלל/); assert.ok(!z.includes('[[0]]'));
});
