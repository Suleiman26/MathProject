// node --test src/topics/triangles/types/kind-edge.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lint, deckRules, sample, nums, passes, share, about } from './tri-testkit.mjs';
import { apart, sceneErrors, span } from './b5-kit.js';
import { blindSlide, rulesOf } from './b5-testkit.mjs';
import { POOL, TEXT, goodRange, makeDeck } from './kind-edge.js';

const cards = sample(makeDeck, seeded(8), 4001), rest = cards.slice(1);
/** the kind, from the three angles alone */
const kind = (a) => { const m = Math.max(...a); return m > 90 ? 'קהה' : m === 90 ? 'ישר' : 'חד'; };
const at = (c, x) => c.angles(x).map((p) => p[1]), okAll = (c) => span(1, 179).filter((x) => at(c, x).every((v) => v > 0));
test('the right places, recomputed from the three angles', () => {
  for (const c of cards) {
    const vals = span(c.lo, c.hi), his = c.kind === 'his', all = okAll(c);
    for (const x of vals) assert.equal(at(c, x).reduce((s, v) => s + v), 180);
    const first = all.find((x) => (his ? kind(at(c, x)) !== 'חד' : kind(at(c, x)) !== 'קהה')); assert.equal(first, c.answer); assert.ok(vals.includes(first));
    const want = his ? all.find((x) => kind(at(c, x)) === 'קהה') : c.kind === 'up' ? all.find((x) => kind(at(c, x)) === 'חד') : all.filter((x) => x < 90 && kind(at(c, x)) === 'קהה').pop();
    assert.equal(want, c.last); assert.equal(all.filter((x) => kind(at(c, x)) === 'חד').length, c.count);
    assert.ok(apart(c.lo, c.hi, c.answer, 0.14)); assert.ok(Math.abs(c.start - c.answer) >= 8 && c.start > c.lo && c.start < c.hi);
  }
});
/** a message says a kind only where it is true for the angles it names */
function honest(msg, c, v) {
  lint(msg);
  const m = /(?:כאן|כאשר) \[\[∢(.) = (\d+(?:\.\d+)?)°\]\]/.exec(msg); if (!m) return;
  const x = at(c, v), i = c.l.indexOf(m[1]); assert.ok(Math.abs(x[i] - Number(m[2])) < 1e-9, `${msg} for ${v}`);
  const k = /(חד|קהה|ישר) זווית/.exec(msg); if (k) assert.equal(k[1], kind(x), msg);
  if (/זווית ישרה/.test(msg)) assert.equal(kind(x), 'ישר');
}
test('the frozen table: every range is good, every ∢B from 30 to 65 is there', () => {
  for (const p of POOL) assert.ok(goodRange(p), `${p}`);
  assert.equal(new Set(POOL.map(String)).size, POOL.length); assert.deepEqual([...new Set(POOL.map((p) => p[0]))], span(30, 65).filter((b) => b !== 46));
});
test('messages', () => {
  const seen = new Set();
  for (const c of cards) {
    if (seen.has(c.sig + c.lo + c.hi)) continue; seen.add(c.sig + c.lo + c.hi);
    [c.text, c.ask1, c.ask2, c.ask3, c.solved1, c.solved2, c.solved3].forEach((t) => lint(t)); honest(c.solved1, c, c.answer); honest(c.solved2, c, c.last);
    for (const x of span(c.lo, c.hi)) { const r = c.check1(x); assert.equal(!!r.ok, x === c.answer); if (!r.ok) { honest(r.msg, c, x); assert.ok(!nums(r.msg).includes(c.kind === 'his' ? 90 : c.answer)); } }
    for (let v = -3; v <= 200; v += 0.5) for (const [f, right] of [[c.check2, c.last], [c.check3, c.count]]) {
      const r = f([`${v}°`]); if (v === right) { assert.ok(passes(r)); continue; }
      assert.ok(r.ok && !r.ok[0] && r.msgs.length === 1, `${v}`); if (f === c.check2) { honest(r.msgs[0], c, v); assert.ok(!nums(r.msgs[0]).includes(right), r.msgs[0]); } else { lint(r.msgs[0]); assert.ok(!nums(r.msgs[0]).includes(right) || c.count === 89, r.msgs[0]); }
    }
    assert.match(c.check3([String(c.count + 1)]).msgs[0], /סופרים מ-/); assert.match(c.check3([String(c.count - 1)]).msgs[0], /כולל שניהם/);
  }
  lint(TEXT.lesson);
});
test('the picture over the whole range, for every ∢B', () => {
  const seen = new Set(); let low = 999, high = 0;
  for (const c of cards) {
    const k = `${c.b},${c.lo},${c.hi},${c.flip}`; if (seen.has(k)) continue; seen.add(k); let h = null;
    for (let x = c.lo; x <= c.hi; x += 0.5) { const s = c.draw(x); h = h ?? s.h; assert.equal(s.h, h); assert.deepEqual(sceneErrors(s), [], `${k} at ${x}`); }
    assert.deepEqual(sceneErrors(c.draw(c.answer, { over: true })), []); low = Math.min(low, h); high = Math.max(high, h);
  }
  console.log(`stages ${low}-${high}px, ${POOL.length} ranges`);
});
test('the deck and the blind rates', () => {
  assert.equal(cards[0].kind, 'his'); assert.equal(rest.filter((c) => c.kind === 'his').length, 0);
  const n = deckRules(rest, 70, (c) => c.kind); about(share(rest, (c) => c.start > c.answer), 0.5, 0.1);
  about(share(rest, (c) => (c.answer - c.lo) / (c.hi - c.lo) < 0.5), 0.5, 0.35);
  console.log(`different cards ${n + 1}; start above the answer ${share(rest, (c) => c.start > c.answer).toFixed(2)}, answer in the left half ${share(rest, (c) => (c.answer - c.lo) / (c.hi - c.lo) < 0.5).toFixed(2)}`);
  console.log('step 1', blindSlide(rest.map((c) => ({ vals: span(c.lo, c.hi), answers: [c.answer], start: c.start }))));
  console.log('step 2', JSON.stringify(rulesOf(rest, (c) => c.last, { 'edge + 1': (c) => c.answer + 1, 'edge - 1': (c) => c.answer - 1, edge: (c) => c.answer, '91': () => 91 })));
  console.log('step 3', JSON.stringify(rulesOf(rest, (c) => c.count, { 'B - 1': (c) => c.b - 1, B: (c) => c.b, 'last value': (c) => c.last, '89': () => 89, '90 - last': (c) => 90 - c.last })));
});
