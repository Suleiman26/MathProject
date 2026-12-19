// qtypes ea-1-1-a "מה חסר בריבוע?": node --test src/topics/equations-advanced/missing-sq.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded, NOSIGN } from './more-kit.js';
import { makeDeck, check, msg, solved, lesson, rows } from './missing-sq.js';
import { fx, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const tplWith = (it, vals) => it.parts.map((p) => (/^[א-ת]$/.test(p) ? String(vals[it.letters.indexOf(p)]) : p)).join('');
const holds = (eq) => { const [l, r] = eq.split(' = '); return [-3, -1, 2, 5].every((x) => fx(l)(x) === fx(r)(x)); };

test('2000 cards: kinds 4:4:2, the filled template is a true identity with ONE solution, Sulaiman\'s cards', () => {
  const cs = cards(21, 2000); const k = { A: 0, B: 0, C: 0 };
  for (const it of cs) {
    k[it.kind] += 1;
    assert.ok(holds(tplWith(it, it.ans)), tplWith(it, it.ans));
    let sols = 0;
    if (it.ans.length === 2) { for (let a = 1; a <= 120; a++) for (let b = 1; b <= 12; b++) if (holds(tplWith(it, [a, b]))) sols += 1; }
    else for (let a = 1; a <= 200; a++) if (holds(tplWith(it, [a]))) sols += 1;
    assert.equal(sols, 1, tplWith(it, it.ans));
    assert.ok(holds(solved(it).replace(/\[\[|\]\]/g, '')));
    const ps = [...lesson(it).matchAll(/\[\[([^\]]*)\]\]/g)].map((x) => x[1]); assert.equal(ps.length, 3); assert.ok(holds(`${ps[0]} = ${ps[1]}`) && holds(`${ps[1]} = ${ps[2]}`), ps.join(' ; '));
    assert.equal(rows(it).length, it.ans.length);
  }
  assert.ok(Math.abs(k.A / 2000 - 0.4) < 0.03 && Math.abs(k.C / 2000 - 0.2) < 0.03, JSON.stringify(k));
  for (let seed = 1; seed < 100; seed++) {
    const f = cards(seed, 8).map((it) => tplWith(it, it.letters.map((l) => l)));
    assert.ok(f.includes('x^2 + 10x + א = (x + ב)^2') && f.includes('4x^2 - אx + 9 = (2x - 3)^2'), f.join(' ; '));
  }
});
test('role messages are true for the number typed (card\'s own sign), every wrong r tried', () => {
  const seen = new Set();
  for (const it of cards(22, 800)) {
    assert.deepEqual(check(it, it.ans.map(String)).ok, it.ans.map(() => true));
    assert.deepEqual(check(it, it.ans.map((v) => `+${v}`)).ok, it.ans.map(() => true));
    for (let i = 0; i < it.ans.length; i++) for (let r = -30; r <= 30; r++) {
      if (r === it.ans[i]) continue;
      const t = msg(it, i, r); assert.ok(clean(t));
      if (r < 0) { assert.equal(t, NOSIGN); continue; }
      if (r === 0) { assert.match(t, /גדול מ-/); continue; }
      const mm = /\[\[(\(.*\)\^2)\]\] נותן באמצע \[\[(-?\d*x)\]\], לא \[\[(-?\d*x)\]\]/.exec(t);
      if (mm) {
        seen.add(`mid-${it.kind}`);
        const mid = (fx(mm[1])(1) - fx(mm[1])(-1)) / 2;           // the x coefficient of the bracket squared
        assert.equal(fx(mm[2])(1), mid, t); assert.notEqual(fx(mm[3])(1), mid, t);
        const [l] = tplWith(it, it.ans).split(' = '); assert.equal(fx(mm[3])(1), (fx(l)(1) - fx(l)(-1)) / 2, 'the shown middle');
      } else seen.add(`${it.kind}-${t.slice(0, 12)}`);
      if (it.kind === 'B' && r === it.n * it.b) assert.match(t, /מופיעה פעמיים/);
    }
    assert.match(msg(it, 0, 2.5), /שלם/);
    const note = check(it, it.ans.map((v, i) => (i === 0 ? 'אבג' : String(v)))).note;
    assert.doesNotMatch(note, /התיבה|\]\]\./, note); assert.match(note, /מספר|מקדם/);
  }
  for (const k of ['mid-A', 'mid-C']) assert.ok(seen.has(k), k);
  assert.ok([...seen].filter((s) => s.startsWith('B-')).length === 2, [...seen].join());
});
