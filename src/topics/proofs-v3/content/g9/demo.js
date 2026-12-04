/* Grade 9 engine demo (review only, /topics/proofs-9?demo=1): NOT course content and not listed in content/index.js.
   Wording: docs/proofs/ministry-theorems.md (I1–I9). content/content.test.mjs checks that every claim is true. */
import { figure } from '../../model/figure.js';
import { eq, ang, cong, par, shape, val } from '../../model/claims.js';

const PG = figure({ points: { A: [0, 0], B: [7, 0], C: [9, 4], D: [2, 4] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] });
const TRAP = figure({ points: { A: [0, 0], B: [8, 0], C: [6, 3], D: [2, 3] }, draw: ['ABCDA'] });

export const DEMO_CARDS = [
  { id: 'pgram-by-sides', short: 'מרובע שבו הצלעות הנגדיות שוות', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I8', plain: 'שני זוגות של צלעות נגדיות שוות? זו מקבילית.', full: 'מרובע שבו הצלעות הנגדיות שוות זו לזו הוא מקבילית.', if: 'מרובע שבו הצלעות הנגדיות שוות זו לזו', then: 'הוא מקבילית.', when: 'מוכיחים שמרובע הוא מקבילית, ויודעים על שני זוגות צלעות נגדיות.', fig: PG, marks: [eq('AB', 'CD'), eq('BC', 'DA')], example: { claim: shape('parallelogram', 'ABCD'), reason: 'pgram-by-sides' } },
  {
    id: 'pgram', kind: 'shape', short: 'מקבילית', group: 'shape', src: 'I1–I9',
    props: ['צלעות נגדיות שוות זו לזו', 'זוויות נגדיות שוות זו לזו', 'האלכסונים חוצים זה את זה', 'סכום זוויות סמוכות הוא 180°'],
    suffices: ['שני זוגות של צלעות נגדיות מקבילות (ההגדרה)', 'הצלעות הנגדיות שוות זו לזו', 'שתי צלעות נגדיות שוות ומקבילות', 'האלכסונים חוצים זה את זה'],
    fig: PG, marks: [par('AB', 'CD'), eq('AB', 'CD'), eq('BC', 'DA')],
  },
];
export const DEMO_CHAPTER = { id: 'g9-demo', grade: 9, n: 6, name: 'מקבילית (דוגמה לבדיקה)', reasons: ['given', 'alternate', 'common-side', 'sas', 'cp-sides', 'pgram-by-sides'], theorems: DEMO_CARDS, cards: ['pgram', 'pgram-by-sides'] };

export const DEMO_PROOF = {
  id: 'g9-demo-proof', fig: PG, dir: 'prove', plan: 'שלב א: חפיפה (צ.ז.צ) ← שלב ב: שני זוגות צלעות נגדיות שוות ← מקבילית', given: 'ABCD מרובע. AB ∥ CD ו־AB = CD.', facts: [par('AB', 'CD'), eq('AB', 'CD')],
  goal: shape('parallelogram', 'ABCD'),
  stages: [
    { title: 'שלב א: חפיפה', goal: cong('ABC', 'CDA'), rows: [
      { claim: eq('AB', 'CD'), reason: 'given' },
      { claim: eq(ang('BAC'), ang('DCA')), reason: 'alternate' },
      { claim: eq('AC', 'CA'), reason: 'common-side' },
      { claim: cong('ABC', 'CDA'), reason: 'sas' },
    ] },
    { title: 'שלב ב: מקבילית', goal: shape('parallelogram', 'ABCD'), rows: [
      { claim: eq('BC', 'DA'), reason: 'cp-sides' },
      { claim: shape('parallelogram', 'ABCD'), reason: 'pgram-by-sides', why: 'AB = CD וגם BC = DA: שני זוגות של צלעות נגדיות שוות.' },
    ] },
  ],
};
export const DEMO_ENOUGH = {
  id: 'g9-demo-enough', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB ∥ CD ו־AD = BC. האם ABCD בטוח מקבילית?',
  choices: ['כן, זו מקבילית', 'לא בהכרח'], answer: 1, why: 'זוג אחד מקביל והזוג השני שווה — זה יכול להיות טרפז שווה שוקיים.',
  counter: { fig: TRAP, marks: [par('AB', 'CD'), eq('AD', 'BC')], note: 'טרפז שווה שוקיים: AB ∥ CD ו־AD = BC, אבל AD ו־BC לא מקבילות.' },
};

/* A calculation question (Calc.jsx, kind:'num'): the same engine any chapter uses for "חשבו את…". The answer is the
   measure of `of` on the drawing; content.test.mjs checks it, the given and every step. */
const DEG = Math.PI / 180;
const AC = (8 * Math.sin(105 * DEG)) / Math.sin(45 * DEG);         // △ABC: ∢BAC = 30°, ∢ACB = 45° on AB = 8
const PG2 = figure({ points: { A: [0, 0], B: [8, 0], C: [AC * Math.cos(30 * DEG), AC * Math.sin(30 * DEG)], D: [AC * Math.cos(30 * DEG) - 8, AC * Math.sin(30 * DEG)] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] });
export const DEMO_CALC = {
  kind: 'num', id: 'g9-demo-calc', fig: PG2,
  given: 'ABCD מקבילית (AB ∥ CD ו־AD ∥ BC). ∢BAC = 30° ו־∢ACB = 45°.',
  facts: [par('AB', 'CD'), par('AD', 'BC'), val(ang('BAC'), 30, '°'), val(ang('ACB'), 45, '°')],
  marks: [par('AB', 'CD'), val(ang('BAC'), 30, '°'), val(ang('ACB'), 45, '°')],   // one pair of arrows: the pair this question uses
  ask: 'חשבו את ∢ACD.', of: ang('ACD'), answer: 30, unit: '°',
  look: ['∢BAC', '∢ACD', 'AB', 'CD'], lookAsk: 'AB ∥ CD, והאלכסון AC חותך את שתיהן. איזו זווית "בצורת Z" שווה ל־∢ACD?',
  wrong: { 45: 'זו ∢ACB. ∢ACD נמצאת בצד השני של האלכסון — בין AC ל־CD.', 105: 'זו ∢ABC. מחפשים את הזווית בקודקוד C, בין AC ל־CD.' },
  steps: [
    { text: 'AB ∥ CD', claim: par('AB', 'CD'), reason: 'given' },
    { text: '∢ACD = ∢BAC', claim: eq(ang('ACD'), ang('BAC')), reason: 'alternate' },
    { text: '∢ACD = 30°', claim: val(ang('ACD'), 30, '°'), reason: 'given' },
  ],
};

