// qtypes ea-4-1-c "סיפור ומשוואה": node --test src/topics/equations-advanced/story-eq.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, STORIES, WORDS, PAIRS, ask1, why1, wrong1, line2, check2, solved2, check3, solved3, lesson } from './story-eq.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const holds = (eq, x) => { const [l, r] = eq.split(' = ').map((s) => fx(s)(x)); return Math.abs(l - r) < 1e-9; };

test('3000 cards: the story read back gives the answer, one option is true at it, messages true', () => {
  const cs = cards(21, 3000), n = cs.length, cnt = { REST: 0, xL: 0, pos: [0, 0, 0, 0] }, st = {}, seen = new Set();
  for (const it of cs) {
    const S = STORIES[it.story]; seen.add(it.sig);
    // read the story: its two fraction words in order and its number
    const words = [...it.text.matchAll(/חצי|שליש|רבע|חמישית|שישית|שמינית|עשירית/g)].map((m) => Number(Object.keys(WORDS).find((k) => WORDS[k] === m[0])));
    assert.deepEqual(words, [it.a, it.b], it.text);
    const N = Number(pieces(it.text)[0]), together = /יחד/.test(it.text);
    const x = together ? N / (1 / it.a + 1 / it.b) : N / (1 - 1 / it.a - 1 / it.b);
    assert.ok(Math.abs(x - it.x) < 1e-9); assert.ok(it.x % it.a === 0 && it.x % it.b === 0 && it.x <= S.max && N >= 2);
    assert.equal(together, it.kind === 'TOGETHER'); if (!together) cnt.REST += 1;
    const ok = it.opts.filter((o) => holds(o.text.slice(2, -2), it.x)); assert.equal(ok.length, 1); assert.equal(ok[0].key, it.right);
    assert.equal(it.opts.length, 4); assert.equal(it.opts.filter((o) => o.text.includes('{x|')).length, 2); assert.equal(it.opts.filter((o) => o.text.endsWith('= x]]')).length, 2);
    cnt.pos[it.opts.findIndex((o) => o.key === it.right)] += 1; st[it.story] = (st[it.story] || 0) + 1;
    if (it.x === it.L) cnt.xL += 1;
    for (const o of it.opts) { assert.deepEqual(lintW(o.text, 22), []); if (o.key !== it.right) { const w = wrong1(it, o.key); assert.deepEqual(lintW(w), [], w); if (o.key[0] === 'K') assert.ok(it.a * it.x > it.x); else assert.ok(w.includes(`[[${N}]]`)); } }
    // step 2 = the right option × L
    const [l, r] = ok[0].text.slice(2, -2).split(' = ').map(fx), [ml, mr] = it.mult.split(' = ').map(fx);
    for (const v of [-1, 3, 8]) assert.ok(Math.abs(ml(v) - it.L * l(v)) < 1e-9 && Math.abs(mr(v) - it.L * r(v)) < 1e-9);
    const right = [it.L / it.a, it.L / it.b, N * it.L]; assert.ok(check2(it, right.map(String)).ok.every(Boolean));
    for (let i = 0; i < 3; i++) for (const v of [right[i] + 1, N, it.L]) { if (v === right[i]) continue; const t = [...right]; t[i] = v; for (const q of check2(it, t.map(String)).msgs) assert.deepEqual(lintW(q), [], q); }
    // step 3
    assert.ok(check3(it, [String(it.x)]).ok[0]);
    for (const v of [it.L, it.L * 2, it.L * 3, it.x + 1, N, 0, -4, 7.5]) {
      if (v === it.x) continue;
      const [q] = check3(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q);
      if (/מקבלים/.test(q)) { const p = pieces(q); assert.ok(holds(p[1], 0), q); assert.notEqual(p[1].split(' = ')[1], p[2]); assert.equal(Number(p[2]), together ? N : v); }
      if (/מתחלק/.test(q)) { const [p, d] = pieces(q).map(Number); assert.ok(p === v && v % d !== 0 && q.includes(`ו${WORDS[d]} ${S.of}`), q); }
    }
    for (const t of [solved2(it), lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
    for (const t of [it.text, ask1(it), why1(it), line2(it), solved3(it)]) assert.deepEqual(lintW(t), [], t);
    const lp = pieces(lesson(it)); assert.ok(holds(lp[lp.length - 1], 0));
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-4-1-c: REST ${pc(cnt.REST)}%; the right option by place ${cnt.pos.map(pc).join('/')}%; x = L ${pc(cnt.xL)}%; stories ${Object.values(st).map(pc).join('/')}%; cards ${seen.size}; pairs ${PAIRS.length}`);
  assert.ok(Math.abs(cnt.REST / n - 0.5) < 0.03 && cnt.xL / n <= 0.21, String(cnt.xL / n));
  for (const p of cnt.pos) assert.ok(Math.abs(p / n - 0.25) < 0.04);
});
test('his own card is dealt early', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.text.startsWith('רבע מתלמידי הכיתה בחוג ספורט, שליש בחוג מוזיקה ו-[[10]] תלמידים בלי חוג.') && it.x === 24 && it.mult === '3x + 4x + 120 = 12x'));
});
test('a part and its verb agree: חצי / שליש / רבע הוא, חמישית / שישית / שמינית / עשירית היא', () => {
  const FEM = ['חמישית', 'שישית', 'שמינית', 'עשירית'], seen = { step1: new Set(), step3: new Set() };
  const agree = (q, where) => {
    const m = q.match(/(חצי|שליש|רבע|חמישית|שישית|שמינית|עשירית) (?:מהכיתה|מהמטבעות|מהחרוזים|מהספרים) (הוא|היא) /);
    assert.ok(m, q); assert.equal(m[2], FEM.includes(m[1]) ? 'היא' : 'הוא', q); seen[where].add(m[1]);
  };
  for (const it of cards(22, 3000)) {
    for (const k of ['KR', 'KT']) agree(wrong1(it, k), 'step1');
    for (let v = 1; v <= it.a * it.b; v++) if (v % it.a || v % it.b) agree(check3(it, [String(v)]).msgs[0], 'step3');
  }
  for (const s of Object.values(seen)) assert.equal(s.size, 7);
});
