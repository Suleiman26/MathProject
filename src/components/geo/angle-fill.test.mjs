// node --test src/components/geo/angle-fill.test.mjs   (with the cards of its two first exercises: tri-2-1-g, tri-3-6-a)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../topics/equations-advanced/more-kit.js';
import { lint, maths, nums, sample } from '../../topics/triangles/types/tri-testkit.mjs';
import * as IC from '../../topics/triangles/types/iso-chain.js';
import * as TO from '../../topics/triangles/types/three-in-one.js';
import { STAGE_W, layout } from './geo-core.js';
import { checkCalc, checkOwn } from '../eqbox/own-eq.js';
import { pickEquation } from '../eqbox/solve-steps.js';
import { SEEN, TEXT, boxSpot, checkAll, lineOf, msgOf, specOf, spotOf, tapped } from './angle-fill.js';

const decks = [['three', sample(TO.makeDeck, seeded(5), 400)], ['iso', sample(IC.makeDeck, seeded(6), 400)]];
const each = (f) => decks.forEach(([name, cards]) => cards.forEach((c) => f(c, name)));
const subsets = (l) => l.reduce((a, x) => a.concat(a.map((s) => [...s, x])), [[]]);

test('right in any order, a part at a time; what is right is never asked again', () => {
  each((c) => {
    const { parts, sys } = c, [p, ...rest] = parts, seen = {}, vals = { [p.id]: `${p.answer}°`, [rest[0].id]: String(rest[0].answer + 1) };
    const r = checkAll(parts, sys, vals, [], seen, p.id);
    assert.deepEqual(r.right, [p.id]); assert.equal(r.wrong.length, 1); assert.equal(r.wrong[0].id, rest[0].id); assert.ok(!r.wrong[0].again);
    const s = checkAll(parts, sys, vals, [p.id], seen, null); assert.deepEqual(s.right, []); assert.ok(s.wrong[0].again);
    assert.ok(checkAll(parts, sys, {}, [], seen, null).empty); assert.equal(checkAll(parts, sys, { [p.id]: '7a' }, [], seen, null).note, TEXT.number(p.name));
    assert.equal(checkAll(parts, sys, Object.fromEntries(parts.map((q) => [q.id, q.answer])), [], {}, null).right.length, parts.length);
  });
  [...Object.values(TEXT).map((t) => (typeof t === 'function' ? t('∢ABC') : t)), SEEN].forEach((t) => lint(t));
});
test('messages: readable, never the answer, and true', () => {
  const texts = new Set();
  each((c) => {
    for (const p of c.parts) {
      lint(`[[${p.name}]]`); lint(p.why); lint(lineOf(p), 40); assert.ok(lineOf(p).includes(`= ${p.answer}°]]`)); assert.equal(p.f(c.sys.at[0]), p.answer);
      for (const found of subsets(c.parts.filter((q) => q !== p).map((q) => q.id))) {
        const rule = p.rule(found); lint(rule); texts.add(rule.replace(/[A-Z\d.]+/g, '#'));
        const m = rule.match(/^כדאי למצוא קודם את \[\[(∢[A-Z]+)\]\]/);
        if (m) { const q = c.parts.find((x) => x.name === m[1]); assert.ok(q && !found.includes(q.id), `${rule}: already there`); }
      }
      assert.ok(!/כדאי/.test(p.rule(c.parts.map((q) => q.id))));
      for (let v = -2; v <= 200; v += 1) { if (v === p.answer) continue; const m = msgOf(p, v, [], c.sys); lint(m); texts.add(m.replace(/[A-Z\d.]+/g, '#')); assert.ok(!maths(m).includes(`${p.answer}°`) || p.wrong.some((w) => w.x(c.sys.at[0]) === v), m); }
    }
    // somewhere there is always an angle that can be found now
    for (const found of subsets(c.parts.map((q) => q.id)).filter((f) => f.length < c.parts.length)) assert.ok(c.parts.some((q) => !found.includes(q.id) && !/כדאי/.test(q.rule(found))));
  });
  console.log([...texts].join('\n'));
});
/** the linear forms a student may write, built from the drawing only: angles at one point, sums in the triangles */
function forms(c, kind) {
  const out = [], add = (id, l) => out.push([c.parts.find((p) => p.id === id), l]);
  if (kind === 'three') {
    const [D, bad, dac] = c.parts, g = 180 - D.answer, [q1, u1] = bad.eq.match(/\d+/g).map(Number), [q2, u2] = dac.eq.match(/\d+/g).map(Number);
    add(D.id, [`x+${g}=180`, `180-x=${g}`, `x=180-${g}`, `180-${g}=x`, `180=x+${g}`]);
    for (const [p, q, u, o] of [[bad, q1, u1, dac], [dac, q2, u2, bad]]) add(p.id, [`x+${q}+${u}=180`, `${q}+x+${u}=180`, `x=180-${q}-${u}`, `x=180-(${q}+${u})`, `180-x=${q}+${u}`, `x+${q + u}=180`, `x+${q}=180-${u}`, `x+${o.answer}=${bad.answer + dac.answer}`, `x+${o.answer}+${q1}+${q2}=180`, `x+${q}=${180 - u}`]);
  } else {
    const w = c.g, id = (k) => c.parts.find((p) => p.k === k)?.id;
    if (id('c')) add(id('c'), [`2x+${w.a}=180`, `x+x+${w.a}=180`, `(180-${w.a})/2=x`, `x=(180-${w.a}):2`, `2x=180-${w.a}`, `2*x=${180 - w.a}`, `x+${w.a / 2}=90`, `180-2x=${w.a}`]);
    if (id('a')) add(id('a'), [`x+${w.c}+${w.c}=180`, `x+2*${w.c}=180`, `x=180-2*${w.c}`, `x+${2 * w.c}=180`, `180-x=${2 * w.c}`]);
    add(id('dbc'), [`x+${w.abd}=${w.c}`, `x=${w.c}-${w.abd}`, `${w.c}-x=${w.abd}`, `x+${w.c}+${w.bdc}=180`]); add(id('abd'), [`x+${w.dbc}=${w.c}`, `x=${w.c}-${w.dbc}`]);
    if (c.kind === 'near') add(id('bdc'), [`2x+${w.dbc}=180`, `x+x+${w.dbc}=180`, `x+${w.dbc}+${w.c}=180`]);
  }
  return out;
}
test('equations: every right form, the plain one too, and a wrong one never', () => {
  let n = 0, chance = 0;
  each((c, kind) => {
    for (const [p, list] of forms(c, kind)) for (const e of [...list, p.eq]) {
      const spec = specOf(p, c.parts, c.sys, []), r = checkOwn(spec, e); assert.ok(r.ok, `${p.name} ${e} ${JSON.stringify(r)}`); n += 1;
      if (!c.done) assert.ok(pickEquation(r.eq, p.eq), e);
      // the same equation with one number changed by 1 is never accepted
      const bad = e.replace(/\d+(?=\D*$)/, (d) => String(Number(d) + 1)), b = checkOwn(spec, bad); assert.ok(!b.ok, bad); lint(b.msg);
    }
    for (const p of c.parts) {
      const spec = specOf(p, c.parts, c.sys, []);
      // the right root by chance
      for (const e of [`x+1=${p.answer + 1}`, `3x=${3 * p.answer}`, `x+${200 - p.answer}=200`, `x-7=${p.answer - 7}`]) { const r = checkOwn(spec, e); if (r.ok) { chance += 1; if (chance % 25 === 0) console.log(kind, c.kind, c.sig, p.name, p.answer, e); } else { assert.ok(r.format, e); lint(r.msg); } }
      const d = checkOwn(spec, `x=${p.answer}`); assert.ok(d.format && !d.ok); lint(d.msg);
      for (const q of c.parts.filter((x) => x !== p)) { const r = checkOwn(spec, q.eq); if (q.answer !== p.answer && !r.ok) lint(r.msg); if (q.answer !== p.answer) assert.ok(!r.ok); }
    }
  });
  console.log('right forms', n, 'right by chance and accepted', chance);
  assert.ok(chance < 12, `${chance}`);
});
test('calculations: the way line of every angle, in parts too', () => {
  each((c) => {
    for (const p of c.parts) {
      const spec = specOf(p, c.parts, c.sys, []), calc = p.way.split(' = ').find((x) => / [-+:*] /.test(x));
      if (calc) { const r = checkCalc(spec, calc); assert.equal(r.value, String(p.answer), `${calc} ${JSON.stringify(r)}`); assert.equal(r.line, `${calc} = ${p.answer}°`); lint(lineOf(p, { calc: r.line }), 40); }
      const r = checkCalc(spec, '180-1'); lint(r.msg || r.note);
    }
    const p = c.parts.find((x) => /180° - \d+° - \d+°/.test(x.way));
    if (p) { const [, q, u] = nums(`[[${p.way}]]`), s = specOf(p, c.parts, c.sys, []), m = checkCalc(s, `${q}+${u}`); assert.equal(m.mid, `${q}° + ${u}° = ${q + u}°`); lint(m.text); assert.equal(checkCalc(s, `180-${q + u}`).value, String(p.answer)); }
  });
});
test('places: the open box is free of letters and numbers, near its "?", and a tap finds its angle', () => {
  const done = new Set();
  each((c) => {
    const key = JSON.stringify(c.fig); if (done.has(key)) return; done.add(key);
    const L = layout(c.fig, { W: STAGE_W, H: c.h }), ids = c.parts.map((p) => p.id);
    for (const id of ids) {
      const b = boxSpot(L, id, 54, 34), t = spotOf(L, id); assert.equal(b.hits, 0, `${c.sig} ${id}`); assert.ok(Math.hypot(b.x - t.x, b.y - t.y) < 42, `${c.sig} ${id} far`);
      assert.ok(b.x >= 27 && b.x <= L.W - 27 && b.y >= 17 && b.y <= L.H - 17);
      assert.equal(tapped(L, [t.x, t.y], ids), id); assert.equal(tapped(L, [t.x + 4, t.y - 4], ids), id);
      for (const o of ids.filter((x) => x !== id)) { const u = spotOf(L, o); assert.ok(Math.abs(u.x - t.x) >= 25 || Math.abs(u.y - t.y) >= 25, `${c.sig} ${c.turn} ${c.swap}: two "?" touch ${id} ${o} ${t.x - u.x} ${t.y - u.y}`); }
    }
    assert.equal(tapped(L, [-80, -80], ids), null);
  });
  console.log('drawings', done.size);
});
