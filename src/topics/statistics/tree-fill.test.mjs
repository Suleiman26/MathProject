/* qtypes st-4-1-b "השלימו את העץ": node --test src/topics/statistics/tree-fill.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, branch, pathP, check1, check2, story, ask2, rows1, rows2, solved1, solved2, lesson, BRANCHES, PATHS } from './tree-fill.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const clean = (s) => { assert.ok(!/undefined|NaN|null|  /.test(s), s); assert.ok(!/\]\]\./.test(s), `no full stop right after math: ${s}`); };
const eqF = (a, b) => a[0] * b[1] === b[0] * a[1];
/* independent: list every ball, then every ordered pair of draws, and count */
function recount(it) {
  const balls = [...Array(it.a).fill('A'), ...Array(it.b).fill('B')];
  const pairs = [];
  balls.forEach((x, i) => balls.forEach((y, j) => { if (it.back || i !== j) pairs.push(x + y); }));
  const c = (f) => pairs.filter(f).length;
  const out = {};
  for (const id of BRANCHES) {
    out[id] = id.length === 1 ? [c((p) => p[0] === id), pairs.length] : [c((p) => p === id), c((p) => p[0] === id[0])];
  }
  for (const p of PATHS) out[`path${p}`] = [c((x) => x === p), pairs.length];
  return out;
}
const sv = ([n, d]) => [String(n), String(d)];

test('every branch and path recomputed by counting the draws; right answers in any equal form', () => {
  const r = seeded(19);
  for (let t = 0; t < 5000; t++) {
    const it = make(r);
    assert.ok(it.a + it.b <= 9 && it.a !== it.b && it.miss.length === 3);
    assert.ok(it.miss.some((id) => id.length === 1) && it.miss.some((id) => id.length === 2));
    const rc = recount(it);
    for (const id of BRANCHES) assert.ok(eqF(branch(it, id), rc[id]), `${id} ${branch(it, id)} vs ${rc[id]}`);
    // shown labels: the tree shows count / balls in the bag at that moment
    for (const id of BRANCHES.filter((x) => x.length === 2)) assert.equal(branch(it, id)[1], it.back ? it.a + it.b : it.a + it.b - 1);
    for (const p of PATHS) assert.ok(eqF(pathP(it, p), rc[`path${p}`]));
    const right = it.miss.map((id) => branch(it, id));
    assert.deepEqual(check1(it, right.map(sv)).ok, [true, true, true]);
    assert.deepEqual(check1(it, right.map(([n, d]) => sv([2 * n, 2 * d]))).ok, [true, true, true]);
    assert.deepEqual(check2(it, [sv(rc[`path${it.path}`])]).ok, [true]);
    assert.deepEqual(check2(it, [sv(pathP(it, it.path))]).ok, [true]);
    // traps
    const p = it.path, b1 = branch(it, p[0]), b2 = branch(it, p);
    const add = check2(it, [sv([b1[0] * b2[1] + b2[0] * b1[1], b1[1] * b2[1]])]);
    if (!add.ok[0]) assert.match(add.msgs[0], /חיברתם/);
    const one = check2(it, [sv(b1)]);
    if (!one.ok[0] && !add.ok[0]) assert.ok(one.msgs.length === 1);
    const wrongs = it.miss.map(([...id]) => ['1', '99']);
    check1(it, wrongs).msgs.forEach(clean);
    [story(it), ask2(it), ...rows1(it).map((x) => x.name), rows2(it)[0].name, ...solved1(it), solved2(it), lesson].forEach(clean);
  }
});

test('without replacement: typing the bag as at the start is caught', () => {
  const it = { a: 4, b: 2, back: false, pair: { A: 'ירוק', B: 'צהוב', As: 'ירוקים', Bs: 'צהובים' }, miss: ['B', 'AB', 'BA'], path: 'BB' };
  assert.deepEqual(branch(it, 'AB'), [2, 5]); assert.deepEqual(branch(it, 'BA'), [4, 5]); assert.deepEqual(branch(it, 'BB'), [1, 5]);
  assert.deepEqual(pathP(it, 'BB'), [1, 15]);
  const r = check1(it, [['2', '6'], ['2', '6'], ['1', '5']]);
  assert.deepEqual(r.ok, [true, false, false]);
  assert.match(r.msgs[0], /לא החזירו/); assert.match(r.msgs[1], /מסתכמים/);
  assert.match(check2(it, [['1', '9']]).msgs[0], /לא החזירו/);
  assert.match(check2(it, [['8', '15']]).msgs[0], /חיברתם/);
  assert.equal(solved2(it), '[[{2|6} · {1|5} = {2|30} = {1|15}]]');
});

test('anti-guessing: "same as the first draw" and "1 − the given sibling only" are not always right', () => {
  const r = seeded(8); const T = 6000; let same = 0, n2 = 0, withBack = 0;
  for (let t = 0; t < T; t++) {
    const it = make(r); if (it.back) withBack++;
    for (const id of it.miss.filter((x) => x.length === 2)) { n2++; if (eqF(branch(it, id), branch(it, id[1]))) same++; }
  }
  console.log('second-draw = first-draw share', (same / n2).toFixed(3), 'with replacement', (withBack / T).toFixed(3));
  assert.ok(same / n2 < 0.35);
});

test('deck: never the same colours twice in a row', () => {
  const d = makeDeck(seeded(2)); let last = null;
  for (let t = 0; t < 200; t++) { const it = d(); if (last) assert.notEqual(it.pair, last.pair); last = it; }
});
