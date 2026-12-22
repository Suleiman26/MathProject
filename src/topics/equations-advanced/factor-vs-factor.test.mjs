import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, rules, TEXT, wrong2, why2, ask2, check2, msg2, solved2, lesson, fracText } from './factor-vs-factor.js';
import { ev, lintW, pieces } from './more-testkit.mjs';
import { rng, lintText } from '../../components/tiles/tile-step-testkit.mjs';
import { walk, blindRun } from '../../components/tiles/move-testkit.mjs';
import { movesOf, piecesOf } from '../../components/tiles/move-core.js';

const CARDS = 4000;
/** the fraction as the student reads it; an empty place counts as 1 */
const shown = (v) => { const [t, b] = v.line[0].frac.map((ps) => ps.map((p) => (p.math === '?' ? '1' : p.math)).join(' ')); return [t, b]; };
const val = ([t, b], x) => ev(t, x) / ev(b, x);
const same = (a, b) => Math.abs(a - b) < 1e-9;
const XS = [13.5, 17.25, -11.5, 0.75]; // no bracket is 0 there
/** do all four points agree? (the student's crossing out, judged by value) */
const equalFracs = (f, g) => XS.every((x) => same(val(f, x), val(g, x)));

test(`${CARDS} cards: every order, every message, step 2, rates`, () => {
  const r = rng(47), deal = makeDeck(r), rate = { equal: 0, first: 0, second: 0, blind0: 0, blind3: 0, two: 0, turned: 0 }, tops = {}, opt = {}, seen = new Set();
  let values = 0;
  for (let i = 0; i < CARDS; i++) {
    const it = deal(), first = shown(rules.view(rules.start(it), it));
    seen.add(it.sig);
    assert.ok(XS.every((x) => same(val(first, x), ev(fracText(it.rows), x))));
    const nums = it.rows.flat().flatMap((f) => (f.sum ? f.sum : [f])).filter((f) => f.v[0] === 'n').map((f) => +f.m);
    nums.forEach((a) => nums.forEach((b) => { if (a !== b) { let [p, q] = [a, b]; while (q) [p, q] = [q, p % q]; assert.equal(p, 1, `${nums}`); } }));
    walk(rules, it, (m, s, ids) => {
      const v = rules.view(s, it), ps = piecesOf(v), by = (id) => ps.find((p) => p.id === id);
      if (ids === 'finish') { assert.ok(movesOf(rules, s, it).some((k) => rules.move(s, k, it).state)); return; }
      const [a, b] = ids.map(by), named = pieces(m);
      assert.ok(named.every((n) => [a.math, b.math].includes(n)), m);
      const here = [a, b].map((p) => p.id[0]);
      if (/שניהם/.test(m)) { assert.equal(here[0], here[1]); assert.equal(/במונה\. /.test(m), here[0] === 't'); return; }
      assert.notEqual(here[0], here[1]);
      const eq = XS.every((x) => same(ev(a.math, x), ev(b.math, x)));
      if (/אינם שווים/.test(m)) { assert.ok(!eq); return; }
      // an addend: crossing the two tiles out by eye gives another fraction
      assert.ok(/מחובר/.test(m) && eq, m);
      const row = v.line[0].frac[/במונה/.test(m) ? 0 : 1], k = row.findIndex((p) => ids.includes(p.id));
      assert.ok([row[k - 1], row[k + 1]].some((p) => p && p.math === '+'), m);
      const cut = v.line[0].frac.map((ps2) => ps2.map((p) => (ids.includes(p.id) ? '1' : p.math)).join(' '));
      assert.ok(!equalFracs(cut, shown(v)), `${m} ${fracText(it.rows)}`);
    }, (v) => assert.ok(equalFracs(shown(v), first)));   // a right move never changes the value
    const s0 = rules.start(it), v0 = piecesOf(rules.view(s0, it)).filter((p) => p.tap);
    const done0 = rules.done(s0, it), tw = v0.some((a) => v0.some((b) => a.id[0] === 't' && b.id[0] === 'b' && a.math === b.math && !rules.move(s0, [a.id, b.id], it).state));
    // "tap whatever looks equal, else finish": right when no equal-looking pair is a trap and none is written the other way round
    let s = s0; for (let k = 0; k < 4; k++) { const mv = movesOf(rules, s, it).map((m) => ({ m, x: rules.move(s, m, it) })).find((o) => { const q = piecesOf(rules.view(s, it)); return o.x.state && q.find((p) => p.id === o.m[0]).math === q.find((p) => p.id === o.m[1]).math; }); if (!mv) break; s = mv.x.state; }
    if (!tw && rules.done(s, it)) rate.equal += 1;
    if (done0) rate.first += 1; else { const one = movesOf(rules, s0, it).map((m) => rules.move(s0, m, it)).find((o) => o.state).state; if (!rules.done(one, it)) rate.two += 1; else rate.second += 1; }
    if (it.rows[1].some((f) => /^\(\d/.test(f.m || ''))) rate.turned += 1;
    const b = blindRun(rules, it, r); if (!b) rate.blind0 += 1; if (b < 3) rate.blind3 += 1;
    [TEXT.step1.ask, TEXT.ask2c].forEach(lintText); assert.deepEqual(lintW(lesson(it), 20), []);
    let end = s0; for (let mv; (mv = movesOf(rules, end, it).map((m) => rules.move(end, m, it)).find((o) => o.state));) end = mv.state;
    const last = pieces(lesson(it))[0];
    if (!['S', 'N'].includes(it.kind)) assert.ok(XS.every((x) => same(ev(last, x), val(first, x))));
    if (it.opts) {
      assert.equal(it.opts.length, 4);
      it.opts.forEach((o, k) => {
        const right = !/\|0\}/.test(o.m) && XS.every((x) => same(ev(o.m, x), val(first, x)));
        assert.equal(o.key === 'ok', right, `${o.m} of ${fracText(it.rows)}`); assert.deepEqual(lintW(o.text), []);
        if (!right) { lintText(wrong2(it, o.key)); assert.deepEqual(lintW(wrong2(it, o.key)), []); }
        if (right) opt[k] = (opt[k] || 0) + 1;
      });
      lintText(why2());
    } else {
      values += 1;
      const a = it.ans; assert.ok(same(val(first, it.x), a) && Number.isInteger(a) && a >= 2, fracText(it.rows)); lintText(ask2(it));
      assert.deepEqual(check2(it, [String(a)]).ok, [true]); assert.ok(check2(it, ['']).empty && check2(it, ['x']).note);
      assert.ok(!it.traps.includes(a));
      for (const v of [...Array(40).keys(), -a, 1.5]) {
        if (v === a) continue;
        const c = check2(it, [String(v)]); assert.deepEqual(c.ok, [false]); const m = msg2(it, v); assert.deepEqual(c.msgs, [m]); lintText(m);
        if (/^המונה/.test(m)) { const [p] = pieces(m).map(Number); assert.ok(pieces(m).length === 1 && same(p, ev(shown(rules.view(end, it))[0], it.x)) && p !== a, `${m} ${a}`); }
      }
      assert.ok(same(ev(pieces(solved2(it))[0].split(' = ')[0]), a));
      tops[a] = (tops[a] || 0) + 1;
    }
  }
  const pc = Object.fromEntries(Object.entries(rate).map(([k, v]) => [k, +(v / CARDS).toFixed(3)]));
  console.log('ea-3-1-d "tap equal tiles"', pc.equal, '· "finish first"', pc.first, '· "one pair, then finish"', pc.second, '· two pairs', pc.two, '· turned bracket', pc.turned, '· blind, no mistake', pc.blind0, '· under 3', pc.blind3, '· best fixed value', (Math.max(...Object.values(tops)) / values).toFixed(3), JSON.stringify(Object.fromEntries(Object.entries(tops).map(([k, v]) => [k, +(v / values).toFixed(3)]))), '· different cards', seen.size, '· right option by place', JSON.stringify(opt));
  assert.ok(pc.equal <= 0.55 && pc.first <= 0.41 && pc.second <= 0.5 && pc.turned >= 0.15 && Math.max(...Object.values(tops)) / values <= 0.3);
});
