/* Grade 9 · chapter 6: מקבילית (דצמבר–ינואר, פריסת משרד החינוך תשפ"ז כיתה ט: "הגדרת מקבילית, תכונות צלעות, זוויות
   ואלכסונים משפטים הפוכים"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons (the grade 9 shape pattern):
     1 תכונות: צלעות וזוויות (אם זו מקבילית, אז…: I1, I2, I3, I4)
     2 תכונות: האלכסונים (I5)
     3 איך מוכיחים שמרובע הוא מקבילית: צלעות (I8, I9 + the definition) + מספיק או לא?
     4 איך מוכיחים: אלכסונים וזוויות (I7, I6, I10) + מספיק או לא?
   then "כמו במבחן" and the later-day master question (both: use the parallelogram in סעיף א, prove another one in ב).
   A parallelogram in the given is written like the kite: "ABCD מקבילית (AB ∥ DC, AD ∥ BC)" — the brackets are the
   definition, so the parallel-lines theorems (מתחלפות / מתאימות) can be used at once.
   Card ids (the next chapters — מלבן, מעוין, ריבוע — build on them): pgram (shape card) · pgram-def (I1) · properties
   pgram-sides (I2), pgram-angles (I3), pgram-adjacent (I4), pgram-diags (I5) · ways to prove pgram-by-adjacent (I6),
   pgram-by-diags (I7), pgram-by-sides (I8), pgram-by-pair (I9), pgram-by-angles (I10, no official wording).
   Wording: docs/proofs/ministry-theorems.md (I1–I9 [ת]; I10 GOOL only → unofficial). Rules: model/rules/parallelogram.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, cong, mid, on, par, perp, shape, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const nm = (s) => [...s];
/** A parallelogram: A [0,0], B [a,0], D = b at `deg`, C = B + D. `names` = A B C D in order. */
const pg = (a, b, deg, names = 'ABCD') => {
  const [A, B, C, D] = nm(names), d = [b * Math.cos(deg * RAD), b * Math.sin(deg * RAD)];
  return { [A]: [0, 0], [B]: [a, 0], [C]: [a + d[0], d[1]], [D]: d };
};
/** Its centre (where the diagonals meet). */
const mid2 = (p, q) => lerp(p, q, 0.5);
/** The point opposite p through the centre c (central symmetry). */
const opp = (c, p) => [2 * c[0] - p[0], 2 * c[1] - p[1]];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

const PG = (p) => shape('parallelogram', p);
/** Claim chips for "… מקבילית": the parallelogram and two shapes it is not (here). */
const PCH = (p) => [PG(p), shape('trapezoid', p), shape('kite', p)];
/** The given "ABCD מקבילית (AB ∥ DC, AD ∥ BC)" as facts. */
const PGF = (n) => { const [A, B, C, D] = nm(n); return [PG(n), par(A + B, D + C), par(A + D, B + C)]; };
const PGT = (n) => { const [A, B, C, D] = nm(n); return `${n} מקבילית (${A}${B} ∥ ${D}${C}, ${A}${D} ∥ ${B}${C})`; };

