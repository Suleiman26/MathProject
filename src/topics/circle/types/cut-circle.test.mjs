// node --test src/topics/circle/types/cut-circle.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, CARDS, FIRST, TEXT, spec, ask1, ask2, line, angleOf, angleLine, check2, msg2, solved1, solved2 } from './cut-circle.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, passes } from './circ-testkit.mjs';
import { checkSlide, lint as lintSlide } from '../../../components/slide/slide-testkit.mjs';

const N = 3000, cards = sample(makeDeck, seeded(21), N);
/** "ב-8 חלקים כל זווית היא (בערך) 45°": the claim, read back from the text */
function claim(m) {
  const g = /^(?:בשני חלקים|ב-\[\[(\d+)\]\] חלקים) כל זווית היא (בערך )?\[\[([\d.]+)°\]\]/.exec(m); if (!g) return null;
  const n = g[1] ? Number(g[1]) : 2, a = Number(g[3]); return { n, ok: g[2] ? Math.abs(360 / n - a) <= 0.05 && Math.abs(360 / n - a) > 1e-9 : Math.abs(360 / n - a) < 1e-9 };
}
test('step 1: one right place of 35, true messages, the open picture hides the angle', () => {
  const out = checkSlide({
    makeDeck: () => makeDeck(seeded(4)), n: N,
    spec: (it) => ({ ...spec(it), says: `ב-${it.n} חלקים`, other: { ...it, n: it.n + 1, deg: 1 }, truth: (v, m) => { const c = claim(m); return c && c.n === v && c.ok; } }),
  });
  console.log('cir-2-1-e', JSON.stringify(out)); assert.equal(out.places, 35); assert.equal(out.cards, CARDS); assert.ok(CARDS >= 40);
  for (const it of cards) { assert.equal(spec(it).pic({ v: 7, tested: 6, over: false }).angle, null); assert.match(spec(it).pic({ v: it.n, tested: null, over: true }).angle, new RegExp(`${it.deg}°`)); }
});
test('"בערך" only when the angle was rounded', () => {
  assert.deepEqual([16, 25, 32, 7, 11, 36].map((v) => [angleOf(v).text, angleOf(v).about]), [['22.5°', false], ['14.4°', false], ['11.25°', false], ['51.4°', true], ['32.7°', true], ['10°', false]]);
  for (let v = 2; v <= 360; v++) assert.ok(claim(angleLine(v)).ok, angleLine(v));
});
test('step 2: the right number from the shown text, every message true', () => {
  const hit = {};
  for (const it of cards) {
    const a = Number(/\[\[(\d+)°/.exec(ask1(it))[1]), d = Number(/\[\[(\d+)°/.exec(ask2(it))[1]), m = 360 / (a - d);
    assert.ok(Number.isInteger(m) && a - d > 0 && m <= 36 && m >= it.n + 2); assert.ok(passes(check2(it, [String(m)])));
    const tries = { 'one more': it.n + 1, 'one less': it.n - 1, 'n + drop': it.n + d, 'the angle': a - d, 'the drop': d, 'the same': it.n, 'twice': 2 * it.n };
    for (const [k, v] of Object.entries(tries)) {
      if (v === m) { hit[k] = (hit[k] || 0) + 1; continue; }
      const { ok, msgs } = check2(it, [String(v)]); assert.deepEqual(ok, [false]); lint(msgs[0], { fb: true }); noStop(msgs[0]);
      const c = claim(msgs[0]); assert.ok(c ? c.ok && c.n === v : v === 1 || (v === a - d && /הזווית החדשה/.test(msgs[0])), msgs[0]);
    }
    for (const v of [0, 1, 2.5, 400, 5000]) lint(msg2(it, v), { fb: true });
    [ask1(it), ask2(it), solved1(it), solved2(it), line(it.n), line(2)].forEach((s) => { lint(s); lintSlide(s); });
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('cir-2-1-e step 2 shortcuts', JSON.stringify(out));
  for (const v of Object.values(out)) assert.ok(v < 0.4);
});
test('his 40° first; every target comes', () => {
  assert.equal(makeDeck(seeded(1))().n, 9); assert.equal(FIRST[0].drop, 10); assert.equal(solved2(FIRST[0]), 'הזווית החדשה היא [[30°]], ו-[[{360°|30°} = 12]] חלקים');
  for (const n of [5, 6, 8, 9, 10, 12, 15, 18, 20, 24]) assert.ok(share(cards, (c) => c.n === n) > 0.05, n);
  assert.match(solved1(FIRST[0]), /^\[\[\{360°\|9\} = 40°\]\]/);
  Object.values(TEXT).forEach((s) => lint(s));
});
