// node --test src/topics/pythagoras/types/park-path.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, textErrors } from '../../../components/geo/geo-core.js';
import { ctxIssues, diagIssues } from '../../../components/geo/ctx.js';
import { makeDeck, check, wrongMsg, light, DIAG, TEXT, TRIPLES } from './park-path.js';

const cards = []; { const d = makeDeck(seeded(6)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [`${c.sig}${c.flip}`, c])).values()];

test('the truth from the text alone: around, diagonal, difference', () => {
  for (const c of cards) {
    const [w, h] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), d = Math.sqrt(w * w + h * h);
    assert.ok(Number.isInteger(d)); assert.deepEqual(c.answers, [w + h, d, w + h - d]); assert.equal(new Set(c.answers).size, 3);
    c.answers.forEach((a, k) => assert.ok(check({ ...c }, k, [String(a)]).ok[0]));
    const p = c.fig.points; assert.deepEqual([Math.abs(p.B[0]), p.C[1]], [Math.max(w, h), Math.min(w, h)]); assert.ok(c.stage <= 200);
  }
});
test('20 different parks, each with the path to both sides; none twice in a row, all 20 before one comes again', () => {
  assert.equal(uniq.length, 40); assert.equal(new Set(TRIPLES.map(String)).size, 20);
  for (const [a, b, d] of TRIPLES) assert.ok(a < b && a * a + b * b === d * d && b <= 240 && d <= 300 && a + b - d !== a && a + b - d !== b);
  for (let i = 0; i + 20 <= 400; i += 20) assert.ok(new Set(cards.slice(i, i + 20).map((c) => c.sig)).size >= 19);
  for (let i = 1; i < cards.length; i++) assert.notEqual(cards[i].sig, cards[i - 1].sig);
});
test('every drawing: honest, in the view, no text on a line', () => {
  for (const c of uniq) {
    const L = layout(c.fig, { H: c.stage, under: c.under }); assert.deepEqual(textErrors(L), [], c.sig); assert.deepEqual(ctxIssues(L, c.under), [], c.sig); assert.deepEqual(diagIssues(L), [], c.sig); assert.ok(c.ok, c.sig);
    assert.ok(L.texts.some((t) => t.for === DIAG && t.text === String(c.diag)), c.sig);
    assert.deepEqual(honestyIssues(c.fig, { allow: ['AB=CD', 'BC=AD'], shown: ['AB', 'BC', 'CD', 'AD', 'A', 'C'] }), [], c.sig); assert.ok(L.polys[0].pts.every((p) => p[0] >= 24));
  }
});
test('messages: no lint, never the number asked now or later', () => {
  for (const t of [TEXT.lesson, ...uniq.flatMap((c) => [c.text, ...c.solved.flat().map((s) => `[[${s}]]`)])]) assert.deepEqual(lintW(t, 22), [], t);
  for (const c of uniq) for (let k = 0; k < 3; k++) for (const v of [-5, 0, 7, c.w, c.h, c.diag, c.around, 2 * c.around, c.w * c.h, c.diag ** 2, c.around + c.diag, c.save, 33.5, c.diag + 1, c.diag - 1, c.around + 1, 99999]) {
    if (v === c.answers[k]) continue;
    const m = wrongMsg(c, k, v); assert.deepEqual(lintW(m), [], m);
    const nums = [...m.matchAll(/\[\[(\d+)\]\]/g)].map((x) => Number(x[1])); for (const a of c.answers.slice(k)) assert.ok(!nums.includes(a), `${c.sig} ${k} ${v}: ${m}`);
    if (/ארוך מכל/.test(m)) assert.ok(v <= Math.max(c.w, c.h)); if (/קצרה מהדרך/.test(m)) assert.ok(v > c.around);
  }
  const c = uniq[0]; assert.match(wrongMsg(c, 0, 2 * c.around), /סיבוב שלם/); assert.match(wrongMsg(c, 1, c.diag ** 2), /ריבוע האלכסון/); assert.match(wrongMsg(c, 2, c.around + c.diag), /חיברתם/);
});
test('the figure never shows the diagonal before it is found', () => { assert.equal(light(0).veil[DIAG], 'wait'); assert.equal(light(1).veil[DIAG], 'ask'); assert.equal(light(2).veil[DIAG], 'found'); assert.equal(light(2, ['done', 'shown']).veil[DIAG], 'shown'); });
