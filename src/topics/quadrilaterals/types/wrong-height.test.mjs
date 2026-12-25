// node --test src/topics/quadrilaterals/types/wrong-height.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { chainOk, lineLen, lineShares, lineDeckRules, toJs } from '../../equations-advanced/more-testkit.mjs';
import { makeDeck, TEXT } from './wrong-height.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(41)); for (let i = 0; i < 1800; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.kind + c.lines, c])).values()];
/* the numbers the student reads */
const read = (c) => Object.fromEntries([...c.text.matchAll(/\[\[([bha]) = (\d+)\]\]/g)].map((m) => [m[1], Number(m[2])]));
const right = (line) => new Function('a', 'b', 'h', `return ${toJs(line.replace('S = ', ''))}`);

test('exactly one wrong line, whatever a, b, h are; the later ones follow; the answer is base times height', () => {
  for (const c of uniq) {
    const { a, b, h } = read(c), f = c.lines.map((l) => l.replace('S = ', ''));
    assert.equal(c.lines.length, 3);
    const letters = [[3, 5, 7], [2, 9, 4], [6, 8, 5]].every(([x, y, z]) => right(c.lines[0])(x, y, z) === y * z);
    // line 2 = line 1 with the numbers in place (exactly these characters), line 3 = the value of line 2
    const put = f[0].replace(/[abh]/g, (x) => ({ a, b, h })[x]), val = (t) => right(`S = ${t}`)(0, 0, 0);
    assert.equal(chainOk(c.lines, (i) => [letters, f[1] === put, val(f[2]) === val(f[1])][i], c.bad), true, c.lines.join(' / '));
    assert.deepEqual(c.check([String(b * h)]).ok, [true]);
    assert.notEqual(val(f[2]), b * h); assert.ok(Number.isInteger(val(f[2])) && val(f[2]) > 0);
    for (const l of c.lines) assert.ok(lineLen(l) <= 14, l);
  }
});
test('the drawing: exact, the height reads at a glance, only the three given numbers', () => {
  for (const c of uniq) {
    const { a, b, h } = read(c); assert.ok(h < a && new Set([a, b, h]).size === 3);
    assert.deepEqual(Object.values(shows(c.fig)).sort(), [a, b, h].map(String).sort());
    const s = c.fig.sides.find((x) => x.b === '_H'), base = s.a === 'D' || s.a === 'A' ? 'BC' : 'AD';
    figOk(c.fig, c.h0, { heights: [[s.a, '_H', base]] });
    assert.ok(Math.abs(long(c.fig, `${s.a}_H`) / long(c.fig, 'BC') - h / b) < 1e-9);
    textOk(c.text, c.why, c.done, TEXT.lesson);
  }
});
test('messages: clean, true, never the answer', () => {
  for (const c of uniq) {
    const { a, b, h } = read(c), S = b * h;
    for (const [, v, t] of wrongTexts((x) => c.check(x), [S], [c.said, a * b, a * h, S / 2, 2 * (a + b), b + h, 0, 1.5, S + 1], [a, b, h])) {
      if (/התוצאה של הפתרון/.test(t)) assert.equal(v, c.said);
      if (/צלע בצלע/.test(t)) assert.equal(v, a * b);
      if (/לא לצלע/.test(t)) assert.equal(v, a * h);
      if (/חצי/.test(t)) assert.equal(v, S / 2);
      if (/ההיקף/.test(t)) assert.equal(v, 2 * (a + b));
      if (/חיברתם/.test(t)) assert.equal(v, b + h);
    }
  }
});
test('the wrong line stands in every place equally often; blind rates', () => {
  const s = lineShares(cards); for (const x of s) assert.ok(Math.abs(x - 1 / 3) < 0.02, s.join());
  const rate = (f) => (cards.filter((c) => f(c) === c.bad).length / cards.length).toFixed(2), most = (c, g) => { const l = c.lines.map(g); return l.indexOf(Math.max(...l)) + 1; };
  console.log(`cards ${different(cards)} number sets, ${uniq.length} solutions; shares ${s.map((x) => x.toFixed(2))}; longest ${rate((c) => most(c, lineLen))}; a fraction → line 1, else 2 ${rate((c) => (/\|/.test(c.lines[0]) ? 1 : 2))}; else 3 ${rate((c) => (/\|/.test(c.lines[0]) ? 1 : 3))}`);
  assert.ok(different(cards) >= 100);
  lineDeckRules(makeDeck, seeded, (c) => c.kind === '2side' && c.a === 5 && c.b === 8 && c.h === 4, 600);
});
