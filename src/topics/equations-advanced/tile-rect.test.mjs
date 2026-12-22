import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, MAX_ROWS, W, H, S, U, PAD, make, makeDeck, TEXT, check1, solved1, parts, answers, check2, msgs2, solved2, product, lesson, layout } from './tile-rect.js';
import { ev, lintW, pieces } from './more-testkit.mjs';
import { rng, lintText } from '../../components/tiles/tile-step-testkit.mjs';

const DECK = 3000;
const near = (a, b) => Math.abs(a - b) < 1e-6;
test('every card and every number of rows: the picture has all the tiles, none on another, inside its frame; holes = what is missing', () => {
  for (const it of CARDS) for (const v of [null, ...Array.from({ length: MAX_ROWS }, (_, i) => i + 1)]) {
    const { k, tiles, holes, box } = layout(it, v);
    assert.equal(tiles.filter((t) => t.sq).length, it.A); assert.equal(tiles.filter((t) => !t.sq).length, it.B);
    const all = [...tiles, ...holes].map((t) => ({ x: t.x, y: t.y, r: t.x + (t.sq ? S : U) * k, b: t.y + S * k }));
    all.forEach((p, i) => {
      assert.ok(p.x >= (v ? PAD : 0) - 1e-6 && p.r <= W + 1e-6 && p.y >= (v ? PAD : 0) - 1e-6 && p.b <= H + 1e-6, `${it.A},${it.B} v${v}`);
      all.slice(i + 1).forEach((q) => assert.ok(p.r <= q.x + 1e-6 || q.r <= p.x + 1e-6 || p.b <= q.y + 1e-6 || q.b <= p.y + 1e-6, 'overlap'));
    });
    if (!v) continue;
    const fits = it.A % v === 0 && it.B % v === 0;
    assert.equal(holes.length === 0, fits); // a full rectangle exactly when both numbers divide
    if (fits) assert.ok(near(box.w * box.h, tiles.reduce((s, t) => s + (t.sq ? S : U) * S * k * k, 0)));
  }
});
test('step 2, all cards: a true product of another rectangle gets a yellow note, everything else is as before', () => {
  let notes = 0; const cards = new Set(), all = Array.from({ length: 16 }, (_, i) => i + 1);
  for (const c of CARDS) {
    let it; for (let s = 1; !it || it.A !== c.A || it.B !== c.B; s++) it = make(rng(s), ['m2', 'm3', 'A', 'B'][s % 4]);
    const ans = answers(it);
    for (const g of all) for (const q of all) for (const p of (ans.length === 3 ? all : [null])) {
      const vs = p === null ? [g, q] : [g, p, q], res = check2(it, vs.map(String));
      const same = [2, 5, 7].every((x) => g * x * ((p ?? 1) * x + q) === c.A * x * x + c.B * x), right = vs.every((v, i) => v === ans[i]);
      assert.equal(!!res.note, same && !right, `${vs} of ${it.expr}`);
      if (res.note) { notes += 1; cards.add(it.sig); assert.ok(!res.ok && !res.msgs); assert.deepEqual(pieces(res.note), [String(it.g)]); lintText(res.note); }
      else assert.equal(res.ok.every(Boolean), right);
    }
  }
  assert.deepEqual([CARDS.length, cards.size, notes], [33, 18, 20]);
});
test(`${DECK} cards: messages, sides, rates`, () => {
  const r = rng(43), deal = makeDeck(r), tops = {}, rule = { A: 0, min: 0, half: 0, downFromA: 0, upFrom2: 0 };
  let blind = 0;
  for (let i = 0; i < DECK; i++) {
    const it = deal(), { A, B, g } = it;
    let big = 0; for (let v = 1; v <= 40; v++) if (A % v === 0 && B % v === 0) big = v;
    assert.ok(big === g && g >= 2 && g <= 6 && A <= 8 && B <= 15 && B >= 2);
    for (let v = 1; v <= MAX_ROWS; v++) {
      const c = check1(it, v); assert.equal(!!c.ok, v === big);
      if (c.ok) continue;
      lintText(c.msg);
      const ps = pieces(c.msg);
      if (/אי אפשר/.test(c.msg)) { assert.ok(+ps[0] === (ps[1] === 'x' ? B : A) && +ps[2] === v && ps[0] % v !== 0, c.msg); } else assert.ok(A % v === 0 && B % v === 0 && v < big, c.msg);
      assert.ok(v !== 1 || !/\[\[1\]\]/.test(c.msg));
    }
    tops[g] = (tops[g] || 0) + 1;
    if (g === A) rule.A += 1; if (g === Math.min(A, B)) rule.min += 1; if (g === 2) rule.half += 1;
    // the first common divisor from 2 up / the first number that works going down from the number of squares
    let lo = 2; while (A % lo || B % lo) lo += 1; if (lo === g) rule.upFrom2 += 1;
    const order = [1, 2, 3, 4, 5, 6, 7, 8].sort(() => r() - 0.5); if (order.indexOf(g) < 3) blind += 1;
    const ans = answers(it), txt = parts(it).map((p) => ({ א: ans[0], ב: ans[1], ג: ans[2] }[p] ?? p)).join('');
    for (const x of [2, 5]) { assert.equal(ev(txt, x), A * x * x + B * x); assert.equal(ev(product(it), x), A * x * x + B * x); }
    assert.deepEqual(check2(it, ans.map(String)).ok, ans.map(() => true));
    assert.ok(!parts(it).join('').includes('1x'));
    ans.forEach((a, j) => { for (const v of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, -a, 1.5, A, B]) {
      if (v === a) continue;
      const vs = ans.slice(); vs[j] = v; const c = check2(it, vs.map(String));
      assert.deepEqual(c.ok, ans.map((_, q) => q !== j)); assert.equal(c.msgs.length, 1);
      const m = c.msgs[0]; lintText(m); assert.deepEqual(lintW(m), []);
      if (v > 0) assert.ok(!pieces(m).includes(String(a)), `answer in: ${m}`);
      if (/בכל המלבן/.test(m)) assert.ok(pieces(m)[1] === 'x' ? v === B : v === A);
      if (/יותר מאריח/.test(m)) assert.ok(a > 1);
    } });
    assert.ok(msgs2(it, ans.map(() => 99)).length >= 2);
    [TEXT.ask1, TEXT.tiles, TEXT.line2, solved1(it), lesson(it)].forEach(lintText); assert.deepEqual(lintW(solved2(it), 26), []);
  }
  const pc = Object.fromEntries(Object.entries(rule).map(([k, v]) => [k, v / DECK]));
  assert.ok(pc.A <= 0.35 && pc.min <= 0.5 && pc.half < 0.5, JSON.stringify(pc));
  console.log('ea-2-1-d best fixed answer', Math.max(...Object.values(tops)) / DECK, '· rows = number of squares', pc.A, '· the smaller number', pc.min, '· the first divisor from 2 up', pc.upFrom2, '· blind, under 3 mistakes', blind / DECK, '· cards', CARDS.length);
});
