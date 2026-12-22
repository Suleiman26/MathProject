// node --test src/topics/pythagoras/types/two-triangles.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { badgeErrors, badgeSpot, inPoly, layout, textErrors } from '../../../components/geo/geo-core.js';
import { clearSpot } from '../../../components/geo/interact-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { makeDeck, check, wrongMsg, light, askSpots, tapStep, KINDS, TEXT } from './two-triangles.js';
import { about, len, lint, nums, passes, refused, sample, share, solvedTrue } from './y1-testkit.mjs';

const T0 = performance.now(), cards = sample(makeDeck, seeded(2), 3000), T1 = performance.now(), uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const key = (s) => [s.a, s.b].sort().join('');
test('the truth from the drawing the student taps: which triangle, the shared side, the asked side', () => {
  for (const c of cards) {
    const known = Object.fromEntries(c.open.sides.filter((s) => s.value).map((s) => [key(s), +s.value])), [shared, asked] = nums2(c.text), tri = [c.one, c.two];
    assert.equal(Object.keys(known).length, 3); const count = (t) => [t[0] + t[1], t[1] + t[2], t[0] + t[2]].filter((x) => known[x]).length;
    assert.deepEqual(tri.map(count), [2, 1]); assert.ok(tri.every((t) => [...shared].every((l) => t.includes(l)))); assert.ok(!known[shared] && !known[asked] && [...asked].every((l) => c.two.includes(l)));
    // in each triangle the hypotenuse is the side that does not touch its square
    const solve = (t, want, val) => { const v = c.fig.angles.find((a) => [a.v, a.a, a.b].sort().join('') === t).v, sides = [t[0] + t[1], t[1] + t[2], t[0] + t[2]], hyp = sides.find((x) => !x.includes(v)); return want === hyp ? Math.hypot(...sides.filter((x) => x !== hyp).map(val)) : Math.sqrt(val(hyp) ** 2 - val(sides.find((x) => x !== hyp && x !== want)) ** 2); };
    const s = solve(c.one, shared, (x) => known[x]), end = solve(c.two, asked, (x) => (x === shared ? s : known[x]));
    assert.ok(Number.isInteger(s) && Number.isInteger(end)); assert.ok(passes(check({ ...c }, 0, [String(s)])) && passes(check({ ...c }, 1, [String(end)]))); solvedTrue(c.solved.flat());
    for (const x of c.fig.sides) assert.ok(Math.abs(len(c.fig, x.a, x.b) - Number(x.value)) < 1e-6);
    for (const a of c.fig.angles) assert.ok(Math.abs(len(c.fig, a.v, a.a) ** 2 + len(c.fig, a.v, a.b) ** 2 - len(c.fig, a.a, a.b) ** 2) < 1e-6);
  }
});
const nums2 = (s) => [...s.matchAll(/\[\[([A-Z]{2})\]\]/g)].map((m) => m[1]);
test('blind taps are a coin: larger, upper, right-hand, first in the list, first in the alphabet', () => {
  const at = (c, id) => { const L = layout(c.open, { H: c.h }), g = L.regions.find((x) => x.id === id); return { c: g.c, area: Math.abs(g.pts.reduce((s, p, i) => { const q = g.pts[(i + 1) % 3]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) }; };
  const some = cards.slice(0, 1200), two = some.map((c) => [at(c, 'one'), at(c, 'two')]), pct = (f) => two.filter(f).length / two.length;
  const out = { smaller: pct(([a, b]) => a.area < b.area), upper: pct(([a, b]) => a.c[1] < b.c[1]), rightHand: pct(([a, b]) => a.c[0] > b.c[0]), first: share(some, (c) => c.targets[0].id === 'one'), abc: share(some, (c) => c.one < c.two) };
  console.log('cards', uniq.length, 'of', KINDS.length, 'blind', out, 'ms per card', ((T1 - T0) / cards.length).toFixed(2));
  about(out.smaller, 0.5, 0.05); about(out.upper, 0.5, 0.08); about(out.rightHand, 0.5, 0.08); about(out.first, 0.5, 0.05); about(out.abc, 0.5, 0.08);
});
test('every drawing: clear, the known numbers and the letters never move between the steps, a tap means one triangle', () => {
  for (const c of cards.slice(0, 1200)) {
    const L = layout(c.fig, { H: c.h }), O = layout(c.open, { H: c.h }); assert.deepEqual(textErrors(L), [], c.sig); assert.deepEqual(textErrors(O), [], c.sig); assert.ok(c.h <= 200);
    for (const t of O.texts) assert.ok(L.texts.some((x) => x.text === t.text && x.for === t.for && Math.hypot(x.x - t.x, x.y - t.y) < 0.01), `${c.sig} ${t.text} moves`);
    assert.deepEqual(tapOk(tapStep(c)), [], c.sig);
    for (const id of ['one', 'two']) assert.deepEqual(badgeErrors({ ...O, texts: L.texts }, badgeSpot(O, id)), [], `${c.sig}: the badge of ${id} meets a "?"`);
    assert.equal(askSpots(c).length, 2); assert.ok(!O.texts.some((t) => t.for === c.sharedId || t.for === c.askedId));
    for (const id of ['one', 'two']) { assert.ok(clearSpot(O, id, ['one', 'two'])); const g = O.regions.find((x) => x.id === id); assert.ok(inPoly(g.c, g.pts)); const s = g.pts.map((p, i) => Math.hypot(p[0] - g.pts[(i + 1) % 3][0], p[1] - g.pts[(i + 1) % 3][1])); assert.ok(Math.min(...s) >= 40, `${c.sig} ${Math.min(...s)}`); }
  }
  const c = cards[0]; assert.equal(light(c, ['done']).veil[c.askedId], 'wait'); assert.equal(light(c, ['done', 'shown']).veil[c.sharedId], 'shown');
});
test('no two sides of one triangle look equal without a mark: legs 10% apart or more, a leg and its marked hypotenuse 7%', () => {
  for (const c of cards) for (const t of [c.one, c.two]) {
    const v = c.fig.angles.find((a) => [a.v, a.a, a.b].sort().join('') === t).v, s = [t[0] + t[1], t[1] + t[2], t[0] + t[2]].map((x) => ({ leg: x.includes(v), n: len(c.fig, x[0], x[1]), x }));
    for (const p of s) for (const q of s) if (p.n < q.n) assert.ok((q.n - p.n) / q.n >= (p.leg && q.leg ? 0.1 : 0.07), `${c.sig} ${t}: ${p.x} ${p.n.toFixed(1)}, ${q.x} ${q.n.toFixed(1)}`);
    assert.equal(new Set(s.map((x) => x.n.toFixed(6))).size, 3);
  }
});
test('messages: true for the number, no number that is not found yet; no chain twice in a row', () => {
  for (const t of [TEXT.lesson, TEXT.ask, TEXT.hint, TEXT.empty]) lint(t);
  for (let i = 1; i < cards.length; i++) assert.notEqual(parseInt(cards[i].sig, 10), parseInt(cards[i - 1].sig, 10));
  assert.equal(uniq.length, 39); assert.equal(KINDS.length, 39); about(share(cards, (c) => c.kind === 'bck'), 0.5, 0.04);
  for (const c of cards.slice(0, 400)) {
    lint(c.text); lint(c.tapMsg); lint(c.tapOk); const g = c.given, [s, end] = c.answers, k3 = c.open.sides.map((x) => +x.value), [a, b] = k3, L2 = [...k3, s];
    for (const k of [0, 1]) for (const v of [...Array.from({ length: 150 }, (_, i) => i / 2 - 1), a + b, s * s, end * end, s + g, Math.abs(g - s), ...L2.flatMap((x) => L2.flatMap((y) => [x + y, x * x + y * y, Math.round(100 * Math.hypot(x, y)) / 100, Math.round(100 * Math.sqrt(Math.abs(x * x - y * y))) / 100]))]) {
      if (Math.abs(v - c.answers[k]) < 1e-6) continue; const t = wrongMsg(c, k, v); lint(t); for (const x of c.answers.slice(k)) assert.ok(!nums(t).includes(x) || x === v, `${c.sig} ${k} ${v} ${t}`);
      if (/ארוכה מ-/.test(t)) assert.ok(v <= nums(t)[0] && nums(t)[0] < c.answers[k]); if (/ארוך מהצלע/.test(t)) assert.ok(v >= nums(t)[0] && nums(t)[0] > c.answers[k]); if (/חיברתם את האורכים/.test(t)) assert.equal(v, k ? s + g : a + b); if (/חיסרתם/.test(t)) assert.ok(L2.some((x) => L2.some((y) => x - y === v))); if (/במשולש השני/.test(t)) assert.equal(v, g);
    }
  }
  const c = { ...cards[0] }; refused(check(c, 0, ['1.5'])); assert.ok(check(c, 0, ['1.5']).note);
});
