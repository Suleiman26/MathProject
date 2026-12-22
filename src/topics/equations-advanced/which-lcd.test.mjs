/* qtypes ea-5-3-f: node --test src/topics/equations-advanced/which-lcd.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, spec, why, boxText, denText, FIRST, TEXT } from './which-lcd.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint, shownOf } from '../../components/sort/sort-testkit.mjs';
import { calc, sameExpr, pieces, splitsOf, listed } from './match-testkit.mjs';

/* ── the simplest common denominator, recomputed from the shown equation: how often x = v is a zero of each denominator,
      and the number that divides every value of it ── */
const fracs = (t) => [...t.matchAll(/\{([^|]*)\|([^}]*)\}/g)].map((m) => ({ a: m[1], b: m[2] }));
const deg = (t) => (/x\^2/.test(t) ? 2 : /x/.test(t) ? 1 : 0);
const zeros = (t) => { const out = {}; const e = 1e-4; for (let v = -8; v <= 8; v++) if (Math.abs(calc(t, v)) < 1e-9) out[v] = Math.abs(calc(t, v + e)) < 1e-6 ? 2 : 1; return out; };
const content = (t) => { let g = 0; const gcd = (a, b) => (b ? gcd(b, a % b) : a); for (let v = 0; v <= 6; v++) g = gcd(Math.abs(Math.round(calc(t, v))), g); const lead = deg(t) ? 0 : 1; return lead ? g : /^2x/.test(t) ? 2 : 1; };
const lcdOf = (t) => {
  const z = {}; let c = 1;
  for (const { b } of fracs(t)) { for (const [v, k] of Object.entries(zeros(b))) z[v] = Math.max(z[v] || 0, k); c = Math.max(c, content(b)); }
  return JSON.stringify([c, Object.entries(z).sort()]);
};
const ofBox = (t) => JSON.stringify([/^2\(/.test(t) ? 2 : 1, Object.entries(zeros(t)).sort()]);
const boxOf = (eq, it) => it.boxes.find((b) => ofBox(boxText(b, it.p)) === lcdOf(eq));
/* the plain product of the denominators, as a box (or none) */
const product = (t) => { const z = {}; let c = 1; for (const { b } of fracs(t)) { c *= content(b); for (const [v, k] of Object.entries(zeros(b))) z[v] = (z[v] || 0) + k; } return JSON.stringify([c, Object.entries(z).sort()]); };
/* Fable's glance: the one extra sign seen (a 2, a lone x, a 9 or x + 3) names the box */
const signOf = (d, it) => {
  const q = String(it.p * it.p), m = denText('M', it.p);
  if (/^2x?$|^2x /.test(d)) return 'TWO';
  if (d === 'x' || (/^x\^2 [+-] \d*x$/.test(d))) return 'X';
  if (d === m || d === `x^2 - ${q}`) return 'DIF';
  return null;
};
const glance = (t, it) => fracs(t).map((f) => signOf(f.b, it)).find(Boolean) || 'ONE';
/* the glance + "three terms → the square": every card, always. Not a trick to remove: a common denominator IS decided by the
   form of each denominator (Fable 2026-12-22); printed so that the report says the true number */
const forms = (t, it) => (fracs(t).some((f) => /^x\^2 [+-] \d*x \+ \d+$/.test(f.b)) ? 'SQ' : glance(t, it));
const top = (a, it) => (a !== '1' && a === String(it.p * it.p) ? 'DIF' : signOf(a, it));   // a 9 above a line
const anywhere = (t, it) => fracs(t).flatMap((f) => [top(f.a, it), signOf(f.b, it)]).find((b) => b && it.boxes.includes(b)) || 'ONE';

test('4000 rounds: the simplest denominator recomputed, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf, n: 4000, piece: 25, max: 0.7,   // the glance: 68%, accepted by Fable 2026-12-22 (every card but the squares)
    rules: {
      'multiply the denominators': (t, it) => it.boxes.find((b) => ofBox(boxText(b, it.p)) === product(t)) || 'none',
      'one extra sign in a denominator': glance,
      'one extra sign anywhere': anywhere,
      'always the square': () => 'SQ',
    },
  });
  assert.ok(out.rules['multiply the denominators'].card <= 0.55);
  assert.ok(out.empty > 0.1);
  const deal = makeDeck(seeded(12)); let hit = 0, all = 0;
  for (let t = 0; t < 2000; t++) { const it = deal(); for (const c of spec(it).cards) { all++; if (forms(shownOf(c), it) === c.box) hit++; } }
  console.log(JSON.stringify({ 'glance + three terms = the square': hit / all }));
});
test('every fraction is reduced, the equation has an allowed real solution, 3 of 5 need work, 3 of 5 have a decoy', () => {
  const r = seeded(3), kinds = {}; let tried = 0, none = 0;
  for (let t = 0; t < 3000; t++) {
    const it = make(r); kinds[it.boxes.includes('TWO') ? 'TWO' : 'X'] = (kinds[it.boxes.includes('TWO') ? 'TWO' : 'X'] || 0) + 1;
    assert.equal(it.cards.length, 5);
    assert.ok(it.cards.filter((c) => c.work).length >= 3);
    let decoys = 0;
    for (const c of it.cards) {
      for (const { a, b } of fracs(c.math)) {
        for (const v of Object.keys(zeros(b))) assert.ok(Math.abs(calc(a, Number(v))) > 1e-9, `not reduced: ${c.math}`);
        assert.ok(!(content(b) === 2 && [1, 2, 3, 4].every((v) => calc(a, v) % 2 === 0)), `not reduced by 2: ${c.math}`);
      }
      if (fracs(c.math).some(({ a }) => {
        const shows = a === '2x' ? ['TWO', 'X'] : a === 'x' ? ['X'] : a === String(it.p * it.p) ? (a === '1' ? [] : ['DIF', 'SQ']) : [signOf(a, it)];
        return !shows.includes(c.box) && shows.some((b) => it.boxes.includes(b));
      })) decoys++;
      if (t < 150) {                                                // a solution = the equation without fractions changes sign there
        const ex = fracs(c.math).flatMap((f) => Object.keys(zeros(f.b)).map(Number)), [L, R] = c.math.split(' = ');
        const free = (x) => (calc(L, x) - calc(R, x)) * fracs(c.math).reduce((m, f) => m * calc(f.b, x), 1);
        let found = false, prev = 0;
        for (let x = -40.013; x < 40 && !found; x += 0.03) { const s = Math.sign(free(x)); if (prev && s !== prev && !ex.some((v) => Math.abs(v - x) < 0.05)) found = true; prev = s; }
        tried++; if (!found) none++;
      }
    }
    assert.ok(decoys >= 3, it.cards.map((c) => c.math));
  }
  assert.ok(none / tried < 0.05, `${none} of ${tried} without a solution`);   // (the scan misses two equal solutions)
  assert.ok(Math.abs(kinds.X / 3000 - 0.5) < 0.04);
});
test('the reasons are true: what is missing is missing, what is spare is in no denominator', () => {
  const r = seeded(21); const seen = new Set();
  for (let t = 0; t < 1500; t++) {
    const it = make(r);
    for (const c of it.cards) for (const said of it.boxes) {
      if (said === c.box) continue;
      const w = why(c, said), p = pieces(w), box = boxText(said, it.p), dens = fracs(c.math).map((f) => f.b);
      const common = dens.every((d) => Object.entries(zeros(d)).every(([v, k]) => (zeros(box)[v] || 0) >= k) && (content(d) === 1 || /^2\(/.test(box)));
      if (/^זה מכנה משותף/.test(w)) {
        assert.ok(common, `${c.math} ${box} ${w}`);
        if (p.length) assert.ok(p[0] === '2' ? dens.every((d) => content(d) === 1) : dens.every((d) => Math.abs(calc(d, Number(Object.keys(zeros(p[0]))[0]))) > 1e-9), w);
        else assert.equal(new Set(dens).size, 1);
        if (/שני המכנים שווים/.test(w)) assert.equal(dens.length, 2);
        if (/מכנה אחד/.test(w)) assert.equal(dens.length, 1);
      } else {
        assert.ok(!common, `${c.math} ${box} ${w}`);
        const f = p[p.length - 1], den = p.length > 1 ? p[0] : f;
        assert.ok(dens.includes(den), w);
        if (/פעמיים/.test(w)) { const v = Object.keys(zeros(f))[0]; assert.ok(zeros(den)[v] === 2 && zeros(box)[v] === 1, w); }
        else if (f === '2') assert.ok(content(den) === 2 && !/^2\(/.test(box), w);
        else { const v = Object.keys(zeros(f))[0]; assert.ok(zeros(den)[v] && !zeros(box)[v], w); }
      }
      seen.add(w.replace(/\[\[.*?\]\]/g, '#'));
    }
  }
  assert.equal(seen.size, 6);
});
test('the rounds: splits, notes, his equations first', () => {
  const s = splitsOf(makeDeck(seeded(5)), spec, 3000); console.log(JSON.stringify(s));
  assert.ok(s.three > 0.12 && s.three < 0.35);
  const deal = makeDeck(seeded(6));
  for (let t = 0; t < 800; t++) for (const c of deal().cards) { const n = pieces(c.note)[0]; if (n) { const [a, b] = n.split(' = '); assert.ok(sameExpr(a, b), n); } }
  const shown = FIRST.flatMap((f) => f.cards.map(shownOf));
  for (const q of ['{2|x - 3} + {5|2x - 6} = 1', '{3|x} + {1|x - 1} = 2', '{1|x - 3} + {1|x + 3} = 1']) assert.ok(shown.includes(q), q);
  lint(TEXT.ask); lint(TEXT.lesson);
  assert.ok(listed('ea-5-3-f', 'WhichLcd'));
});
