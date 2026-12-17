/* node --test src/topics/powers-roots/root-out.test.mjs
   "מה יצא מהשורש?" (qtypes pr-4-2-b): every link of every shown chain judged by squares (exact BigInt);
   every message's claims true; the deck keeps its shares. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bases, make, makeDeck, KINDS, OPTIONS, FREE, optWrong, why, check2, answerLine, lesson, TEXT } from './root-out.js';

const B = BigInt;
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const clean = (t) => {
  assert.ok(!/undefined|NaN|null/.test(t), t);
  assert.ok(!/ {2}/.test(t), `double space: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  assert.ok(!/\]\]\. \[\[/.test(t), t);
};
/* the SQUARE of one written piece (all pieces are ≥ 0): "√50", "√(25 · 2)", "25√2", "5 · 2", "10", "c^2 · r" */
function sq(p) {
  p = p.replace(/ /g, ' ').trim();
  let m = /^√\((.+)\)$/.exec(p);
  if (m) return val(m[1]);
  m = /^√(\d+)$/.exec(p);
  if (m) return B(m[1]);
  m = /^(\d+)√(\d+)$/.exec(p);
  if (m) return B(m[1]) ** 2n * B(m[2]);
  if (p.includes(' · ')) return p.split(' · ').map(sq).reduce((x, y) => x * y, 1n);
  return val(p) ** 2n;
}
function val(e) { // products of whole numbers / squares
  return e.split(' · ').map((t) => { const m = /^(\d+)\^2$/.exec(t.trim()); if (m) return B(m[1]) ** 2n; assert.match(t.trim(), /^\d+$/, e); return B(t.trim()); }).reduce((x, y) => x * y, 1n);
}
const links = (parts) => parts.slice(1).map((p, i) => sq(parts[i]) === sq(p));
const allMath = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
const isFree = (r) => { for (let k = 2; k * k <= r; k++) if (r % (k * k) === 0) return false; return true; };

test('every chain: exactly one false link, at the kind\'s place; the answer is right and finished', () => {
  const all = bases();
  assert.ok(all.length >= 30, `${all.length}`);
  for (const base of all) for (const kind of KINDS) for (let t = 0; t < 4; t++) {
    const it = make(kind, base, seeded(t + base.n));
    const L = links(it.chain);
    assert.equal(L.filter((x) => !x).length, 1, `${kind} ${it.chain.join(' = ')}`);
    assert.equal(L.indexOf(false), kind === 'SQ' ? L.length - 1 : kind === 'BOTH' ? 1 : 0, it.chain.join(' = '));
    assert.equal(sq(it.chain[0]), sq(`${base.a}√${base.b}`));
    assert.ok(isFree(base.b) && base.a >= 2);
    if (kind === 'SPLIT') assert.ok(FREE.includes(it.bb) && it.bb !== base.b && it.bb >= 2 && isFree(it.bb));
  }
});

test('texts: every equality inside [[ ]] that is claimed is true; wrong options name true facts', () => {
  for (const base of bases()) for (const kind of KINDS) {
    const it = make(kind, base, seeded(base.n));
    for (const t of [why(it), lesson(it), `[[${answerLine(it)}]]`, ...OPTIONS.filter((o) => o.id !== kind).map((o) => optWrong(it, o.id))]) {
      clean(t);
      for (const m of allMath(t)) if (m.includes(' = ')) assert.ok(links(m.replace(/ /g, ' ').split(' = ')).every(Boolean), `false: ${m}`);
    }
    // "X נשאר בתוך השורש": X really is the number left under the root on screen
    if (kind !== 'BOTH') assert.ok(it.chain[it.chain.length - 1].endsWith(`√${kind === 'SPLIT' ? it.bb : base.b}`));
  }
});

test('step 2: right answer, notes, every wrong message true', () => {
  for (const base of bases()) {
    const it = make('SQ', base);
    assert.ok(check2(it, String(base.a), String(base.b)).ok);
    assert.ok(check2(it, '', '').empty);
    assert.equal(check2(it, '5', '').note, TEXT.both);
    assert.equal(check2(it, '0', '2').note, TEXT.pos);
    assert.equal(check2(it, 'x', '2').note, TEXT.whole);
    for (let c = 1; c <= 50; c++) for (let r = 1; r <= 60; r++) {
      if (c === base.a && r === base.b) continue;
      const res = check2(it, String(c), String(r), r % 2);
      assert.ok(res.msg);
      clean(res.msg);
      for (const m of allMath(res.msg)) if (m.includes(' = ')) assert.ok(links(m.replace(/ /g, ' ').split(' = ')).every(Boolean), `false: ${m}`);
      if (c * c * r === base.n) {
        assert.ok(!isFree(r), 'a finished form equal to √N other than the answer');
        const k = Number(/מתחלק ב-\[\[(\d+)\]\]/.exec(res.msg)?.[1] || 0);
        if (!(c === base.s && r === base.b)) assert.ok(k > 1 && r % k === 0 && Number.isInteger(Math.sqrt(k)), res.msg);
      }
    }
  }
});

test('deck: the idea first, kinds one third each (±3%), no N twice within 12', () => {
  const d = makeDeck(seeded(3), { idea: true });
  const f = d();
  assert.equal(f.chain.join(' = '), '√50 = √(25 · 2) = 25√2');
  const n = { SQ: 1, BOTH: 0, SPLIT: 0 };
  const seen = [f.n];
  const N = 3000;
  for (let i = 0; i < N; i++) {
    const it = d();
    n[it.kind]++;
    assert.ok(!seen.slice(-12).includes(it.n));
    seen.push(it.n);
  }
  for (const k of KINDS) assert.ok(Math.abs(n[k] / (N + 1) - 1 / 3) < 0.03, `${k} ${n[k]}`);
});
