// qtypes cir-6-1-e "חוט אחד, שתי צורות": node --test src/topics/circle/types/one-string.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, RS, head, ask1, OPTS1, right1, why1, wrong1, order, ask, check, solved, lesson, rows } from './one-string.js';
import { seeded } from './circ-kit.js';
import { lint, sample, maths, PIS, passes, share, about } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(23), 3000), uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const f2 = (v) => String(Math.round(v * 100) / 100);
test('from the shown length: every usual π and every honest rounding passes, the right change of area', () => {
  assert.equal(uniq.length, 2 * RS.length);
  for (const it of uniq) {
    const L = Number(maths(head(it))[0]), sq = (L / 4) ** 2; assert.equal(head(it).includes('ריבוע'), it.from === 'SQ');
    for (const p of PIS) {
      const r = L / (2 * p), S = p * r * r; assert.ok(S > sq * 1.2);
      assert.ok(passes(check(it, 'CI', [f2(r), f2(S)])), `${it.sig} ${f2(r)} ${f2(S)}`); assert.ok(passes(check(it, 'CI', [f2(r), f2(p * Math.round(r) ** 2)])));
    }
    assert.equal(right1(it), ask1(it).includes('מעגל') ? 'up' : 'down');
    for (const a of [f2(sq), String(Math.round(sq)), sq.toFixed(1), String(sq)]) assert.ok(passes(check(it, 'SQ', [f2(L / 4), a])), `${it.sig} ${a}`);
    assert.ok(passes(check(it, 'SQ', [f2(L / 4).replace('.', ','), String(Math.round(sq)).replace(/(\d)(?=(\d{3})+$)/g, '$1,')])));
    assert.ok(!Number.isInteger(sq)); assert.ok(Number.isInteger(L / 6.28) || Math.abs(L / 6.28 - Math.round(L / 6.28)) < 1e-9);
    assert.ok(Math.abs(L - 3.14 * Math.round(L / 6.28) ** 2) > 1, 'the length is not the area');
    const cut = check(it, 'SQ', [f2(L / 4), String(Math.floor(sq))]); if (sq - Math.floor(sq) > 0.5) assert.equal(cut.note, TEXT.nearest);
  }
});
test('wrong ideas: never accepted, a true message, no answer in it', () => {
  for (const it of uniq) {
    const { L, a, r, S } = it, right = { SQ: [a, it.sq], CI: [r, S] };
    const bad = (kind, i, v, m) => {
      const vals = right[kind].map(String); vals[i] = f2(v); const q = check(it, kind, vals); if (Math.abs(v - right[kind][i]) < 1e-9) return;
      assert.ok(!passes(q), `${it.sig} ${kind} ${v} accepted`); if (!q.msgs) return; assert.equal(q.msgs.length, 1); if (m) assert.match(q.msgs[0], m, `${it.sig} ${kind}${i} ${v}`);
      lint(q.msgs[0], { fb: true }); for (const w of maths(q.msgs[0])) assert.ok(w === f2(L) || Number(w) !== right[kind][i], q.msgs[0]);
    };
    bad('SQ', 0, L / 2, /לשתי צלעות/); bad('SQ', 0, L, /ארבע/); bad('SQ', 1, L, /ההיקף/); bad('SQ', 1, 2 * a, /פעמיים הצלע/); bad('SQ', 1, S); bad('SQ', 1, 4 * it.exact, /צלע כפול צלע/);
    bad('CI', 0, 2 * r, /הקוטר/); bad('CI', 0, a, /הצלע של הריבוע/); bad('CI', 0, L, /ההיקף/); bad('CI', 1, L, /ההיקף/); bad('CI', 1, r * r, /שכחתם/); bad('CI', 1, 4 * S, /הקוטר/); bad('CI', 1, (3.14 * r) ** 2, /רק את הרדיוס/); bad('CI', 1, it.exact);
    for (let v = 1; v < 400; v++) for (const k of ['SQ', 'CI']) for (const i of [0, 1]) if (Math.abs(v - right[k][i]) > 1 + right[k][i] * 0.002) bad(k, i, v);
    assert.ok(check(it, 'SQ', ['', '']).empty); assert.ok(check(it, 'CI', ['3', '']).note && check(it, 'CI', ['3', 'abc']).note);
  }
});
test('texts, deck, rates', () => {
  for (const it of uniq) {
    [head(it), ask1(it), why1, wrong1('same'), wrong1('up'), lesson(it), ...order(it).flatMap((k) => [ask(it, k), ...solved(it, k)]), ...OPTS1.map((o) => o.text)].forEach((t) => lint(t));
    for (const t of solved(it, 'CI')) { const m = maths(t)[0], [e, v] = m.split(' = '), [x, op, y] = e.split(' '); assert.ok(Math.abs((op === ':' ? x / y : x * y) - v) < 1e-9, m); }
    const m = maths(solved(it, 'SQ')[0])[0].split(/ [:=] /).map(Number); assert.ok(Math.abs(m[0] / m[1] - m[2]) < 1e-9); assert.match(solved(it, 'SQ')[1], /בערך/); assert.equal(rows('SQ').length, 2);
  }
  assert.equal(cards[0].L, 62.8); assert.equal(new Set(cards.map((c) => c.key)).size, 3000); cards.forEach((c, i) => i && assert.notEqual(c.r, cards[i - 1].r));
  about(share(cards, (c) => right1(c) === 'up'), 0.5); console.log(`  cir-6-1-e: ${uniq.length} cards, "the area grows" ${(100 * share(cards, (c) => right1(c) === 'up')).toFixed(1)}%`);
});
