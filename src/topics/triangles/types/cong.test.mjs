// node --test --test-concurrency=2 src/topics/triangles/types/cong.test.mjs   (batch A5, chapter 4: tri-4-1-a, 4-1-c, 4-1-g)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { textErrors, layout, snugH } from '../../../components/geo/geo-core.js';
import { about, angle, deckRules, figOk, len, lint, maths, nums, passes, places, refused, sample, share } from './tri-testkit.mjs';
import { blind, longest, shortest } from './a2-testkit.mjs';
import { ANGLES, SIDES, THEOREMS, nameOf } from './a5-kit.js';
import * as MV from './match-value.js';
import * as LO from './letter-order.js';
import * as WM from './what-missing.js';

const near = (a, b, e = 1e-6, at = '') => assert.ok(Math.abs(a - b) < e, `${at} ${a} is not ${b}`);
/** a part of a drawn triangle, measured in the drawing */
const measure = (fig, L, el) => (el[0] === 's' ? len(fig, L[+el[1]] + L[+el[2]]) : angle(fig, L[+el[1]], ...[0, 1, 2].filter((i) => i !== +el[1]).map((i) => L[i])));
/** batch A3's rule: every two sides / angles of one triangle differ enough to be seen, and nothing looks like 90 */
function noLookAlike(fig, L) {
  const S = SIDES.map((e) => measure(fig, L, e)), A = ANGLES.map((e) => measure(fig, L, e));
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { assert.ok(Math.abs(S[i] - S[j]) >= 0.05 * Math.max(S[i], S[j]), `sides of ${L}`); assert.ok(Math.abs(A[i] - A[j]) > 3, `angles of ${L}: ${A}`); }
  A.forEach((a) => assert.ok(Math.abs(a - 90) > 1, `${L} looks right-angled`));
}
/** equal marks of the whole drawing are equal, different ones are not */
function marksTrue(fig) {
  const g = {};
  for (const s of fig.sides) if (s.ticks) (g[`t${s.ticks}`] ||= []).push(len(fig, s.a + s.b));
  for (const a of fig.angles) if (a.arcs) (g[`r${a.arcs}`] ||= []).push(angle(fig, a.v, a.a, a.b));
  for (const x of Object.values(g)) { assert.equal(x.length, 2); near(x[0], x[1], 1e-6); }
}
const eqParts = (s) => { const p = maths(s)[0] ?? s; return p.replace(/[\[\]]/g, '').split(' = '); };
const norm = (n) => (n[0] === '∢' ? n : [...n].sort().join(''));

