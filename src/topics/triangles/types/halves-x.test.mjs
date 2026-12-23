import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck } from './halves-x.js';
import { at, blindPick, deckRules, figOk, len, lint, passes, pickRules, printed, refused, root, sample, strip } from './a4-testkit.mjs';

const cards = sample(makeDeck, seeded(23), 4000);
const read = (c) => { const [, e, o, f] = strip(c.text).match(/BM = (.+?) ו-(MC|BC) = (.+?) \(/), m = o === 'BC' ? 2 : 1, x = root(`${m}(${e}) = ${f}`); return { e, f, o, m, x, half: at(e, x), BC: 2 * at(e, x) }; };
test('3-10-i: the two given lengths give x and the base; the halves are equal', () => {
  for (const c of cards) {
    const { e, f, o, m, x, half, BC } = read(c); assert.ok(Number.isInteger(x) && x > 1 && half > 2); assert.equal(at(f, x), m * half); pickRules(c, x);
    assert.ok(passes(c.check([BC]))); assert.equal(at(c.line.split(' = ')[1], 0), BC);
    assert.equal(printed(c.fig, 'BM').replace('−', '-'), e); assert.equal(c.fig.sides.at(-1).expr.replace('−', '-'), f); assert.ok(Math.abs(len(c.fig, 'BM') - len(c.fig, 'MC')) < 1e-9);
    if (o === 'BC') assert.ok(Math.abs(len(c.fig, '_b_c'.slice(0, 2) && 'BC') - 2 * len(c.fig, 'BM')) < 1e-9);
    for (const t of [c.text, c.solved, `[[${c.line}]]`]) lint(t);
    for (const v of [half, x, 2 * BC, BC + 1, '0'].filter((z) => z !== BC)) refused(c.check([v]));
    assert.match(refused(c.check([half]))[0], /BM/);
  }
});
test('3-10-i: each wrong equation has the text of its own mistake', () => {
  for (const c of cards) { const { m } = read(c); for (const o of c.pick.opts) { if (o === c.pick.right) continue; const t = c.pick.msg(o); if (o.endsWith(' 90')) assert.match(t, /גודל של זווית/); else if (m === 1) assert.match(t, /אף אחד לא כפול/); else assert.match(t, /רק חלק מ/); } }
});
test('3-10-i: every drawing is clean', () => { for (const c of cards.slice(0, 1200)) figOk(c.fig); });
test('3-10-i: different cards, kinds, blind', () => { console.log('3-10-i different:', deckRules(cards, 300, (c) => c.kind)); blindPick('3-10-i', cards, 0.55); });
