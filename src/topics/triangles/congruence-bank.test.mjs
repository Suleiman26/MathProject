// Checks all 60 congruence questions of board #126 (triangles → "4. חפיפה").
// node --test src/topics/triangles/congruence-bank.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONG_BANK, THEOREMS, WHY_NOT, pairVerts, nextCongQuestion, whyNot } from './congruence-bank.js';

const close = (x, y, e = 1e-6) => Math.abs(x - y) < e;
const verts = { s01: [0, 1], s12: [1, 2], s02: [0, 2] };
const angleV = { a0: 0, a1: 1, a2: 2 };
const isSide = (el) => el[0] === 's';

// Independent check: from the pairs the question marks as equal, which theorem (if any) proves congruence?
// Only pairs that are truly equal count; a side pair must link corresponding sides.
function theoremFrom(q) {
  const eqPairs = q.given.filter((p) => close(q.t1[p.el1], q.t2[p.el2], 1e-6) && (p.mode !== 'num' || p.v1 === p.v2));
  if (eqPairs.some((p) => p.el1 !== p.el2)) return null; // a non-corresponding pair proves nothing
  const S = eqPairs.filter((p) => isSide(p.el1)).map((p) => p.el1);
  const A = eqPairs.filter((p) => !isSide(p.el1)).map((p) => p.el1);
  if (S.length === 3) return 'צ.צ.צ';
  if (S.length === 2 && A.length >= 1) {
    for (const a of A) {
      const v = angleV[a];
      if (S.every((s) => verts[s].includes(v))) return 'צ.ז.צ';
    }
    for (const a of A) {
      const v = angleV[a];
      const opp = S.find((s) => !verts[s].includes(v));
      const adj = S.find((s) => verts[s].includes(v));
      if (opp && adj && q.t1[opp] > q.t1[adj] + 1e-9) return 'צ.צ.ז';
    }
    return null;
  }
  if (S.length >= 1 && A.length >= 2) {
    const [a, b] = A.map((x) => angleV[x]);
    for (const s of S) {
      if (verts[s].includes(a) && verts[s].includes(b)) return 'ז.צ.ז';
    }
    return 'ז.ז.צ';
  }
  return null;
}

test('60 questions: 8 congruent per theorem, 20 not congruent', () => {
  assert.equal(CONG_BANK.length, 60);
  const count = {};
  for (const q of CONG_BANK) { const k = q.congruent ? q.theorem : 'no'; count[k] = (count[k] || 0) + 1; }
  for (const t of THEOREMS) assert.equal(count[t], 8, t);
  assert.equal(count.no, 20);
});

test('every congruent pair: same triangle, theorem matches the marks, shown numbers are true', () => {
  for (const q of CONG_BANK.filter((x) => x.congruent)) {
    const tag = `#${q.id} ${q.theorem}`;
    for (const k of ['s01', 's12', 's02', 'a0', 'a1', 'a2']) assert.ok(close(q.t1[k], q.t2[k]), tag);
    assert.equal(theoremFrom(q), q.theorem, tag);
    assert.equal(q.given.length, 3, tag);
    for (const p of q.given) {
      assert.equal(p.el1, p.el2, tag);
      if (p.mode === 'num') {
        assert.equal(p.v1, p.v2, tag);
        assert.ok(Number.isInteger(p.v1), tag);
        assert.ok(close(q.t1[p.el1], p.v1, 1e-6), `${tag}: shown ${p.v1} is the real ${p.el1}=${q.t1[p.el1]}`);
      }
    }
  }
});

test('every NOT congruent pair really differs and no theorem fits the marks', () => {
  for (const q of CONG_BANK.filter((x) => !x.congruent)) {
    const tag = `#${q.id} ${q.why}`;
    assert.ok(WHY_NOT[q.why], tag);
    assert.equal(theoremFrom(q), null, tag);
    // the two triangles are truly different: some side differs by 10%+ or some angle by 10°+
    const sideDiff = Math.max(...['s01', 's12', 's02'].map((k) => Math.abs(q.t1[k] / q.t2[k] - 1)));
    const angDiff = Math.max(...['a0', 'a1', 'a2'].map((k) => Math.abs(q.t1[k] - q.t2[k])));
    assert.ok(sideDiff > 0.1 || angDiff > 10, `${tag}: sides ${sideDiff.toFixed(3)} angles ${angDiff.toFixed(1)}`);
    // the same-looking marks really are equal, except where numbers show the difference
    for (const p of q.given) {
      if (p.mode === 'num') {
        assert.ok(close(q.t1[p.el1], p.v1, 1e-6) && close(q.t2[p.el2], p.v2, 1e-6), `${tag}: shown numbers are true`);
      } else {
        assert.ok(close(q.t1[p.el1], q.t2[p.el2], 1e-6), `${tag}: marked pair ${p.el1}/${p.el2} is equal`);
      }
    }
  }
});