test('4-1-a: the letters carry the value over', () => {
  const cards = sample(MV.makeDeck, seeded(11), 4000);
  const n = deckRules(cards, 3500); console.log('4-1-a different cards', n);
  for (const c of cards) {
    const [t1, t2] = maths(c.title)[0].split(' ≅ ').map((x) => x.slice(1)); assert.equal(t1, c.L1); assert.equal(t2, c.L2);
    assert.equal(new Set(t1 + t2).size, 6);
    const [q1] = maths(c.one.ask).slice(-1); assert.equal(c.one.right, t2[t1.indexOf(q1)]);
    // step 2, from what is read only: the question, and the first triangle's printed measures
    const q = maths(c.ask)[0], from = [...q.replace('∢', '')].map((x) => t1[t2.indexOf(x)]).join('');
    let want;
    if (c.kind === 'side') { const p = Object.fromEntries(c.fig.sides.map((s) => [norm(s.a + s.b), +s.value])); want = p[norm(from)]; Object.values(p).forEach((v) => assert.ok(v >= 5 && v <= 15)); }
    else { const g = Object.fromEntries(maths(c.text).filter((x) => x.includes('=')).map((x) => [x[1], +x.match(/(\d+)°/)[1]])); assert.equal(Object.keys(g).length, 2); want = g[from] ?? 180 - Object.values(g).reduce((a, b) => a + b, 0); assert.equal(from in g, c.kind === 'given'); }
    assert.equal(c.answer, want); assert.ok(!q.includes(c.one.right) || c.kind === 'side', 'step 1 gives step 2');
    figOk(c.fig); const L2 = layout(c.fig2, { H: snugH(c.fig2) }); assert.deepEqual([...L2.errors, ...textErrors(L2)], []);
    [[c.fig, c.L1], [c.fig2, c.L2]].forEach(([f, L]) => noLookAlike(f, L));
    ANGLES.forEach((e) => near(measure(c.fig, c.L1, e), measure(c.fig2, c.L2, e), 1e-5));
    if (c.kind === 'side') { const k = SIDES.map((e, i) => measure(c.fig, c.L1, e) / c.len[2 - i]); k.forEach((x) => near(x, k[0], 1e-5)); }
    [c.title, c.text, c.ask, c.solved, c.cap, c.one.ask, c.one.why].forEach((x) => lint(x));
    c.one.opts.filter((o) => o.key !== c.one.right).forEach((o) => { const m = c.one.wrong(o.key); lint(m); assert.ok(!maths(m).includes(c.one.right)); });
    assert.ok(passes(c.check([String(c.answer)])));
    for (const v of new Set([0, 1, 7, 45, 90, 180, 200, 180 - c.answer, ...(c.len || c.angs)])) if (Math.abs(v - c.answer) > 1e-9) refused(c.check([String(v)])).forEach((m) => assert.ok(!nums(m).includes(c.answer), `${m} tells ${c.answer}`));
  }
  about(share(cards, (c) => c.kind === 'third'), 2 / 7); about(share(cards, (c) => c.kind === 'side'), 3 / 7);
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 3); for (const i of [0, 1, 2]) about(share(cards, (c) => c.i1 === i), 1 / 3);
  blind('4-1-a step 1', cards, (c) => c.one.right, { first: (c) => c.one.opts[0].key, 'same place in the alphabet': (c) => c.one.opts[[...c.L1].sort().indexOf(c.L1[c.i1])].key }, 0.4);
  const g = (c) => [c.answer], A = (c) => c.kind !== 'side';
  blind('4-1-a angles', cards.filter(A), (c) => c.answer, { '180 minus the two': (c) => 180 - nums(c.text).reduce((a, b) => a + b, 0), 'first number': (c) => nums(c.text)[0] }, 0.55); void g;
  blind('4-1-a sides', cards.filter((c) => !A(c)), (c) => c.answer, { biggest: (c) => Math.max(...c.len), smallest: (c) => Math.min(...c.len) }, 0.4);
});

