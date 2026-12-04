/* Grade 9 · chapter 7: מלבן (ינואר–פברואר, פריסת משרד החינוך תשפ"ז כיתה ט: "מלבן: הגדרה, תכונות צלעות, זוויות,
   אלכסונים, משפטים הפוכים"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons (the grade 9 shape pattern):
     1 תכונות המלבן (אם זה מלבן, אז…: J1 + "מלבן הוא מקבילית" + J2)
     2 איך מוכיחים שמרובע הוא מלבן (J5, J3, J4) + מספיק או לא?
   then "כמו במבחן" (use the rectangle: a congruence + a calculation) and the later-day master question (prove a
   rectangle by its diagonals, then a calculation).
   A rectangle in the given is written "ABCD מלבן". To use a parallelogram property (opposite sides, the diagonals cut
   each other in half) the proof first writes "ABCD מקבילית · מלבן הוא מקבילית" (rect-pgram).
   Card ids (the next chapters — מעוין, ריבוע, התיכון ליתר — build on them): rect (shape card) · rect-def (J1) ·
   rect-pgram (מלבן הוא מקבילית, no official wording) · rect-diags (J2) · ways to prove: rect-by-3right (J5),
   rect-by-right (J3), rect-by-diags (J4).
   Wording: docs/proofs/ministry-theorems.md (J1–J4 [ת], J5 [ת"ל]). Rules: model/rules/rectangle.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, cong, mid, on, par, perp, shape, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
/** A rectangle a × b: A [0,0], B [a,0], C [a,b], D [0,b]. `names` = A B C D in order. */
const rc = (a, b, names = 'ABCD') => { const [A, B, C, D] = [...names]; return { [A]: [0, 0], [B]: [a, 0], [C]: [a, b], [D]: [0, b] }; };
/** … with the meeting point O of the diagonals. */
const rcO = (a, b, names = 'ABCDO') => ({ ...rc(a, b, names.slice(0, 4)), [names[4]]: [a / 2, b / 2] });
/** A parallelogram: A [0,0], B [a,0], D = b at `deg`, C = B + D (counter-examples). */
const pg = (a, b, deg) => { const d = [b * Math.cos(deg * RAD), b * Math.sin(deg * RAD)]; return { A: [0, 0], B: [a, 0], C: [a + d[0], d[1]], D: d }; };

const RECT = (p) => shape('rectangle', p);
const PG = (p) => shape('parallelogram', p);
/** Claim chips for "… מלבן" / "… מקבילית": the shape and two shapes it is not (here). */
const RCH = (p) => [RECT(p), shape('rhombus', p), shape('trapezoid', p)];
const PCH = (p) => [PG(p), shape('trapezoid', p), shape('kite', p)];
/** The given "ABCD מקבילית (AB ∥ DC, AD ∥ BC)" as facts / text (chapter 6's convention). */
const PGF = (n) => { const [A, B, C, D] = [...n]; return [PG(n), par(A + B, D + C), par(A + D, B + C)]; };
const PGT = (n) => { const [A, B, C, D] = [...n]; return `${n} מקבילית (${A}${B} ∥ ${D}${C}, ${A}${D} ∥ ${B}${C})`; };
const R90 = (n) => val(ang(n), 90, '°');
const A = (n, d) => val(ang(n), d, '°');

