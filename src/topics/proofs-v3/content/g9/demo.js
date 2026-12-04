/* Grade 9 engine demo (review only, /topics/proofs-9?demo=1): NOT course content and not listed in content/index.js.
   Wording: docs/proofs/ministry-theorems.md (I1–I9). content/content.test.mjs checks that every claim is true. */
import { figure } from '../../model/figure.js';
import { eq, ang, cong, par, shape } from '../../model/claims.js';

const PG = figure({ points: { A: [0, 0], B: [7, 0], C: [9, 4], D: [2, 4] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] });
const TRAP = figure({ points: { A: [0, 0], B: [8, 0], C: [6, 3], D: [2, 3] }, draw: ['ABCDA'] });

export const DEMO_CARDS = [
  { id: 'pgram-sides', short: 'מרובע שבו הצלעות הנגדיות שוות', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I8', plain: 'שני זוגות של צלעות נגדיות שוות? זו מקבילית.', full: 'מרובע שבו הצלעות הנגדיות שוות זו לזו הוא מקבילית.', if: 'מרובע שבו הצלעות הנגדיות שוות זו לזו', then: 'הוא מקבילית.', when: 'מוכיחים שמרובע הוא מקבילית, ויודעים על שני זוגות צלעות נגדיות.', fig: PG, marks: [eq('AB', 'CD'), eq('BC', 'DA')], example: { claim: shape('parallelogram', 'ABCD'), reason: 'pgram-sides' } },
  {
    id: 'pgram', kind: 'shape', short: 'מקבילית', group: 'shape', src: 'I1–I9',
    props: ['צלעות נגדיות שוות זו לזו', 'זוויות נגדיות שוות זו לזו', 'האלכסונים חוצים זה את זה', 'סכום זוויות סמוכות הוא 180°'],
    suffices: ['שני זוגות של צלעות נגדיות מקבילות (ההגדרה)', 'הצלעות הנגדיות שוות זו לזו', 'שתי צלעות נגדיות שוות ומקבילות', 'האלכסונים חוצים זה את זה'],
    fig: PG, marks: [par('AB', 'CD'), eq('AB', 'CD'), eq('BC', 'DA')],
  },
];
export const DEMO_CHAPTER = { id: 'g9-demo', grade: 9, n: 6, name: 'מקבילית (דוגמה לבדיקה)', reasons: ['given', 'alternate', 'common-side', 'sas', 'cp-sides', 'pgram-sides'], theorems: DEMO_CARDS, cards: ['pgram', 'pgram-sides'] };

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
      { claim: shape('parallelogram', 'ABCD'), reason: 'pgram-sides', why: 'AB = CD וגם BC = DA: שני זוגות של צלעות נגדיות שוות.' },
    ] },
  ],
};
export const DEMO_ENOUGH = {
  id: 'g9-demo-enough', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB ∥ CD ו־AD = BC. האם ABCD בטוח מקבילית?',
  choices: ['כן, זו מקבילית', 'לא בהכרח'], answer: 1, why: 'זוג אחד מקביל והזוג השני שווה — זה יכול להיות טרפז שווה שוקיים.',
  counter: { fig: TRAP, marks: [par('AB', 'CD'), eq('AD', 'BC')], note: 'טרפז שווה שוקיים: AB ∥ CD ו־AD = BC, אבל AD ו־BC לא מקבילות.' },
};