test('4-1-g: only the right order keeps the three facts', () => {
  const cards = sample(LO.makeDeck, seeded(12), 2000);
  console.log('4-1-g different cards', deckRules(cards, 1950, (c) => c.kind));
  for (const c of cards) {
    const facts = c.eqs.map((e) => eqParts(e)), sideCount = facts.filter(([a]) => a[0] !== '∢').length;
    assert.equal(facts.length, 3); assert.ok(sideCount >= 1);
    // a writing is right when every fact joins letters in the same places
    const keeps = (k) => { const map = Object.fromEntries([...c.L1].map((x, i) => [x, k[i]])); return facts.every(([a, b]) => norm([...a].map((x) => map[x] || x).join('')) === norm(b)); };
    const ok = c.one.opts.filter((o) => keeps(o.key)); assert.deepEqual(ok.map((o) => o.key), [c.one.right]);
    c.one.opts.forEach((o) => assert.equal(maths(o.text)[0], `△${c.L1} ≅ △${o.key}`));
    // the facts stand in the matching order, in the text and in the drawing
    facts.forEach(([a, b]) => [...a.replace('∢', '')].forEach((x, i) => assert.equal(c.L1.indexOf(x), c.L2.indexOf(b.replace('∢', '')[i]))));
    assert.ok([136, 168, 200, 240].includes(c.h)); figOk(c.fig, { H: c.h }); marksTrue(c.fig); noLookAlike(c.fig, c.L1); noLookAlike(c.fig, c.L2);
    [...SIDES, ...ANGLES].forEach((e) => near(measure(c.fig, c.L1, e), measure(c.fig, c.L2, e), 1e-5));
    assert.equal(c.fig.sides.length + c.fig.angles.length, 6);
    if (c.th === 'SSA') { const a = c.facts.find((f) => f[0] === 'a'), s = c.facts.filter((f) => f[0] === 's').map((f) => [f, measure(c.fig, c.L1, f)]).sort((x, y) => y[1] - x[1]); assert.ok(!s[0][0].includes(a[1]), 'the angle faces the longer side'); }
    const q = maths(c.two.ask)[1], want = [...q].map((x) => (x === '∢' ? x : c.L2[c.L1.indexOf(x)])).join('');
    assert.equal(norm(c.two.right), norm(want)); assert.ok(!facts.some(([a]) => norm(a) === norm(q)), 'already given');
    [c.text, c.one.ask, c.one.why, c.two.ask, c.two.why, ...c.one.opts.map((o) => o.text), ...c.two.opts.map((o) => o.text)].forEach((x) => lint(x));
    for (const s of [c.one, c.two]) s.opts.filter((o) => o.key !== s.right).forEach((o) => { const m = s.wrong(o.key); lint(m); assert.ok(!maths(m).includes(s.right), m); });
    for (const o of c.one.opts) if (o.key !== c.L2) { const [x, y, g] = maths(c.one.wrong(o.key)); assert.ok(c.eqs.includes(g)); assert.notEqual(norm(y), norm(eqParts(g)[1])); assert.equal(x, eqParts(g)[0]); }
  }
  places(cards, (c) => c.one.opts.findIndex((o) => o.key === c.one.right), 4); places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3);
  const like = (a, b) => [...a].filter((x, i) => x === b[i]).length, score = (c, k) => c.one.opts.reduce((n, o) => n + (o.key === k ? 0 : like(k, o.key)), 0);
  blind('4-1-g step 1', cards.filter((c) => !c.marked), (c) => c.one.right, {
    alphabet: (c) => [...c.L2].sort().join(''), 'most like the others': (c) => c.one.opts.reduce((a, o) => (score(c, o.key) > score(c, a.key) ? o : a)).key,
    'letters as the first fact': (c) => { const [a, b] = eqParts(c.eqs[0]); const f = c.one.opts.find((o) => [...a.replace('∢', '')].every((x, i) => o.key[c.L1.indexOf(x)] === b.replace('∢', '')[i])); return f && f.key; },
  }, 1);      // the last one is a real reading of the convention (written facts only; the marked cards have no letters to copy)
  about(share(cards, (c) => c.marked), 0.5);
  blind('4-1-g step 2', cards, (c) => c.two.right, { first: (c) => c.two.opts[0].key, 'not in the facts': (c) => (c.two.opts.find((o) => !c.eqs.some((e) => norm(eqParts(e)[1]) === norm(o.key))) || {}).key }, 0.55);
});

