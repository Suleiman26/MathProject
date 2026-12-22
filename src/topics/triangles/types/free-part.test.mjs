// node --test src/topics/triangles/types/free-part.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { about, angle, deckRules, len, lint, maths, places, sample, share } from './tri-testkit.mjs';
import { drawingOk, rate, roomOf, short, tapStep } from './b3-testkit.mjs';
import { CASES, KINDS, LETTERS, makeDeck, SHAPES, TEXT, THEOREMS } from './free-part.js';

const cards = sample(makeDeck, seeded(41), 2700);
/** a part as it is written: 'AB' or '∢B' / '∢BAC' inside the triangle t → its measure */
const measure = (fig, t, s) => { if (s[0] !== '∢') return len(fig, s); const n = s.slice(1), v = n.length === 3 ? n[1] : n, [a, b] = n.length === 3 ? [n[0], n[2]] : [...t].filter((x) => x !== v); return angle(fig, v, a, b); };
const inside = (t, s) => (s[0] !== '∢' ? [...s].every((x) => t.includes(x)) : [...s.slice(1)].every((x) => t.includes(x)));
/** three equal pairs → the theorem, worked out from their places in the first triangle */
function theoremOf(t, parts) {
  const S = parts.filter((p) => p[0] !== '∢'), A = parts.filter((p) => p[0] === '∢').map((p) => (p.length === 4 ? p[2] : p[1]));
  if (S.length === 3) return 'צ.צ.צ';
  if (S.length === 2) return [...S[0]].find((x) => S[1].includes(x)) === A[0] ? 'צ.ז.צ' : 'צ.צ.ז';
  return A.every((v) => S[0].includes(v)) ? 'ז.צ.ז' : 'ז.ז.צ';
}
test('deck', () => { console.log('cards', deckRules(cards, 1500), Object.entries(SHAPES).map(([k, v]) => `${k} ${v.length}`).join(' '), 'kinds', KINDS.length, LETTERS.length); [TEXT.ask1, TEXT.ask2, TEXT.hint, TEXT.empty, TEXT.lesson].forEach((t) => lint(t)); for (const i of [0, 1, 2]) about(share(cards, (c) => c.th === i), 1 / 3); });
test('the two triangles really are congruent in the written order; what is given is true', () => {
  for (const c of cards) {
    const [T, U] = c.tris;
    for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) assert.ok(Math.abs(len(c.fig, T[i] + T[j]) - len(c.fig, U[i] + U[j])) < 1e-6, c.sig);
    for (const e of c.eqs) {
      const [x, y] = e.split(' = '), a = inside(T, x) ? [x, y] : [y, x];
      assert.ok(Math.abs(measure(c.fig, T, a[0]) - measure(c.fig, U, a[1])) < 1e-6, e);
      // the given pair is a pair of matching parts
      const at = (t, s) => (s[0] === '∢' ? [s.length === 4 ? s[2] : s[1]] : [...s]).map((ch) => t.indexOf(ch)).sort().join(); assert.equal(at(T, a[0]), at(U, a[1]));
    }
  }
});
test('the free part is the only equality that is not given; the theorem follows from the three', () => {
  for (const c of cards) {
    const [T, U] = c.tris, name = (id) => c.tap.targets.find((t) => t.id === id).name, all = c.eqs.join(' ');
    const own = c.tap.targets.filter((t) => { const n = t.name; if (n[0] === '∢') { const v = n.length === 4 ? n[2] : n[1]; return CASES[c.kind].fig === 'over' ? T.includes(v) && U.includes(v) : false; } return inside(T, n) && inside(U, n); }).map((t) => t.id);
    if (CASES[c.kind].fig === 'bow') assert.equal(c.tap.right.length, 2); else assert.deepEqual(own, c.tap.right);
    c.tap.right.forEach((id) => assert.ok(!all.split(/ = | /).includes(name(id))));
    const parts = [...c.eqs.map((e) => e.split(' = ').find((s) => inside(T, s))), name(c.tap.right.find((id) => { const n = name(id); return n[0] !== '∢' ? inside(T, n) : inside(T, n) || CASES[c.kind].fig === 'over'; }))];
    assert.equal(c.choice.right, theoremOf(T, parts), c.sig);
    assert.ok(c.tap.targets.length >= 5);
  }
});
test('messages', () => {
  for (const c of cards) {
    for (const [id, m] of tapStep({ ...c.tap, fig: c.fig, h: c.h })) {
      const n = c.tap.targets.find((t) => t.id === id).name;
      if (m.includes('כבר כתוב')) assert.ok(c.eqs.some((e) => e.split(' = ').includes(n) && m.includes(`[[${e}]]`)), m); else { assert.ok(m.includes(`[[${n}]]`)); assert.ok(!c.eqs.some((e) => e.split(' = ').includes(n)), m); }
      if (m.includes('לא נתון')) assert.ok(c.tris.some((t) => inside(t, n)), m);
      if (m.includes('היא לא')) assert.ok(!c.tris.some((t) => inside(t, n)), m);
      const right = c.tap.right.map((x) => c.tap.targets.find((t) => t.id === x).name); assert.ok(!right.some((x) => m.includes(`[[${x}]]`)));
    }
    [c.intro, c.goal, c.choice.why, c.tap.solved].forEach((t) => lint(t)); c.eqs.forEach((e) => assert.ok(e.length <= 14));
    for (const t of THEOREMS) if (t !== c.choice.right) { lint(c.choice.wrong(t)); short(c.choice.wrong(t), 90); }
    assert.ok(maths(c.choice.why)[0].includes(`△${c.tris[0]} ≅ △${c.tris[1]}`));
  }
  places(cards, (c) => c.choice.opts.findIndex((o) => o.key === c.choice.right), 5);
});
test('every drawing, and a clear spot for every part', () => {
  let min = [1e9], n = 0, free = 1e9;
  for (const c of cards.slice(0, 900)) {
    assert.ok(c.h); const key = `${c.kind}${c.shape}${c.turn}${c.letters.join('')}`;
    // equal sides that are not given are equal because of the theorem that is asked: allowed for matching sides only
    const [T, U] = c.tris, allow = [[0, 1], [1, 2], [0, 2]].flatMap(([i, j]) => [`${T[i]}${T[j]}=${U[i]}${U[j]}`, `${U[i]}${U[j]}=${T[i]}${T[j]}`]);
    drawingOk(key, c.fig, { h: c.h, allow, parts: c.tris.map((t) => [...t]) });
    const L = layout(c.fig, { H: c.h }), ids = c.tap.targets.map((t) => t.id); if (n++ < 150) for (const id of ids) { const a = roomOf(L, id, ids); if (a < min[0]) min = [a, id, key]; if (c.tap.right.includes(id)) free = Math.min(free, a); }
  }
  console.log('smallest clear area', min.join(' '), 'of a right part', free, 'heights', JSON.stringify(cards.reduce((o, c) => ({ ...o, [c.h]: (o[c.h] || 0) + 1 }), {}))); assert.ok(min[0] >= 60 && free >= 150);
});
test('blind', () => {
  const hit = (c, id) => c.tap.right.includes(id), T = (c) => c.tap.targets, L = (c) => T(c).filter((t) => t.id[0] === 's').sort((a, b) => len(c.fig, b.name) - len(c.fig, a.name));
  console.log('one of the parts', (cards.reduce((s, c) => s + c.tap.right.length / T(c).length, 0) / cards.length).toFixed(3), 'longest', rate(cards, (c) => hit(c, L(c)[0].id)), 'shortest', rate(cards, (c) => hit(c, L(c).at(-1).id)), 'first', rate(cards, (c) => hit(c, T(c)[0].id)), 'by place', [0, 1, 2, 3, 4, 5, 6].map((k) => rate(cards, (c) => T(c)[k] && hit(c, T(c)[k].id))).join(' '), 'the common side', rate(cards, (c) => c.tap.right[0][0] === 's'));
});