/* ── the chapter's cards ───────────────────────────────────────────────── */
const C0 = pg(8.5, 5, 62);
const CARD = figure({ points: C0, draw: ['ABCDA'], tris: ['ABC', 'CDA'] });
const CARD_O = figure({ points: { ...C0, O: mid2(C0.A, C0.C) }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const C0_DEG = 62;
export const CARDS = [
  {
    id: 'pgram', kind: 'shape', short: 'מקבילית', gender: 'f', group: 'shape', src: 'I1–I10',
    props: ['צלעות נגדיות שוות זו לזו', 'זוויות נגדיות שוות זו לזו', 'סכום זוויות סמוכות הוא 180°', 'האלכסונים חוצים זה את זה'],
    suffices: ['שני זוגות של צלעות נגדיות מקבילות (ההגדרה)', 'הצלעות הנגדיות שוות זו לזו', 'שתי צלעות נגדיות שוות ומקבילות', 'האלכסונים חוצים זה את זה', 'כל שתי זוויות סמוכות — סכומן 180°', 'כל שתי זוויות נגדיות שוות (ניסוח מקובל)'],
    fig: CARD_O, marks: [par('AB', 'DC'), par('AD', 'BC'), eq('AB', 'DC'), eq('AD', 'BC')],
  },
  {
    id: 'pgram-def', short: 'הגדרת מקבילית', name: 'הגדרה', group: 'definition', src: 'I1',
    plain: 'מקבילית היא מרובע ששתי הצלעות שמול כל צלע מקבילות: AB ∥ DC וגם AD ∥ BC.',
    if: 'מקבילית היא מרובע', then: 'שבו יש שני זוגות של צלעות המקבילות זו לזו.',
    when: 'בשני הכיוונים: ABCD מקבילית ← AB ∥ DC ו־AD ∥ BC; הוכחנו שני זוגות מקבילים ← ABCD מקבילית.',
    fig: CARD, marks: [par('AB', 'DC'), par('AD', 'BC')], example: { claim: PG('ABCD'), reason: 'pgram-def' },
  },
  {
    id: 'pgram-sides', short: 'צלעות נגדיות במקבילית', name: 'משפט · מקבילית', group: 'theorem', src: 'I2',
    plain: 'במקבילית, כל שתי צלעות שזו מול זו שוות: AB = DC ו־AD = BC.',
    if: 'צלעות נגדיות במקבילית', then: 'שוות זו לזו.',
    when: 'יודעים שהמרובע מקבילית, וצריך שתי צלעות נגדיות שוות.',
    fig: CARD, marks: [eq('AB', 'DC'), eq('AD', 'BC')], example: { claim: eq('AB', 'DC'), reason: 'pgram-sides' },
  },
  {
    id: 'pgram-angles', short: 'זוויות נגדיות במקבילית', name: 'משפט · מקבילית', group: 'theorem', src: 'I3',
    plain: 'במקבילית, כל שתי זוויות שזו מול זו שוות: ∢A = ∢C ו־∢B = ∢D.',
    if: 'זוויות נגדיות במקבילית', then: 'שוות זו לזו.',
    when: 'יודעים שהמרובע מקבילית, וצריך שתי זוויות נגדיות שוות (או מספר של זווית מהזווית שמולה).',
    fig: CARD, marks: [eq(ang('DAB'), ang('BCD'))], example: { claim: eq(ang('DAB'), ang('BCD')), reason: 'pgram-angles' },
  },
  {
    id: 'pgram-adjacent', short: 'זוויות סמוכות במקבילית', name: 'משפט · מקבילית', group: 'theorem', src: 'I4',
    plain: 'במקבילית, שתי זוויות שליד אותה צלע (סמוכות) — סכומן 180°.',
    if: 'סכום זוויות סמוכות במקבילית', then: 'הוא 180°.',
    when: 'יודעים שהמרובע מקבילית ואת אחת הזוויות, וצריך את הזווית שלידה: 180° פחות.',
    fig: CARD, marks: [val(ang('DAB'), C0_DEG, '°'), val(ang('ABC'), 180 - C0_DEG, '°')], example: { claim: val(ang('ABC'), 180 - C0_DEG, '°'), reason: 'pgram-adjacent' },
  },
  {
    id: 'pgram-diags', short: 'האלכסונים במקבילית', name: 'משפט · מקבילית', group: 'theorem', src: 'I5',
    plain: 'במקבילית האלכסונים חוצים זה את זה: נקודת החיתוך O היא אמצע של שניהם.',
    if: 'האלכסונים במקבילית', then: 'חוצים זה את זה.',
    when: 'יודעים שהמרובע מקבילית, ובשאלה יש את נקודת החיתוך של האלכסונים: AO = OC ו־BO = OD.',
    fig: CARD_O, marks: [mid('O', 'AC'), mid('O', 'BD')], example: { claim: eq('AO', 'OC'), reason: 'pgram-diags' },
  },
  {
    id: 'pgram-by-sides', short: 'מרובע שבו הצלעות הנגדיות שוות', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I8', converseOf: 'pgram-sides',
    plain: 'שני זוגות של צלעות נגדיות שוות? זו מקבילית.',
    if: 'מרובע שבו הצלעות הנגדיות שוות זו לזו', then: 'הוא מקבילית.',
    when: 'צריך להוכיח מקבילית, והוכחנו AB = DC וגם AD = BC.',
    fig: CARD, marks: [eq('AB', 'DC'), eq('AD', 'BC')], example: { claim: PG('ABCD'), reason: 'pgram-by-sides' },
  },
  {
    id: 'pgram-by-pair', short: 'זוג צלעות נגדיות שוות ומקבילות', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I9',
    plain: 'זוג אחד של צלעות נגדיות שהן גם שוות וגם מקבילות? זו מקבילית.',
    if: 'מרובע שבו שתי צלעות נגדיות שוות ומקבילות', then: 'הוא מקבילית.',
    when: 'צריך להוכיח מקבילית, והוכחנו על אותו זוג: AB = DC וגם AB ∥ DC.',
    fig: CARD, marks: [eq('AB', 'DC'), par('AB', 'DC')], example: { claim: PG('ABCD'), reason: 'pgram-by-pair' },
  },
  {
    id: 'pgram-by-diags', short: 'מרובע שבו האלכסונים חוצים זה את זה', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I7', converseOf: 'pgram-diags',
    plain: 'האלכסונים נחתכים, ונקודת החיתוך היא אמצע של שניהם? זו מקבילית.',
    if: 'מרובע שבו האלכסונים חוצים זה את זה', then: 'הוא מקבילית.',
    when: 'צריך להוכיח מקבילית, והוכחנו AO = OC וגם BO = OD (O מפגש האלכסונים).',
    fig: CARD_O, marks: [eq('AO', 'OC'), eq('BO', 'OD')], example: { claim: PG('ABCD'), reason: 'pgram-by-diags' },
  },
  {
    id: 'pgram-by-adjacent', short: 'זוויות סמוכות שסכומן 180°', name: 'משפט הפוך · מקבילית', group: 'theorem', src: 'I6', converseOf: 'pgram-adjacent',
    plain: 'כל שתי זוויות סמוכות במרובע — סכומן 180°? זו מקבילית.',
    if: 'אם הסכום של כל שתי זוויות סמוכות במרובע הוא 180°,', then: 'אזי המרובע הוא מקבילית.',
    when: 'צריך להוכיח מקבילית, וידועות כל ארבע הזוויות (במספרים).',
    fig: CARD, marks: [val(ang('DAB'), C0_DEG, '°'), val(ang('ABC'), 180 - C0_DEG, '°'), val(ang('BCD'), C0_DEG, '°'), val(ang('CDA'), 180 - C0_DEG, '°')],
    example: { claim: PG('ABCD'), reason: 'pgram-by-adjacent' },
  },
  {
    id: 'pgram-by-angles', short: 'מרובע שבו הזוויות הנגדיות שוות', name: 'משפט הפוך · מקבילית', group: 'theorem', unofficial: true, src: 'I10', converseOf: 'pgram-angles',
    plain: 'שני זוגות של זוויות נגדיות שוות? זו מקבילית.',
    if: 'מרובע שבו כל שתי זוויות נגדיות שוות', then: 'הוא מקבילית.',
    when: 'צריך להוכיח מקבילית, והוכחנו ∢A = ∢C וגם ∢B = ∢D.',
    fig: CARD, marks: [eq(ang('DAB'), ang('BCD')), eq(ang('ABC'), ang('CDA'))], example: { claim: PG('ABCD'), reason: 'pgram-by-angles' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the sides and the angles ───────────────────────────────── */
const E1 = (() => { const P = pg(10, 5.4, 56), E = [3.6, 0]; return { ...P, E, F: opp(mid2(P.A, P.C), E) }; })();
const E1_FIG = figure({ points: E1, draw: ['AEB', 'BC', 'CFD', 'DA', 'DE', 'BF'], tris: ['ADE', 'CBF'] });
const K1 = pg(8, 5, 70);
const K1_FIG = figure({ points: K1, draw: ['ABCDA'], tris: ['DAB', 'ABC'] });
const Q1F = turned(figure({ points: pg(9, 5.2, 58), draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] }), 0);
const Q2P = (() => { const P = pg(9, 5.5, 64), c = mid2(P.A, P.C), E = lerp(P.A, P.D, 0.4); return { ...P, E, F: opp(c, E) }; })();
const Q2F = turned(figure({ points: Q2P, draw: ['AED', 'DC', 'CFB', 'BA', 'BE', 'DF'], tris: ['ABE', 'CDF'] }), 180);
const A1P = (() => { const P = pg(8.5, 6, 52), c = mid2(P.A, P.C), E = lerp(P.B, P.C, 0.25); return { ...P, E, F: opp(c, E) }; })();
const A1F = turned(figure({ points: A1P, draw: ['AB', 'BEC', 'CD', 'DFA', 'AE', 'CF'], tris: ['ABE', 'CDF'] }), 90);
// לבד 2: the diagonal BD lies flat; the heights from A and C fall on it (∢ABD = 40°, AB = 7, BD = 16)
const A2P = (() => { const c = Math.cos(40 * RAD) * 7, h = Math.sin(40 * RAD) * 7; return { B: [0, 0], D: [16, 0], A: [c, -h], C: [16 - c, h], E: [c, 0], F: [16 - c, 0] }; })();
const A2F = figure({ points: A2P, draw: ['AB', 'BC', 'CD', 'DA', 'BEFD', 'AE', 'CF'], tris: ['ABE', 'CDF'] });
// לבד 3 (calc): △ABD with ∢ABD = 47°, ∢ADB = 58° on AB = 8 (law of sines), C = B + D. ∢A = 75°: far from 90°, so the
// parallelogram never looks like a rectangle (it was 95° with ∢ADB = 38°: angles audit 2026-12-11)
const A3P = (() => { const AD = (8 * Math.sin(47 * RAD)) / Math.sin(58 * RAD), D = [AD * Math.cos(75 * RAD), AD * Math.sin(75 * RAD)]; return { A: [0, 0], B: [8, 0], C: [8 + D[0], D[1]], D }; })();
const A3F = figure({ points: A3P, draw: ['ABCDA', 'BD'], tris: ['ABD', 'CDB'] });
const L1 = {
  id: 'props', n: 1, name: 'תכונות המקבילית: צלעות וזוויות', theorem: 'pgram-sides', introduces: ['pgram', 'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-adjacent'],
  example: {
    whyRow: 1, whyChoices: ['pgram-angles', 'alternate'],
    problem: {
      id: 'g-ex', dir: 'use', theorem: 'pgram-angles', fig: E1_FIG, given: `${PGT('ABCD')}. E על AB ו־F על DC, כך ש־AE = CF.`,
      facts: [...PGF('ABCD'), on('E', 'AB'), on('F', 'DC'), eq('AE', 'CF')], goal: eq('DE', 'BF'),
      plan: 'משתמשים במקבילית: צלעות נגדיות שוות, זוויות נגדיות שוות ← צ.ז.צ ← DE = BF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADE', 'CBF'), rows: [
          { claim: eq('AD', 'CB'), reason: 'pgram-sides', why: 'ABCD מקבילית: AD ו־CB צלעות נגדיות, ולכן הן שוות.' },
          { claim: eq(ang('DAE'), ang('BCF')), reason: 'pgram-angles', look: ['∢DAE', '∢BCF'],
            why: '∢DAE היא ∢A של המקבילית (E על AB), ו־∢BCF היא ∢C (F על DC). זוויות נגדיות במקבילית שוות.' },
          { claim: eq('AE', 'CF'), reason: 'given' },
          { claim: cong('ADE', 'CBF'), reason: 'sas', why: 'שתי צלעות (AD, AE) והזווית שביניהן (∢A) — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('DE', 'BF'), rows: [
          { claim: eq('DE', 'BF'), reason: 'cp-sides', why: 'DE ו־BF נמצאות מול הזוויות השוות ∢A ו־∢C: צלעות מתאימות.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'g-p1', kind: 'which', q: 'ABCD מקבילית. מה בטוח נכון?', fig: K1_FIG, marks: [par('AB', 'DC'), par('AD', 'BC')],
      choices: ['AB = DC ו־∢A = ∢C', 'AB = BC ו־∢A = ∢B', 'AB = DC ו־∢A = ∢B'], answer: 0,
      why: 'במקבילית שוות הצלעות **הנגדיות** והזוויות **הנגדיות**. ∢A ו־∢B סמוכות: סכומן 180°.' },
    { id: 'g-p2', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD מקבילית … הוכיחו AE = CF". מה עושים?',
      choices: ['משתמשים בצורה: היא כתובה בנתון', 'מוכיחים את הצורה: היא מה שצריך להוכיח'], answer: 0,
      why: 'המקבילית כתובה בנתון: משתמשים בתכונות שלה — צלעות נגדיות, זוויות נגדיות, מקבילים.' },
  ],
  calc: [
    { kind: 'num', id: 'g-k1', fig: K1_FIG, given: `${PGT('ABCD')}. ∢DAB = 70°.`,
      facts: [...PGF('ABCD'), val(ang('DAB'), 70, '°')], marks: [par('AB', 'DC'), par('AD', 'BC'), val(ang('DAB'), 70, '°')],
      ask: 'חשבו את ∢ABC.', of: ang('ABC'), answer: 110, unit: '°',
      look: ['∢DAB', '∢ABC'], lookAsk: '∢A ו־∢B נמצאות ליד אותה צלע AB. מה ידוע על זוויות סמוכות במקבילית?',
      wrong: { 70: 'זו ∢C — הזווית שמול ∢A. ∢B סמוכה ל־∢A.', 20: 'משלימים ל־180°, לא ל־90°.' },
      steps: [
        { text: '∢A ו־∢B זוויות סמוכות במקבילית: ∢A + ∢B = 180°', reason: 'pgram-adjacent' },
        { text: '∢ABC = 180° − 70° = 110°', claim: val(ang('ABC'), 110, '°') },
      ] },
  ],
  complete: [
    { id: 'g-c1', dir: 'use', theorem: 'asa', fig: Q1F, given: `${PGT('ABCD')}. מעבירים את האלכסון AC.`,
      facts: PGF('ABCD'), goal: eq('AB', 'CD'),
      plan: 'כך מוכיחים את המשפט על הצלעות: זוויות מתחלפות ← ז.צ.ז ← AB = CD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'CDA'), rows: [
          { claim: eq(ang('BAC'), ang('DCA')), reason: 'alternate', why: 'AB ∥ DC, והאלכסון AC חותך את שתיהן: ∢BAC ו־∢DCA מתחלפות.' },
          { claim: eq('AC', 'CA'), reason: 'common-side' },
          { claim: eq(ang('BCA'), ang('DAC')), reason: 'alternate', why: 'AD ∥ BC, והאלכסון AC חותך את שתיהן: ∢BCA ו־∢DAC מתחלפות.' },
          { claim: cong('ABC', 'CDA'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AB', 'CD'), rows: [
          { claim: eq('AB', 'CD'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'g-c2', dir: 'use', theorem: 'pgram-angles', fig: Q2F, given: `${PGT('ABCD')}. E על AD ו־F על BC, כך ש־∢ABE = ∢CDF.`,
      facts: [...PGF('ABCD'), on('E', 'AD'), on('F', 'BC'), eq(ang('ABE'), ang('CDF'))], goal: eq('AE', 'CF'),
      plan: 'צלעות נגדיות + זוויות נגדיות ← ז.צ.ז ← AE = CF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'CDF'), rows: [
          { claim: eq(ang('ABE'), ang('CDF')), reason: 'given' },
          { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
          { claim: eq(ang('BAE'), ang('DCF')), reason: 'pgram-angles' },
          { claim: cong('ABE', 'CDF'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'CF'), rows: [
          { claim: eq('AE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'g-a1', dir: 'use', theorem: 'pgram-angles', fig: A1F, given: `${PGT('ABCD')}. E על BC ו־F על AD, כך ש־BE = DF.`,
      facts: [...PGF('ABCD'), on('E', 'BC'), on('F', 'AD'), eq('BE', 'DF')], goal: eq('AE', 'CF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'CDF'), rows: [
          { claim: eq('AB', 'CD'), reason: 'pgram-sides', ask: 'אילו צלעות של המקבילית נמצאות בשני המשולשים?' },
          { claim: eq(ang('ABE'), ang('CDF')), reason: 'pgram-angles', ask: '∢B ו־∢D של המקבילית — מה ידוע עליהן?' },
          { claim: eq('BE', 'DF'), reason: 'given' },
          { claim: cong('ABE', 'CDF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'CF'), rows: [
          { claim: eq('AE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'g-a2', dir: 'use', theorem: 'pgram-sides', fig: A2F, given: `${PGT('ABCD')}. AE ⊥ BD ו־CF ⊥ BD (E, F על BD).`,
      facts: [...PGF('ABCD'), on('E', 'BD'), on('F', 'BD'), perp('AE', 'BD'), perp('CF', 'BD')], goal: eq('AE', 'CF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'CDF'), rows: [
          { claim: eq(ang('AEB'), ang('CFD'), 90), reason: 'perp-def', why: 'AE ⊥ BD ו־CF ⊥ BD: הזוויות ב־E וב־F ישרות.' },
          { claim: eq(ang('ABE'), ang('CDF')), reason: 'alternate', why: 'AB ∥ DC, ו־BD חותך את שתיהן: ∢ABD ו־∢CDB מתחלפות.' },
          { claim: eq(ang('BAE'), ang('DCF')), reason: 'angle-sum', why: 'בשני המשולשים יש כבר שתי זוויות שוות, ולכן גם הזווית השלישית שווה (סכום הזוויות 180°).',
            ask: 'בשני המשולשים כבר יש שתי זוויות שוות. מה עם הזווית השלישית?' },
          { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
          { claim: cong('ABE', 'CDF'), reason: 'asa', why: 'שתי זוויות (ב־A וב־B) והצלע AB שביניהן — ז.צ.ז.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'CF'), rows: [
          { claim: eq('AE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
    { kind: 'num', id: 'g-a3', fig: A3F, given: `${PGT('ABCD')}. ∢ADB = 58° ו־∢ABD = 47°.`,
      facts: [...PGF('ABCD'), val(ang('ADB'), 58, '°'), val(ang('ABD'), 47, '°')], marks: [par('AB', 'DC'), val(ang('ADB'), 58, '°'), val(ang('ABD'), 47, '°')],
      ask: 'חשבו את ∢BDC.', of: ang('BDC'), answer: 47, unit: '°',
      look: ['∢ABD', '∢BDC', 'AB', 'DC'], lookAsk: 'AB ∥ DC, והאלכסון BD חותך את שתיהן. איזו זווית "בצורת Z" שווה ל־∢BDC?',
      wrong: { 58: 'זו ∢ADB. ∢BDC נמצאת בצד השני של האלכסון — בין BD ל־DC.', 75: 'זו ∢A, הזווית השלישית במשולש ABD. מחפשים זווית בקודקוד D.' },
      steps: [
        { text: 'AB ∥ DC (ABCD מקבילית)', claim: par('AB', 'DC'), reason: 'pgram-def' },
        { text: '∢BDC = ∢ABD (זוויות מתחלפות בין מקבילים)', claim: eq(ang('BDC'), ang('ABD')), reason: 'alternate' },
        { text: '∢BDC = 47°', claim: val(ang('BDC'), 47, '°') },
      ] },
  ],
};

/* ── lesson 2: the diagonals ──────────────────────────────────────────── */
const D2 = (() => { const P = pg(9, 5.8, 59), O = mid2(P.A, P.C), E = [4, 0]; return { ...P, O, E, F: opp(O, E) }; })();
const D2_FIG = figure({ points: D2, draw: ['AEB', 'BC', 'CFD', 'DA', 'AOC', 'BOD', 'EOF'], tris: ['AOE', 'COF'] });
const D2O = (P) => ({ ...P, O: mid2(P.A, P.C) });
const K2 = D2O(pg(9, 5, 64));
const K2_FIG = figure({ points: K2, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'], scale: 14 / len(K2.B, K2.D) });
const K2N = figure({ points: K2, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const DQ1 = turned(figure({ points: D2O(pg(10, 5, 55)), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] }), 0);
const DQ2 = (() => { const P = D2O(pg(10, 5.6, 62)), E = lerp(P.O, P.A, 0.5), F = lerp(P.O, P.C, 0.5); return turned(figure({ points: { ...P, E, F }, draw: ['ABCDA', 'AEOFC', 'BOD', 'BE', 'DF'], tris: ['BOE', 'DOF'] }), 180); })();
const DA1 = (() => { const P = { ...pg(9.5, 5.4, 66, 'KLMN') }, O = mid2(P.K, P.M), E = lerp(P.K, P.L, 0.3); return turned(figure({ points: { ...P, O, P: E, R: opp(O, E) }, draw: ['KPL', 'LM', 'MRN', 'NK', 'KOM', 'LON', 'PO', 'OR'], tris: ['KOP', 'MOR'] }), 180); })();   // wide (check 3 P5): not turned by 90°
const DA2 = (() => { const P = pg(9, 6, 57, 'PQRS'), O = mid2(P.P, P.R), K = lerp(O, P.P, 0.45), L = lerp(O, P.R, 0.45); return turned(figure({ points: { ...P, O, K, L }, draw: ['PQRSP', 'PKOLR', 'QOS', 'QK', 'SL'], tris: ['QOK', 'SOL'] }), -35, true); })();
const DA3P = D2O(pg(10, 5.2, 50));
const DA3 = figure({ points: DA3P, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'], scale: 18 / len(DA3P.A, DA3P.C) });
const L2 = {
  id: 'diags', n: 2, name: 'האלכסונים במקבילית', theorem: 'pgram-diags', introduces: ['pgram-diags'],
  example: {
    whyRow: 1, whyChoices: ['pgram-diags', 'midpoint'],
    problem: {
      id: 'o-ex', dir: 'use', theorem: 'pgram-diags', fig: D2_FIG,
      given: `${PGT('ABCD')}. האלכסונים נחתכים בנקודה O. ישר שעובר דרך O חותך את AB ב־E ואת DC ב־F.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), on('O', 'EF'), on('E', 'AB'), on('F', 'DC')], goal: eq('OE', 'OF'),
      plan: 'האלכסונים חוצים זה את זה + מתחלפות + קדקודיות ← ז.צ.ז ← OE = OF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOE', 'COF'), rows: [
          { claim: eq(ang('EAO'), ang('FCO')), reason: 'alternate', why: 'AB ∥ DC, והאלכסון AC חותך את שתיהן: ∢EAO ו־∢FCO מתחלפות.' },
          { claim: eq('AO', 'OC'), reason: 'pgram-diags', look: ['AO', 'OC'], why: 'ABCD מקבילית: האלכסונים חוצים זה את זה, ולכן O אמצע AC.' },
          { claim: eq(ang('AOE'), ang('COF')), reason: 'vertical' },
          { claim: cong('AOE', 'COF'), reason: 'asa', why: 'שתי זוויות (ב־A וב־O) והצלע AO שביניהן — ז.צ.ז.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('OE', 'OF'), rows: [
          { claim: eq('OE', 'OF'), reason: 'cp-sides' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'o-p1', kind: 'follows', q: 'ABCD מקבילית, והאלכסונים נחתכים ב־O. מה נכון?', fig: K2N, marks: [par('AB', 'DC'), par('AD', 'BC')],
      choices: ['AO = OC ו־BO = OD', 'AC = BD', 'AO = BO'], answer: 0,
      why: 'האלכסונים חוצים זה את זה: O אמצע של שניהם. אבל הם לא שווים זה לזה (רק במלבן).' },
    { id: 'o-p2', kind: 'enough', title: 'נכון או לא?', q: 'ABCD מקבילית. האם בטוח AC ⊥ BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'האלכסונים חוצים זה את זה, אבל לא בהכרח מאונכים (רק במעוין).',
      counter: { fig: K2N, marks: [mid('O', 'AC'), mid('O', 'BD')], note: 'O אמצע של שני האלכסונים, אבל הזווית ביניהם לא ישרה.' } },
  ],
  calc: [
    { kind: 'num', id: 'o-k1', fig: K2_FIG, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O, ו־BD = 14.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), val(seg('BD'), 14)], marks: [par('AB', 'DC'), par('AD', 'BC')],
      ask: 'חשבו את OD.', of: seg('OD'), answer: 7, unit: '',
      look: ['BO', 'OD'], lookAsk: 'O היא נקודת החיתוך של האלכסונים. מה עושה האלכסון AC לאלכסון BD?',
      wrong: { 14: 'זה כל האלכסון BD. OD הוא רק חלק ממנו.', 28: 'O חוצה את BD: OD הוא חצי, לא פי 2.' },
      steps: [
        { text: 'ABCD מקבילית: האלכסונים חוצים זה את זה, BO = OD', claim: eq('BO', 'OD'), reason: 'pgram-diags' },
        { text: 'OD הוא חצי מ־BD: OD = 7', claim: val(seg('OD'), 7) },
      ] },
  ],
  complete: [
    { id: 'o-c1', dir: 'use', theorem: 'asa', fig: DQ1, given: `${PGT('ABCD')}. האלכסונים נחתכים בנקודה O.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD')], goal: eq('AO', 'OC'),
      plan: 'כך מוכיחים את המשפט: מתחלפות + צלעות נגדיות ← ז.צ.ז ← AO = OC',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOB', 'COD'), rows: [
          { claim: eq(ang('OAB'), ang('OCD')), reason: 'alternate' },
          { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
          { claim: eq(ang('OBA'), ang('ODC')), reason: 'alternate' },
          { claim: cong('AOB', 'COD'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AO', 'OC'), rows: [
          { claim: eq('AO', 'OC'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'o-c2', dir: 'use', theorem: 'pgram-diags', fig: DQ2, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. E על OA ו־F על OC, כך ש־OE = OF.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OA'), on('F', 'OC'), eq('OE', 'OF')], goal: eq('BE', 'DF'),
      plan: 'האלכסונים חוצים זה את זה + קדקודיות ← צ.ז.צ ← BE = DF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BOE', 'DOF'), rows: [
          { claim: eq('BO', 'OD'), reason: 'pgram-diags' },
          { claim: eq(ang('BOE'), ang('DOF')), reason: 'vertical' },
          { claim: eq('OE', 'OF'), reason: 'given' },
          { claim: cong('BOE', 'DOF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('BE', 'DF'), rows: [
          { claim: eq('BE', 'DF'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'o-a1', dir: 'use', theorem: 'pgram-diags', fig: DA1, given: `${PGT('KLMN')}. האלכסונים נחתכים ב־O. P על KL ו־R על MN, כך ש־KP = MR.`,
      facts: [...PGF('KLMN'), on('O', 'KM'), on('O', 'LN'), on('P', 'KL'), on('R', 'MN'), eq('KP', 'MR')], goal: eq('OP', 'OR'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('KOP', 'MOR'), rows: [
          { claim: eq('KO', 'OM'), reason: 'pgram-diags', ask: 'O היא מפגש האלכסונים של המקבילית. מה ידוע על KO ו־OM?' },
          { claim: eq(ang('OKP'), ang('OMR')), reason: 'alternate', why: 'KL ∥ NM, והאלכסון KM חותך את שתיהן: ∢OKP ו־∢OMR מתחלפות.' },
          { claim: eq('KP', 'MR'), reason: 'given' },
          { claim: cong('KOP', 'MOR'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('OP', 'OR'), rows: [
          { claim: eq('OP', 'OR'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'o-a2', dir: 'use', theorem: 'pgram-diags', fig: DA2, given: `${PGT('PQRS')}. האלכסונים נחתכים ב־O. K על OP ו־L על OR, כך ש־OK = OL.`,
      facts: [...PGF('PQRS'), on('O', 'PR'), on('O', 'QS'), on('K', 'OP'), on('L', 'OR'), eq('OK', 'OL')], goal: eq('QK', 'SL'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('QOK', 'SOL'), rows: [
          { claim: eq('QO', 'OS'), reason: 'pgram-diags' },
          { claim: eq(ang('QOK'), ang('SOL')), reason: 'vertical' },
          { claim: eq('OK', 'OL'), reason: 'given' },
          { claim: cong('QOK', 'SOL'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('QK', 'SL'), rows: [
          { claim: eq('QK', 'SL'), reason: 'cp-sides' },
        ] },
      ] },
    { kind: 'num', id: 'o-a3', fig: DA3, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O, ו־AC = 18.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), val(seg('AC'), 18)], marks: [par('AB', 'DC'), par('AD', 'BC')],
      ask: 'חשבו את OC.', of: seg('OC'), answer: 9, unit: '',
      wrong: { 18: 'זה כל האלכסון AC. OC הוא רק חלק ממנו.', 36: 'O חוצה את AC: OC הוא חצי.' },
      steps: [
        { text: 'ABCD מקבילית: האלכסונים חוצים זה את זה, AO = OC', claim: eq('AO', 'OC'), reason: 'pgram-diags' },
        { text: 'OC הוא חצי מ־AC: OC = 9', claim: val(seg('OC'), 9) },
      ] },
  ],
};

/* ── lesson 3: how to prove a parallelogram — by its sides ────────────── */
const S3 = pg(9, 5.4, 63);
const S3_FIG = figure({ points: S3, draw: ['ABCDA'], tris: [] });
const ISO_T = figure({ points: { A: [0, 0], B: [10, 0], C: [7.4, 4], D: [2.6, 4] }, draw: ['ABCDA'] });
const KITE_C = figure({ points: { A: [0, 0], B: [3, 3.5], C: [10, 0], D: [3, -3.5] }, draw: ['ABCDA'] });
const SQ1 = turned(figure({ points: pg(9.5, 5.2, 57), draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] }), 180);
const SQ2 = (() => { const P = pg(11, 5, 62), E = lerp(P.A, P.C, 0.22), F = lerp(P.A, P.C, 0.78); return figure({ points: { ...P, E, F }, draw: ['ABCDA', 'AEFC', 'BE', 'ED', 'DF', 'FB'], tris: ['ABE', 'CDF', 'ADE', 'CBF'] }); })();
const SA1 = turned(figure({ points: pg(9, 5.6, 61, 'KLMN'), draw: ['KLMNK', 'KM'], tris: ['KLM', 'MNK'], angles: ['LKM', 'NMK'] }), 90);
const SA2 = turned(figure({ points: pg(10, 5, 66), draw: ['ABCDA', 'AC'], tris: ['ADC', 'CBA'] }), -30, true);
const SA3 = figure({ points: pg(7, 4, 64), draw: ['ABCDA'], tris: [] });
const L3 = {
  id: 'by-sides', n: 3, name: 'איך מוכיחים שמרובע הוא מקבילית: צלעות', theorem: 'pgram-by-pair', introduces: ['pgram-by-sides', 'pgram-by-pair'],
  intro: [
    { title: 'מה מספיק?', fig: S3_FIG, marks: [par('AB', 'DC'), eq('AB', 'DC')],
      text: 'כדי להוכיח שמרובע הוא מקבילית **לא צריך** להוכיח את כל התכונות. מספיק אחד מאלה:\n• שני זוגות של צלעות נגדיות מקבילות (ההגדרה)\n• שני זוגות של צלעות נגדיות **שוות**\n• זוג אחד של צלעות נגדיות שהן **שוות וגם מקבילות**\nבשיעור הבא: האלכסונים והזוויות.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['pgram-by-pair', 'pgram-by-sides'],
    problem: {
      id: 's-ex', dir: 'prove', theorem: 'pgram-by-pair', fig: S3_FIG, given: 'ABCD מרובע. AB ∥ DC ו־AB = DC.',
      facts: [par('AB', 'DC'), eq('AB', 'DC')], goal: PG('ABCD'),
      plan: 'זוג אחד של צלעות נגדיות — שוות ומקבילות ← מקבילית',
      rows: [
        { claim: par('AB', 'DC'), reason: 'given', why: 'כתוב בנתון.', claimChips: [par('AB', 'DC'), par('AD', 'BC'), eq('AD', 'BC')] },
        { claim: eq('AB', 'DC'), reason: 'given', why: 'כתוב בנתון — על אותו זוג, AB ו־DC.' },
        { claim: PG('ABCD'), reason: 'pgram-by-pair', claimChips: PCH('ABCD'),
          why: 'AB ו־DC הן זוג של צלעות נגדיות, והן גם שוות וגם מקבילות. מרובע שבו שתי צלעות נגדיות שוות ומקבילות הוא מקבילית.' },
      ],
    },
  },
  pick: [
    { id: 's-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB ∥ DC ו־AD = BC. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'המקבילות והשוות הן **זוגות שונים**. כך נראה גם טרפז שווה שוקיים.',
      counter: { fig: ISO_T, marks: [par('AB', 'DC'), eq('AD', 'BC')], note: 'טרפז שווה שוקיים: AB ∥ DC ו־AD = BC, אבל AD לא מקבילה ל־BC.' } },
    { id: 's-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB = DC ו־AD = BC. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'שני זוגות של צלעות נגדיות שוות — מרובע כזה הוא מקבילית.' },
    { id: 's-p3', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB = AD ו־CB = CD. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'אלה צלעות **סמוכות** שוות, לא נגדיות. זה דלתון.',
      counter: { fig: KITE_C, marks: [eq('AB', 'AD'), eq('CB', 'CD')], note: 'AB = AD ו־CB = CD: זה דלתון, לא מקבילית.' } },
  ],
  complete: [
    { id: 's-c1', dir: 'prove', theorem: 'pgram-by-sides', fig: SQ1, given: 'ABCD מרובע. AB = DC ו־∢BAC = ∢DCA.',
      facts: [eq('AB', 'DC'), eq(ang('BAC'), ang('DCA'))], goal: PG('ABCD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← BC = DA ← שני זוגות של צלעות נגדיות שוות ← מקבילית',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'CDA'), rows: [
          { claim: eq('AB', 'DC'), reason: 'given' },
          { claim: eq(ang('BAC'), ang('DCA')), reason: 'given' },
          { claim: eq('AC', 'CA'), reason: 'common-side' },
          { claim: cong('ABC', 'CDA'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מקבילית', goal: PG('ABCD'), rows: [
          { claim: eq('BC', 'DA'), reason: 'cp-sides' },
          { claim: PG('ABCD'), reason: 'pgram-by-sides', claimChips: PCH('ABCD'), why: 'AB = DC (נתון) ו־BC = DA: שני זוגות של צלעות נגדיות שוות — מקבילית.' },
        ] },
      ] },
    { id: 's-c2', dir: 'prove', theorem: 'pgram-by-sides', fig: SQ2, given: `${PGT('ABCD')}. E ו־F על האלכסון AC, כך ש־AE = CF.`,
      facts: [...PGF('ABCD'), on('E', 'AC'), on('F', 'AC'), eq('AE', 'CF')], goal: PG('EBFD'),
      plan: 'שלב א: △ABE ≅ △CDF ← BE = DF · שלב ב: △ADE ≅ △CBF ← DE = BF · שני זוגות נגדיים שווים ← EBFD מקבילית',
      stages: [
        { title: 'שלב א: BE = DF', goal: eq('BE', 'DF'), rows: [
          { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
          { claim: eq(ang('BAE'), ang('DCF')), reason: 'alternate' },
          { claim: eq('AE', 'CF'), reason: 'given' },
          { claim: cong('ABE', 'CDF'), reason: 'sas' },
          { claim: eq('BE', 'DF'), reason: 'cp-sides' },
        ] },
        { title: 'שלב ב: DE = BF ← מקבילית', goal: PG('EBFD'), rows: [
          { claim: eq('AD', 'CB'), reason: 'pgram-sides' },
          { claim: eq(ang('DAE'), ang('BCF')), reason: 'alternate' },
          { claim: cong('ADE', 'CBF'), reason: 'sas' },
          { claim: eq('DE', 'BF'), reason: 'cp-sides' },
          { claim: PG('EBFD'), reason: 'pgram-by-sides', claimChips: PCH('EBFD'), why: 'במרובע EBFD: BE = DF ו־DE = BF — שני זוגות של צלעות נגדיות שוות. מקבילית.' },
        ] },
      ] },
  ],
  alone: [
    // another full proof (check 3 M1c): KL = MN, ∢LKM = ∢NMK, KM common → △KLM ≅ △MNK (צ.ז.צ) → LM = NK → by the sides
    { id: 's-a1', dir: 'prove', theorem: 'pgram-by-pair', alsoPlans: ['pgram-by-sides'], fig: SA1, given: 'KLMN מרובע. KL = MN ו־∢LKM = ∢NMK.',
      facts: [eq('KL', 'MN'), eq(ang('LKM'), ang('NMK'))], goal: PG('KLMN'),
      rows: [
        { claim: eq(ang('LKM'), ang('NMK')), reason: 'given' },
        { claim: par('KL', 'MN'), reason: 'par-by-alternate', claimChips: [par('KL', 'MN'), par('KN', 'LM'), eq('KN', 'LM')],
          why: 'האלכסון KM חותך את KL ואת MN, ו־∢LKM = ∢NMK מתחלפות — ולכן KL ∥ MN.', ask: '∢LKM ו־∢NMK — איזה זוג זוויות הן, ומה זה אומר על KL ו־MN?' },
        { claim: eq('KL', 'MN'), reason: 'given' },
        { claim: PG('KLMN'), reason: 'pgram-by-pair', claimChips: PCH('KLMN'), why: 'KL ו־MN שוות וגם מקבילות — מקבילית.' },
      ] },
    { id: 's-a2', dir: 'prove', theorem: 'pgram-by-sides', fig: SA2, given: 'ABCD מרובע. AD = CB ו־∢DAC = ∢BCA.',
      facts: [eq('AD', 'CB'), eq(ang('DAC'), ang('BCA'))], goal: PG('ABCD'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADC', 'CBA'), rows: [
          { claim: eq('AD', 'CB'), reason: 'given' },
          { claim: eq(ang('DAC'), ang('BCA')), reason: 'given' },
          { claim: eq('AC', 'CA'), reason: 'common-side' },
          { claim: cong('ADC', 'CBA'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מקבילית', goal: PG('ABCD'), rows: [
          { claim: eq('DC', 'BA'), reason: 'cp-sides' },
          { claim: PG('ABCD'), reason: 'pgram-by-sides', claimChips: PCH('ABCD'), why: 'AD = CB (נתון) ו־DC = BA: שני זוגות של צלעות נגדיות שוות — מקבילית.' },
        ] },
      ] },
    { kind: 'num', id: 's-a3', fig: SA3, given: 'ABCD מרובע. AB = DC = 7, AD = BC = 4 ו־∢DAB = 64°.',
      facts: [eq('AB', 'DC'), eq('AD', 'BC'), val(seg('AB'), 7), val(seg('DC'), 7), val(seg('AD'), 4), val(seg('BC'), 4), val(ang('DAB'), 64, '°')],
      marks: [eq('AB', 'DC'), eq('AD', 'BC'), val(seg('AB'), 7), val(seg('DC'), 7), val(seg('AD'), 4), val(seg('BC'), 4), val(ang('DAB'), 64, '°')],
      ask: 'חשבו את ∢BCD.', of: ang('BCD'), answer: 64, unit: '°',
      look: ['AB', 'DC', 'AD', 'BC'], lookAsk: 'קודם: איזו צורה זו? (הסתכלו על הצלעות הנגדיות.) ואז: מה ידוע על ∢A ו־∢C בצורה הזו?',
      wrong: { 116: 'זו זווית סמוכה ל־∢A (∢B או ∢D). ∢C נמצאת מול ∢A.' },
      steps: [
        { text: 'AB = DC ו־AD = BC: שני זוגות של צלעות נגדיות שוות ← ABCD מקבילית', claim: PG('ABCD'), reason: 'pgram-by-sides' },
        { text: '∢BCD = ∢DAB (זוויות נגדיות במקבילית)', claim: eq(ang('BCD'), ang('DAB')), reason: 'pgram-angles' },
        { text: '∢BCD = 64°', claim: val(ang('BCD'), 64, '°') },
      ] },
  ],
};

/* ── lesson 4: how to prove a parallelogram — diagonals and angles ───── */
const V4 = (() => { const P = D2O(pg(10, 5.6, 60)), E = lerp(P.O, P.A, 0.45), F = lerp(P.O, P.C, 0.45); return { ...P, E, F }; })();
const V4_FIG = figure({ points: V4, draw: ['ABCDA', 'AEOFC', 'BOD', 'BE', 'ED', 'DF', 'FB'], tris: ['BOE', 'DOF'] });
const VQ1 = turned(figure({ points: D2O(pg(9.5, 5.4, 64)), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] }), 90);
const VQ2 = (() => { const P = pg(9, 5.5, 70), E = [P.C[0] + 3, P.C[1]]; return figure({ points: { ...P, E }, draw: ['AB', 'BC', 'DCE', 'DA'], angles: ['DAB', 'ABC', 'BCD', 'CDA', 'BCE'] }); })();
const VA1 = turned(figure({ points: D2O(pg(10, 5, 48)), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOD', 'COB'] }), 180, true);
const VA2 = (() => { const P = D2O(pg(10, 5.8, 55)), E = lerp(P.O, P.B, 0.5), F = lerp(P.O, P.D, 0.5); return turned(figure({ points: { ...P, E, F }, draw: ['ABCDA', 'AOC', 'BEOFD', 'AE', 'EC', 'CF', 'FA'], tris: ['AOE', 'COF'] }), 30); })();
const VA3 = turned(figure({ points: (() => { const P = pg(9, 6, 52, 'KLMN'); return { ...P, O: mid2(P.K, P.M) }; })(), draw: ['KLMNK', 'KOM', 'LON'], tris: ['KOL', 'MON'] }), -60);
/** A kite with axis BD (A and C mirror each other): ∢A = ∢C, but it is no parallelogram. */
const KITE_BD = figure({ points: { A: [3, 3.5], B: [10, 0], C: [3, -3.5], D: [0, 0] }, draw: ['ABCDA', 'BD'], tris: ['ABD', 'CBD'] });
const KITE_A = figure({ points: { A: [0, 0], B: [3, 3.5], C: [10, 0], D: [3, -3.5] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });
const L4 = {
  id: 'by-diags', n: 4, name: 'איך מוכיחים: אלכסונים וזוויות', theorem: 'pgram-by-diags', introduces: ['pgram-by-diags', 'pgram-by-adjacent', 'pgram-by-angles'],
  example: {
    whyRow: 2, whyChoices: ['pgram-by-diags', 'pgram-by-sides'],
    problem: {
      id: 'v-ex', dir: 'prove', theorem: 'pgram-by-diags', fig: V4_FIG, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. E על OA ו־F על OC, כך ש־OE = OF.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OA'), on('F', 'OC'), eq('OE', 'OF')], goal: PG('EBFD'),
      plan: 'האלכסונים של EBFD הם EF ו־BD: O חוצה את שניהם ← מקבילית',
      rows: [
        { claim: eq('BO', 'OD'), reason: 'pgram-diags', why: 'ABCD מקבילית: האלכסונים שלה חוצים זה את זה, ולכן BO = OD.' },
        { claim: eq('OE', 'OF'), reason: 'given', why: 'כתוב בנתון.' },
        { claim: PG('EBFD'), reason: 'pgram-by-diags', claimChips: PCH('EBFD'),
          why: 'במרובע EBFD האלכסונים הם EF ו־BD, והם נחתכים ב־O. O אמצע של שניהם — האלכסונים חוצים זה את זה, ולכן EBFD מקבילית.' },
      ],
    },
  },
  pick: [
    { id: 'v-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים שווים: AC = BD. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'צריך שהאלכסונים **יחצו** זה את זה, לא שיהיו שווים. גם בטרפז שווה שוקיים האלכסונים שווים.',
      counter: { fig: figure({ points: { A: [0, 0], B: [10, 0], C: [7.4, 4], D: [2.6, 4] }, draw: ['ABCDA', 'AC', 'BD'] }), marks: [eq('AC', 'BD')], note: 'טרפז שווה שוקיים: AC = BD, אבל הוא לא מקבילית.' } },
    { id: 'v-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: ∢A = ∢C, וזה הכול. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'זוג אחד של זוויות נגדיות שוות לא מספיק. צריך את שני הזוגות: ∢A = ∢C וגם ∢B = ∢D.',
      counter: { fig: KITE_BD, marks: [eq(ang('DAB'), ang('BCD'))], note: 'דלתון: ∢A = ∢C, אבל הוא לא מקבילית.' } },
    { id: 'v-p3', kind: 'which', title: 'איזה משפט?', q: 'במרובע ABCD: ∢A = 70°, ∢B = 110°, ∢C = 70°, ∢D = 110°. לפי מה ABCD מקבילית?',
      choices: ['כל שתי זוויות סמוכות — סכומן 180°', 'האלכסונים חוצים זה את זה', 'הצלעות הנגדיות שוות'], answer: 0,
      why: '70° + 110° = 180° בכל זוג של זוויות סמוכות. (גם "זוויות נגדיות שוות" מתאים כאן.)' },
  ],
  complete: [
    { id: 'v-c1', dir: 'prove', theorem: 'pgram-by-diags', fig: VQ1, given: 'ABCD מרובע. האלכסונים נחתכים ב־O. AB ∥ DC ו־O אמצע AC.',
      facts: [on('O', 'AC'), on('O', 'BD'), par('AB', 'DC'), mid('O', 'AC')], goal: PG('ABCD'),
      plan: 'שלב א: חפיפה (ז.צ.ז) ← BO = OD ← O חוצה את שני האלכסונים ← מקבילית',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOB', 'COD'), rows: [
          { claim: eq(ang('OAB'), ang('OCD')), reason: 'alternate' },
          { claim: eq('AO', 'OC'), reason: 'midpoint' },
          { claim: eq(ang('AOB'), ang('COD')), reason: 'vertical' },
          { claim: cong('AOB', 'COD'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מקבילית', goal: PG('ABCD'), rows: [
          { claim: eq('BO', 'OD'), reason: 'cp-sides' },
          { claim: PG('ABCD'), reason: 'pgram-by-diags', claimChips: PCH('ABCD'), why: 'AO = OC ו־BO = OD: האלכסונים חוצים זה את זה — מקבילית.' },
        ] },
      ] },
    { id: 'v-c2', dir: 'prove', theorem: 'pgram-by-adjacent', fig: VQ2, given: 'ABCD מרובע. ממשיכים את DC מעבר ל־C עד E. ∢DAB = 70°, ∢ABC = 110°, ∢CDA = 110° ו־∢BCE = 110°.',
      facts: [on('C', 'DE'), val(ang('DAB'), 70, '°'), val(ang('ABC'), 110, '°'), val(ang('CDA'), 110, '°'), val(ang('BCE'), 110, '°')], goal: PG('ABCD'),
      plan: '∢BCD (צמודה) ← כל שתי זוויות סמוכות — סכומן 180° ← מקבילית',
      rows: [
        { claim: val(ang('BCD'), 70, '°'), reason: 'adjacent', why: '∢BCD צמודה ל־∢BCE: 180° − 110° = 70°.', claimChips: [val(ang('BCD'), 70, '°'), val(ang('BCD'), 110, '°'), val(ang('DAB'), 110, '°')] },
        { claim: PG('ABCD'), reason: 'pgram-by-adjacent', claimChips: PCH('ABCD'), reasonChips: ['pgram-by-adjacent', 'pgram-adjacent', 'pgram-by-sides'],
          why: '70° + 110° = 180° בכל זוג של זוויות סמוכות (∢A+∢B, ∢B+∢C, ∢C+∢D, ∢D+∢A) — מקבילית.' },
      ] },
  ],
  alone: [
    { id: 'v-a1', dir: 'prove', theorem: 'pgram-by-diags', fig: VA1, given: 'ABCD מרובע. האלכסונים נחתכים ב־O. AD ∥ BC ו־AO = OC.',
      facts: [on('O', 'AC'), on('O', 'BD'), par('AD', 'BC'), eq('AO', 'OC')], goal: PG('ABCD'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOD', 'COB'), rows: [
          { claim: eq(ang('OAD'), ang('OCB')), reason: 'alternate' },
          { claim: eq('AO', 'OC'), reason: 'given' },
          { claim: eq(ang('AOD'), ang('COB')), reason: 'vertical' },
          { claim: cong('AOD', 'COB'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מקבילית', goal: PG('ABCD'), rows: [
          { claim: eq('DO', 'OB'), reason: 'cp-sides' },
          { claim: PG('ABCD'), reason: 'pgram-by-diags', claimChips: PCH('ABCD') },
        ] },
      ] },
    { id: 'v-a2', dir: 'prove', theorem: 'pgram-by-diags', fig: VA2, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. E על OB ו־F על OD, כך ש־OE = OF.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OB'), on('F', 'OD'), eq('OE', 'OF')], goal: PG('AECF'),
      rows: [
        { claim: eq('AO', 'OC'), reason: 'pgram-diags', ask: 'ABCD מקבילית. מה עושים האלכסונים שלה זה לזה?' },
        { claim: eq('OE', 'OF'), reason: 'given' },
        { claim: PG('AECF'), reason: 'pgram-by-diags', claimChips: PCH('AECF'), why: 'במרובע AECF האלכסונים AC ו־EF נחתכים ב־O, ו־O אמצע של שניהם — מקבילית.' },
      ] },
    { id: 'v-a3', dir: 'prove', theorem: 'pgram-by-diags', fig: VA3, given: 'KLMN מרובע. האלכסונים KM ו־LN נחתכים בנקודה O, ו־O אמצע של שניהם.',
      facts: [mid('O', 'KM'), mid('O', 'LN')], goal: eq('KL', 'MN'),
      rows: [
        { claim: PG('KLMN'), reason: 'pgram-by-diags', claimChips: PCH('KLMN'), why: 'O אמצע KM וגם אמצע LN: האלכסונים חוצים זה את זה — מקבילית.',
          ask: 'מה כתוב בנתון על האלכסונים? מה זה אומר על המרובע?' },
        { claim: eq('KL', 'MN'), reason: 'pgram-sides', why: 'KLMN מקבילית: KL ו־MN צלעות נגדיות, ולכן שוות.' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
const XP = (() => { const P = pg(10, 6, 110), E = lerp(P.B, P.D, 0.28), F = lerp(P.D, P.B, 0.28); return { ...P, E, F }; })();
const EXAM = {
  id: 'exam', theorem: 'pgram-by-pair',
  fig: figure({ points: XP, draw: ['ABCDA', 'BEFD', 'AE', 'EC', 'CF', 'FA'], tris: ['ABE', 'CDF'], angles: ['AEF', 'CFE', 'AEB', 'CFD'] }),
  given: `${PGT('ABCD')}. E ו־F על האלכסון BD, כך ש־BE = DF.`,
  facts: [...PGF('ABCD'), on('E', 'BD'), on('F', 'BD'), eq('BE', 'DF')],
  goal: PG('AECF'),
  stages: [
    { title: 'סעיף א', dir: 'use', goal: cong('ABE', 'CDF'), rows: [
      { claim: eq('AB', 'CD'), reason: 'pgram-sides' },
      { claim: eq(ang('ABE'), ang('CDF')), reason: 'alternate' },
      { claim: eq('BE', 'DF'), reason: 'given' },
      { claim: cong('ABE', 'CDF'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', dir: 'prove', goal: PG('AECF'), rows: [
      { claim: eq('AE', 'CF'), reason: 'cp-sides' },
      { claim: eq(ang('AEB'), ang('CFD')), reason: 'cp-angles' },
      { claim: eq(ang('AEF'), ang('CFE')), reason: 'adjacent', why: '∢AEF צמודה ל־∢AEB, ו־∢CFE צמודה ל־∢CFD. זוויות שצמודות לזוויות שוות — שוות.' },
      { claim: par('AE', 'CF'), reason: 'par-by-alternate', claimChips: [par('AE', 'CF'), par('AF', 'CE'), eq('AF', 'CE')],
        why: 'EF חותך את AE ואת CF, ו־∢AEF = ∢CFE מתחלפות — ולכן AE ∥ CF.' },
      { claim: PG('AECF'), reason: 'pgram-by-pair', claimChips: PCH('AECF'), why: 'AE ו־CF שוות וגם מקבילות — מקבילית.' },
    ] },
  ],
};
const MP = (() => { const P = D2O(pg(10.5, 6.4, 63)), E = lerp(P.A, P.D, 0.42); return { ...P, E, F: opp(P.O, E) }; })();
const MASTER = {
  id: 'master', theorem: 'pgram-by-diags',
  fig: turned(figure({ points: MP, draw: ['AB', 'BFC', 'CD', 'DEA', 'AOC', 'BOD', 'EOF', 'AF', 'CE'], tris: ['AOE', 'COF'] }), 180),
  given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. ישר שעובר דרך O חותך את AD ב־E ואת BC ב־F.`,
  facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), on('O', 'EF'), on('E', 'AD'), on('F', 'BC')],
  goal: PG('AFCE'),
  stages: [
    { title: 'סעיף א', dir: 'use', goal: cong('AOE', 'COF'), rows: [
      { claim: eq(ang('OAE'), ang('OCF')), reason: 'alternate' },
      { claim: eq('AO', 'OC'), reason: 'pgram-diags' },
      { claim: eq(ang('AOE'), ang('COF')), reason: 'vertical' },
      { claim: cong('AOE', 'COF'), reason: 'asa' },
    ] },
    { title: 'סעיף ב', dir: 'prove', goal: PG('AFCE'), rows: [
      { claim: eq('OE', 'OF'), reason: 'cp-sides' },
      { claim: PG('AFCE'), reason: 'pgram-by-diags', claimChips: PCH('AFCE'), why: 'במרובע AFCE האלכסונים AC ו־EF נחתכים ב־O, ו־O אמצע של שניהם — מקבילית.' },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = figure({ points: D2O(pg(9, 5, 62)), draw: ['ABCDA', 'AOC', 'BOD'] });
const ISO_M = figure({ points: { A: [0, 0], B: [10, 0], C: [7.4, 4], D: [2.6, 4] }, draw: ['ABCDA'] });
const MEMORY = [
  // הגדרה
  { id: 'm-gd-1', theorem: 'pgram-def', kind: 'complete', q: 'השלימו: מקבילית היא מרובע שבו יש ___ של צלעות המקבילות זו לזו.', choices: ['שני זוגות', 'זוג יחיד', 'שלושה זוגות'], answer: 0,
    why: 'AB ∥ DC וגם AD ∥ BC. בזוג יחיד — זה טרפז.' },
  { id: 'm-gd-2', theorem: 'pgram-def', kind: 'follows', q: 'ABCD מקבילית. מה נובע ישר מההגדרה?', choices: ['AB ∥ DC ו־AD ∥ BC', 'AC = BD', 'AB = BC'], answer: 0,
    why: 'ההגדרה: שני זוגות של צלעות נגדיות מקבילות.' },
  { id: 'm-gd-3', theorem: 'pgram-def', kind: 'which', q: 'הוכחנו AB ∥ DC וגם AD ∥ BC. לפי מה ABCD מקבילית?', choices: ['הגדרת מקבילית', 'מרובע שבו הצלעות הנגדיות שוות', 'הגדרת טרפז'], answer: 0,
    why: 'שני זוגות מקבילים — בדיוק ההגדרה.' },
  { id: 'm-gd-4', theorem: 'pgram-def', kind: 'enough', q: 'במרובע ABCD: AB ∥ DC. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'זוג אחד מקביל לא מספיק — זה יכול להיות טרפז.',
    counter: { fig: ISO_M, marks: [par('AB', 'DC')], note: 'AB ∥ DC, אבל AD ו־BC לא מקבילות: טרפז.' } },
  // צלעות נגדיות
  { id: 'm-gs-1', theorem: 'pgram-sides', kind: 'which', q: 'ABCD מקבילית. לפי מה AD = BC?', fig: MF, marks: [par('AB', 'DC'), par('AD', 'BC')],
    choices: ['צלעות נגדיות במקבילית שוות', 'האלכסונים במקבילית חוצים זה את זה', 'מרובע שבו הצלעות הנגדיות שוות הוא מקבילית'], answer: 0,
    why: 'המקבילית ידועה, והצלעות הן המסקנה — המשפט (לא ההפוך).' },
  { id: 'm-gs-2', theorem: 'pgram-sides', kind: 'complete', q: 'השלימו: צלעות ___ במקבילית שוות זו לזו.', choices: ['נגדיות', 'סמוכות', 'מאונכות'], answer: 0,
    why: 'במקבילית ABCD: AB = DC ו־AD = BC. צלעות סמוכות שוות רק במעוין.' },
  { id: 'm-gs-3', theorem: 'pgram-sides', kind: 'follows', q: 'KLMN מקבילית, KL = 9. מה עוד ידוע?', choices: ['MN = 9', 'LM = 9', 'KM = 9'], answer: 0,
    why: 'MN היא הצלע שמול KL.' },
  { id: 'm-gs-4', theorem: 'pgram-sides', kind: 'enough', q: 'ABCD מקבילית. האם בטוח AB = BC?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'AB ו־BC סמוכות. הן שוות רק במעוין.' },
  // זוויות נגדיות
  { id: 'm-ga-1', theorem: 'pgram-angles', kind: 'which', q: 'ABCD מקבילית. לפי מה ∢ABC = ∢CDA?', fig: MF, marks: [par('AB', 'DC'), par('AD', 'BC')],
    choices: ['זוויות נגדיות במקבילית שוות', 'זוויות מתחלפות בין מקבילים', 'סכום זוויות סמוכות במקבילית'], answer: 0,
    why: '∢B ו־∢D זו מול זו.' },
  { id: 'm-ga-2', theorem: 'pgram-angles', kind: 'complete', q: 'השלימו: זוויות ___ במקבילית שוות זו לזו.', choices: ['נגדיות', 'סמוכות', 'מתחלפות'], answer: 0,
    why: '∢A = ∢C ו־∢B = ∢D. לזוויות סמוכות יש סכום 180°.' },
  { id: 'm-ga-3', theorem: 'pgram-angles', kind: 'follows', q: 'ABCD מקבילית, ∢A = 75°. מה עוד ידוע?', choices: ['∢C = 75°', '∢B = 75°', '∢D = 75°'], answer: 0,
    why: '∢C מול ∢A. ∢B ו־∢D הן 105°.' },
  { id: 'm-ga-4', theorem: 'pgram-angles', kind: 'enough', q: 'ABCD מקבילית. האם בטוח ∢A = ∢B?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: '∢A ו־∢B סמוכות: סכומן 180°. הן שוות רק כששתיהן 90° (מלבן).' },
  // זוויות סמוכות
  { id: 'm-gj-1', theorem: 'pgram-adjacent', kind: 'which', q: 'ABCD מקבילית, ∢A = 65°. לפי מה ∢B = 115°?', choices: ['סכום זוויות סמוכות במקבילית הוא 180°', 'זוויות נגדיות במקבילית שוות', 'זוויות צמודות'], answer: 0,
    why: '∢A ו־∢B ליד אותה צלע AB — סמוכות.' },
  { id: 'm-gj-2', theorem: 'pgram-adjacent', kind: 'complete', q: 'השלימו: סכום זוויות סמוכות במקבילית הוא ___.', choices: ['180°', '90°', '360°'], answer: 0,
    why: 'למשל ∢A + ∢B = 180°. (360° הוא הסכום של כל ארבע הזוויות.)' },
  { id: 'm-gj-3', theorem: 'pgram-adjacent', kind: 'follows', q: 'KLMN מקבילית, ∢K = 52°. כמה ∢L?', choices: ['128°', '52°', '38°'], answer: 0,
    why: '∢K ו־∢L סמוכות: 180° − 52° = 128°.' },
  { id: 'm-gj-4', theorem: 'pgram-adjacent', kind: 'enough', q: 'ABCD מקבילית. האם בטוח ∢A + ∢C = 180°?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: '∢A ו־∢C נגדיות — הן שוות. רק זוויות סמוכות משלימות ל־180°.' },
  // האלכסונים
  { id: 'm-gg-1', theorem: 'pgram-diags', kind: 'which', q: 'ABCD מקבילית, והאלכסונים נחתכים ב־O. לפי מה BO = OD?', fig: MF, marks: [par('AB', 'DC'), par('AD', 'BC')],
    choices: ['האלכסונים במקבילית חוצים זה את זה', 'הגדרת אמצע קטע', 'צלעות נגדיות במקבילית שוות'], answer: 0,
    why: '"אמצע קטע" צריך להיות כתוב בנתון. כאן O אמצע BD כי ABCD מקבילית.' },
  { id: 'm-gg-2', theorem: 'pgram-diags', kind: 'complete', q: 'השלימו: האלכסונים במקבילית ___.', choices: ['חוצים זה את זה', 'שווים זה לזה', 'מאונכים זה לזה'], answer: 0,
    why: 'נקודת החיתוך O היא אמצע של שני האלכסונים. שווים — רק במלבן; מאונכים — רק במעוין.' },
  { id: 'm-gg-3', theorem: 'pgram-diags', kind: 'follows', q: 'ABCD מקבילית, האלכסונים נחתכים ב־O, ו־AO = 5. מה עוד ידוע?', choices: ['OC = 5', 'BO = 5', 'BD = 10'], answer: 0,
    why: 'O אמצע AC, ולכן OC = AO. על BD לא ידוע כלום.' },
  { id: 'm-gg-4', theorem: 'pgram-diags', kind: 'enough', q: 'ABCD מקבילית. האם בטוח AC = BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'האלכסונים חוצים זה את זה, אבל שווים רק במלבן.',
    counter: { fig: MF, marks: [mid('O', 'AC'), mid('O', 'BD')], note: 'O אמצע של שניהם, אבל AC ארוך מ־BD.' } },
  // צלעות נגדיות שוות ← מקבילית
  { id: 'm-bs-1', theorem: 'pgram-by-sides', kind: 'which', q: 'במרובע ABCD הוכחנו AB = DC ו־AD = BC. לפי מה הוא מקבילית?',
    choices: ['מרובע שבו הצלעות הנגדיות שוות הוא מקבילית', 'צלעות נגדיות במקבילית שוות', 'הגדרת מקבילית'], answer: 0,
    why: 'מהצלעות אל המקבילית — המשפט ההפוך.' },
  { id: 'm-bs-2', theorem: 'pgram-by-sides', kind: 'complete', q: 'השלימו: מרובע שבו הצלעות ___ שוות זו לזו הוא מקבילית.', choices: ['הנגדיות', 'הסמוכות', 'המאונכות'], answer: 0,
    why: 'AB = DC וגם AD = BC — כל צלע שווה לזו שמולה. צלעות סמוכות שוות — זה דלתון.' },
  { id: 'm-bs-3', theorem: 'pgram-by-sides', kind: 'follows', q: 'במרובע KLMN: KL = MN ו־LM = NK. מה נובע?', choices: ['KLMN מקבילית', 'KLMN דלתון', 'KLMN טרפז'], answer: 0,
    why: 'שני זוגות של צלעות נגדיות שוות.' },
  { id: 'm-bs-4', theorem: 'pgram-by-sides', kind: 'enough', q: 'במרובע ABCD: AB = DC, וזה הכול. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'זוג אחד של צלעות שוות לא מספיק (צריך שני זוגות, או שהזוג הזה גם מקביל).' },
  // שוות ומקבילות
  { id: 'm-bp-1', theorem: 'pgram-by-pair', kind: 'which', q: 'במרובע ABCD: AB ∥ DC ו־AB = DC. לפי מה הוא מקבילית?',
    choices: ['מרובע שבו שתי צלעות נגדיות שוות ומקבילות הוא מקבילית', 'הגדרת מקבילית', 'מרובע שבו הצלעות הנגדיות שוות הוא מקבילית'], answer: 0,
    why: 'זוג אחד, שהוא גם שווה וגם מקביל.' },
  { id: 'm-bp-2', theorem: 'pgram-by-pair', kind: 'complete', q: 'השלימו: מרובע שבו שתי צלעות נגדיות ___ הוא מקבילית.', choices: ['שוות ומקבילות', 'שוות', 'מאונכות'], answer: 0,
    why: 'שתי הדרישות על אותו זוג.' },
  { id: 'm-bp-3', theorem: 'pgram-by-pair', kind: 'follows', q: 'במרובע PQRS: PQ ∥ SR ו־PQ = SR. מה נובע?', choices: ['PQRS מקבילית', 'PQRS טרפז', 'PS = PQ'], answer: 0,
    why: 'זוג נגדי שווה ומקביל — מקבילית.' },
  { id: 'm-bp-4', theorem: 'pgram-by-pair', kind: 'enough', q: 'במרובע ABCD: AB ∥ DC ו־AD = BC. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'המקביל והשווה הם זוגות שונים — זה יכול להיות טרפז שווה שוקיים.',
    counter: { fig: ISO_M, marks: [par('AB', 'DC'), eq('AD', 'BC')], note: 'טרפז שווה שוקיים: AB ∥ DC ו־AD = BC.' } },
  // האלכסונים חוצים ← מקבילית
  { id: 'm-bd-1', theorem: 'pgram-by-diags', kind: 'which', q: 'במרובע ABCD האלכסונים נחתכים ב־O, ו־AO = OC, BO = OD. לפי מה הוא מקבילית?',
    choices: ['מרובע שבו האלכסונים חוצים זה את זה הוא מקבילית', 'האלכסונים במקבילית חוצים זה את זה', 'הגדרת אמצע קטע'], answer: 0,
    why: 'מהאלכסונים אל המקבילית — המשפט ההפוך.' },
  { id: 'm-bd-2', theorem: 'pgram-by-diags', kind: 'complete', q: 'השלימו: מרובע שבו האלכסונים ___ הוא מקבילית.', choices: ['חוצים זה את זה', 'שווים זה לזה', 'מאונכים זה לזה'], answer: 0,
    why: 'בטרפז שווה שוקיים האלכסונים שווים, ובדלתון הם מאונכים — ושניהם לא מקביליות.' },
  { id: 'm-bd-3', theorem: 'pgram-by-diags', kind: 'follows', q: 'במרובע KLMN, O אמצע KM וגם אמצע LN. מה נובע?', choices: ['KLMN מקבילית', 'KM = LN', 'KM ⊥ LN'], answer: 0,
    why: 'O מפגש האלכסונים ואמצע של שניהם.' },
  { id: 'm-bd-4', theorem: 'pgram-by-diags', kind: 'enough', q: 'במרובע ABCD האלכסונים נחתכים ב־O, ו־AO = OC בלבד. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'צריך ש־O יהיה אמצע של **שני** האלכסונים. בדלתון, למשל, רק אחד נחצה.' },
  // זוויות סמוכות ← מקבילית
  { id: 'm-bj-1', theorem: 'pgram-by-adjacent', kind: 'which', q: 'במרובע ABCD: ∢A = ∢C = 80° ו־∢B = ∢D = 100°. איזה משפט מוכיח שזו מקבילית?',
    choices: ['אם הסכום של כל שתי זוויות סמוכות הוא 180°, המרובע מקבילית', 'סכום זוויות סמוכות במקבילית הוא 180°', 'מרובע שבו האלכסונים חוצים זה את זה'], answer: 0,
    why: '80° + 100° = 180° בכל זוג סמוך: המשפט ההפוך.' },
  { id: 'm-bj-2', theorem: 'pgram-by-adjacent', kind: 'complete', q: 'השלימו: אם הסכום של כל שתי זוויות ___ במרובע הוא 180°, אזי המרובע הוא מקבילית.', choices: ['סמוכות', 'נגדיות', 'צמודות'], answer: 0,
    why: 'שתי זוויות ליד אותה צלע, כמו ∢A ו־∢B. (נגדיות במקבילית שוות זו לזו.)' },
  { id: 'm-bj-3', theorem: 'pgram-by-adjacent', kind: 'follows', q: 'במרובע KLMN: ∢K = 60°, ∢L = 120°, ∢M = 60°, ∢N = 120°. מה נובע?', choices: ['KLMN מקבילית', 'KLMN טרפז שווה שוקיים', 'אי אפשר לדעת'], answer: 0,
    why: 'כל זוג סמוך משלים ל־180°.' },
  { id: 'm-bj-4', theorem: 'pgram-by-adjacent', kind: 'enough', q: 'במרובע ABCD: ∢A + ∢B = 180°, וזה הכול. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'זוג אחד לא מספיק: כך גם בטרפז (AD ∥ BC). צריך את **כל** הזוגות הסמוכים.' },
  // זוויות נגדיות ← מקבילית (ניסוח מקובל)
  { id: 'm-ba-1', theorem: 'pgram-by-angles', kind: 'which', q: 'במרובע ABCD הוכחנו ∢A = ∢C ו־∢B = ∢D. לפי מה הוא מקבילית?',
    choices: ['מרובע שבו כל שתי זוויות נגדיות שוות הוא מקבילית', 'זוויות נגדיות במקבילית שוות', 'הגדרת מקבילית'], answer: 0,
    why: 'מהזוויות אל המקבילית — המשפט ההפוך.' },
  { id: 'm-ba-2', theorem: 'pgram-by-angles', kind: 'complete', q: 'השלימו: מרובע שבו כל שתי זוויות ___ שוות הוא מקבילית.', choices: ['נגדיות', 'סמוכות', 'חדות'], answer: 0,
    why: '∢A = ∢C וגם ∢B = ∢D: שני הזוגות.' },
  { id: 'm-ba-3', theorem: 'pgram-by-angles', kind: 'follows', q: 'במרובע PQRS: ∢P = ∢R ו־∢Q = ∢S. מה נובע?', choices: ['PQRS מקבילית', 'PQRS דלתון', 'PQ = QR'], answer: 0,
    why: 'שני זוגות של זוויות נגדיות שוות.' },
  { id: 'm-ba-4', theorem: 'pgram-by-angles', kind: 'enough', q: 'במרובע ABCD: ∢B = ∢D בלבד. האם ABCD בטוח מקבילית?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'זוג אחד לא מספיק.',
    counter: { fig: KITE_A, marks: [eq(ang('ABC'), ang('ADC'))], note: 'דלתון: ∢B = ∢D, אבל ∢A ≠ ∢C.' } },
];

/* hint 1's question for this chapter's own reasons (problem.js only knows the shared ones) */
const ASKS = {
  'par-by-alternate': 'איזה ישר חותך את שני הקטעים? אילו זוויות "בצורת Z" כבר ידוע שהן שוות?',
  'par-by-corresponding': 'איזה ישר חותך את שני הקטעים? אילו זוויות "בצורת F" כבר ידוע שהן שוות?',
  'pgram-sides': 'אילו צלעות של המקבילית נמצאות זו מול זו?',
  'pgram-angles': 'אילו זוויות של המקבילית נמצאות זו מול זו?',
  'pgram-diags': 'O מפגש האלכסונים של המקבילית. מה האלכסונים עושים זה לזה?',
  'pgram-by-sides': 'מה כבר הוכחנו על שני הזוגות של הצלעות הנגדיות?',
  'pgram-by-pair': 'יש זוג של צלעות נגדיות שידוע עליו גם "שוות" וגם "מקבילות"?',
  'pgram-by-diags': 'אילו קטעים הם האלכסונים של המרובע? מה ידוע על נקודת החיתוך שלהם?',
  'pgram-by-adjacent': 'כמה כל אחת מארבע הזוויות? מה הסכום של כל שתי זוויות סמוכות?',
  'pgram-by-angles': 'מה כבר הוכחנו על שני הזוגות של הזוויות הנגדיות?',
};
function withAsks(p) {
  if (!p) return p;
  const rows = [...(p.rows || []), ...(p.stages || []).flatMap((s) => s.rows), ...(p.parts || []).flatMap((s) => s.rows || [])];
  for (const r of rows) if (!r.ask && ASKS[r.reason]) r.ask = ASKS[r.reason];
  return p;
}
for (const l of [L1, L2, L3, L4]) [l.example && l.example.problem, ...(l.complete || []), ...(l.alone || [])].forEach(withAsks);
withAsks(EXAM); withAsks(MASTER);

export default {
  id: 'g9-parallelogram', grade: 9, n: 6, name: 'מקבילית', when: 'דצמבר–ינואר', months: [12, 1],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'alternate', 'corresponding',
    'par-by-alternate', 'par-by-corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles',
    'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-adjacent', 'pgram-diags', 'pgram-by-sides', 'pgram-by-pair', 'pgram-by-diags', 'pgram-by-adjacent', 'pgram-by-angles'],
  cards: ['pgram', 'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-adjacent', 'pgram-diags', 'pgram-by-sides', 'pgram-by-pair', 'pgram-by-diags', 'pgram-by-adjacent', 'pgram-by-angles', 'alternate', 'par-by-alternate'],
  theorems: CARDS,
  lessons: [L1, L2, L3, L4],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
