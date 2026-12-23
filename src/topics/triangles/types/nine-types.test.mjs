// node --test src/topics/triangles/types/nine-types.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { about, angle, deckRules, len, lint, places, sample, share } from './tri-testkit.mjs';
import { COLS, DECK, KINDS, NONE, ROWS, SHAPES, SHOW, TEXT, checkRow, makeDeck, small, triFig } from './nine-types.js';

const cards = sample(makeDeck, seeded(521), 1400);
/** the kind of a triangle, measured from its points and its marks */
const read = (fig) => {
  const [p, q, t] = fig.polys[0].pts, A = [angle(fig, p, q, t), angle(fig, q, p, t), angle(fig, t, p, q)], S = [p + '|' + q, q + '|' + t, p + '|' + t].map((x) => { const [a, b] = x.split('|'); return Math.hypot(fig.points[a][0] - fig.points[b][0], fig.points[a][1] - fig.points[b][1]); });
  const big = Math.max(...A), eq = S.flatMap((x, i) => S.slice(i + 1).map((y) => Math.abs(x - y) / Math.max(x, y)));
  assert.ok(Math.abs(big - 90) < 1e-6 || big <= 78 || big >= 105, `${big}`); eq.forEach((x) => assert.ok(x < 1e-9 || x >= 0.08, `sides ${x}`));
  const same = eq.filter((x) => x < 1e-9).length;
  return `${Math.abs(big - 90) < 1e-6 ? 'right' : big > 90 ? 'wide' : 'sharp'}-${same === 3 ? 'eq' : same ? 'iso' : 'diff'}`;
};
test('every shape is of its kind, marked, and never a look-alike', () => {
  for (const k of KINDS) for (const s of SHAPES[k]) for (const turn of [0, 45, 75]) {
    const fig = triFig(k, s, turn); assert.equal(read(fig), k); assert.deepEqual(honestyIssues(fig, { allow: k === 'right-diff' ? ['_a_c=_b_a', '_a_c=_b_c'] : [] }), [], `${k} ${s}`);
    assert.equal(fig.sides.length, k.endsWith('eq') ? 3 : k.endsWith('iso') ? 2 : 0); assert.equal(fig.angles.length, k.startsWith('right') ? 1 : 0);
    const T = s[0] + s[1]; for (const [x, y] of [[s[0], s[1]], [s[0], 180 - T], [s[1], 180 - T]]) assert.ok(x === y || Math.abs(x - y) > 3, `${k} ${s}`);
  }
});
test('deck and texts', () => {
  console.log('cards', deckRules(cards, 1390, (c) => c.kind), 'kinds', DECK.length);
  Object.values(TEXT).forEach((t) => lint(t));
  for (const c of cards) { [c.last.ask, c.last.why, ...c.last.opts.map((o) => o.text), ...['noEq', 'sum'].map(c.last.wrong), ...c.rounds.flatMap((r) => [r.label, r.solved])].forEach((t) => lint(t)); }
  places(cards, (c) => c.last.opts.findIndex((o) => o.key === c.last.right), 3, 0.05); about(share(cards, (c) => c.asked === 'right'), 0.5);
});
test('nine triangles: every kind once, two of them twice; large enough; no two the same', () => {
  for (const c of cards) {
    assert.equal(c.tris.length, 9); const n = Object.fromEntries(KINDS.map((k) => [k, c.tris.filter((t) => t.kind === k).length]));
    assert.deepEqual(Object.values(n).sort(), [1, 1, 1, 1, 1, 2, 2]); assert.equal(new Set(c.tris.map((t) => t.key)).size, 9);
    for (const t of c.tris) {
      const { L, fig, short } = small(t.kind, t.shape, t.turn); assert.ok(short >= 28); assert.equal(read(fig), t.kind); assert.deepEqual(L.errors, []);
      for (const p of L.polys[0].pts) assert.ok(p[0] > 3 && p[0] < 93 && p[1] > 3 && p[1] < 78);
      for (const m of L.marks.ticks) for (const p of L.polys[0].pts) assert.ok(Math.hypot((m.x1 + m.x2) / 2 - p[0], (m.y1 + m.y2) / 2 - p[1]) * SHOW > 11);
    }
  }
});
test('every filling of a row: right exactly when every triangle is of its place; the message is true', () => {
  let n = 0;
  for (const c of cards.slice(0, 40)) for (const q of c.rounds) {
    const ids = [NONE, ...c.tris.map((t) => t.id)], K = Object.fromEntries(c.tris.map((t) => [t.id, t.kind]));
    assert.ok(checkRow(c.tris, q.row, q.answer).ok);
    for (const x of ids) for (const y of ids) for (const z of ids) {
      if ([x, y, z].some((v, i, l) => v !== NONE && l.indexOf(v) !== i)) continue;
      const cells = { eq: x, iso: y, diff: z }, r = checkRow(c.tris, q.row, cells); n++;
      const good = COLS.every((col) => (cells[col.id] === NONE ? !KINDS.includes(`${q.row}-${col.id}`) : K[cells[col.id]] === `${q.row}-${col.id}`));
      if (r.empty) { assert.ok(!good && K[y] === `${q.row}-eq`); continue; }
      assert.equal(!!r.ok, good); if (good) continue;
      const k = K[cells[r.col]], m = r.msg; lint(m);
      if (!k) { assert.ok(KINDS.includes(`${q.row}-${r.col}`)); continue; }
      const [a, s] = k.split('-');
      const truth = { 'במשולש המסומן יש זווית ישרה': a === 'right', 'במשולש המסומן אין זווית ישרה': a !== 'right', 'הזווית הגדולה במשולש המסומן גדולה מ-[[90°]]': a === 'wide', 'כל הזוויות במשולש המסומן קטנות מ-[[90°]]': a === 'sharp', 'לא כל הצלעות במשולש המסומן שוות': s !== 'eq', 'במשולש המסומן אין צלעות שמסומנות כשוות': s === 'diff', 'במשולש המסומן יש צלעות שמסומנות כשוות': s !== 'diff' };
      assert.equal(truth[m], true, `${k} in ${q.row}-${r.col}: ${m}`);
    }
    for (const cells of [{}, { eq: 't1' }, { eq: 't1', iso: 't2' }]) assert.ok(checkRow(c.tris, q.row, cells).empty);
  }
  console.log('fillings', n, 'one of them is right (blind):', (1 / 700).toFixed(4));
});
