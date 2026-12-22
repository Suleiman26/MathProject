/* qtypes lf-1-1-f: node --test src/topics/linear-function/where-lands.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, make, FIXED, TEXT, WIN, head, pathItems, msg1, msg2, check1, check2, solved1, solved2, intro2 } from './where-lands.js';
import { picture, lint } from '../../components/graph/graph-testkit.mjs';
import { seeded, good, deckOk, pieces, ev } from './lf3-testkit.mjs';

const V = { 'ימינה': [1, 0], 'שמאלה': [-1, 0], 'למעלה': [0, 1], 'למטה': [0, -1] };
const pt = (s) => /\((-?\d+), (-?\d+)\)/.exec(s).slice(1).map(Number);
const net = (s) => [...s.matchAll(/\[\[(\d+)\]\] (ימינה|שמאלה|למעלה|למטה)/g)].map((m) => V[m[2]].map((v) => v * Number(m[1])));
test('the end and the start, recomputed from the text; the whole path is inside and clean', () => {
  const r = seeded(23), N = 3000, slips = {}; let cards = new Set();
  for (let t = 0; t < N; t++) {
    const it = t ? make(r) : FIXED, s = pt(head(it)[0]), mv = net(head(it)[1]), sum = mv.reduce((a, m) => [a[0] + m[0], a[1] + m[1]], [0, 0]), end = [s[0] + sum[0], s[1] + sum[1]];
    cards.add(it.sig); assert.equal(mv.length, 3); assert.ok(sum[0] && sum[1]);
    assert.ok(check1(it, end.map(String)).ok.every(Boolean)); assert.deepEqual(it.end, end);
    const e2 = pt(intro2(it)), st = [e2[0] - sum[0], e2[1] - sum[1]]; assert.ok(check2(it, st.map(String)).ok.every(Boolean), it.sig);
    picture(WIN, pathItems(it), [], it.sig);
    assert.ok(it.stops.every((p) => p.every((v) => v && Math.abs(v) <= 5)));
    for (const i of [0, 1]) for (let v = -14; v <= 14; v++) {
      if (v !== end[i]) {
        const m = msg1(it, i, v); lint(m); const w = i ? /למעלה|למטה/ : /ימינה|שמאלה/; assert.match(m, w); assert.ok(m.includes(i ? '[[y]]' : '[[x]]'));
        if (/שתי תנועות/.test(m)) assert.equal(mv.filter((q) => q[i]).length, 2);
        if (/^רק התנועה/.test(m)) assert.ok(m.includes(mv.find((q) => q[i])[i] > 0 ? (i ? 'למעלה' : 'ימינה') : i ? 'למטה' : 'שמאלה'));
        if (/מתחילים מהמספר/.test(m)) assert.ok(m.endsWith(`[[${s[i]}]]`)); else assert.ok(!m.includes(`[[${end[i]}]]`));
      }
      if (v !== st[i]) { const m = msg2(it, i, v); lint(m); if (/שוב קדימה/.test(m)) assert.equal(v, e2[i] + sum[i]); else assert.ok(m.endsWith(`[[${e2[i]}]]`)); }
    }
    for (const l of [...solved1(it), ...solved2(it)]) { const q = pieces(l).find((p) => p.includes('=')), [a, b] = q.split('='); assert.equal(ev(a), Number(b), l); lint(l); }
    lint(intro2(it)); head(it).forEach((h) => lint(h));
    const sw = check1(it, [String(end[1]), String(end[0])]); if (end[0] !== end[1]) assert.equal(sw.msgs.length, 1);
    if (end[0] === s[0]) slips.stay = (slips.stay || 0) + 1;
  }
  console.log('lf-1-1-f cards', cards.size); assert.deepEqual(FIXED.end, [-4, 5]); assert.deepEqual(FIXED.start2, [5, -3]);
  good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
