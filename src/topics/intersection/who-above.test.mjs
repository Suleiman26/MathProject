// qtypes ix-3-2-a "מי מעל מי?": node --test src/topics/intersection/who-above.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, heads, check1, solved1, intro2, check2, solved2, ask3, opts3, msg3, why3, graphOf, caption } from './who-above.js';
import { cards, deckRules, fx, ok, pc, pieces } from './more-testkit.mjs';

const N = 4000, cs = cards(makeDeck, 31, N);
const fns = (it) => heads(it).map((h) => fx(pieces(h)[0].split(' = ')[1]));
/** is x in the region the option's text says */
const inside = (t, x) => pieces(t).some((p) => new Function('x', `return ${p.split(' < ').length === 3 ? p.replace(/^(.*) < x < (.*)$/, '($1 < x) && (x < $2)') : p.replace(/^(.*) < (.*)$/, '($1) < ($2)')}`)(x));

test('4000 cards: meet exactly at p, q; one right region; ranges; shares; fixed card', () => {
  let btw = 0, askF = 0, longest = 0; const pos = [0, 0, 0, 0], zero = { need: 0, any: 0 };
  for (const it of cs) {
    const [f, g] = fns(it), F = { f, g };
    for (let x = -30; x <= 30; x++) assert.equal(f(x) === g(x), x === it.p || x === it.q);
    assert.ok(it.p >= -4 && it.q <= 5 && it.q - it.p >= 2 && it.t > it.p && it.t < it.q);
    if (it.t === 0) { zero.any += 1; assert.equal(it.q - it.p, 2); }
    for (const c of [it.f, it.g]) assert.ok(Math.abs(c[1]) <= 8 && Math.abs(c[2]) <= 20);
    assert.deepEqual(check1(it, [String(it.q), String(it.p)]).ok, [true, true]);
    assert.deepEqual(check2(it, [String(f(it.t)), String(g(it.t))]).ok, [true, true]);
    const right = opts3(it).filter((o) => { for (let x = -30; x <= 30; x += 0.5) if (inside(o.text, x) !== (F[it.up](x) > F[it.low](x))) return false; return true; });
    assert.deepEqual(right.map((o) => o.key), [it.kind]);
    pos[it.order.indexOf(it.kind)] += 1; if (it.kind === 'between') btw += 1; if (it.up === 'f') askF += 1;
    for (const t of [TEXT.intro1, solved1(it), intro2(it), solved2(it), ask3(it), why3(it), caption(it), TEXT.lesson, ...opts3(it).map((o) => o.text)]) ok(t);
    for (const h of heads(it)) { ok(h, 22); longest = Math.max(longest, h.length - 5); }
    const gr = graphOf(it);
    assert.ok(gr.x[0] < it.p && gr.x[1] > it.q && (gr.y[1] - gr.y[0]) % gr.ty === 0 && (gr.y[1] - gr.y[0]) / gr.ty <= 11);
    for (const x of [it.p, it.q]) assert.ok(f(x) >= gr.y[0] && f(x) <= gr.y[1]);
    for (const c of [it.f, it.g]) { const v = -c[1] / (2 * c[0]), y = c[0] * v * v + c[1] * v + c[2]; if (v > gr.x[0] && v < gr.x[1]) assert.ok(y >= gr.y[0] && y <= gr.y[1]); }
    for (const [a, b] of gr.bands) { const x = (a + b) / 2; assert.ok(F[it.up](x) > F[it.low](x)); }
  }
  assert.ok(Math.abs(pc(btw, N) - 50) < 3 && Math.abs(pc(askF, N) - 50) < 4 && pos.every((p) => Math.abs(pc(p, N) - 25) < 4));
  console.log(`  ix-3-2-a: "between" ${pc(btw, N).toFixed(1)}%, asked f above g ${pc(askF, N).toFixed(1)}%, test point 0 on ${pc(zero.any, N).toFixed(1)}%, longest head ${longest}`);
  deckRules(makeDeck, [FIXED[0]('k').sig]);
});

test('messages: every number true for the card', () => {
  const val = (p) => Number(p.split(' = ')[1]);
  for (const it of cs.slice(0, 2000)) {
    const [f, g] = fns(it), F = { f, g };
    for (let v = -8; v <= 8; v++) if (v !== it.p && v !== it.q) {
      const r = check1(it, [String(v), String(it.q)]); assert.deepEqual(r.ok, [false, true]); ok(r.msgs[0]);
      const [a, b] = pieces(r.msgs[0]); assert.ok(a.startsWith(`f(${v})`)); assert.equal(val(a), f(v) + 0); assert.equal(val(b), g(v) + 0); assert.notEqual(val(a), val(b));
    }
    assert.match(check1(it, [String(it.p), String(it.p)]).msgs[0], /פעמיים/); assert.match(check1(it, ['0.5', String(it.p)]).msgs[0], /שלמים/);
    const sw = check2(it, [String(it.gt), String(it.ft)]); assert.deepEqual(sw.msgs, ['החלפתם בין [[f]] ל-[[g]]']);
    const pos = (c) => Math.abs(c[0]) * it.t ** 2 + c[1] * it.t + c[2];
    for (const vs of [[it.ft + 1, it.gt], [pos(it.f), it.gt], [it.ft, pos(it.g)], [99, 99]]) {
      const r = check2(it, vs.map(String)); if (r.ok.every(Boolean)) continue;
      for (const t of r.msgs) { ok(t); if (/השלילי/.test(t)) assert.ok(it[t.includes('[[f]]') ? 'f' : 'g'][0] < 0); }
    }
    for (const k of it.order) if (k !== it.kind) {
      const t = msg3(it, k); ok(t); const p = pieces(t), x = val(p[0]);
      assert.ok(F[p[1]](x) > F[p[2]](x), `${t}`);
      // the point shows that the chosen region is wrong: inside it with the order reversed, or outside it with the asked order
      const o = opts3(it).find((q) => q.key === k); assert.equal(inside(o.text, x), p[1] !== it.up, t);
    }
  }
});
