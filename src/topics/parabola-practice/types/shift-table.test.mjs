// node --test src/topics/parabola-practice/types/shift-table.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { make, makeDeck, check, kindLine, wrong2, why2, head1, head2, ask1, ask2, cap2, solved, NAMES, TEXT } from './shift-table.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(201); return Array.from({ length: N }, (_, i) => make(r, `s${i}`)); })();
const texts = (it) => [head1(it), head2(it), ask1(it), ask2(it), cap2(it), solved(it), why2(it), ...['way', 'xr', 'xl'].map((k) => wrong2(it, k)), ...NAMES(it), TEXT.title, TEXT.label1, TEXT.label2, TEXT.lesson];

test('values: a·x² + d, whole, |y| ≤ 24; d ≠ 0, |d| ≤ 6, up 50 ± 3%; a ∈ {1, −1, 2}', () => {
  for (const it of cards) {
    assert.ok([1, -1, 2].includes(it.a) && it.d !== 0 && Math.abs(it.d) <= 6);
    it.xs.forEach((x, i) => { assert.equal(it.vals[i], it.a * x * x + it.d); assert.ok(Math.abs(it.vals[i]) <= 24 && Math.abs(it.base[i]) <= 24); });
    assert.deepEqual(check(it, it.vals.map(String)).ok, [true, true, true, true, true]);
    assert.deepEqual(check(it, it.vals.map((v) => String(v).replace('-', '−'))).ok.every(Boolean), true);
  }
  assert.ok(Math.abs(cards.filter((it) => it.d > 0).length / N - 0.5) < 0.03);
});

test('step 2 (Fable MUST): exactly ONE option lies on the new parabola; 4 distinct options; X outside the table', () => {
  for (const it of cards) {
    const on = it.opts.filter((o) => it.a * o.p[0] ** 2 + it.d === o.p[1]);
    assert.equal(on.length, 1);
    assert.equal(on[0].key, 'right');
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    assert.ok(!it.xs.includes(it.X) && it.Y === it.a * it.X ** 2);
  }
});

test('messages true on their card; first wrong row only; ≤ 2 lines; ≤ 40 elements', () => {
  for (const it of cards) {
    // unchanged values in every row → line 1 names the first row, line 2 "before the move"
    const r = check(it, it.base.map(String));
    assert.equal(r.msgs.length, 2);
    assert.ok(r.msgs[0].includes(`[[x = ${it.xs[0]}]]`));
    assert.ok(r.msgs[1].includes('לפני ההזזה') || it.base[0] !== it.a * it.xs[0] ** 2);
    // wrong way in row 2 only
    const vals = it.vals.map(String); const x = it.xs[2]; vals[2] = String(it.a * x * x - it.d);
    const r2 = check(it, vals);
    assert.deepEqual(r2.ok, [true, true, false, true, true]);
    const l2 = r2.msgs[1];
    if (l2.includes('מגדיל כל ערך')) assert.ok(it.d > 0);
    if (l2.includes('מקטין כל ערך, לא מגדיל')) assert.ok(it.d < 0);
    for (const m of [...r.msgs, ...r2.msgs]) assert.ok(elCount(m) + 1 < 40);
    assert.ok(elCount(r.msgs.join(' '), 2) < 40 && elCount(r2.msgs.join(' '), 2) < 40);
    // kind lines are true
    for (const xx of it.xs) for (let v = -40; v <= 40; v++) {
      const k = kindLine(it, xx, v);
      if (!k) continue;
      if (k.includes('לפני ההזזה')) assert.ok(v === it.a * xx * xx);
      else if (k.includes('מינוס לפני')) assert.ok(it.a === -1 && v === xx * xx + it.d);
      else if (k.includes('[[2]] לפני')) assert.ok(it.a === 2 && v === xx * xx + it.d);
      else assert.ok(v === it.a * xx * xx - it.d);
    }
    assert.match(wrong2(it, 'xr'), /לא משתנה/);
    assert.ok(wrong2(it, 'way').includes(it.d > 0 ? 'מוסיפים' : 'מחסירים'));
    assert.ok(why2(it).includes(`= ${it.Y + it.d}]]`));
  }
});

test('words: 0 × "קודקוד" (also the JSX: captions, aria labels); "יחידה אחת"; plural verbs; no ">" / "≥"; no full stop after math', () => {
  for (const it of cards) for (const t of texts(it)) {
    assert.ok(!t.includes('קודקוד'), t);
    assert.ok(!/[>≥]/.test(t.replace(/\[\[.*?\]\]/g, (m) => m.replace(/</g, ''))), t);
    assert.ok(!/\]\]\.(\s|$)/.test(t), t);
  }
  for (const f of ['./ShiftTable.jsx', './pp-ui.jsx']) assert.ok(!fs.readFileSync(new URL(f, import.meta.url), 'utf8').includes('קודקוד'));
  const one = cards.find((it) => Math.abs(it.d) === 1);
  assert.ok(head2(one).includes('יחידה אחת'));
  assert.ok(!head2(one).includes('[[1]] יחידות'));
});

test('shortcuts (step 2, 5000 cards): blind 25%, "x stays" 50%, right = up 50 ± 3%, "largest y" ≈ 50%', () => {
  let blind = 0, stay = 0, big = 0;
  const r = rng(7);
  for (const it of cards) {
    if (it.opts[Math.floor(r() * 4)].key === 'right') blind += 1;
    const keep = it.opts.filter((o) => o.p[0] === it.X);
    if (keep[Math.floor(r() * keep.length)].key === 'right') stay += 1;
    const top = Math.max(...it.opts.map((o) => o.p[1]));
    const tops = it.opts.filter((o) => o.p[1] === top);
    if (tops[Math.floor(r() * tops.length)].key === 'right') big += 1;
  }
  const pc = (n) => n / N;
  console.log(`pp-2-1-c step 2: blind ${pc(blind).toFixed(3)}, x-stays ${pc(stay).toFixed(3)}, largest-y ${pc(big).toFixed(3)}`);
  assert.ok(Math.abs(pc(blind) - 0.25) < 0.03 && Math.abs(pc(stay) - 0.5) < 0.03 && pc(big) < 0.55);
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(9)); let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
