/* qtypes cir-1-1-f: node --test src/topics/circle/types/part-words.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, reason, WORDS, PARTS, IDS, FIRST, TEXT, pt, C, R } from './part-words.js';
import { seeded } from './circ-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';
import { splitsOf } from '../../equations-advanced/match-testkit.mjs';

/* what each drawing has, and what each description asks for: the box is found from the facts, not from the list */
const FACT = {
  rad: { kind: 'segment', ends: 1, centre: true, len: 1 }, dia: { kind: 'segment', ends: 2, centre: true, len: 2 }, cho: { kind: 'segment', ends: 2, centre: false, len: 1.41 },
  tan: { kind: 'line', ends: 0, centre: false, len: 9 }, arc: { kind: 'curve', ends: 2, centre: false }, sec: { kind: 'area' },
};
const ASK = {
  'קטע מהמרכז לנקודה על המעגל': (f) => f.kind === 'segment' && f.ends === 1 && f.centre,
  'שני קטעים כאלה, זה בהמשך זה, הם קוטר': (f) => f.kind === 'segment' && f.centre && 2 * f.len === 2,
  'מיתר שעובר במרכז': (f) => f.kind === 'segment' && f.ends === 2 && f.centre,
  'המיתר הארוך ביותר במעגל': (f) => f.kind === 'segment' && f.ends === 2 && f.len === 2,
  'מיתר שלא עובר במרכז': (f) => f.kind === 'segment' && f.ends === 2 && !f.centre,
  'קטע בין שתי נקודות על המעגל, קצר מהקוטר': (f) => f.kind === 'segment' && f.ends === 2 && f.len < 2,
  'ישר שנוגע במעגל בנקודה אחת בלבד': (f) => f.kind === 'line', 'ישר שנוגע במעגל, בזווית ישרה לרדיוס': (f) => f.kind === 'line',
  'חלק מקו המעגל בין שתי נקודות': (f) => f.kind === 'curve', 'חלק מההיקף של המעגל': (f) => f.kind === 'curve',
  'השטח שבין שני רדיוסים לקשת': (f) => f.kind === 'area', 'חלק מהשטח של העיגול, כמו פרוסת פיצה': (f) => f.kind === 'area',
};
const boxOf = (t) => { const b = IDS.filter((p) => ASK[t](FACT[p])); assert.equal(b.length, 1, `${t}: ${b}`); return b[0]; };
const deal = (seed) => makeDeck(seeded(seed));

test('4000 rounds: one drawing per description, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deal(6), spec, boxOf, n: 4000,
    rules: {
      'מרכז → from the centre': (t) => (/מרכז/.test(t) ? 'rad' : null), 'קוטר → the diameter': (t) => (/קוטר/.test(t) ? 'dia' : null),
      'מיתר → the chord': (t) => (/מיתר/.test(t) ? 'cho' : null), 'רדיוס → the radius': (t) => (/רדיוס/.test(t) ? 'rad' : null), 'קטע → the chord': (t) => (/קטע/.test(t) ? 'cho' : null),
    },
  });
  assert.ok(out.empty > 0.1);
  console.log(JSON.stringify(splitsOf(deal(4), spec, 4000)));
});
test('every description × every wrong drawing: the reason holds for the drawing and breaks the description', () => {
  const CHECK = [
    [/מסמן|מסומן שטח/, (f) => f.kind === 'area'], [/מסומן קו/, (f) => f.kind !== 'area'], [/ישר, והוא לא חלק מההיקף/, (f) => ['segment', 'line'].includes(f.kind)], [/עקום/, (f) => f.kind === 'curve'],
    [/ממשיך אל מחוץ/, (f) => f.kind === 'line'], [/לא יוצא מהמעגל/, (f) => f.kind === 'segment'], [/לא מתחיל במרכז/, (f) => f.ends === 2], [/ארוכים מהקוטר/, (f) => 2 * f.len > 2], [/לא מגיע למרכז|לא עובר במרכז/, (f) => !f.centre],
    [/רק קצה אחד/, (f) => f.ends === 1], [/מיתר ארוך יותר/, (f) => f.len < 2], [/כן עובר במרכז/, (f) => f.centre], [/לא קצר/, (f) => f.len >= 2],
  ];
  for (const p of IDS) for (const i of [0, 1]) for (const said of IDS) {
    if (said === p) continue;
    const t = reason(p, i, said), c = CHECK.filter(([re]) => re.test(t)); lint(why({ box: p, i, text: WORDS[p][i] }, said));
    assert.equal(c.length, 1, t); assert.ok(c[0][1](FACT[said]), `${said}: ${t}`);
    assert.ok(!t.includes(PARTS[p]), `${t} names ${PARTS[p]}`);
  }
});
test('the drawings stay inside their square, texts', () => {
  for (let a = 0; a < 360; a += 5) for (const v of pt(a, R + 2)) assert.ok(v > 1 && v < 2 * C - 1);
  assert.ok(FIRST[0].cards.some((c) => c.text === 'מיתר שעובר במרכז'));
  Object.values(TEXT).forEach((s) => lint(s)); IDS.forEach((p) => WORDS[p].forEach((s) => lint(s)));
});
