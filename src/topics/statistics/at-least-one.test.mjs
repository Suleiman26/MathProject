/* qtypes st-4-1-e "לפחות 6 אחד": node --test src/topics/statistics/at-least-one.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { titleOf, make, makeDeck, checkCells, check2, msgFor, story, solved1, solved2, lesson, incl, GE_SHARE } from './at-least-one.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const ALL = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) ALL.push([i, j]);
/* independent: the event straight from its words */
const truth = (it, i, j) => (it.kind === 'one' ? (i === it.k || j === it.k) : Math.max(i, j) >= it.m);
const all = (r) => { const out = []; for (let t = 0; t < 400; t++) out.push(make(r)); return out; };

test('every card: the target is the brute-force event; complement and inclusion-exclusion agree', () => {
  const r = seeded(41);
  let ge = 0; const T = 6000;
  for (let t = 0; t < T; t++) {
    const it = make(r);
    const want = ALL.filter(([i, j]) => truth(it, i, j)).map(([i, j]) => `${i},${j}`).sort();
    assert.deepEqual([...it.target].sort(), want);
    const none = ALL.filter(([i, j]) => !truth(it, i, j)).length;
    assert.equal(it.count, 36 - none);
    const [a, b, c, d] = incl(it).match(/\d+/g).map(Number);
    assert.equal(a + b - c, d); assert.equal(d, it.count);
    if (it.kind === 'one') { assert.equal(it.count, 11); assert.ok(it.k >= 1 && it.k <= 6); }
    else { ge++; assert.ok(it.m === 4 || it.m === 5); assert.equal(it.count, it.m === 4 ? 27 : 20); }
  }
  assert.ok(Math.abs(ge / T - GE_SHARE) < 0.03, `ge ${ge / T}`);
});

test('deck: never the same card twice in a row', () => {
  const next = makeDeck(seeded(42));
  let prev = null;
  for (let t = 0; t < 3000; t++) {
    const it = next();
    const s = it.kind === 'one' ? `o${it.k}` : `g${it.m}`;
    assert.notEqual(s, prev); prev = s;
  }
});

test('step 1: only the exact set is right; shortcuts and random tapping fail', () => {
  const r = seeded(43);
  let lucky = 0, tries = 0;
  for (const it of all(r)) {
    assert.equal(checkCells(it, it.target).ok, true);
    const h = it.kind === 'one' ? [it.k] : [4, 5, 6].filter((v) => v >= it.m);
    const row = ALL.filter(([i]) => h.includes(i)).map(([i, j]) => `${i},${j}`);
    const col = ALL.filter(([, j]) => h.includes(j)).map(([i, j]) => `${i},${j}`);
    assert.equal(checkCells(it, row).ok, false);
    assert.equal(checkCells(it, col).ok, false);
    // row tapped, then column tapped cell by cell: the shared cells toggle off
    const xor = [...row.filter((c) => !col.includes(c)), ...col.filter((c) => !row.includes(c))];
    const res = checkCells(it, xor);
    assert.equal(res.ok, false);
    assert.match(res.msg, it.kind === 'one' ? new RegExp(`חסר התא \\[\\[${it.k},${it.k}\\]\\]`) : /חסר/);
    // one extra cell
    const extra = ALL.map(([i, j]) => `${i},${j}`).find((c) => !it.target.includes(c));
    assert.match(checkCells(it, [...it.target, extra]).msg, /סימנתם תא אחד שאין בו/);
    assert.match(checkCells(it, it.target.slice(1, -1)).msg, /חסרים עוד/);
    for (let k = 0; k < 50; k++) { tries++; if (checkCells(it, ALL.map(([i, j]) => `${i},${j}`).filter(() => r() < 0.5)).ok) lucky++; }
  }
  assert.ok(lucky / tries < 0.001, `random ${lucky / tries}`);
});

test('step 2: exact fractions; the double count and one die named', () => {
  const r = seeded(44);
  for (const it of all(r)) {
    const c = it.count;
    assert.deepEqual(check2(it, [[String(c), '36']]).ok, [true]);
    assert.deepEqual(check2(it, [[String(c * 3), '108']]).ok, [true]);
    if (c === 27) assert.deepEqual(check2(it, [['3', '4']]).ok, [true]);
    if (c === 20) assert.deepEqual(check2(it, [['5', '9']]).ok, [true]);
    const h = it.kind === 'one' ? 1 : 7 - it.m;
    const dbl = check2(it, [[String(12 * h), '36']]);
    assert.deepEqual(dbl.ok, [false]); assert.match(dbl.msgs[0], /נספרי?ם? פעמיים/);
    assert.match(check2(it, [[String(h), '6']]).msgs[0], /לקובייה אחת בלבד/);
    assert.match(check2(it, [[String(c - 1), '36']]).msgs[0], /סימנתם/);
    assert.match(check2(it, [[String(c), '40']]).msgs[0], /המכנה/);
    assert.ok(check2(it, [['', '']]).empty);
    assert.ok(check2(it, [['3', '']]).note);
    assert.equal(msgFor(it, { n: c, d: 36 }) !== undefined, true);
  }
  // the 1/6 + 1/6 trap is never accidentally right
  for (const it of all(seeded(45))) assert.notEqual(it.count * 3, 36 * (it.kind === 'one' ? 1 : (7 - it.m)));
});

test('texts: no undefined / NaN / double spaces; [[ ]] balanced; no full stop right after a math piece', () => {
  const r = seeded(46);
  for (const it of all(r)) {
    const h = it.kind === 'one' ? 1 : 7 - it.m;
    const texts = [story(it), solved1(it), solved2(it), lesson(it), titleOf(it)];
    if (it.kind === 'one' && it.k === 6) assert.equal(titleOf(it), 'לפחות 6 אחד');
    const sets = [it.target.slice(1), [...it.target, '1,1', '2,2'].filter((c, i, a) => a.indexOf(c) === i), it.target.slice(3)];
    for (const s of sets) { const x = checkCells(it, s); if (!x.ok) texts.push(x.msg); }
    for (const f of [[12 * h, 36], [h, 6], [it.count - 2, 36], [it.count, 40], [5, 7]]) texts.push(msgFor(it, { n: f[0], d: f[1] }));
    for (const t of texts) {
      assert.ok(!/undefined|NaN|null/.test(t), t);
      assert.ok(!/ {2}/.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
      assert.ok(!/\]\]\./.test(t), `full stop after math: ${t}`);
    }
  }
});
