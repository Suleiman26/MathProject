// node --test src/topics/triangles/types/a6-stories.test.mjs   (tri-3-1-c, tri-3-2-c, tri-3-8-f)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { about, angle, deckRules, len, lint, maths, nums, passes, places, refused, sample, share } from './tri-testkit.mjs';
import { layout } from '../../../components/geo/geo-core.js';
import { ctxIssues, diagIssues } from '../../../components/geo/ctx.js';
import * as WH from './who-is-hyp.js';
import * as GB from './garden-bags.js';
import * as SL from './step-ladder.js';

const near = (a, b) => Math.abs(a - b) < 1e-6, bare = (s) => s.replace(/\[\[|\]\]/g, '');
const at = (fig, id) => fig.points[id];
const drawn = (c) => { assert.ok(c.ok, `${c.story} ${c.sig}`); const L = layout(c.fig, { H: c.h, under: c.under }); assert.deepEqual([...L.errors, ...ctxIssues(L, c.under), ...diagIssues(L)], []); return L; };

test('who is the hypotenuse', () => {
  const cards = sample(WH.makeDeck, seeded(1), 3600), texts = new Set();
  console.log('3-1-c different', deckRules(cards, 25, (c) => c.story), 'whole cards', new Set(cards.map((c) => c.sig + c.one + c.two)).size);
  for (const s of Object.values(WH.STORIES)) for (const [a, b, c] of s.sizes) assert.ok(near(a * a + b * b, c * c), `${a} ${b} ${c}`);
  cards.forEach((c, i) => {
    const [up, base, hyp] = c.size, val = { up, base, hyp };
    if (i < 500) { drawn(c); const sq = c.fig.angles[0], [p, q] = [sq.a, sq.b]; assert.ok(near(angle(c.fig, sq.v, p, q), 90)); const k = len(c.fig, p + q) / hyp; assert.ok(near(len(c.fig, sq.v + p) / k, up) && near(len(c.fig, sq.v + q) / k, base), 'true to the numbers'); }
    [c.text, c.first.ask, c.second.ask, c.second.why, c.end, ...c.first.opts.map((o) => o.text), ...c.second.opts.map((o) => o.text), ...c.first.opts.filter((o) => o.key !== c.first.right).map((o) => c.first.wrong(o.key)), ...c.second.opts.filter((o) => o.key !== c.second.right).map((o) => c.second.wrong(o.key))].forEach((t) => { lint(t); texts.add(bare(t).replace(/[\d.]+/g, '#')); });
    assert.deepEqual([...nums(c.second.ask)].sort((a, b) => a - b), [up, base, hyp].sort((a, b) => a - b));
    assert.equal(Number(c.second.right), val[c.ask]); assert.deepEqual(nums(c.end), [val[c.ask]]);
    // the question of a leg says which one is longer, and says it truly
    if (c.ask !== 'hyp') { const long = up > base ? up : base; assert.equal(c.two === 'long' ? long : Math.min(up, base), val[c.ask]); assert.ok(/גדול|קטן|גבוה|ארוך/.test(c.second.ask)); }
    if (c.story === 'park') { const [n1, n2] = c.text.match(/\[\[[A-Z]{2}\]\]/g).map(bare); assert.ok(near(angle(c.fig, [...n1].find((x) => n2.includes(x)), [...n1].find((x) => !n2.includes(x)), [...n2].find((x) => !n1.includes(x))), 90), 'the two paths named are perpendicular'); }
  });
  places(cards, (c) => c.first.opts.findIndex((o) => o.key === c.first.right), 3); places(cards, (c) => c.second.opts.findIndex((o) => o.key === c.second.right), 3);
  const pick = (c, f) => c.first.opts.reduce((m, o) => (f(o) > f(m) ? o : m)).key, size = (o) => bare(o.text).length;
  const rate = {
    'longest number': share(cards, (c) => Number(c.second.right) === Math.max(...c.size)), 'middle number': share(cards, (c) => Number(c.second.right) === [...c.size].sort((a, b) => a - b)[1]),
    'step 1 longest text': share(cards, (c) => pick(c, size) === c.first.right), 'step 1 shortest text': share(cards, (c) => pick(c, (o) => -size(o)) === c.first.right),
    'named first in the story (hyp)': share(cards.filter((c) => c.one === 'hyp' && c.story !== 'park'), (c) => { const n = (o) => c.text.indexOf(bare(o.text).replace(/^ה/, '').split(' ')[0]); const o = [...c.first.opts].sort((x, y) => n(x) - n(y))[0]; return o.key === 'hyp'; }),
  };
  console.log('  blind', Object.entries(rate).map(([k, v]) => `${k} ${Math.round(100 * v)}%`).join(', ')); console.log([...texts].filter((t) => t.length > 45).slice(0, 14).join('\n'));
  Object.values(WH.TEXT).flat().forEach((t) => lint(t));
});

