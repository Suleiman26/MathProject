/* qtypes st-3-1-f "סולם הסיכויים": node --test src/topics/statistics/prob-scale.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, frEq, fr6, EVENTS, lesson, TEXT } from './prob-scale.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); };
/* independent reader of the Hebrew event text → how many of 1–6 make it happen */
function count(text) {
  const D = [1, 2, 3, 4, 5, 6];
  let m;
  if ((m = /^יוצא \[\[(\d+)\]\]$/.exec(text))) return D.filter((x) => x === +m[1]).length;
  if ((m = /^יוצא \[\[(\d+)\]\] או יותר$/.exec(text))) return D.filter((x) => x >= +m[1]).length;
  if ((m = /^לא יוצא \[\[(\d+)\]\]$/.exec(text))) return D.filter((x) => x !== +m[1]).length;
  if ((m = /^יוצא מספר גדול מ-\[\[(\d+)\]\]$/.exec(text))) return D.filter((x) => x > +m[1]).length;
  if ((m = /^יוצא מספר קטן מ-\[\[(\d+)\]\]$/.exec(text))) return D.filter((x) => x < +m[1]).length;
  if ((m = /^יוצא מספר שמתחלק ב-\[\[(\d+)\]\]$/.exec(text))) return D.filter((x) => x % +m[1] === 0).length;
  if (text === 'יוצא מספר זוגי') return 3;
  if (text === 'יוצא מספר אי-זוגי') return 3;
  throw new Error(`unread: ${text}`);
}

test('every event: its rung recomputed from the text; every card keeps its rules', () => {
  for (const e of EVENTS) assert.equal(e.k, count(e.text), e.text);
  const r = seeded(13);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    const ks = it.evs.map((e) => count(e.text));
    const per = {}; ks.forEach((k) => { per[k] = (per[k] || 0) + 1; });
    assert.ok(Object.values(per).every((c) => c <= 2) && Object.keys(per).length >= 4);
    assert.ok((per[0] || 0) <= 1 && (per[6] || 0) <= 1);
    assert.equal(new Set(it.evs.map((e) => e.text)).size, 5);
    assert.deepEqual(check(it, ks).ok, [true, true, true, true, true]);
    const wrong = ks.map((k) => (k + 1) % 7);
    const res = check(it, wrong);
    assert.equal(res.msgs.length, 5); res.msgs.forEach(clean);
  }
});

test('fractions: sixths and the reduced form', () => {
  assert.equal(fr6(0), '0'); assert.equal(fr6(6), '1'); assert.equal(fr6(2), '{2|6}');
  assert.equal(frEq(3), '{3|6} = {1|2}'); assert.equal(frEq(4), '{4|6} = {2|3}'); assert.equal(frEq(5), '{5|6}');
  clean(lesson); clean(TEXT.head);
  const e = EVENTS.find((x) => x.id === 'even');
  assert.match(msgFor(EVENTS.find((x) => x.id === 'eq7'), 1), /יכול לקרות/);
  assert.match(msgFor(EVENTS.find((x) => x.id === 'gt4'), 4), /ההפוך/);
  clean(msgFor(e, 0));
});

test('anti-guessing: look rules stay near chance', () => {
  const r = seeded(31), T = 8000;
  const rules = {
    allHalf: () => 3,
    // a "7 or 0 → 0, קטן מ-7 → 1, זוגי/אי-זוגי → 1/2, else a random rung" guesser
    looks: (e) => (/\[\[(7|0)\]\]/.test(e.text) && !/קטן/.test(e.text) ? 0 : /קטן מ-\[\[7/.test(e.text) ? 6 : /זוגי/.test(e.text) ? 3 : Math.floor(r() * 7)),
    // the number in the text as sixths ("גדול מ-2" → 2/6)
    numberIsSixths: (e) => { const m = /\[\[(\d)\]\]/.exec(e.text); return m ? Math.min(6, +m[1]) : 3; },
  };
  const per = {}, all = {}, rung = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    it.evs.forEach((e) => { rung[e.k] = (rung[e.k] || 0) + 1; });
    for (const [name, f] of Object.entries(rules)) {
      const ok = it.evs.map((e) => f(e) === e.k);
      per[name] = (per[name] || 0) + ok.filter(Boolean).length;
      all[name] = (all[name] || 0) + (ok.every(Boolean) ? 1 : 0);
    }
  }
  const evs = T * 5;
  const topRung = Math.max(...Object.values(rung)) / evs;
  console.log('per-event', JSON.stringify(Object.fromEntries(Object.entries(per).map(([k, v]) => [k, (v / evs).toFixed(3)]))),
    'all five', JSON.stringify(Object.fromEntries(Object.entries(all).map(([k, v]) => [k, (v / T).toFixed(4)]))), 'top rung', topRung.toFixed(3));
  assert.ok(topRung < 0.3);
  for (const v of Object.values(all)) assert.ok(v / T < 0.01);
  assert.ok(per.numberIsSixths / evs < 0.3);
});

test('deck: two cards in a row share no event', () => {
  const d = makeDeck(seeded(4)); let last = null; let same = 0;
  for (let t = 0; t < 300; t++) { const it = d(); if (last && it.evs.some((e) => last.evs.some((x) => x.id === e.id))) same++; last = it; }
  assert.ok(same < 15, `cards sharing an event: ${same}`);
});
