// qtypes pr-4-1-e "ריבועים נטויים": node --test src/topics/powers-roots/tilted-square.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../equations-advanced/more-kit.js';
import { lint } from '../../components/sort/sort-testkit.mjs';
import { picture } from '../../components/graph/graph-testkit.mjs';
import { makeDeck, head, step1, squareOn, cutOf, drawOn, places, solved1, TEXT, WIN, ask2, why2, wrong2, ask3, check3, solved3 } from './tilted-square.js';

const maths = (s) => [...s.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;
const DOTS = []; for (let x = 0; x <= 7; x++) for (let y = 0; y <= 6; y++) DOTS.push([x, y]);
const N = 4000, deal = makeDeck(seeded(41)), cards = Array.from({ length: N }, deal);

test('the square of every side: a real square inside the grid, its cut adds up', () => {
  for (const A of DOTS) for (const B of DOTS) {
    if (String(A) === String(B)) continue;
    const s = squareOn(A, B); if (!s) continue;
    assert.equal(area(s.pts), s.area); assert.deepEqual(s.pts.slice(0, 2), [A, B]);
    const d = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    s.pts.forEach((p, i) => { assert.equal(d(p, s.pts[(i + 1) % 4]), s.area); assert.ok(p[0] >= 0 && p[0] <= 7 && p[1] >= 0 && p[1] <= 6); }); assert.equal(d(s.pts[0], s.pts[2]), 2 * s.area);
    const c = cutOf(s); if (!c) { assert.ok(s.pts[0][0] === s.pts[1][0] || s.pts[0][1] === s.pts[1][1]); continue; }
    assert.equal(area(c.box), c.big); assert.equal(c.tris.reduce((t, x) => t + area(x), 0), c.four); assert.equal(c.big - c.four, s.area);
  }
});
test('step 1: right = the wanted area, every message is true for the marked dot, nothing says where the right dot is', () => {
  const seen = new Map(), blind = []; let places2 = 0;
  for (const it of cards) {
    const want = Number(maths(head(it))[0]), p = step1(it), key = it.sig;
    assert.equal(want, it.area); assert.ok(p.check([it.answer]).ok); assert.ok(![1, 4, 9, 16, 25].includes(want));
    if (seen.has(key)) { blind.push(seen.get(key)); continue; }
    let ok = 0;
    for (const B of DOTS) {
      if (String(B) === String(it.A)) continue;
      const r = p.check([B]), d = (B[0] - it.A[0]) ** 2 + (B[1] - it.A[1]) ** 2;
      picture(WIN, [...p.given, ...p.own([B])], [B], `${key} ${B}`, true, 'off');
      if (!squareOn(it.A, B)) { assert.ok(r.empty && r.note === TEXT.out); continue; }
      assert.equal(!!r.ok, d === want); if (r.ok) { ok++; continue; }
      const m = maths(r.msg); lint(r.msg, { fb: true });
      if (/לא נטוי/.test(r.msg)) assert.equal(Number(m[0].split('= ')[1]), d);
      else { assert.equal(Number(m[0]) - Number(m[1]), d); assert.equal(Number(m[2]), d); assert.equal(Number(m[3]), want); }
    }
    assert.ok(ok >= 2 && ok === it.right.length); seen.set(key, ok / 55); blind.push(ok / 55); if (ok === 2) places2++;
    [head(it), p.ask, p.solved, TEXT.how].forEach((t) => lint(t)); picture(WIN, [...p.given, ...p.after([it.answer])], [it.answer], key, true, 'off');
    const [a, b, c] = maths(solved1(it))[0].split(/ [-=] /).map(Number); assert.ok(a - b === c && c === want);
  }
  /* the best blind habit: always "across p, up q" of one kind */
  let best = 0; for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) best = Math.max(best, cards.filter((it) => it.right.some((B) => B[0] - it.A[0] === dx && B[1] - it.A[1] === dy)).length / N);
  console.log(`  pr-4-1-e: cards ${seen.size}, blind dot ${(100 * blind.reduce((s, x) => s + x, 0) / blind.length).toFixed(1)}%, the best fixed step ${(100 * best).toFixed(1)}%, two places only ${places2}`);
  assert.ok(best < 0.3);
});
test('step 2: one right side, the others are answered by their own square', () => {
  const at = [0, 0, 0, 0];
  for (const it of cards) {
    const v = (t) => { const s = maths(t)[0]; return s[0] === '√' ? Math.sqrt(Number(s.slice(1))) : Number(s); };
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4); const good = it.opts.filter((o) => Math.abs(v(o.text) ** 2 - it.area) < 1e-9); assert.deepEqual(good.map((o) => o.key), ['root']);
    assert.equal(it.opts.filter((o) => o.text.includes('√')).length, 2); assert.ok(!Number.isInteger(Math.sqrt(it.other)));
    at[it.opts.findIndex((o) => o.key === 'root')] += 1 / N;
    for (const o of it.opts) if (o.key !== 'root') { const t = wrong2(it, o.key), m = maths(t).slice(-2).map(Number); lint(t, { fb: true }); assert.ok(Math.abs(m[0] - v(o.text) ** 2) < 0.006 && m[1] === it.area && m[0] !== m[1]); }
    [ask2(it), why2(it)].forEach((t) => lint(t));
  }
  assert.ok(Math.max(...at) < 0.28);
});
test('step 3: only the two neighbours; messages true and without the right neighbour', () => {
  for (const it of cards.slice(0, 400)) {
    const R = Math.sqrt(it.area); lint(ask3(it)); lint(solved3(it)); assert.equal(maths(solved3(it)).length, 2);
    for (let lo = 0; lo <= 21; lo++) for (let hi = 0; hi <= 21; hi++) {
      const r = check3(it, [String(lo), String(hi)]); assert.deepEqual(r.ok, [lo < R && lo + 1 > R, hi > R && hi - 1 < R]);
      assert.equal(r.msgs.length, r.ok.filter((x) => !x).length);
      r.msgs.forEach((t) => {
        lint(t, { fb: true }); const big = /קטן מ-\[\[(\d+)\]\]/.exec(t), small = /גדול מ-\[\[(\d+)\]\]/.exec(t); assert.ok(big ? R < Number(big[1]) : R > Number(small[1]));
        for (const m of maths(t)) if (m.includes('=')) { const [a, b] = m.split('^2 = ').map(Number); assert.equal(a * a, b); }
        if (/קרוב יותר/.test(t)) assert.ok(big ? R < Number(big[1]) - 1 : R > Number(small[1]) + 1);
        if (!r.ok[0] && lo !== it.lo && hi !== it.lo) assert.ok(!t.includes(`מ-[[${it.lo}]]`)); if (hi !== it.hi && lo !== it.hi && it.area !== it.hi) assert.ok(!t.includes(`מ-[[${it.hi}]]`));
      });
    }
    assert.ok(check3(it, ['', '']).empty && check3(it, ['3', '']).note && check3(it, ['3.2', '4']).note);
  }
});
test('the deck: his 10 first, never the same area twice in a row, unique keys, all eight areas', () => {
  assert.equal(cards[0].area, 10); assert.equal(new Set(cards.map((c) => c.key)).size, N);
  cards.forEach((c, i) => i && assert.notEqual(c.area, cards[i - 1].area)); assert.equal(new Set(cards.map((c) => c.area)).size, 8);
  assert.deepEqual(drawOn([2, 1], undefined), []); assert.equal(places([2, 1], 10).length >= 2, true);
});