test('garden bags', () => {
  const cards = sample(GB.makeDeck, seeded(2), 2400), seen = new Set();
  console.log('3-2-c different', deckRules(cards, 60, (c) => c.story));
  for (const s of Object.keys(GB.STORIES)) console.log('  ', s, 'exact', GB.cardsOf(s, true).length, 'rounded', GB.cardsOf(s, false).length);
  about(share(cards, (c) => c.kind === 'exact'), 0.25, 0.02);
  // step 2 by a rule without thinking: ordinary rounding (nearest), always down, always one more; in every deck, not only on average
  const rule = { nearest: (q) => Math.round(q), down: (q) => Math.floor(q), 'one more': (q) => Math.floor(q) + 1 }, hit = (l, f) => share(l, (c) => f(c.area / c.k) === c.n);
  console.log('  blind', Object.entries(rule).map(([k, f]) => `${k} ${Math.round(100 * hit(cards, f))}%`).join(', ')); about(hit(cards, rule.nearest), 0.5, 0.02); about(hit(cards, rule.down), 0.25, 0.02);
  for (let s = 1; s <= 60; s++) { const next = GB.makeDeck(seeded(s)); next(); const l = Array.from({ length: 24 }, () => next()); assert.equal(hit(l, rule.nearest), 0.5, `deck ${s}`); }
  cards.forEach((c, i) => {
    if (i < 400) { drawn(c); assert.ok(near(len(c.fig, c.names[0] + c.names[1]) / c.a, len(c.fig, c.names[0] + c.names[2]) / c.b)); assert.ok(near(angle(c.fig, ...c.names), 90)); }
    // board 229: the plot and the question name the triangle, by the letters that stand at its corners
    assert.equal([...c.names].sort().join(''), c.name); assert.ok(!c.fig.hide && c.text.includes(`[[${c.name}]]`)); assert.equal(c.steps[0].row, `שטח המשולש ${c.name}`); if (c.story === 'paint') { const y = c.names.map((n) => c.fig.points[n][1]); assert.ok(Math.min(...y) === y[0] && y.filter((v) => near(v, y[0])).length === 2, 'the wall stands on the floor'); }
    const k = nums(c.text)[0], area = (c.a * c.b) / 2; let n = 1; while (n * k < area) n++;
    assert.ok(n >= 2 && n <= 12); if (c.c) assert.ok(near(c.a ** 2 + c.b ** 2, c.c ** 2));
    lint(c.text); lint(c.end); assert.deepEqual(nums(c.end), [n]);
    if (i > 500) return;
    const [one, two] = c.steps; [...one.eq, ...two.eq].forEach((e) => lint(`[[${e}]]`, 22));
    for (const v of [0, c.a * c.b, area + 1, c.a + c.b, ...(c.c ? [(c.a * c.c) / 2, c.a + c.b + c.c] : [])]) if (v !== area) { const r = one.check([String(v)]); if (!r.missing) refused(r).forEach((m) => seen.add(m)); }
    for (const v of [0, 0.5, area / k, n - 1, n + 1, n + 3, area]) { if (v === n) continue; const r = two.check([String(v)]); if (r.missing) continue; const [m] = refused(r); seen.add(m.replace(/\d+/g, '#')); if (Number.isInteger(v) && v > 0 && v < n) assert.ok(v * k < area && m.includes(`[[${v === 1 ? k : v * k}]]`)); }
    assert.ok(passes(one.check([String(area)]))); assert.ok(passes(two.check([String(n)])));
  });
  console.log('  texts', [...seen].join('\n   ')); lint(GB.TEXT.lesson);
});

