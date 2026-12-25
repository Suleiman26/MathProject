// node --test src/topics/circle/types/area-error.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, head, lines, reason, check, msg, shown, solved } from './area-error.js';
import { lineStep } from '../../equations-advanced/more-kit.js';
import { lineDeckRules } from '../../equations-advanced/more-testkit.mjs';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(42), 3500);
/** which shown lines do not follow from the line before them (line 1: from the diameter; line 2: S = π·r², from line 1) */
function badLines(it) {
  const d = Number(maths(head(it))[0]), [a, b, c] = lines(it), bad = [];
  const r = Number(a.slice(4)); if (r !== d / 2) bad.push('1');
  const m = /^S = π \* (\d+)(\^2| \* 2)$/.exec(b); if (!(Number(m[1]) === r && m[2] === '^2')) bad.push('2');
  const v = m[2] === '^2' ? Number(m[1]) ** 2 : 2 * Number(m[1]); if (c !== `S = ${v}π`) bad.push('3');
  return bad;
}
test('exactly one wrong line, and it is the right one to tap', () => {
  lineDeckRules(makeDeck, seeded, (c) => c.kind === 'FORMULA' && c.r === 6);
  for (const it of cards) {
    const bad = badLines(it);
    const step = lineStep(it);
    assert.deepEqual(bad, [step.right], JSON.stringify(it));
    assert.deepEqual(step.opts.map((o) => o.text), lines(it).map((l) => `[[${l}]]`));
    const r = Number(maths(head(it))[0]) / 2;
    assert.ok(passes(check(it, [String(r * r)])));
    assert.notEqual(shown(it), r * r);
    assert.doesNotMatch(`${head(it)}${reason(it)}`, /בשורה \d/);
  }
});
test('messages of step 2; nothing before step 2 prints the right area', () => {
  for (const it of cards) {
    const m = (v) => { const z = check(it, [String(v)]); assert.deepEqual(z.ok, [false]); return z.msgs[0]; };
    assert.match(m(shown(it)), /עם הטעות/); assert.match(m(it.r), /צריך את הרדיוס/); assert.match(m(1), /בעצמו/);
    if (it.kind === 'DIAM') assert.match(m(2 * it.r), /ההיקף/); else assert.match(m(4 * it.r ** 2), /הקוטר בריבוע/);
    const all = [head(it), reason(it), ...lines(it).map((l) => `[[${l}]]`)].join(' ');
    assert.ok(!new RegExp(`(^|\\D)${it.r * it.r}(\\D|$)`).test(all), `${it.sig} ${all}`);
  }
});
test('texts', () => {
  lint(TEXT.lesson);
  for (const it of cards) {
    [head(it), solved(it), ...lines(it).map((l) => `[[${l}]]`)].forEach((s) => lint(s));
    [reason(it), msg(it, shown(it)), msg(it, 2 * it.r), msg(it, 4 * it.r ** 2), msg(it, 1)].forEach((s) => { lint(s, { fb: true }); noStop(s); });
  }
});
test('rates', () => {
  const by = [1, 2, 3].map((k) => share(cards, (it) => it.bad === k));
  by.forEach((x) => about(x, 1 / 3));
  console.log(`cir-4-1-b: best blind guess ${Math.max(...by).toFixed(3)}`);
});
