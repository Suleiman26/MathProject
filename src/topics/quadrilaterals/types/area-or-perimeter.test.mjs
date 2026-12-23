// node --test src/topics/quadrilaterals/types/area-or-perimeter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { makeDeck, spec, POOL, OBJ, AROUND, TEXT, trapped } from './area-or-perimeter.js';
import { figOk, shows, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(45)); for (let i = 0; i < 3000; i++) cards.push(d()); }
/* the box, from the words alone: a list of its own, not the pool's */
const LENGTH = /^(גדר|ריצה|קו לבן|מסגרת|שרשרת|סרט|קישוט|פס|חבל) ?/, SURFACE = /^(דשא|זכוכית|בד|צבע|שטיח|יריעה|אריחים|נייר|טפט) ?/;
const boxOf = (t) => { assert.ok(LENGTH.test(t) !== SURFACE.test(t), t); return LENGTH.test(t) ? 'P' : 'S'; };

test('every card in its box; the word "around" and "always one box" never solve a round', () => {
  checkDeck({ makeDeck: () => makeDeck(seeded(46)), spec, boxOf, n: 4000, max: 0.67, rules: { 'around → perimeter': (t) => (AROUND.test(t) ? 'P' : 'S'), 'long text → perimeter': (t) => (t.length > 15 ? 'P' : 'S'), 'all area': () => 'S' } });
});
test('every round: one object twice, no other object twice in a box, two cards against the word "around"', () => {
  for (const it of cards) {
    const of = (b) => it.cards.filter((c) => c.box === b).map((c) => c.obj);
    assert.ok(of('P').includes(it.obj) && of('S').includes(it.obj)); assert.equal(new Set(of('P')).size, of('P').length); assert.equal(new Set(of('S')).size, of('S').length);
    if (it.sig !== cards[0].sig) assert.ok(it.cards.filter(trapped).length >= 2);
  }
  for (const b of ['P', 'S']) for (const [t, , w] of POOL[b]) textOk(t, w);
  for (const o of Object.keys(OBJ)) for (const b of ['P', 'S']) assert.ok(POOL[b].some((x) => x[1] === o), o);
});
test('step 2: the numbers of the text, the drawing, the messages', () => {
  const rows = { P: 0, S: 0 }, seen = new Map(cards.map((c) => [`${c.obj}${c.l},${c.w}${c.turn}`, c]));
  for (const it of cards) rows[it.rows[0].k]++;
  for (const it of seen.values()) {
    const [l, w] = [...it.intro.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), P = 2 * l + 2 * w, S = l * w, ans = it.rows.map((x) => (x.k === 'P' ? P : S));
    assert.deepEqual(it.check(ans.map(String)).ok, [true, true]); assert.notEqual(P, S);
    assert.deepEqual(it.rows.map((x) => /מ"ר|סמ"ר/.test(x.unit)), it.rows.map((x) => x.k === 'S'));
    figOk(it.fig, it.h0); assert.deepEqual(Object.values(shows(it.fig)).sort(), [l, w].map(String).sort()); assert.ok(Math.abs(long(it.fig, 'BC') / long(it.fig, 'AB') - l / w) < 1e-9);
    textOk(it.intro, TEXT.lesson, TEXT.ask); for (const d of it.done) { assert.equal(eval(d.line.split(' = ')[0].replace(/·/g, '*')), Number(d.line.split(' = ')[1])); textOk(d.cap, `[[${d.line}]]`); }
    for (const [i, v, t] of wrongTexts(it.check, ans, [P, S, l + w, S / 2, 0, 1.5], [P, S])) {
      if (/השטח של המלבן/.test(t)) assert.ok(v === S && it.rows[i].k === 'P');
      if (/זה ההיקף/.test(t)) assert.ok(v === P && it.rows[i].k === 'S');
      if (/רק אורך/.test(t)) assert.equal(v, l + w);
    }
  }
  console.log(`different rounds ${different(cards)} of ${cards.length}; rectangles ${seen.size}; the length stands first in ${(rows.P / cards.length).toFixed(2)}`);
});