test('step ladder', () => {
  for (const t of SL.HALF) for (const show of ['half', 'whole']) for (const side of ['L', 'R']) {
    const fig = SL.ladderFig(t, show, side), L = layout(fig, { H: SL.H, pad: SL.PAD, under: SL.under }); assert.deepEqual([...L.errors, ...ctxIssues(L, SL.under)], [], `${t} ${show} ${side}`);
    fig.angles.filter((g) => g.value).forEach((g) => assert.ok(near(parseFloat(g.value), angle(fig, g.v, g.a, g.b)))); assert.ok(near(len(fig, 'TL'), len(fig, 'TR')));
    const s = [len(fig, 'TL'), len(fig, 'LR')]; assert.ok(Math.abs(s[0] - s[1]) / Math.max(...s) > 0.08, 'not like three equal sides');
  }
  for (let t = 13; t <= 40; t += 0.5) { const L = layout(SL.ladderFig(t, null), { H: SL.H, pad: SL.PAD, under: SL.under }); assert.deepEqual([...L.errors, ...ctxIssues(L, SL.under)], [], `moving ${t}`); assert.ok(near(L.s, layout(SL.ladderFig(20, null), { H: SL.H, pad: SL.PAD, under: SL.under }).s), 'never rescales'); }
  const cards = sample(SL.makeDeck, seeded(3), 2400), seen = new Set(); console.log('3-8-f different', deckRules(cards, 60, (c) => c.kind));
  cards.forEach((c, i) => {
    const t = nums(c.text)[0], g = nums(c.text2)[0]; assert.equal(c.open, g > 2 * t); assert.equal(c.text2.startsWith('פותחים'), c.open);
    const more = c.three.ask.startsWith('פותחים'); assert.ok(!/קצת|מעט|עוד/.test(c.text2), 'the change can be large'); assert.equal(/עוד/.test(c.three.ask), c.open && more, '"עוד" only after opening'); assert.equal(c.to > c.u, more); assert.equal(c.three.right, more ? 'small' : 'big'); assert.ok(c.three.why.includes(more ? 'גדלה' : 'קטנה'));
    if (i > 400) return;
    [c.text, c.text2, c.one.solved, c.two.solved, c.three.ask, c.three.why].forEach((x) => lint(x));
    for (const [s, ans, list] of [[c.one, 90 - t, [t, 180 - t, 180 - 2 * t, 1, 0]], [c.two, (180 - g) / 2, [90 - g, 180 - g, g, 90 - t, 1, 200]]]) {
      for (const v of new Set(list)) if (v !== ans) { const r = s.check([String(v)]); if (!r.missing) refused(r).forEach((m) => seen.add(m.replace(/\d+/g, '#'))); }
      assert.ok(passes(s.check([`${ans}`])) && passes(s.check([`${ans}°`]))); assert.deepEqual(nums(s.solved), [ans]);
    }
  });
  places(cards, (c) => c.three.opts.findIndex((o) => o.key === c.three.right), 3);
  console.log('  step 3 "smaller"', share(cards, (c) => c.three.right === 'small').toFixed(2), 'the same as in step 2', share(cards, (c) => c.three.right === (c.open ? 'small' : 'big')).toFixed(2)); console.log('  texts', [...seen].join('\n   '));
  Object.values(SL.TEXT).flat().forEach((x) => lint(x));
});
