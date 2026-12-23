// node --test src/topics/quadrilaterals/types/needed-numbers.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { honestyIssues, layout } from '../../../components/geo/geo-core.js';
import { tapMeaning } from '../../../components/geo/interact-core.js';
import { tapCheck } from '../../../components/geo/geotap-core.js';
import { tapOk } from '../../../components/geo/geotap-testkit.mjs';
import { different, long, sidesTrue, textOk } from './qd-testkit.mjs';
import { KINDS, PARTS, TEXT, makeDeck } from './needed-numbers.js';
import { cards, clean, rate, short, subsets } from './t1-testkit.mjs';

const all = cards(makeDeck, 900), key = (s) => PARTS.filter((x) => s.includes(x)).join();
const PAIRS = [['AC', 'BD'], ['side', 'h']];
/** what a calculation without another length uses, from the question on the screen */
const rights = (ask) => { const tri = /המשולש \[\[(ABC|ABD)\]\]/.exec(ask); return /שטח/.test(ask) ? PAIRS : [tri ? ['side', tri[1] === 'ABC' ? 'AC' : 'BD'] : ['side']]; };
const idsOf = (r, s) => s.map((n) => r.targets.find((t) => t.part === n).id);

test('the drawing: true lengths, clean, still, every number has its own finger room', () => {
  for (const c of all) {
    const Ls = c.rounds.map((r) => clean(r.fig, c.h, c.pad)), P = c.rounds[0].fig.points, u = c.v.side / long(c.rounds[0].fig, 'BC');
    assert.ok(Math.abs(long(c.rounds[0].fig, 'AC') * u - c.v.AC) < 1e-9 && Math.abs(long(c.rounds[0].fig, 'BD') * u - c.v.BD) < 1e-9 && ['AB', 'CD', 'AD'].every((s) => Math.abs(long(c.rounds[0].fig, s) * u - c.v.side) < 1e-9)); assert.ok(P);
    assert.ok(Math.abs(c.v.side * c.v.h - (c.v.AC * c.v.BD) / 2) < 1e-9);
    c.rounds.forEach((r, k) => {
      assert.deepEqual(honestyIssues(r.fig), []); sidesTrue(r.fig);
      const L = Ls[k], at = PARTS.map((n) => { const id = idsOf(r, [n])[0], t = L.texts.find((x) => `t:${x.for}` === id); assert.equal(t.text, String(c.v[n])); return [t.x, t.y, id]; });
      for (const [x, y, id] of at) { assert.equal(tapMeaning(L, [x, y], at.map((a) => a[2])).pick, id); assert.ok(x > 40 && x < 288 - 42, `edge ${x}`); for (const [x2, y2, i2] of at) assert.ok(i2 === id || Math.hypot(x - x2, y - y2) >= 40, `${Math.hypot(x - x2, y - y2)} ${c.sig}`); }
      assert.deepEqual(at.map((a) => a.slice(0, 2)), PARTS.map((n, i) => { const t = Ls[0].texts.find((x) => `t:${x.for}` === idsOf(c.rounds[0], [n])[0]); return [t.x, t.y, i].slice(0, 2); }));
      assert.deepEqual(tapOk({ ...r, targets: r.targets, h: c.h, pad: c.pad }).filter((x) => !/^need 0/.test(x)), []);
    });
    assert.equal(new Set(c.rounds.flatMap((r) => r.targets.map((t) => t.id))).size, 12);
  }
});
test('every set of numbers, in every question: right ones accepted, the others told what they are', () => {
  for (const kind of KINDS) for (const first of [0, 1]) {
    const c = all.find((x) => x.kind === kind);
    c.rounds.forEach((r) => {
      const W = r.q === 'W', ok = W ? [PAIRS[1 - first]] : rights(r.ask);
      textOk(r.ask);
      for (const s of subsets(PARTS)) {
        const v = tapCheck(idsOf(r, s), r), good = ok.some((x) => key(x) === key(s));
        if (W && key(s) === key(PAIRS[first])) { assert.ok(v.empty); short(v.note); continue; }
        assert.equal(!!v.ok, good, `${r.q} ${s}`); if (good) { textOk(r.solved(idsOf(r, s))); continue; }
        short(v.msg); const t = v.msg, right = ok[0], more = s.filter((x) => !right.includes(x)).length;
        if (/מיותר/.test(t)) { assert.ok(right.every((x) => s.includes(x))); assert.equal(/אחד/.test(t), more === 1); }
        if (/פחות/.test(t)) assert.ok(s.length > 2);
        if (/לא סימנתם אורך של צלע/.test(t)) assert.ok(!s.includes('side'));
        if (/הגובה הוא לא צלע/.test(t)) assert.ok(s.includes('h'));
        if (/מספר אחד לא מספיק/.test(t)) assert.equal(s.length, 1);
        if (/לא לאלכסון/.test(t)) assert.ok(s.includes('h') && (s.includes('AC') || s.includes('BD')) && s.length === 2);
        if (/מצלע ומאלכסון/.test(t)) assert.ok(s.includes('side') && (s.includes('AC') || s.includes('BD')) && s.length === 2);
        const m = /האלכסון \[\[(AC|BD)\]\] הוא לא צלע/.exec(t); if (m) assert.ok(s.includes(m[1]) && !right.includes(m[1]));
        const d = /^\[\[(AC|BD)\]\] היא רק/.exec(t); if (d) assert.deepEqual(s, [d[1]]);
      }
      if (r.q === 'S') r.onValue(idsOf(r, PAIRS[first]));
    });
  }
  textOk(TEXT.given, TEXT.lesson);
});
test('the solved lines are true, and "another way" follows the way that was used', () => {
  const val = (e) => Function(`return ${e.replace(/·/g, '*').replace(/:/g, '/')}`)();
  for (const c of all) for (const r of c.rounds) for (const s of (r.q === 'S' ? PAIRS : [r.answer.map((id) => r.targets.find((t) => t.id === id).part)])) for (const [, e] of r.solved(idsOf(r, s)).matchAll(/\[\[([^\]]+)\]\]/g)) { const [a, b] = e.split(' = '); assert.ok(Math.abs(val(a) - Number(b)) < 1e-9, e); }
});
test('blind', () => {
  const sets = all.flatMap((c) => c.rounds.map((r) => (r.q === 'W' ? 'W' : key(rights(r.ask)[0])))); assert.ok(rate(sets) < 0.4, `${rate(sets)}`);
  assert.ok(rate(all.map((c) => key(rights(c.rounds[0].ask)[0]))) < 0.4); assert.ok(different(all) > 150, `${different(all)}`);
});