test('4-1-c: the theorem, and "not enough" is really not enough', () => {
  const [SSS, SAS, ASA, AAS, SSA] = THEOREMS, cards = sample(WM.makeDeck, seeded(13), 3000), seen = {};
  console.log('4-1-c different cards', deckRules(cards, 2800), 'ready ambiguous triangles', WM.TWOS.length);
  let no = 0;
  for (const c of cards) {
    assert.deepEqual(c.steps.map((s) => s.opts.map((o) => o.key)), Array(3).fill([...THEOREMS, WM.NO]));
    assert.ok(c.steps.filter((s) => s.right === WM.NO).length <= 1); assert.equal(new Set(c.steps.map((s) => s.add.el)).size, 3);
    c.steps.forEach((s, n) => {
      const f = [...s.base, s.add].map((x) => ({ n: eqParts(x.eq)[0], m: eqParts(x.eq)[1], v: +x.val.match(/\d+/)[0] })), S = f.filter((x) => x.n[0] !== '∢'), A = f.filter((x) => x.n[0] === '∢');
      f.forEach((x) => [...x.n.replace('∢', '')].forEach((l, i) => assert.equal(c.L1.indexOf(l), c.L2.indexOf(x.m.replace('∢', '')[i]))));
      const common = S.length === 2 ? [...S[0].n].find((l) => S[1].n.includes(l)) : null;
      let want;
      if (S.length === 3) { want = SSS; const [a, b, d] = S.map((x) => x.v).sort((x, y) => x - y); assert.ok(a + b > d); }
      else if (S.length === 2) { const face = S.find((x) => !x.n.includes(A[0].n[1])); want = common === A[0].n[1] ? SAS : face.v > S.find((x) => x !== face).v ? SSA : WM.NO; }
      else if (S.length === 1) want = A.every((a) => S[0].n.includes(a.n[1])) ? ASA : AAS;
      else want = WM.NO;
      assert.equal(s.right, want); seen[want] = (seen[want] || 0) + 1;
      if (A.length > 1) assert.ok(A.reduce((t, a) => t + a.v, 0) <= 180);
      if (want === WM.NO) {
        no += 1; assert.ok(c.fig);
        const [k1, k2] = [c.L1, c.L2].map((L, z) => S.map((x) => len(c.fig, z ? x.m : x.n) / x.v)); [...k1, ...k2].forEach((k) => near(k, k1[0], 1e-6)); marksTrue(c.fig);                 // every given length, one scale
        A.forEach((a) => [[c.L1, a.n], [c.L2, a.m]].forEach(([L, x]) => near(measure(c.fig, L, `a${L.indexOf(x[1])}`), a.v, 1e-5)));                                       // every given angle
        const per = [c.L1, c.L2].map((L) => SIDES.reduce((t, e) => t + measure(c.fig, L, e), 0)); assert.ok(Math.abs(per[0] / per[1] - 1) > 0.08, 'they must not look congruent');
      }
      [s.ask, s.why, s.add.eq, s.add.val].forEach((x) => lint(x));
      s.opts.filter((o) => o.key !== s.right).forEach((o) => { const m = s.wrong(o.key); lint(m); assert.ok(!m.includes(s.right), `${m} tells ${s.right}`); });
      void n;
    });
    if (c.fig) { const L = layout(c.fig, { H: c.h }); assert.deepEqual([...L.errors, ...textErrors(L)], []); noLookAlike(c.fig, c.L1); noLookAlike(c.fig, c.L2); } else assert.ok(c.steps.every((s) => s.right !== WM.NO));
    [c.title, c.text].forEach((x) => lint(x)); if (c.cap) lint(c.cap);
  }
  about(no / cards.length, 2 / 3, 0.02); places(cards.filter((c) => c.fig), (c) => c.steps.findIndex((s) => s.right === WM.NO), 3);
  const all = cards.length * 3; console.log('4-1-c answers', Object.entries(seen).map(([k, v]) => `${k} ${(100 * v / all).toFixed(0)}%`).join(' · '));
  for (const k of [...THEOREMS, WM.NO]) assert.ok(seen[k] / all > 0.07 && seen[k] / all < 0.3, k);
  // counting sides and angles only, and always the same answer for a count
  const flat = cards.flatMap((c) => c.steps), count = (s) => s.all.filter((f) => f.el[0] === 's').length;
  const best = (n) => { const m = {}; flat.filter((s) => count(s) === n).forEach((s) => { m[s.right] = (m[s.right] || 0) + 1; }); return Object.keys(m).reduce((a, b) => (m[a] >= m[b] ? a : b)); }, B = [0, 1, 2, 3].map(best);
  blind('4-1-c a step', flat, (s) => s.right, { 'always the commonest': () => B[2], 'counting sides only': (s) => B[count(s)] }, 0.7);
  const three = share(cards, (c) => c.steps.every((s) => B[count(s)] === s.right)); console.log('4-1-c all three by counting', `${(100 * three).toFixed(0)}%`);
});
void longest; void shortest; void nameOf;
