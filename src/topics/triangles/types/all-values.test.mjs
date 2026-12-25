// node --test src/topics/triangles/types/all-values.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, textErrors, snugH } from '../../../components/geo/geo-core.js';
import { greenOf, makeDeck, TEXT, valuesOf, keyOf, checkAll } from './all-values.js';
import { sample, deckRules, lint, nums, share, about, angle } from './tri-testkit.mjs';

const cards = sample(makeDeck, seeded(33), 3000), V = (...x) => ({ chips: x.map(String), box: '' });
/* every isosceles triangle in half degrees that has the angle g → the other angles */
const search = (g) => { const out = new Set(); for (let b = 0.5; b < 90; b += 0.5) { const t = [b, b, 180 - 2 * b], i = t.indexOf(g); if (i < 0) continue; t.forEach((x, k) => { if (k !== i) out.add(x); }); } return [...out].sort((x, y) => x - y); };
const all = [...new Map(cards.map((c) => [c.g, c])).values()];
test('the values = a search over every isosceles triangle; one or three', () => {
  for (const c of all) { assert.equal(nums(c.text)[0], c.g); assert.deepEqual(c.right, search(c.g)); assert.deepEqual(valuesOf(c.g), c.right); assert.notEqual(c.g, 60); assert.equal(c.right.length, c.g >= 90 ? 1 : 3); assert.equal(checkAll(c.g, c.answer).ok, true); }
});
test('every wrong value: a true message; missing, twice, in the box, another order', () => {
  for (const c of all) {
    const g = c.g;
    for (const v of [-10, 0, 0.5, 33.25, 180, 210, ...Array.from({ length: 179 }, (_, i) => i + 1)]) { if (c.right.includes(v)) continue;
      const r = c.check(V(v)); assert.equal(r.ok, false); lint(r.msg); assert.deepEqual(r.bad, [0]);
      const n = nums(r.msg), t = 180 - g - v;
      if (/השלישית היא/.test(r.msg)) { assert.ok(Math.abs(n[0] + n[1] + n[2] - 180) < 0.011 && t > 0); assert.equal(new Set(n).size, 3); assert.deepEqual(n.slice(0, 2), [g, v]); }
      else if (/הסכום של שתי/.test(r.msg)) assert.equal(v + g, 180);
      else if (/הן יחד/.test(r.msg)) assert.ok(n[2] === g + v && n[2] >= 180);
      else assert.ok(v <= 0 || v >= 180);
      assert.ok(!c.right.some((x) => x !== g && n.includes(x) && x !== t), `${g}: ${r.msg}`);
    }
    // some of the right values (#240): a yellow line, never a mistake, all of them green; next to a wrong one the right ones are green too
    if (c.right.length > 1) for (let m = 1; m < 2 ** c.right.length - 1; m++) {
      const some = c.right.filter((_, i) => (m >> i) & 1), note = some.length === c.right.length - 1 ? TEXT.missing : TEXT.missing2;
      for (const v of [V(...some), { chips: some.slice(1).map(String), box: String(some[0]) }]) {
        const q = c.check(v); assert.ok(q.empty && q.part && !q.msg && !q.bad); assert.equal(q.note, note);
        assert.equal(q.value.box, ''); assert.deepEqual(q.value.chips.map(Number).sort((x, y) => x - y), some); assert.ok(greenOf(q.value).every(Boolean));
        assert.ok(c.check({ ...q.value, chips: [...q.value.chips, ...c.right.filter((x) => !some.includes(x)).map(String)] }).ok);
      }
      const w = c.check({ chips: [...some.map(String), '1'], box: '' }); assert.ok(!w.ok && !w.empty); assert.deepEqual(w.bad, [some.length]); assert.deepEqual(greenOf(w.value), [...some.map(() => true), false]);
      const b = c.check({ chips: ['1'], box: String(some[0]) }); assert.deepEqual(b.value, { chips: ['1', String(some[0])], box: '', good: [some[0]] }); assert.deepEqual(greenOf(b.value), [false, true]); assert.deepEqual(b.bad, [0]);
      assert.equal(c.check(V(some[0], ...some)).note, note); assert.deepEqual(greenOf(c.check(V(some[0], ...some)).value).filter(Boolean).length, some.length);
    }
    const twice = c.check(V(...c.right, c.right[0])); assert.equal(twice.empty, true); assert.equal(twice.note, TEXT.dup);
    assert.equal(c.check({ chips: c.right.slice(1).map(String), box: `${c.right[0]}°` }).ok, true);
    assert.equal(keyOf(V(10, 20)), keyOf({ chips: ['20'], box: '10' })); assert.equal(c.check(V()).empty, true);
  }
});
test('drawings: both cases, exact, every angle printed; texts; the deck', () => {
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of all) {
    [c.text, c.solved, c.corner[0].text, ...c.cases.map((x) => x.cap)].forEach((t) => lint(t));
    assert.equal(c.cases.length, c.g < 90 ? 2 : 1);
    for (const k of c.cases) { const L = layout(k.fig, { H: snugH(k.fig) }); assert.deepEqual([...L.errors, ...textErrors(L)], [], c.sig);
      const A = angle(k.fig, 'A', 'B', 'C'), B = angle(k.fig, 'B', 'A', 'C'); assert.ok(Math.abs((k.id === 'base' ? B : A) - c.g) < 1e-6);
      for (const [v, x] of [['A', A], ['B', B], ['C', B]]) { const s = k.fig.angles.find((a) => a.v === v); assert.equal(parseFloat(s.value), Math.round(x * 100) / 100); } }
  }
  about(share(cards, (c) => c.right.length === 1), 1 / 3); console.log('different cards', deckRules(cards, 50));
});