/* ── the chapter's cards ───────────────────────────────────────────────── */
const C0 = rcO(9, 5.5);
const CARD = figure({ points: rc(9, 5.5), draw: ['ABCDA'], tris: ['ABC', 'CDA'] });
const CARD_O = figure({ points: C0, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const RIGHTS = [R90('DAB'), R90('ABC'), R90('BCD'), R90('CDA')];
/** The four halves of the diagonals equal, as one tick group (AC = BD drawn on the halves, not as two crossing offset lines). */
const HALVES = [eq('AO', 'BO'), eq('BO', 'CO'), eq('CO', 'DO')];
export const CARDS = [
  {
    id: 'rect', kind: 'shape', short: 'מלבן', gender: 'm', group: 'shape', src: 'J1–J5',
    props: ['כל הזוויות ישרות (90°)', 'מלבן הוא מקבילית: הצלעות הנגדיות שוות ומקבילות', 'האלכסונים חוצים זה את זה', 'האלכסונים שווים זה לזה'],
    suffices: ['מרובע שכל הזוויות שלו ישרות (ההגדרה) — מספיקות 3 זוויות ישרות', 'מקבילית שבה יש זווית ישרה', 'מקבילית שבה האלכסונים שווים זה לזה'],
    fig: CARD_O, marks: [R90('DAB'), ...HALVES],
  },
  {
    id: 'rect-def', short: 'הגדרת מלבן', name: 'הגדרה', group: 'definition', src: 'J1',
    plain: 'מלבן הוא מרובע שכל ארבע הזוויות שלו ישרות (90°).',
    if: 'מלבן הוא מרובע', then: 'בעל כל הזוויות ישרות.',
    when: 'בשני הכיוונים: ABCD מלבן ← כל זווית שלו 90°; הוכחנו שכל ארבע הזוויות ישרות ← ABCD מלבן.',
    fig: CARD, marks: RIGHTS, example: { claim: R90('DAB'), reason: 'rect-def' },
  },
  {
    id: 'rect-pgram', short: 'מלבן הוא מקבילית', name: 'נובע מההגדרה', group: 'definition', unofficial: true, src: '—',
    plain: 'כל מלבן הוא גם מקבילית (הצלעות הנגדיות שלו מקבילות). לכן יש לו את כל התכונות של מקבילית.',
    if: 'מלבן', then: 'הוא מקבילית.',
    when: 'יודעים שהמרובע מלבן, וצריך תכונה של מקבילית (צלעות נגדיות שוות, האלכסונים חוצים זה את זה): כותבים קודם "ABCD מקבילית".',
    fig: CARD, marks: [par('AB', 'DC'), par('AD', 'BC')], example: { claim: PG('ABCD'), reason: 'rect-pgram' },
  },
  {
    id: 'rect-diags', short: 'האלכסונים במלבן', name: 'משפט · מלבן', group: 'theorem', src: 'J2',
    plain: 'במלבן האלכסונים שווים: AC = BD. הם גם חוצים זה את זה (כמו בכל מקבילית), ולכן ארבעת החצאים שווים: AO = BO = CO = DO.',
    if: 'האלכסונים במלבן', then: 'שווים זה לזה.',
    when: 'יודעים שהמרובע מלבן, ובשאלה יש אלכסונים: AC = BD, וגם חצי של אלכסון אחד שווה לחצי של השני (AO = BO).',
    fig: CARD_O, marks: HALVES, example: { claim: eq('AC', 'BD'), reason: 'rect-diags' },
  },
  {
    id: 'rect-by-3right', short: 'מרובע עם 3 זוויות ישרות', name: 'משפט · מלבן', group: 'theorem', src: 'J5',
    plain: 'שלוש זוויות ישרות מספיקות: סכום הזוויות במרובע 360°, ולכן גם הרביעית 90°.',
    if: 'מרובע שבו 3 זוויות ישרות', then: 'הוא מלבן.',
    when: 'צריך להוכיח מלבן, וידועות שלוש זוויות ישרות (כאן לא צריך להוכיח קודם מקבילית).',
    fig: CARD, marks: [R90('DAB'), R90('ABC'), R90('BCD')], example: { claim: RECT('ABCD'), reason: 'rect-by-3right' },
  },
  {
    id: 'rect-by-right', short: 'מקבילית עם זווית ישרה', name: 'משפט הפוך · מלבן', group: 'theorem', src: 'J3', converseOf: 'rect-def',
    plain: 'מקבילית עם זווית ישרה אחת? זה מלבן (שאר הזוויות כבר ישרות).',
    if: 'מקבילית שבה יש זווית ישרה', then: 'היא מלבן.',
    when: 'צריך להוכיח מלבן: קודם מוכיחים שהמרובע מקבילית, ואז מראים זווית ישרה אחת.',
    fig: CARD, marks: [par('AB', 'DC'), par('AD', 'BC'), R90('ABC')], example: { claim: RECT('ABCD'), reason: 'rect-by-right' },
  },
  {
    id: 'rect-by-diags', short: 'מקבילית שבה האלכסונים שווים', name: 'משפט הפוך · מלבן', group: 'theorem', src: 'J4', converseOf: 'rect-diags',
    plain: 'מקבילית שהאלכסונים שלה שווים? זה מלבן.',
    if: 'מקבילית שבה האלכסונים שווים זה לזה', then: 'היא מלבן.',
    when: 'צריך להוכיח מלבן: קודם מקבילית, ואז AC = BD (או חצי של אלכסון אחד שווה לחצי של השני, למשל AO = BO).',
    fig: CARD_O, marks: [mid('O', 'AC'), mid('O', 'BD'), eq('AO', 'BO')], example: { claim: RECT('ABCD'), reason: 'rect-by-diags' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the properties ─────────────────────────────────────────── */
const E1_FIG = figure({ points: { ...rc(10, 6), E: [5, 0] }, draw: ['AEB', 'BC', 'CD', 'DA', 'DE', 'CE'], tris: ['ADE', 'BCE'] });
const K1 = rcO(8, 5);
const K1_FIG = figure({ points: rc(8, 5), draw: ['ABCDA', 'AC', 'BD'] });
const K1_CALC = figure({ points: K1, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'], scale: 12 / len(K1.A, K1.C) });
const Q1F = turned(figure({ points: rc(9, 5.5), draw: ['ABCDA', 'AC', 'BD'], tris: ['ABC', 'BAD'] }), 180);
const Q2F = turned(figure({ points: rcO(10, 5), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOD', 'BOC'] }), 90);
const A1F = turned(figure({ points: { ...rc(6, 8), E: [6, 2.5], F: [0, 5.5] }, draw: ['AB', 'BEC', 'CD', 'DFA', 'AE', 'CF'], tris: ['ABE', 'CDF'] }), 90);
const A2F = turned(figure({ points: rc(8, 5), draw: ['ABCDA', 'AC', 'BD'], tris: ['ABD', 'DCA'] }), -30, true);
// לבד 3 (calc): the diagonal makes 35° with AB, so ∢AOB = 110°
const A3P = rcO(10, 10 * Math.tan(35 * RAD));
const A3F = figure({ points: A3P, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const L1 = {
  id: 'props', n: 1, name: 'תכונות המלבן', theorem: 'rect-diags', introduces: ['rect', 'rect-def', 'rect-pgram', 'rect-diags'],
  intro: [
    { title: 'מלבן הוא גם מקבילית', fig: CARD_O, marks: [...RIGHTS, ...HALVES],
      text: 'מלבן הוא מרובע שכל הזוויות שלו **ישרות**.\n**כל מלבן הוא מקבילית** — ולכן יש לו את כל התכונות של מקבילית: צלעות נגדיות שוות ומקבילות, והאלכסונים חוצים זה את זה.\nויש לו תכונה משלו: **האלכסונים שווים**.\nבהוכחה כותבים קודם שורה "ABCD מקבילית — מלבן הוא מקבילית", ואחריה משתמשים בתכונות של מקבילית.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['rect-def', 'pgram-angles'],
    problem: {
      id: 'r-ex', dir: 'use', theorem: 'rect-def', fig: E1_FIG, given: 'ABCD מלבן. E אמצע AB.',
      facts: [RECT('ABCD'), mid('E', 'AB')], goal: eq('DE', 'CE'),
      plan: 'זוויות ישרות + מלבן הוא מקבילית (צלעות נגדיות) ← צ.ז.צ ← DE = CE',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADE', 'BCE'), rows: [
          { claim: eq('AE', 'EB'), reason: 'midpoint' },
          { claim: eq(ang('DAE'), ang('CBE'), 90), reason: 'rect-def', look: ['∢DAE', '∢CBE'],
            why: '∢DAE היא ∢A של המלבן, ו־∢CBE היא ∢B (E על AB). במלבן כל הזוויות ישרות.' },
          { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD'), why: 'מלבן הוא מקבילית — מעכשיו מותר להשתמש בתכונות של מקבילית.' },
          { claim: eq('AD', 'BC'), reason: 'pgram-sides', why: 'ABCD מקבילית: AD ו־BC צלעות נגדיות, ולכן הן שוות.' },
          { claim: cong('ADE', 'BCE'), reason: 'sas', why: 'שתי צלעות (AD, AE) והזווית הישרה שביניהן — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('DE', 'CE'), rows: [
          { claim: eq('DE', 'CE'), reason: 'cp-sides', why: 'DE ו־CE נמצאות מול הזוויות הישרות ∢A ו־∢B: צלעות מתאימות.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'r-p1', kind: 'which', q: 'ABCD מלבן. מה בטוח נכון?', fig: K1_FIG, marks: [R90('DAB'), R90('ABC'), R90('BCD'), R90('CDA')],
      choices: ['AC = BD', 'AB = BC', 'AC ⊥ BD'], answer: 0,
      why: 'במלבן האלכסונים **שווים**. הם לא בהכרח מאונכים, והצלעות הסמוכות לא בהכרח שוות (את שני אלה יש בריבוע).' },
    { id: 'r-p2', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD מלבן … הוכיחו DE = CE". מה עושים?',
      choices: ['משתמשים במלבן: הוא כתוב בנתון', 'מוכיחים שזה מלבן: זה מה שצריך להוכיח'], answer: 0,
      why: 'המלבן כתוב בנתון: משתמשים בתכונות שלו — זוויות ישרות, ומקבילית (צלעות נגדיות, אלכסונים).' },
  ],
  calc: [
    { kind: 'num', id: 'r-k1', fig: K1_CALC, given: 'ABCD מלבן. האלכסונים נחתכים ב־O, ו־AC = 12.',
      facts: [RECT('ABCD'), on('O', 'AC'), on('O', 'BD'), val(seg('AC'), 12)], marks: [R90('DAB'), R90('BCD'), val(seg('AC'), 12)],
      ask: 'חשבו את BO.', of: seg('BO'), answer: 6, unit: '',
      look: ['AC', 'BO', 'OD'], lookAsk: 'מה ידוע על שני האלכסונים במלבן? ומה עושה O לכל אחד מהם?', tool: 'rect-diags',
      wrong: { 12: 'זה האורך של כל האלכסון BD. BO הוא רק חצי ממנו.', 24: 'O חוצה את BD: BO הוא חצי, לא פי 2.' },
      steps: [
        { text: 'האלכסונים במלבן שווים: BD = AC = 12', claim: val(seg('BD'), 12), reason: 'rect-diags' },
        { text: 'מלבן הוא מקבילית, והאלכסונים שלה חוצים זה את זה: O אמצע BD', claim: mid('O', 'BD'), reason: 'pgram-diags' },
        { text: 'BO = 6 (חצי מ־12)', claim: val(seg('BO'), 6) },
      ] },
  ],
  complete: [
    { id: 'r-c1', dir: 'use', theorem: 'sas', fig: Q1F, given: 'ABCD מלבן.',
      facts: [RECT('ABCD')], goal: eq('AC', 'BD'),
      plan: 'כך מוכיחים את המשפט: זווית ישרה + צלעות נגדיות ← צ.ז.צ ← AC = BD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'BAD'), rows: [
          { claim: eq(ang('ABC'), ang('BAD'), 90), reason: 'rect-def' },
          { claim: eq('AB', 'BA'), reason: 'common-side' },
          { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD') },
          { claim: eq('BC', 'AD'), reason: 'pgram-sides' },
          { claim: cong('ABC', 'BAD'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AC', 'BD'), rows: [
          { claim: eq('AC', 'BD'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'r-c2', dir: 'use', theorem: 'rect-diags', fig: Q2F, given: 'ABCD מלבן. האלכסונים נחתכים ב־O.',
      facts: [RECT('ABCD'), on('O', 'AC'), on('O', 'BD')], goal: eq(ang('ODA'), ang('OCB')),
      plan: 'האלכסונים שווים וחוצים זה את זה (AO = BO, OD = OC) + קדקודיות ← צ.ז.צ ← ∢ODA = ∢OCB',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOD', 'BOC'), rows: [
          { claim: eq('AO', 'BO'), reason: 'rect-diags', why: 'האלכסונים במלבן שווים, ו־O אמצע של שניהם: החצאים שווים, AO = BO.', work: 'AO = ½AC = ½BD = BO' },
          { claim: eq(ang('AOD'), ang('BOC')), reason: 'vertical' },
          { claim: eq('OD', 'OC'), reason: 'rect-diags', why: 'שוב חצי של אלכסון אחד וחצי של השני: OD = OC.', work: 'OD = ½BD = ½AC = OC' },
          { claim: cong('AOD', 'BOC'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('ODA'), ang('OCB')), rows: [
          { claim: eq(ang('ODA'), ang('OCB')), reason: 'cp-angles' },
        ] },
      ] },
  ],
  alone: [
    { id: 'r-a1', dir: 'use', theorem: 'rect-def', fig: A1F, given: 'ABCD מלבן. E על BC ו־F על AD, כך ש־BE = DF.',
      facts: [RECT('ABCD'), on('E', 'BC'), on('F', 'AD'), eq('BE', 'DF')], goal: eq('AE', 'CF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'CDF'), rows: [
          { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD'), ask: 'מלבן הוא גם…? (כדי להשתמש בצלעות הנגדיות)' },
          { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
          { claim: eq(ang('ABE'), ang('CDF'), 90), reason: 'rect-def', why: '∢ABE היא ∢B של המלבן ו־∢CDF היא ∢D: שתיהן ישרות.' },
          { claim: eq('BE', 'DF'), reason: 'given' },
          { claim: cong('ABE', 'CDF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'CF'), rows: [
          { claim: eq('AE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'r-a2', dir: 'use', theorem: 'rect-diags', fig: A2F, given: 'ABCD מלבן.',
      facts: [RECT('ABCD')], goal: eq(ang('ABD'), ang('DCA')),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABD', 'DCA'), rows: [
          { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD') },
          { claim: eq('AB', 'DC'), reason: 'pgram-sides' },
          { claim: eq('BD', 'CA'), reason: 'rect-diags', ask: 'BD ו־CA הם האלכסונים של המלבן. מה ידוע עליהם?' },
          { claim: eq('AD', 'DA'), reason: 'common-side' },
          { claim: cong('ABD', 'DCA'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('ABD'), ang('DCA')), rows: [
          { claim: eq(ang('ABD'), ang('DCA')), reason: 'cp-angles' },
        ] },
      ] },
    { kind: 'num', id: 'r-a3', fig: A3F, given: 'ABCD מלבן. האלכסונים נחתכים ב־O, ו־∢AOB = 110°.',
      facts: [RECT('ABCD'), on('O', 'AC'), on('O', 'BD'), A('AOB', 110)], marks: [R90('DAB'), A('AOB', 110)],
      ask: 'חשבו את ∢OAB.', of: ang('OAB'), answer: 35, unit: '°',
      look: ['AO', 'BO', '∢AOB'], lookAsk: 'מה ידוע על AO ו־BO במלבן? איזה משולש הוא AOB?', tool: 'rect-diags',
      wrong: { 110: 'זו ∢AOB עצמה.', 70: 'זה הסכום של שתי הזוויות ליד AB. הן שוות — כל אחת חצי.', 55: 'זו ∢OAD — בין האלכסון לצלע AD. מחפשים את הזווית ליד AB.' },
      steps: [
        { text: 'במלבן האלכסונים שווים וחוצים זה את זה: AO = BO', claim: eq('AO', 'BO'), reason: 'rect-diags' },
        { text: 'במשולש שווה השוקיים AOB: ∢OAB = ∢OBA', claim: eq(ang('OAB'), ang('OBA')), reason: 'iso-base-angles' },
        { text: '∢OAB + ∢OBA = 180° - 110° = 70°', reason: 'angle-sum' },
        { text: '∢OAB = 35° (חצי מ־70°)', claim: A('OAB', 35) },
      ] },
  ],
};

/* ── lesson 2: how to prove a rectangle ──────────────────────────────── */
const S2_FIG = figure({ points: rc(9, 5), draw: ['ABCDA'], tris: [] });
const V2 = rcO(10, 6);
const V2_FIG = figure({ points: V2, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB'], long: ['AC', 'BD'] });
const ISO_T = figure({ points: { A: [0, 0], B: [10, 0], C: [7.4, 4], D: [2.6, 4] }, draw: ['ABCDA', 'AC', 'BD'] });
const ONE_R = figure({ points: { A: [0, 0], B: [9, 0], C: [7, 4], D: [0, 5.5] }, draw: ['ABCDA'], tris: ['DAB'] });
const WQ1 = figure({ points: rc(9, 6), draw: ['ABCDA', 'AC', 'BD'], tris: ['ABC', 'DCB'] });
const WQ2 = turned(figure({ points: rc(9.5, 5), draw: ['ABCDA'], tris: [] }), 180);
const WA1 = turned(figure({ points: rc(10, 5), draw: ['ABCDA'], tris: [], angles: ['DAB', 'ABC', 'BCD', 'CDA'] }), 90);
const WA2 = turned(figure({ points: rc(9, 5.5), draw: ['ABCDA', 'AC', 'BD'], tris: ['DAB', 'CBA'] }), -30, true);
const WA3P = rcO(8, 6);
const WA3 = figure({ points: WA3P, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const L2 = {
  id: 'prove', n: 2, name: 'איך מוכיחים שמרובע הוא מלבן', theorem: 'rect-by-diags', introduces: ['rect-by-3right', 'rect-by-right', 'rect-by-diags'],
  intro: [
    { title: 'מה מספיק?', fig: S2_FIG, marks: [par('AB', 'DC'), par('AD', 'BC'), R90('ABC')],
      text: 'כדי להוכיח שמרובע הוא מלבן **לא צריך** להוכיח את כל התכונות. מספיק אחד מאלה:\n• מרובע עם **3 זוויות ישרות** (הרביעית כבר ישרה)\n• **מקבילית** עם **זווית ישרה אחת**\n• **מקבילית** שבה **האלכסונים שווים**\nבשתי הדרכים האחרונות מוכיחים קודם שהמרובע מקבילית.' },
  ],
  example: {
    whyRow: 3, whyChoices: ['rect-by-diags', 'rect-by-right'],
    problem: {
      id: 'w-ex', dir: 'prove', theorem: 'rect-by-diags', fig: V2_FIG,
      given: 'ABCD מרובע. האלכסונים נחתכים ב־O, ו־O אמצע של שניהם. ∢OAB = ∢OBA.',
      facts: [mid('O', 'AC'), mid('O', 'BD'), eq(ang('OAB'), ang('OBA'))], goal: RECT('ABCD'),
      plan: 'האלכסונים חוצים זה את זה ← מקבילית · ∢OAB = ∢OBA ← OA = OB ← AC = BD ← מלבן',
      rows: [
        { claim: PG('ABCD'), reason: 'pgram-by-diags', claimChips: PCH('ABCD'), why: 'O אמצע AC וגם אמצע BD: האלכסונים חוצים זה את זה — מקבילית.' },
        { claim: eq('OA', 'OB'), reason: 'iso-conv-angles', why: 'במשולש AOB: ∢OAB = ∢OBA, ולכן הצלעות שמולן שוות: OB = OA.' },
        { claim: eq('AC', 'BD'), reason: 'pgram-diags', work: 'AC = 2·OA = 2·OB = BD', claimChips: [eq('AC', 'BD'), eq('AB', 'BC'), eq('AC', 'AB')],
          ask: 'O אמצע של שני האלכסונים, ו־OA = OB. מה זה אומר על האלכסונים עצמם?',
          why: 'O אמצע AC וגם אמצע BD: AC = 2·OA ו־BD = 2·OB. החצאים שווים, ולכן גם האלכסונים שווים: AC = BD.' },
        { claim: RECT('ABCD'), reason: 'rect-by-diags', claimChips: RCH('ABCD'),
          why: 'ABCD מקבילית, והאלכסונים שלה שווים: AC = BD. מקבילית שבה האלכסונים שווים היא מלבן.' },
      ],
    },
  },
  pick: [
    { id: 'w-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים שווים: AC = BD. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'צריך **מקבילית** שבה האלכסונים שווים. גם בטרפז שווה שוקיים האלכסונים שווים.',
      counter: { fig: ISO_T, marks: [eq('AC', 'BD')], note: 'טרפז שווה שוקיים: AC = BD, אבל הוא לא מלבן.' } },
    { id: 'w-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: ∢A = 90°, וזה הכול. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'זווית ישרה אחת מספיקה רק ב**מקבילית**. במרובע כללי צריך 3 זוויות ישרות.',
      counter: { fig: ONE_R, marks: [R90('DAB')], note: '∢A = 90°, אבל שאר הזוויות לא ישרות.' } },
    { id: 'w-p3', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD מקבילית, ו־∢B = 90°. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'מקבילית שבה יש זווית ישרה היא מלבן.' },
    { id: 'w-p4', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: ∢A = ∢B = ∢C = 90°. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'סכום הזוויות במרובע 360°, ולכן גם ∢D = 90°. מרובע שבו 3 זוויות ישרות הוא מלבן.' },
  ],
  complete: [
    { id: 'w-c1', dir: 'prove', theorem: 'rect-by-diags', fig: WQ1, given: `${PGT('ABCD')}. ∢ABC = ∢DCB.`,
      facts: [...PGF('ABCD'), eq(ang('ABC'), ang('DCB'))], goal: RECT('ABCD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← AC = DB · שלב ב: מקבילית שבה האלכסונים שווים ← מלבן',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'DCB'), rows: [
          { claim: eq('AB', 'DC'), reason: 'pgram-sides' },
          { claim: eq(ang('ABC'), ang('DCB')), reason: 'given' },
          { claim: eq('BC', 'CB'), reason: 'common-side' },
          { claim: cong('ABC', 'DCB'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מלבן', goal: RECT('ABCD'), rows: [
          { claim: eq('AC', 'DB'), reason: 'cp-sides' },
          { claim: RECT('ABCD'), reason: 'rect-by-diags', claimChips: RCH('ABCD'), why: 'ABCD מקבילית (נתון), והאלכסונים שלה שווים: AC = DB — מלבן.' },
        ] },
      ] },
    { id: 'w-c2', dir: 'prove', theorem: 'rect-by-right', fig: WQ2, given: 'ABCD מרובע. AB ∥ DC, AB = DC ו־∢DAB = 90°.',
      facts: [par('AB', 'DC'), eq('AB', 'DC'), R90('DAB')], goal: RECT('ABCD'),
      plan: 'זוג צלעות נגדיות שוות ומקבילות ← מקבילית · מקבילית עם זווית ישרה ← מלבן',
      rows: [
        { claim: par('AB', 'DC'), reason: 'given', claimChips: [par('AB', 'DC'), par('AD', 'BC'), eq('AD', 'BC')] },
        { claim: eq('AB', 'DC'), reason: 'given' },
        { claim: PG('ABCD'), reason: 'pgram-by-pair', claimChips: PCH('ABCD') },
        { claim: R90('DAB'), reason: 'given', claimChips: [R90('DAB'), A('DAB', 60), par('AD', 'BC')] },
        { claim: RECT('ABCD'), reason: 'rect-by-right', claimChips: RCH('ABCD'), why: 'ABCD מקבילית, ויש בה זווית ישרה (∢A) — מלבן.' },
      ] },
  ],
  alone: [
    { id: 'w-a1', dir: 'prove', theorem: 'rect-by-right', fig: WA1, given: 'ABCD מרובע. AB = DC, AD = BC ו־∢ABC = 90°.',
      facts: [eq('AB', 'DC'), eq('AD', 'BC'), R90('ABC')], goal: RECT('ABCD'),
      rows: [
        { claim: eq('AB', 'DC'), reason: 'given' },
        { claim: eq('AD', 'BC'), reason: 'given' },
        { claim: PG('ABCD'), reason: 'pgram-by-sides', claimChips: PCH('ABCD'), ask: 'שני זוגות של צלעות נגדיות שוות — איזה מרובע זה?' },
        { claim: R90('ABC'), reason: 'given', claimChips: [R90('ABC'), A('ABC', 60), eq('AB', 'BC')] },
        { claim: RECT('ABCD'), reason: 'rect-by-right', claimChips: RCH('ABCD') },
      ] },
    { id: 'w-a2', dir: 'prove', theorem: 'rect-by-diags', fig: WA2, given: `${PGT('ABCD')}. ∢DAB = ∢CBA.`,
      facts: [...PGF('ABCD'), eq(ang('DAB'), ang('CBA'))], goal: RECT('ABCD'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('DAB', 'CBA'), rows: [
          { claim: eq('DA', 'CB'), reason: 'pgram-sides' },
          { claim: eq(ang('DAB'), ang('CBA')), reason: 'given' },
          { claim: eq('AB', 'BA'), reason: 'common-side' },
          { claim: cong('DAB', 'CBA'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מלבן', goal: RECT('ABCD'), rows: [
          { claim: eq('DB', 'CA'), reason: 'cp-sides' },
          { claim: RECT('ABCD'), reason: 'rect-by-diags', claimChips: RCH('ABCD') },
        ] },
      ] },
    { kind: 'num', id: 'w-a3', fig: WA3, given: 'ABCD מרובע. ∢A = ∢B = ∢C = 90°. האלכסונים נחתכים ב־O, ו־AC = 10.',
      facts: [R90('DAB'), R90('ABC'), R90('BCD'), on('O', 'AC'), on('O', 'BD'), val(seg('AC'), 10)], marks: [R90('DAB'), R90('ABC'), R90('BCD'), val(seg('AC'), 10)],
      ask: 'חשבו את OD.', of: seg('OD'), answer: 5, unit: '',
      look: ['∢DAB', '∢ABC', '∢BCD'], lookAsk: 'קודם: איזו צורה זו? (3 זוויות ישרות.) ואז: מה ידוע על האלכסונים שלה?',
      wrong: { 10: 'זה האורך של כל האלכסון BD. OD הוא רק חצי ממנו.', 20: 'O חוצה את BD: OD הוא חצי, לא פי 2.' },
      steps: [
        { text: '3 זוויות ישרות ← ABCD מלבן', claim: RECT('ABCD'), reason: 'rect-by-3right' },
        { text: 'האלכסונים במלבן שווים: BD = AC = 10', claim: val(seg('BD'), 10), reason: 'rect-diags' },
        { text: 'מלבן הוא מקבילית: O אמצע BD, ולכן OD = 5', claim: val(seg('OD'), 5), reason: 'pgram-diags' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
// exam: a 12 × 6 rectangle; E, F on AB with AE = BF = 6·tan x (so ∢ADE = ∢BCF = x); x = 30° (later tries: 25°, 35°)
const examFig = (x) => {
  const t = 6 * Math.tan(x * RAD);
  return figure({ points: { ...rc(12, 6), E: [t, 0], F: [12 - t, 0] }, draw: ['AEFB', 'BC', 'CD', 'DA', 'DE', 'CF'], tris: ['ADE', 'BCF'], angles: ['DCF'] });
};
const examCalc = (x) => ({
  given: `∢ADE = ${x}°.`, facts: [A('ADE', x)], answer: 90 - x,
  wrong: { [x]: 'זו ∢BCF. ∢DCF היא החלק השני של ∢C.', 90: 'זו כל הזווית ∢BCD. ∢DCF היא רק חלק ממנה.' },
  steps: [
    { text: `לפי סעיף א: ∢BCF = ∢ADE = ${x}° (זוויות מתאימות במשולשים חופפים)`, claim: eq(ang('BCF'), ang('ADE')), reason: 'cp-angles' },
    { text: 'במלבן ∢BCD = 90°', claim: R90('BCD'), reason: 'rect-def' },
    { text: `∢DCF = 90° - ${x}° = ${90 - x}°`, claim: A('DCF', 90 - x) },
  ],
});
const EXAM = {
  id: 'exam', dir: 'use', theorem: 'rect-def',
  fig: examFig(30),
  variants: [{ fig: examFig(25), parts: { ב: examCalc(25) } }, { fig: examFig(35), parts: { ב: examCalc(35) } }],
  given: 'ABCD מלבן. E ו־F על AB, כך ש־AE = BF.',
  facts: [RECT('ABCD'), on('E', 'AB'), on('F', 'AB'), eq('AE', 'BF')],
  plan: 'זוויות ישרות + צלעות נגדיות + נתון ← צ.ז.צ · ואז זוויות מתאימות ← ∢DCF',
  parts: [
    { label: 'א', goal: cong('ADE', 'BCF'), rows: [
      { claim: eq(ang('DAE'), ang('CBF'), 90), reason: 'rect-def', why: '∢DAE היא ∢A של המלבן ו־∢CBF היא ∢B: שתיהן ישרות.' },
      { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD') },
      { claim: eq('AD', 'BC'), reason: 'pgram-sides' },
      { claim: eq('AE', 'BF'), reason: 'given' },
      { claim: cong('ADE', 'BCF'), reason: 'sas' },
    ] },
    { label: 'ב', kind: 'num', ...examCalc(30),
      ask: 'חשבו את ∢DCF.', of: ang('DCF'), unit: '°',
      look: ['∢ADE', '∢BCF', '∢DCF'], lookAsk: 'לפי סעיף א: איזו זווית שווה ל־∢ADE? ומה כל ∢BCD במלבן?', tool: 'rect-def' },
  ],
};
// master: a rectangle with ∢OAD = x: AD = 10, AB = 10·tan x; E the middle of AD, OE ⊥ AD. x = 35° (later tries: 25°,
// 55° — never near 45°, so the rectangle never looks like a square, and ∢AOB = 2x is never the answer 90° − x)
const masterFig = (x) => {
  const P = { ...rcO(10 * Math.tan(x * RAD), 10), E: [0, 5] };
  return turned(figure({ points: P, draw: ['AB', 'BC', 'CD', 'DEA', 'AOC', 'BOD', 'OE'], tris: ['AOE', 'DOE'], angles: ['OAB', 'OBA'], long: ['AC', 'BD'] }), 90);
};
const masterCalc = (x) => ({
  given: `∢OAD = ${x}°.`, facts: [A('OAD', x)], answer: 90 - x,
  wrong: { [x]: 'זו ∢OAD. ∢OBA נמצאת ליד הצלע AB.', 90: 'זו כל הזווית ∢DAB.',
    [180 - 2 * x]: 'זו ∢AOD — הזווית בין האלכסונים מול AD. ∢OBA נמצאת ליד הצלע AB.',
    [2 * x]: 'זו ∢AOB — הזווית בין האלכסונים. ∢OBA היא זווית בסיס במשולש AOB.' },
  steps: [
    { text: 'לפי סעיף א ABCD מלבן: ∢DAB = 90°', claim: R90('DAB'), reason: 'rect-def' },
    { text: `∢OAB = 90° - ${x}° = ${90 - x}°`, claim: A('OAB', 90 - x) },
    { text: `AO = BO (האלכסונים במלבן שווים וחוצים זה את זה), ולכן ∢OBA = ∢OAB = ${90 - x}°`, claim: A('OBA', 90 - x), reason: 'iso-base-angles' },
  ],
});
const MASTER = {
  id: 'master', dir: 'prove', theorem: 'rect-by-diags',
  fig: masterFig(35),
  variants: [{ fig: masterFig(25), parts: { ב: masterCalc(25) } }, { fig: masterFig(55), parts: { ב: masterCalc(55) } }],
  given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. E אמצע AD, ו־OE ⊥ AD.`,
  facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), mid('E', 'AD'), perp('OE', 'AD')],
  plan: 'צ.ז.צ ← AO = DO (חצאים של שני האלכסונים) ← AC = BD ← מקבילית שבה האלכסונים שווים ← מלבן',
  parts: [
    { label: 'א', goal: RECT('ABCD'), rows: [
      { claim: eq('AE', 'ED'), reason: 'midpoint' },
      { claim: eq(ang('AEO'), ang('DEO'), 90), reason: 'perp-def', why: 'OE ⊥ AD: הזוויות ב־E ישרות.' },
      { claim: eq('OE', 'OE'), reason: 'common-side' },
      { claim: cong('AOE', 'DOE'), reason: 'sas' },
      { claim: eq('AO', 'DO'), reason: 'cp-sides' },
      { claim: eq('AC', 'BD'), reason: 'pgram-diags', work: 'AC = 2·AO = 2·DO = BD', ask: 'ABCD מקבילית: O אמצע של שני האלכסונים. ו־AO = DO — מה זה נותן על AC ו־BD?',
        why: 'ABCD מקבילית, ולכן O אמצע AC וגם אמצע BD: AC = 2·AO ו־BD = 2·DO. AO = DO — ולכן AC = BD.' },
      { claim: RECT('ABCD'), reason: 'rect-by-diags', claimChips: RCH('ABCD'),
        why: 'ABCD מקבילית, והאלכסונים שלה שווים: AC = BD. מקבילית שבה האלכסונים שווים היא מלבן.' },
    ] },
    { label: 'ב', kind: 'num', ...masterCalc(35),
      ask: 'חשבו את ∢OBA.', of: ang('OBA'), unit: '°',
      look: ['∢OAD', '∢OAB', 'AO', 'BO'], lookAsk: 'לפי סעיף א ABCD מלבן: כמה ∢DAB? ומה ידוע על AO ו־BO?', tool: 'rect-diags' },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = figure({ points: rcO(9, 5), draw: ['ABCDA', 'AOC', 'BOD'] });
const PG_M = figure({ points: { ...pg(9, 5.5, 62), O: [(9 + 5.5 * Math.cos(62 * RAD)) / 2, (5.5 * Math.sin(62 * RAD)) / 2] }, draw: ['ABCDA', 'AOC', 'BOD'] });
const MEMORY = [
  // הגדרה
  { id: 'm-rd-1', theorem: 'rect-def', kind: 'complete', q: 'השלימו: מלבן הוא מרובע בעל ___ ישרות.', choices: ['כל הזוויות', 'זווית אחת', 'שתי זוויות'], answer: 0,
    why: 'כל ארבע הזוויות ישרות.' },
  { id: 'm-rd-2', theorem: 'rect-def', kind: 'follows', q: 'ABCD מלבן. מה נובע ישר מההגדרה?', choices: ['∢A = ∢B = ∢C = ∢D = 90°', 'AB = BC', 'AC ⊥ BD'], answer: 0,
    why: 'ההגדרה מדברת על הזוויות: כולן ישרות.' },
  { id: 'm-rd-3', theorem: 'rect-def', kind: 'which', q: 'ABCD מלבן. לפי מה ∢ABC = 90°?', fig: MF,
    choices: ['הגדרת מלבן', 'מקבילית שבה יש זווית ישרה היא מלבן', 'האלכסונים במלבן שווים'], answer: 0,
    why: 'המלבן ידוע, והזווית הישרה נובעת מההגדרה. (המשפט ההפוך הולך בכיוון השני: מזווית ישרה למלבן.)' },
  { id: 'm-rd-4', theorem: 'rect-def', kind: 'enough', q: 'במרובע ABCD: ∢A = ∢C = 90°. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'שתי זוויות ישרות לא מספיקות (למשל דלתון עם שתי זוויות צד ישרות). צריך 3.' },
  // מלבן הוא מקבילית
  { id: 'm-rp-1', theorem: 'rect-pgram', kind: 'complete', q: 'השלימו: כל מלבן הוא גם ___.', choices: ['מקבילית', 'מעוין', 'ריבוע'], answer: 0,
    why: 'מקבילית: הצלעות הנגדיות שלו מקבילות. מעוין או ריבוע — רק לפעמים.' },
  { id: 'm-rp-2', theorem: 'rect-pgram', kind: 'follows', q: 'ABCD מלבן, AB = 9. מה עוד ידוע?', choices: ['DC = 9', 'BC = 9', 'AC = 9'], answer: 0,
    why: 'מלבן הוא מקבילית, וצלעות נגדיות במקבילית שוות: DC = AB.' },
  { id: 'm-rp-3', theorem: 'rect-pgram', kind: 'which', q: 'ABCD מלבן, והאלכסונים נחתכים ב־O. למה AO = OC?', fig: MF,
    choices: ['מלבן הוא מקבילית, והאלכסונים במקבילית חוצים זה את זה', 'הגדרת אמצע קטע', 'הגדרת מלבן'], answer: 0,
    why: 'O לא כתוב בנתון כאמצע. הוא אמצע כי המלבן הוא מקבילית.' },
  { id: 'm-rp-4', theorem: 'rect-pgram', kind: 'enough', q: 'ABCD מקבילית. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'כל מלבן הוא מקבילית, אבל לא כל מקבילית היא מלבן: צריך גם זווית ישרה.',
    counter: { fig: PG_M, marks: [par('AB', 'DC'), par('AD', 'BC')], note: 'מקבילית בלי זווית ישרה — לא מלבן.' } },
  // האלכסונים במלבן
  { id: 'm-rg-1', theorem: 'rect-diags', kind: 'which', q: 'ABCD מלבן. לפי מה AC = BD?', fig: MF,
    choices: ['האלכסונים במלבן שווים זה לזה', 'מקבילית שבה האלכסונים שווים היא מלבן', 'האלכסונים במקבילית חוצים זה את זה'], answer: 0,
    why: 'המלבן ידוע, והאלכסונים הם המסקנה — המשפט (לא ההפוך).' },
  { id: 'm-rg-2', theorem: 'rect-diags', kind: 'complete', q: 'השלימו: האלכסונים במלבן ___ זה לזה.', choices: ['שווים', 'מאונכים', 'מקבילים'], answer: 0,
    why: 'שווים. מאונכים — רק בריבוע.' },
  { id: 'm-rg-3', theorem: 'rect-diags', kind: 'follows', q: 'ABCD מלבן, האלכסונים נחתכים ב־O, ו־AO = 6. מה עוד ידוע?', choices: ['BO = 6', 'AB = 6', 'AC = 6'], answer: 0,
    why: 'האלכסונים שווים וחוצים זה את זה: כל ארבעת החצאים שווים (AC = 12).' },
  { id: 'm-rg-4', theorem: 'rect-diags', kind: 'enough', q: 'ABCD מלבן. האם בטוח AC ⊥ BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'במלבן האלכסונים שווים, אבל מאונכים רק כשהמלבן ריבוע.',
    counter: { fig: MF, marks: [eq('AC', 'BD')], note: 'AC = BD, אבל הזווית ביניהם לא ישרה.' } },
  // 3 זוויות ישרות
  { id: 'm-r3-1', theorem: 'rect-by-3right', kind: 'which', q: 'במרובע ABCD: ∢A = ∢B = ∢D = 90°. לפי מה ABCD מלבן?',
    choices: ['מרובע שבו 3 זוויות ישרות הוא מלבן', 'מקבילית שבה יש זווית ישרה היא מלבן', 'הגדרת מלבן'], answer: 0,
    why: 'שלוש זוויות ישרות מספיקות. (להגדרה צריך את כל הארבע.)' },
  { id: 'm-r3-2', theorem: 'rect-by-3right', kind: 'complete', q: 'השלימו: מרובע שבו ___ זוויות ישרות הוא מלבן.', choices: ['3', '2', '1'], answer: 0,
    why: '3: הרביעית היא 360° פחות 270°, כלומר 90°.' },
  { id: 'm-r3-3', theorem: 'rect-by-3right', kind: 'follows', q: 'במרובע KLMN: ∢K = ∢L = ∢M = 90°. כמה ∢N?', choices: ['90°', '180°', 'אי אפשר לדעת'], answer: 0,
    why: '360° - 3 · 90° = 90°.' },
  { id: 'm-r3-4', theorem: 'rect-by-3right', kind: 'enough', q: 'במרובע ABCD: ∢A = ∢B = 90°. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'שתיים לא מספיקות: כך נראה גם טרפז ישר זווית.',
    counter: { fig: figure({ points: { A: [0, 0], B: [9, 0], C: [9, 5.5], D: [0, 3] }, draw: ['ABCDA'] }), marks: [R90('DAB'), R90('ABC')], note: 'טרפז ישר זווית: ∢A = ∢B = 90°, אבל ∢C ו־∢D לא ישרות.' } },
  // מקבילית עם זווית ישרה
  { id: 'm-rr-1', theorem: 'rect-by-right', kind: 'which', q: 'ABCD מקבילית, ו־∢A = 90°. לפי מה ABCD מלבן?',
    choices: ['מקבילית שבה יש זווית ישרה היא מלבן', 'הגדרת מלבן', 'מרובע שבו 3 זוויות ישרות הוא מלבן'], answer: 0,
    why: 'יש מקבילית וזווית ישרה אחת — המשפט ההפוך.' },
  { id: 'm-rr-2', theorem: 'rect-by-right', kind: 'complete', q: 'השלימו: ___ שבה יש זווית ישרה היא מלבן.', choices: ['מקבילית', 'מרובע', 'טרפז'], answer: 0,
    why: 'רק מקבילית. מרובע או טרפז עם זווית ישרה אחת — לא בהכרח מלבן.' },
  { id: 'm-rr-3', theorem: 'rect-by-right', kind: 'follows', q: 'PQRS מקבילית, ו־∢Q = 90°. מה נובע?', choices: ['PQRS מלבן', 'PQRS ריבוע', 'PQ = QR'], answer: 0,
    why: 'מקבילית עם זווית ישרה — מלבן. ריבוע צריך גם צלעות סמוכות שוות.' },
  { id: 'm-rr-4', theorem: 'rect-by-right', kind: 'enough', q: 'במרובע ABCD: ∢B = 90°, וזה הכול. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'זווית ישרה אחת מספיקה רק כשכבר יודעים שזו מקבילית.',
    counter: { fig: ONE_R, marks: [R90('DAB')], note: 'מרובע עם זווית ישרה אחת — לא מלבן.' } },
  // מקבילית שבה האלכסונים שווים
  { id: 'm-rq-1', theorem: 'rect-by-diags', kind: 'which', q: 'ABCD מקבילית, ו־AC = BD. לפי מה ABCD מלבן?',
    choices: ['מקבילית שבה האלכסונים שווים זה לזה היא מלבן', 'האלכסונים במלבן שווים זה לזה', 'מרובע שבו האלכסונים חוצים זה את זה הוא מקבילית'], answer: 0,
    why: 'מהאלכסונים אל המלבן — המשפט ההפוך.' },
  { id: 'm-rq-2', theorem: 'rect-by-diags', kind: 'complete', q: 'השלימו: מקבילית שבה האלכסונים ___ זה לזה היא מלבן.', choices: ['שווים', 'מאונכים', 'מקבילים'], answer: 0,
    why: 'שווים. מקבילית עם אלכסונים מאונכים היא מעוין.' },
  { id: 'm-rq-3', theorem: 'rect-by-diags', kind: 'follows', q: 'KLMN מקבילית, האלכסונים נחתכים ב־O, ו־KO = LO. מה נובע?', choices: ['KLMN מלבן', 'KLMN מעוין', 'KM ⊥ LN'], answer: 0,
    why: 'KO ו־LO חצאים של שני האלכסונים. הם שווים — ולכן האלכסונים שווים: מלבן.' },
  { id: 'm-rq-4', theorem: 'rect-by-diags', kind: 'enough', q: 'במרובע ABCD: AC = BD, וזה הכול. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'צריך קודם מקבילית. בטרפז שווה שוקיים האלכסונים שווים.',
    counter: { fig: ISO_T, marks: [eq('AC', 'BD')], note: 'טרפז שווה שוקיים: AC = BD, אבל הוא לא מלבן.' } },
];

/* hint 1's question for this chapter's own reasons (problem.js only knows the shared ones) */
const ASKS = {
  'rect-def': 'אילו זוויות של המלבן יש כאן? מה ידוע על כל זווית במלבן?',
  'rect-pgram': 'מלבן הוא גם…? כך מותר להשתמש בתכונות של מקבילית.',
  'rect-diags': 'אלה קטעים על האלכסונים של המלבן. מה ידוע על האלכסונים במלבן?',
  'rect-by-3right': 'כמה זוויות ישרות כבר ידועות?',
  'rect-by-right': 'כבר הוכחנו שזו מקבילית? יש בה זווית ישרה?',
  'rect-by-diags': 'כבר הוכחנו שזו מקבילית? מה ידוע על האלכסונים (או על החצאים שלהם)?',
  'pgram-sides': 'אילו צלעות של המקבילית נמצאות זו מול זו?',
  'pgram-diags': 'O מפגש האלכסונים של המקבילית. מה האלכסונים עושים זה לזה?',
  'pgram-by-sides': 'מה כבר הוכחנו על שני הזוגות של הצלעות הנגדיות?',
  'pgram-by-pair': 'יש זוג של צלעות נגדיות שידוע עליו גם "שוות" וגם "מקבילות"?',
  'pgram-by-diags': 'אילו קטעים הם האלכסונים של המרובע? מה ידוע על נקודת החיתוך שלהם?',
  'iso-base-angles': 'במשולש יש שתי צלעות שוות. מה ידוע על הזוויות שמולן?',
  'iso-conv-angles': 'במשולש יש שתי זוויות שוות. מה זה אומר על הצלעות שמולן?',
  'perp-def': 'מה אומר "מאונך" על הזוויות בנקודת החיתוך?',
};
function withAsks(p) {
  if (!p) return p;
  const rows = [...(p.rows || []), ...(p.stages || []).flatMap((s) => s.rows), ...(p.parts || []).flatMap((s) => s.rows || [])];
  for (const r of rows) if (!r.ask && ASKS[r.reason]) r.ask = ASKS[r.reason];
  return p;
}
for (const l of [L1, L2]) [l.example && l.example.problem, ...(l.complete || []), ...(l.alone || [])].forEach(withAsks);
withAsks(EXAM); withAsks(MASTER);

export default {
  id: 'g9-rectangle', grade: 9, n: 7, name: 'מלבן', when: 'ינואר–פברואר', months: [1, 2],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'alternate', 'corresponding',
    'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles',
    'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-adjacent', 'pgram-diags', 'pgram-by-sides', 'pgram-by-pair', 'pgram-by-diags',
    'rect-def', 'rect-pgram', 'rect-diags', 'rect-by-3right', 'rect-by-right', 'rect-by-diags'],
  cards: ['rect', 'rect-def', 'rect-pgram', 'rect-diags', 'rect-by-3right', 'rect-by-right', 'rect-by-diags', 'pgram-sides', 'pgram-diags', 'pgram-by-diags'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