test('every triangle has a readable shape and every pair fits its picture', () => {
  for (const q of CONG_BANK) {
    for (const t of [q.t1, q.t2]) {
      for (const k of ['a0', 'a1', 'a2']) assert.ok(t[k] >= 18 && t[k] <= 135, `#${q.id} ${k}=${t[k].toFixed(1)}`);
      assert.ok(close(t.a0 + t.a1 + t.a2, 180), `#${q.id}`);
    }
    const [P1, P2] = pairVerts(q);
    for (const p of P1) assert.ok(p.x >= 30 && p.x <= 170 && p.y >= 30 && p.y <= 210, `#${q.id} left`);
    for (const p of P2) assert.ok(p.x >= 230 && p.x <= 370 && p.y >= 30 && p.y <= 210, `#${q.id} right`);
    // same scale: drawn side / real side is equal in both triangles
    const r1 = Math.hypot(P1[1].x - P1[0].x, P1[1].y - P1[0].y) / q.t1.s01;
    const r2 = Math.hypot(P2[1].x - P2[0].x, P2[1].y - P2[0].y) / q.t2.s01;
    assert.ok(close(r1, r2, 1e-6), `#${q.id} same scale`);
    assert.equal(new Set(q.L1).size, 3); assert.equal(new Set(q.L2).size, 3);
  }
});

test('the 60 questions are all different', () => {
  const keys = new Set(CONG_BANK.map((q) => [q.t1.s01, q.t1.s02, q.t1.a0, q.t2.s01, q.t2.s02, q.t2.a0].map((x) => x.toFixed(3)).join()));
  assert.equal(keys.size, 60);
});

test('the deal gives all 60, mixed, before repeating', () => {
  const ids = [];
  for (let k = 0; k < 60; k++) ids.push(nextCongQuestion().id);
  assert.equal(new Set(ids).size, 60);
});

// board #133: the "why not" said when a student calls a non-congruent pair congruent
test('every non-congruent pair has its own explanation, true to the drawing', () => {
  const name = (L, el) => el[0] === 's' ? verts[el].map((i) => L[i]).join('') : '∢' + L[angleV[el]];
  for (const q of CONG_BANK) {
    const w = whyNot(q);
    if (q.congruent) { assert.equal(w, null); continue; }
    const tag = `#${q.id} ${q.why}`;
    assert.ok(w.reason.length > 30 && w.confusion.length > 30, tag);
    // only this pair's own letters are used
    const letters = new Set((w.reason + w.confusion).match(/\[\[(.*?)\]\]/g).join('').match(/[A-Z]/g));
    for (const c of letters) assert.ok(q.L1.includes(c) || q.L2.includes(c), `${tag} letter ${c}`);
    // every given pair is named in the reason with its real letters
    // (AAA with numbers says "the three angles are equal" and names only the side pair)
    for (const p of q.given) if (!(q.why === 'AAA' && w.hot.length && p.el1[0] === 'a')) assert.ok(w.reason.includes(name(q.L1, p.el1)), `${tag} ${p.el1}`);
    for (const i of w.hot) assert.ok(i >= 0 && i < q.given.length, tag);
    // a pair said to differ really differs, with the numbers the drawing shows
    if (q.why === 'DIFF') { const p = q.given[w.hot[0]]; assert.notEqual(p.v1, p.v2, tag); assert.ok(w.reason.includes(String(p.v1)) && w.reason.includes(String(p.v2)), tag); }
    // SSA: the angle faces the SHORTER of the two sides
    if (q.why === 'SSA') assert.ok(q.t1[q.given[1].el1] < q.t1[q.given[0].el1], tag);
  }
});
