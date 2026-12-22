/* qtypes lf-5-1-f: node --test src/topics/linear-function/equal-stairs.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, FIRST, WIN, UP, RIGHT, TEXT, spec1, spec2, ask1, ask2, ask3, check3, solved3, fmtUp, slopeMsg, slopeOf } from './equal-stairs.js';
import { seeded, eq } from './lf3-testkit.mjs';
import { checkSlide, lint } from '../../components/slide/slide-testkit.mjs';

const N = 3000, r0 = seeded(3), cards = [FIRST, ...Array.from({ length: N }, () => make(r0))];
const val = (s) => { const m = /^(-?)\{(-?\d+)\|(\d+)\}$/.exec(s); return m ? (m[1] ? -1 : 1) * m[2] / m[3] : Number(s); };
const maths = (m) => [...m.matchAll(/\[\[(.*?)\]\]/g)].map((g) => g[1]);
/** the message says: this stair (from its own words) has this slope, and not the wanted one */
const says = (m, run, rise, want) => {
  const g = maths(m); if (/חלקי/.test(m)) return val(g[0]) === want;
  const sg = /ו-\[\[[\d.]+\]\] למטה/.test(m) ? -1 : 1; return Number(g[0]) === run && sg * g[1] === (rise || 0) && Math.abs(val(g[2]) - rise / run) < 1e-9 && Math.abs(val(g[3]) - want) < 1e-9 && rise / run !== want;
};
test('steps 1 and 2: one right place, true messages, the open picture does not know the answer', () => {
  for (const [name, spec, other, right, places] of [['step 1', spec1, (it) => ({ ...it, n: -it.n, rise1: -it.rise1 }), (it) => [it.run1, it.rise1], 13], ['step 2', spec2, (it) => ({ ...it, d: it.d + 1, run2: it.run2 + 1 }), (it) => [it.run2, it.rise2], 12]]) {
    const out = checkSlide({
      makeDeck: () => { const d = deck(seeded(8)); let i = 0; return () => ({ ...d(), key: `k${i++}` }); }, n: 1500,
      spec: (it) => ({ ...spec(it), says: 'התשובה', other: other(it), truth: (v, m) => (name === 'step 1' ? says(m, it.run1, v, it.n / it.d) : says(m, v, it.rise2, it.n / it.d)) }),
    });
    console.log('lf-5-1-f', name, JSON.stringify(out)); assert.equal(out.places, places); assert.ok(out.cards > 120);
    for (const it of cards) { const [run, rise] = right(it); eq(rise / run, it.n / it.d); assert.ok(run <= RIGHT && Math.abs(rise) <= UP && rise); }
  }
});
test('cards: three different stairs, in the window; texts', () => {
  for (const it of cards) {
    assert.notEqual(it.run1, it.run2); assert.ok(WIN[0][0] === -1 && it.far > WIN[0][1] && Number.isInteger(it.rise3) && it.start2 !== it.run2);
    const g1 = maths(ask1(it)), g2 = maths(ask2(it)); eq(val(g1[1]), it.n / it.d); eq(Number(g1[0]), it.run1); eq(val(g2[0]), it.n / it.d); eq(Number(g2[1]), Math.abs(it.rise2)); assert.equal(ask2(it).includes('למטה'), it.n < 0);
    [ask1(it), ask2(it), ask3(it), spec1(it).solved, spec2(it).solved, solved3(it)].forEach((s) => lint(s));
    for (const s of [spec1(it).solved, spec2(it).solved, solved3(it)]) maths(s).at(-1).split(' = ').forEach((f) => eq(val(f), it.n / it.d));
  }
  Object.values(TEXT).forEach((s) => lint(s)); assert.equal(fmtUp(-3).replace(/[⁦-⁩]/g, ''), '3 למטה'); assert.equal(fmtUp(0), '0');
});
test('step 3 and the shortcuts', () => {
  const hit = {}, add = (k) => { hit[k] = (hit[k] || 0) + 1; };
  for (const it of cards) {
    assert.deepEqual(check3(it, [`${it.rise3}`]).ok, [true]); assert.ok(check3(it, ['-5']).note && !check3(it, ['-5']).ok); const s = Math.abs(it.n) / it.d;
    for (const [k, v] of Object.entries({ flip: it.far / s, 'same added': it.far + Math.abs(it.rise1) - it.run1, same: it.far, zero: 0, odd: 7, third: 3.3333, dec: 12.5 })) {
      if (v < 0) continue; if (Math.abs(v - it.rise3) < 1e-9) { add(`3: ${k}`); continue; }
      const r = check3(it, [`${v}`]); assert.deepEqual(r.ok, [false]); lint(r.msgs[0], { fb: true }); assert.ok(says(r.msgs[0], it.far, Math.sign(it.n) * v, it.n / it.d), r.msgs[0]);
    }
    const a1 = Math.abs(it.rise1), a2 = Math.abs(it.rise2);
    if (it.run1 / s === a1) add('1: flip'); if (a1 === Math.abs(it.n)) add('1: top of the fraction'); if (a1 === 2 * Math.abs(it.n)) add('1: twice the top'); if (it.run2 === it.d) add('2: bottom of the fraction');
    if (it.run2 === it.run1 + a2 - a1) add('2: same amount added'); if (a2 * s === it.run2) add('2: flip'); if (it.run2 === a2) add('2: same number'); if (it.run2 < it.start2) add('2: under the start');
  }
  const out = Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, +(v / N).toFixed(3)])); console.log('lf-5-1-f shortcuts', JSON.stringify(out)); for (const v of Object.values(out)) assert.ok(v < 0.55);
  assert.equal(slopeOf(FIRST), '{1|2}'); assert.equal(slopeMsg(FIRST, 6, 12), 'מדרגה של [[6]] ימינה ו-[[12]] למעלה נותנת שיפוע [[2]], ולא [[{1|2}]]'); assert.equal(spec1(FIRST).solved, '[[6]] ימינה ו-[[3]] למעלה: השיפוע הוא [[{3|6} = {1|2}]]');
});
