/* Test helpers for the types built on TileStep (not shipped to the site). */
import assert from 'node:assert/strict';
import { judge, pick, waysOf } from './tile-step-core.js';

/** a seeded random (mulberry32) */
export function rng(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** every ordered filling as tile numbers (its own loop, not the shared one) */
export function orders(m, n) {
  let out = [[]];
  for (let k = 0; k < n; k++) out = out.flatMap((a) => Array.from({ length: m }, (_, i) => i).filter((i) => !a.includes(i)).map((i) => [...a, i]));
  return out;
}
/** what the student sees of a maths piece, in characters */
export const seen = (s) => s.replace(/\^\{([^}]*)\}/g, '$1').replace(/\^/g, '').length;
export function lintMath(s, where = '') {
  assert.ok(seen(s) <= 18, `too long: ${s} ${where}`);
  assert.ok(!/(^|[^\d])1[a-z]/.test(s), `1x: ${s}`);
  assert.ok(!/\^\{?1(?!\d)/.test(s), `power 1: ${s}`);
  assert.ok(!/\^\d\d/.test(s), `two digits after ^ without braces: ${s}`);
  assert.ok(!/\d\.\d{3,}|NaN|undefined|null/.test(s), `raw number: ${s}`);
}
export function lintText(t) {
  assert.ok(!/undefined|NaN|null/.test(t), t);
  assert.ok(!/\]\]\s*\[\[/.test(t), `two maths pieces side by side: ${t}`);
  assert.ok(!/\]\]\s*\./.test(t), `full stop after maths: ${t}`);
  assert.ok(!/\^/.test(t.replace(/\[\[.*?\]\]/g, '')), `^ outside maths: ${t}`);
  for (const m of t.matchAll(/\[\[(.*?)\]\]/g)) lintMath(m[1], t);
}
/** one card: the ways are counted a second time with `truth(tiles in slot order) → 'yes' | 'near' | 'no'`, the checker
    accepts exactly those, and every message passes the lint. Returns { ways, sets, wrong } */
export function checkCard(it, rules, truth, seeMsg) {
  assert.equal(new Set(it.tiles.map((t) => t.math)).size, it.tiles.length, 'two equal tiles');
  it.tiles.forEach((t) => { lintMath(t.math); assert.ok(t.say && !/[\^√]/.test(t.say)); });
  const keys = new Set(), all = new Set();
  let wrong = 0;
  for (const ids of orders(it.tiles.length, it.slots)) {
    const ts = pick(it, ids);
    const want = truth(ts);
    const r = judge(it, rules, ids, []);
    assert.equal(r.kind, { yes: 'new', near: 'near', no: 'bad' }[want], `${JSON.stringify(it)} ${ids}`);
    all.add(r.key);
    lintText(r.msg);
    if (want === 'yes') { keys.add(r.key); lintMath(rules.way(ts, it)); assert.equal(judge(it, rules, ids, [r.key]).kind, 'dup'); }
    else wrong += 1;
    if (seeMsg) seeMsg(r, ts, want);
  }
  lintText(rules.dup);
  const ways = waysOf(it, rules);
  assert.deepEqual(ways.map((w) => w.key).sort(), [...keys].sort());
  assert.ok(ways.length >= it.need, 'fewer ways than asked');
  return { ways: keys.size, sets: all.size, wrong };
}
/** share of blind students (a new random filling each time) who find `need` ways before the third wrong check */
export function blindPass(it, rules, r, orderOf) {
  let sets = new Map();
  for (const ids of orders(it.tiles.length, it.slots)) { const k = rules.same(ids); if (!sets.has(k)) sets.set(k, ids); }
  sets = [...sets.values()].filter((ids) => !orderOf || orderOf(ids));
  let got = 0, bad = 0;
  while (sets.length && bad < 3 && got < it.need) {
    const ids = sets.splice(Math.floor(r() * sets.length), 1)[0];
    const k = judge(it, rules, ids, []).kind;
    if (k === 'new') got += 1; else if (k === 'bad') bad += 1;
  }
  return got >= it.need;
}
