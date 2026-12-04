/* Grade 9 · chapter 8: מעוין (מרץ, פריסת משרד החינוך תשפ"ז כיתה ט: "הגדרה, תכונות הצלעות, תכונות הזוויות, תכונות
   האלכסונים משפטים הפוכים"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons (the grade 9 shape pattern):
     1 תכונות המעוין (אם זה מעוין, אז…: K1 + "מעוין הוא מקבילית" + K2, K3)
     2 איך מוכיחים שמרובע הוא מעוין (K4, K5, K6 + the definition) + מספיק או לא?
   then "כמו במבחן" (use the rhombus's parallelogram and diagonals, prove a new rhombus) and the later-day master
   question (two heights → a congruence → a rhombus).
   A rhombus in the given is written "ABCD מעוין". To use a parallelogram property the proof first writes
   "ABCD מקבילית · מעוין הוא מקבילית" (rhom-pgram).
   Card ids (chapter 9 ריבוע builds on them): rhom (shape card) · rhom-def (K1) · rhom-pgram (מעוין הוא מקבילית, no
   official wording) · rhom-diags-perp (K2) · rhom-diags-bisect (K3) · ways to prove: rhom-by-adjacent (K4),
   rhom-by-perp (K5), rhom-by-bisect (K6).
   Wording: docs/proofs/ministry-theorems.md (K1–K6 [ת]). Rules: model/rules/rhombus.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, mid, on, par, perp, bis, shape, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** A rhombus with side s and the angle `deg` at A: A [0,0], B [s,0], D = s at `deg`, C = B + D. */
const rh = (s, deg, names = 'ABCD') => {
  const [A, B, C, D] = [...names], d = [s * Math.cos(deg * RAD), s * Math.sin(deg * RAD)];
  return { [A]: [0, 0], [B]: [s, 0], [C]: [s + d[0], d[1]], [D]: d };
};
/** … with the meeting point O of the diagonals. */
const rhO = (s, deg, names = 'ABCDO') => { const P = rh(s, deg, names.slice(0, 4)), [A, , C] = [...names]; return { ...P, [names[4]]: lerp(P[A], P[C], 0.5) }; };
/** The foot of the perpendicular from p to the line through a, b. */
const foot = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return lerp(a, b, t); };

const RHOM = (p) => shape('rhombus', p);
const PG = (p) => shape('parallelogram', p);
/** Claim chips for "… מעוין" / "… מקבילית": the shape and two shapes it is not (here). */
const HCH = (p) => [RHOM(p), shape('rectangle', p), shape('trapezoid', p)];
const PCH = (p) => [PG(p), shape('trapezoid', p), shape('kite', p)];
/** The given "ABCD מקבילית (AB ∥ DC, AD ∥ BC)" as facts / text (chapter 6's convention). */
const PGF = (n) => { const [A, B, C, D] = [...n]; return [PG(n), par(A + B, D + C), par(A + D, B + C)]; };
const PGT = (n) => { const [A, B, C, D] = [...n]; return `${n} מקבילית (${A}${B} ∥ ${D}${C}, ${A}${D} ∥ ${B}${C})`; };
const R90 = (n) => val(ang(n), 90, '°');
const A = (n, d) => val(ang(n), d, '°');
/** The four sides equal, as one chain (the drawing then gives them one tick group). */
const SIDES = (n) => { const [P, Q, R, S] = [...n]; return [eq(P + Q, Q + R), eq(Q + R, R + S), eq(R + S, S + P)]; };

/* ── the chapter's cards ───────────────────────────────────────────────── */
const C0 = rhO(7, 62);
const CARD = figure({ points: rh(7, 62), draw: ['ABCDA'], tris: ['ABC', 'CDA'] });
const CARD_AC = figure({ points: rh(7, 62), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });
const CARD_O = figure({ points: C0, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'AOD'] });
export const CARDS = [
  {
    id: 'rhom', kind: 'shape', short: 'מעוין', gender: 'm', group: 'shape', src: 'K1–K6',
    props: ['כל ארבע הצלעות שוות', 'מעוין הוא מקבילית: צלעות נגדיות מקבילות, זוויות נגדיות שוות, האלכסונים חוצים זה את זה', 'האלכסונים מאונכים זה לזה', 'האלכסונים חוצים את הזוויות'],
    suffices: ['מרובע שכל הצלעות שלו שוות (ההגדרה)', 'מקבילית שבה שתי צלעות סמוכות שוות', 'מקבילית שבה האלכסונים מאונכים זה לזה', 'מקבילית שבה אלכסון חוצה את זווית המקבילית'],
    fig: CARD_O, marks: [...SIDES('ABCD'), perp('AC', 'BD')],
  },
  {
    id: 'rhom-def', short: 'הגדרת מעוין', name: 'הגדרה', group: 'definition', src: 'K1',
    plain: 'מעוין הוא מרובע שכל ארבע הצלעות שלו שוות.',
    if: 'מעוין הוא מרובע', then: 'שבו כל הצלעות שוות.',
    when: 'בשני הכיוונים: ABCD מעוין ← כל שתי צלעות שלו שוות (AB = BC); הוכחנו שכל ארבע הצלעות שוות ← ABCD מעוין.',
    fig: CARD, marks: SIDES('ABCD'), example: { claim: eq('AB', 'BC'), reason: 'rhom-def' },
  },
  {
    id: 'rhom-pgram', short: 'מעוין הוא מקבילית', name: 'נובע מההגדרה', group: 'definition', unofficial: true, src: '—',
    plain: 'כל מעוין הוא גם מקבילית (הצלעות הנגדיות שלו שוות). לכן יש לו את כל התכונות של מקבילית.',
    if: 'מעוין', then: 'הוא מקבילית.',
    when: 'יודעים שהמרובע מעוין, וצריך תכונה של מקבילית (צלעות מקבילות, זוויות נגדיות, האלכסונים חוצים זה את זה): כותבים קודם "ABCD מקבילית".',
    fig: CARD, marks: [par('AB', 'DC'), par('AD', 'BC')], example: { claim: PG('ABCD'), reason: 'rhom-pgram' },
  },
  {
    id: 'rhom-diags-perp', short: 'האלכסונים במעוין מאונכים', name: 'משפט · מעוין', group: 'theorem', src: 'K2',
    plain: 'במעוין האלכסונים מאונכים זה לזה: בנקודת החיתוך O יש ארבע זוויות ישרות.',
    if: 'האלכסונים במעוין', then: 'מאונכים זה לזה.',
    when: 'יודעים שהמרובע מעוין, וצריך זווית ישרה בנקודה שבה האלכסונים נחתכים (∢AOB = 90°) או AC ⊥ BD.',
    fig: CARD_O, marks: [perp('AC', 'BD')], example: { claim: perp('AC', 'BD'), reason: 'rhom-diags-perp' },
  },
  {
    id: 'rhom-diags-bisect', short: 'האלכסונים במעוין חוצים את הזוויות', name: 'משפט · מעוין', group: 'theorem', src: 'K3',
    plain: 'במעוין כל אלכסון חוצה את שתי הזוויות שהוא יוצא מהן: ∢BAC = ∢DAC.',
    if: 'האלכסונים במעוין', then: 'חוצים את הזוויות.',
    when: 'יודעים שהמרובע מעוין, וצריך שתי זוויות שוות משני צדי אלכסון (באותו קודקוד), או חצי של זווית.',
    fig: CARD_AC, marks: [bis('AC', 'BAD')], example: { claim: eq(ang('BAC'), ang('DAC')), reason: 'rhom-diags-bisect' },
  },
  {
    id: 'rhom-by-adjacent', short: 'מקבילית עם שתי צלעות סמוכות שוות', name: 'משפט הפוך · מעוין', group: 'theorem', src: 'K4', converseOf: 'rhom-def',
    plain: 'מקבילית שבה שתי צלעות סמוכות שוות? זה מעוין (הצלעות הנגדיות כבר שוות).',
    if: 'מקבילית שבה שתי צלעות סמוכות שוות', then: 'היא מעוין.',
    when: 'צריך להוכיח מעוין: קודם מוכיחים מקבילית, ואז שתי צלעות שנפגשות בקודקוד אחד שוות (AB = BC).',
    fig: CARD, marks: [par('AB', 'DC'), par('AD', 'BC'), eq('AB', 'BC')], example: { claim: RHOM('ABCD'), reason: 'rhom-by-adjacent' },
  },
  {
    id: 'rhom-by-perp', short: 'מקבילית שבה האלכסונים מאונכים', name: 'משפט הפוך · מעוין', group: 'theorem', src: 'K5', converseOf: 'rhom-diags-perp',
    plain: 'מקבילית שהאלכסונים שלה מאונכים זה לזה? זה מעוין.',
    if: 'מקבילית שבה האלכסונים מאונכים זה לזה', then: 'היא מעוין.',
    when: 'צריך להוכיח מעוין: קודם מקבילית, ואז AC ⊥ BD (או זווית ישרה בנקודה שבה האלכסונים נחתכים).',
    fig: CARD_O, marks: [mid('O', 'AC'), mid('O', 'BD'), perp('AC', 'BD')], example: { claim: RHOM('ABCD'), reason: 'rhom-by-perp' },
  },
  {
    id: 'rhom-by-bisect', short: 'מקבילית שבה אלכסון חוצה זווית', name: 'משפט הפוך · מעוין', group: 'theorem', src: 'K6', converseOf: 'rhom-diags-bisect',
    plain: 'מקבילית שבה אלכסון אחד חוצה את הזווית שהוא יוצא ממנה? זה מעוין.',
    if: 'מקבילית שבה אלכסון חוצה את זווית המקבילית', then: 'היא מעוין.',
    when: 'צריך להוכיח מעוין: קודם מקבילית, ואז שתי הזוויות משני צדי האלכסון (באותו קודקוד) שוות.',
    fig: CARD_AC, marks: [par('AB', 'DC'), par('AD', 'BC'), bis('AC', 'BAD')], example: { claim: RHOM('ABCD'), reason: 'rhom-by-bisect' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the properties ─────────────────────────────────────────── */
const E1 = (() => { const P = rh(8, 70); return { ...P, E: lerp(P.A, P.B, 0.55), F: lerp(P.A, P.D, 0.55) }; })();
const E1_FIG = figure({ points: E1, draw: ['AEB', 'BC', 'CD', 'DFA', 'AC', 'CE', 'CF'], tris: ['AEC', 'AFC'] });
const K1N = figure({ points: rhO(7, 64), draw: ['ABCDA', 'AOC', 'BOD'] });
const K1C = figure({ points: rh(8, 70), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'], angles: ['DAB'] });
const Q1F = turned(figure({ points: rh(8, 64), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] }), 180);
// drawn wide: the long diagonal AC level (turned by −35°, half of ∢A), E and F halfway out on OB and OD
const Q2F = (() => { const P = rhO(8, 70), E = lerp(P.O, P.B, 0.55), F = lerp(P.O, P.D, 0.55); return turned(figure({ points: { ...P, E, F }, draw: ['ABCDA', 'AOC', 'BEOFD', 'AE', 'AF'], tris: ['AOE', 'AOF'] }), -35); })();
const A1F = (() => { const P = rh(8, 56), E = lerp(P.A, P.C, 0.72); return turned(figure({ points: { ...P, E }, draw: ['ABCDA', 'AEC', 'BE', 'DE'], tris: ['ABE', 'ADE'] }), -40, true); })();
const A2F = (() => { const P = rh(8, 110), E = foot(P.C, P.A, P.B), F = foot(P.C, P.A, P.D); return turned(figure({ points: { ...P, E, F }, draw: ['AEB', 'BC', 'CD', 'DFA', 'AC', 'CE', 'CF'], tris: ['AEC', 'AFC'] }), 200); })();
const A3F = figure({ points: rhO(8, 64), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const L1 = {
  id: 'props', n: 1, name: 'תכונות המעוין', theorem: 'rhom-diags-bisect', introduces: ['rhom', 'rhom-def', 'rhom-pgram', 'rhom-diags-perp', 'rhom-diags-bisect'],
  intro: [
    { title: 'מעוין הוא גם מקבילית', fig: CARD_O, marks: [...SIDES('ABCD'), perp('AC', 'BD')],
      text: 'מעוין הוא מרובע שכל ארבע הצלעות שלו **שוות**.\n**כל מעוין הוא מקבילית** — ולכן יש לו את כל התכונות של מקבילית.\nויש לו שתי תכונות משלו, שתיהן על האלכסונים:\n• האלכסונים **מאונכים** זה לזה\n• כל אלכסון **חוצה את הזוויות** שהוא יוצא מהן' },
  ],
  example: {
    whyRow: 1, whyChoices: ['rhom-diags-bisect', 'bisector'],
    problem: {
      id: 'h-ex', dir: 'use', theorem: 'rhom-diags-bisect', fig: E1_FIG, given: 'ABCD מעוין. E על AB ו־F על AD, כך ש־AE = AF.',
      facts: [RHOM('ABCD'), on('E', 'AB'), on('F', 'AD'), eq('AE', 'AF')], goal: eq('CE', 'CF'),
      plan: 'האלכסון AC חוצה את ∢A + צלע משותפת ← צ.ז.צ ← CE = CF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AEC', 'AFC'), rows: [
          { claim: eq('AE', 'AF'), reason: 'given' },
          { claim: eq(ang('EAC'), ang('FAC')), reason: 'rhom-diags-bisect', look: ['∢EAC', '∢FAC'],
            why: 'ABCD מעוין: האלכסון AC חוצה את ∢A. ∢EAC ו־∢FAC הן שני החצאים (E על AB, F על AD).' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('AEC', 'AFC'), reason: 'sas', why: 'שתי צלעות (AE, AC) והזווית שביניהן — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CE', 'CF'), rows: [
          { claim: eq('CE', 'CF'), reason: 'cp-sides' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'h-p1', kind: 'which', q: 'ABCD מעוין, והאלכסונים נחתכים ב־O. מה בטוח נכון?', fig: K1N, marks: SIDES('ABCD'),
      choices: ['AC ⊥ BD', 'AC = BD', 'AB ⊥ BC'], answer: 0,
      why: 'במעוין האלכסונים **מאונכים**. שווים הם רק כשהמעוין הוא ריבוע.' },
    { id: 'h-p2', kind: 'enough', title: 'נכון או לא?', q: 'ABCD מעוין. האם בטוח AC = BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'האלכסונים במעוין מאונכים וחוצים זה את זה, אבל בדרך כלל אחד ארוך מהשני.',
      counter: { fig: K1N, marks: [...SIDES('ABCD'), perp('AC', 'BD')], note: 'מעוין: AC ארוך מ־BD.' } },
  ],
  calc: [
    { kind: 'num', id: 'h-k1', fig: K1C, given: 'ABCD מעוין. ∢DAB = 70°.',
      facts: [RHOM('ABCD'), A('DAB', 70)], marks: [...SIDES('ABCD'), A('DAB', 70)],
      ask: 'חשבו את ∢BAC.', of: ang('BAC'), answer: 35, unit: '°',
      look: ['∢BAC', '∢CAD'], lookAsk: 'AC הוא אלכסון של המעוין. מה הוא עושה לזווית ∢A?', tool: 'rhom-diags-bisect',
      wrong: { 70: 'זו כל הזווית ∢A. האלכסון חוצה אותה לשני חצאים.', 110: 'זו ∢B, הזווית הסמוכה ל־∢A.', 140: 'האלכסון חוצה את ∢A: חצי, לא פי 2.' },
      steps: [
        { text: 'במעוין האלכסון AC חוצה את ∢A: ∢BAC = ∢DAC', claim: eq(ang('BAC'), ang('DAC')), reason: 'rhom-diags-bisect' },
        { text: '∢BAC = 35° (חצי מ־70°)', claim: A('BAC', 35) },
      ] },
  ],
  complete: [
    { id: 'h-c1', dir: 'use', theorem: 'sss', fig: Q1F, given: 'ABCD מעוין.',
      facts: [RHOM('ABCD')], goal: eq(ang('BAC'), ang('DAC')),
      plan: 'כך מוכיחים את המשפט: כל הצלעות שוות ← צ.צ.צ ← ∢BAC = ∢DAC',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'ADC'), rows: [
          { claim: eq('AB', 'AD'), reason: 'rhom-def' },
          { claim: eq('BC', 'DC'), reason: 'rhom-def' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('ABC', 'ADC'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('BAC'), ang('DAC')), rows: [
          { claim: eq(ang('BAC'), ang('DAC')), reason: 'cp-angles' },
        ] },
      ] },
    { id: 'h-c2', dir: 'use', theorem: 'rhom-diags-perp', fig: Q2F, given: 'ABCD מעוין. האלכסונים נחתכים ב־O. E על OB ו־F על OD, כך ש־OE = OF.',
      facts: [RHOM('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OB'), on('F', 'OD'), eq('OE', 'OF')], goal: eq('AE', 'AF'),
      plan: 'האלכסונים מאונכים (זוויות ישרות ב־O) + צלע משותפת ← צ.ז.צ ← AE = AF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOE', 'AOF'), rows: [
          { claim: eq(ang('AOE'), ang('AOF'), 90), reason: 'rhom-diags-perp', why: 'במעוין האלכסונים מאונכים: הזוויות ב־O ישרות.' },
          { claim: eq('OE', 'OF'), reason: 'given' },
          { claim: eq('AO', 'AO'), reason: 'common-side' },
          { claim: cong('AOE', 'AOF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'AF'), rows: [
          { claim: eq('AE', 'AF'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'h-a1', dir: 'use', theorem: 'rhom-diags-bisect', fig: A1F, given: 'ABCD מעוין. E נקודה על האלכסון AC.',
      facts: [RHOM('ABCD'), on('E', 'AC')], goal: eq('EB', 'ED'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'ADE'), rows: [
          { claim: eq('AB', 'AD'), reason: 'rhom-def' },
          { claim: eq(ang('BAE'), ang('DAE')), reason: 'rhom-diags-bisect', why: 'האלכסון AC חוצה את ∢A של המעוין, ו־E עליו.' },
          { claim: eq('AE', 'AE'), reason: 'common-side' },
          { claim: cong('ABE', 'ADE'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('EB', 'ED'), rows: [
          { claim: eq('EB', 'ED'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'h-a2', dir: 'use', theorem: 'rhom-diags-bisect', fig: A2F, given: 'ABCD מעוין. CE ⊥ AB ו־CF ⊥ AD (E על AB, F על AD).',
      facts: [RHOM('ABCD'), on('E', 'AB'), on('F', 'AD'), perp('CE', 'AB'), perp('CF', 'AD')], goal: eq('CE', 'CF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AEC', 'AFC'), rows: [
          { claim: eq(ang('EAC'), ang('FAC')), reason: 'rhom-diags-bisect' },
          { claim: eq(ang('AEC'), ang('AFC'), 90), reason: 'perp-def', why: 'CE ⊥ AB ו־CF ⊥ AD: הזוויות ב־E וב־F ישרות.' },
          { claim: eq(ang('ACE'), ang('ACF')), reason: 'angle-sum', why: 'בשני המשולשים כבר יש שתי זוויות שוות, ולכן גם הזווית השלישית שווה.',
            ask: 'בשני המשולשים כבר יש שתי זוויות שוות. מה עם הזווית השלישית?' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('AEC', 'AFC'), reason: 'asa', why: 'שתי זוויות (ב־A וב־C) והצלע AC שביניהן — ז.צ.ז.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CE', 'CF'), rows: [
          { claim: eq('CE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
    { kind: 'num', id: 'h-a3', fig: A3F, given: 'ABCD מעוין. האלכסונים נחתכים ב־O, ו־∢OAB = 32°.',
      facts: [RHOM('ABCD'), on('O', 'AC'), on('O', 'BD'), A('OAB', 32)], marks: [...SIDES('ABCD'), A('OAB', 32)],
      ask: 'חשבו את ∢ABO.', of: ang('ABO'), answer: 58, unit: '°',
      look: ['∢AOB', '∢OAB'], lookAsk: 'מה ידוע על הזווית שבין האלכסונים של המעוין? ואז: סכום הזוויות במשולש AOB.', tool: 'rhom-diags-perp',
      wrong: { 32: 'זו ∢OAB. מחפשים את הזווית בקודקוד B.', 64: 'זו כל הזווית ∢A.', 148: 'שכחתם את הזווית הישרה ב־O: 180° - 90° - 32°.' },
      steps: [
        { text: 'במעוין האלכסונים מאונכים: ∢AOB = 90°', claim: R90('AOB'), reason: 'rhom-diags-perp' },
        { text: 'במשולש AOB: ∢ABO = 180° - 90° - 32° = 58°', claim: A('ABO', 58), reason: 'angle-sum' },
      ] },
  ],
};

/* ── lesson 2: how to prove a rhombus ────────────────────────────────── */
const S2_FIG = figure({ points: rh(7, 64), draw: ['ABCDA'], tris: [] });
const V2_FIG = figure({ points: rhO(8, 66), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const KITE_D = figure({ points: { A: [0, 0], B: [3, 3.5], C: [10, 0], D: [3, -3.5], O: [3, 0] }, draw: ['ABCDA', 'AOC', 'BOD'] });
const KITE_S = figure({ points: { A: [0, 0], B: [4, 3], C: [8, 0], D: [4, -6] }, draw: ['ABCDA'] });
const WQ1 = (() => { const P = rh(8, 64), E = lerp(P.A, P.B, 0.45), F = lerp(P.A, P.D, 0.45); return figure({ points: { ...P, E, F }, draw: ['AEB', 'BC', 'CD', 'DFA', 'AC', 'CE', 'CF'], tris: ['AEC', 'AFC'] }); })();
const WQ2 = turned(figure({ points: rhO(8, 72), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ADC'] }), 90);
const WA1 = turned(figure({ points: rhO(7.5, 58), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] }), 180, true);
const WA2 = (() => { const P = rh(8, 60), E = lerp(P.C, P.B, 0.4), F = lerp(P.C, P.D, 0.4); return turned(figure({ points: { ...P, E, F }, draw: ['AB', 'BEC', 'CFD', 'DA', 'AC', 'AE', 'AF'], tris: ['CEA', 'CFA'] }), -25); })();
const WA3 = figure({ points: rh(7, 50), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });
const L2 = {
  id: 'prove', n: 2, name: 'איך מוכיחים שמרובע הוא מעוין', theorem: 'rhom-by-perp', introduces: ['rhom-by-adjacent', 'rhom-by-perp', 'rhom-by-bisect'],
  intro: [
    { title: 'מה מספיק?', fig: S2_FIG, marks: [par('AB', 'DC'), par('AD', 'BC'), eq('AB', 'BC')],
      text: 'כדי להוכיח שמרובע הוא מעוין מספיק אחד מאלה:\n• מרובע ש**כל ארבע הצלעות** שלו שוות (ההגדרה)\n• **מקבילית** עם **שתי צלעות סמוכות** שוות\n• **מקבילית** שבה **האלכסונים מאונכים**\n• **מקבילית** שבה **אלכסון חוצה זווית**\nבשלוש הדרכים האחרונות מוכיחים קודם שהמרובע מקבילית.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['rhom-by-perp', 'rhom-by-adjacent'],
    problem: {
      id: 'w-ex', dir: 'prove', theorem: 'rhom-by-perp', fig: V2_FIG,
      given: 'ABCD מרובע. האלכסונים נחתכים ב־O, ו־O אמצע של שניהם. AC ⊥ BD.',
      facts: [mid('O', 'AC'), mid('O', 'BD'), perp('AC', 'BD')], goal: RHOM('ABCD'),
      plan: 'האלכסונים חוצים זה את זה ← מקבילית · מקבילית שבה האלכסונים מאונכים ← מעוין',
      rows: [
        { claim: PG('ABCD'), reason: 'pgram-by-diags', claimChips: PCH('ABCD'), why: 'O אמצע AC וגם אמצע BD: האלכסונים חוצים זה את זה — מקבילית.' },
        { claim: perp('AC', 'BD'), reason: 'given', why: 'כתוב בנתון.', claimChips: [perp('AC', 'BD'), eq('AC', 'BD'), perp('AB', 'BC')] },
        { claim: RHOM('ABCD'), reason: 'rhom-by-perp', claimChips: HCH('ABCD'),
          why: 'ABCD מקבילית, והאלכסונים שלה מאונכים זה לזה — ולכן היא מעוין.' },
      ],
    },
  },
  pick: [
    { id: 'w-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים מאונכים: AC ⊥ BD. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'צריך **מקבילית** שבה האלכסונים מאונכים. גם בדלתון האלכסונים מאונכים.',
      counter: { fig: KITE_D, marks: [perp('AC', 'BD')], note: 'דלתון: AC ⊥ BD, אבל הוא לא מעוין.' } },
    { id: 'w-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB = BC, וזה הכול. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'שתי צלעות סמוכות שוות מספיקות רק ב**מקבילית**.',
      counter: { fig: KITE_S, marks: [eq('AB', 'BC')], note: 'AB = BC, אבל AD ו־CD ארוכות יותר: לא מעוין.' } },
    { id: 'w-p3', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD מקבילית, ו־AB = BC. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'מקבילית שבה שתי צלעות סמוכות שוות היא מעוין.' },
    { id: 'w-p4', kind: 'which', title: 'איזה משפט?', q: 'ABCD מקבילית, והאלכסון AC חוצה את ∢A. לפי מה ABCD מעוין?',
      choices: ['מקבילית שבה אלכסון חוצה את זווית המקבילית היא מעוין', 'מקבילית שבה האלכסונים מאונכים זה לזה היא מעוין', 'מקבילית שבה שתי צלעות סמוכות שוות היא מעוין'], answer: 0,
      why: 'הנתון הוא על חוצה זווית — זה המשפט.' },
  ],
  complete: [
    { id: 'w-c1', dir: 'prove', theorem: 'rhom-by-bisect', fig: WQ1, given: `${PGT('ABCD')}. E על AB ו־F על AD, כך ש־AE = AF ו־CE = CF.`,
      facts: [...PGF('ABCD'), on('E', 'AB'), on('F', 'AD'), eq('AE', 'AF'), eq('CE', 'CF')], goal: RHOM('ABCD'),
      plan: 'שלב א: חפיפה (צ.צ.צ) ← ∢EAC = ∢FAC · שלב ב: מקבילית שבה האלכסון חוצה זווית ← מעוין',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AEC', 'AFC'), rows: [
          { claim: eq('AE', 'AF'), reason: 'given' },
          { claim: eq('CE', 'CF'), reason: 'given' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('AEC', 'AFC'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מעוין', goal: RHOM('ABCD'), rows: [
          { claim: eq(ang('EAC'), ang('FAC')), reason: 'cp-angles' },
          { claim: RHOM('ABCD'), reason: 'rhom-by-bisect', claimChips: HCH('ABCD'), why: 'ABCD מקבילית (נתון), והאלכסון AC חוצה את ∢A — מעוין.' },
        ] },
      ] },
    { id: 'w-c2', dir: 'prove-use', theorem: 'rhom-by-adjacent', fig: WQ2, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O. ∢DAC = ∢DCA.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), eq(ang('DAC'), ang('DCA'))], goal: perp('AC', 'BD'),
      plan: '∢DAC = ∢DCA ← DA = DC ← מעוין ← האלכסונים מאונכים',
      rows: [
        { claim: eq('DA', 'DC'), reason: 'iso-conv-angles', why: 'במשולש ADC: ∢DAC = ∢DCA, ולכן הצלעות שמולן שוות: DC = DA.' },
        { claim: RHOM('ABCD'), reason: 'rhom-by-adjacent', claimChips: HCH('ABCD'), why: 'ABCD מקבילית, ושתי צלעות סמוכות שלה שוות (DA = DC) — מעוין.' },
        { claim: perp('AC', 'BD'), reason: 'rhom-diags-perp', claimChips: [perp('AC', 'BD'), eq('AC', 'BD'), perp('AB', 'BC')] },
      ] },
  ],
  alone: [
    { id: 'w-a1', dir: 'prove', theorem: 'rhom-by-perp', fig: WA1, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O, ו־∢AOB = 90°.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), R90('AOB')], goal: eq('AB', 'BC'),
      rows: [
        { claim: R90('AOB'), reason: 'given', claimChips: [R90('AOB'), A('AOB', 60), eq('AO', 'BO')] },
        { claim: RHOM('ABCD'), reason: 'rhom-by-perp', claimChips: HCH('ABCD'), ask: 'ABCD מקבילית, והזווית בין האלכסונים ישרה. איזו צורה זו?' },
        { claim: eq('AB', 'BC'), reason: 'rhom-def' },
      ] },
    { id: 'w-a2', dir: 'prove', theorem: 'rhom-by-bisect', fig: WA2, given: `${PGT('ABCD')}. E על CB ו־F על CD, כך ש־CE = CF ו־AE = AF.`,
      facts: [...PGF('ABCD'), on('E', 'CB'), on('F', 'CD'), eq('CE', 'CF'), eq('AE', 'AF')], goal: RHOM('ABCD'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('CEA', 'CFA'), rows: [
          { claim: eq('CE', 'CF'), reason: 'given' },
          { claim: eq('AE', 'AF'), reason: 'given' },
          { claim: eq('CA', 'CA'), reason: 'common-side' },
          { claim: cong('CEA', 'CFA'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מעוין', goal: RHOM('ABCD'), rows: [
          { claim: eq(ang('ECA'), ang('FCA')), reason: 'cp-angles' },
          { claim: RHOM('ABCD'), reason: 'rhom-by-bisect', claimChips: HCH('ABCD') },
        ] },
      ] },
    { kind: 'num', id: 'w-a3', fig: WA3, given: 'ABCD מרובע. AB = BC = CD = DA, ו־∢ABC = 130°.',
      facts: [...SIDES('ABCD'), A('ABC', 130)], marks: [...SIDES('ABCD'), A('ABC', 130)],
      ask: 'חשבו את ∢BAC.', of: ang('BAC'), answer: 25, unit: '°',
      look: ['AB', 'BC', '∢ABC'], lookAsk: 'במשולש ABC: AB = BC. מה ידוע על ∢BAC ו־∢BCA?', tool: 'rhom-def',
      wrong: { 50: 'זו כל הזווית ∢A של המעוין. ∢BAC היא חצי ממנה.', 130: 'זו ∢ABC עצמה.', 65: 'סכום שתי הזוויות הוא 50°, לא 130°.' },
      steps: [
        { text: 'כל ארבע הצלעות שוות ← ABCD מעוין', claim: RHOM('ABCD'), reason: 'rhom-def' },
        { text: 'במשולש ABC: AB = BC, ולכן ∢BAC = ∢BCA', claim: eq(ang('BAC'), ang('BCA')), reason: 'iso-base-angles' },
        { text: '∢BAC + ∢BCA = 180° - 130° = 50°', reason: 'angle-sum' },
        { text: '∢BAC = 25° (חצי מ־50°)', claim: A('BAC', 25) },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
const XP = (() => { const P = rhO(9, 62), E = lerp(P.O, P.A, 0.5), F = lerp(P.O, P.C, 0.5); return { ...P, E, F }; })();
const EXAM = {
  id: 'exam', dir: 'prove', theorem: 'rhom-by-perp',
  fig: figure({ points: XP, draw: ['ABCDA', 'AEOFC', 'BOD', 'BE', 'ED', 'DF', 'FB'], tris: ['BOE', 'DOF'], long: ['AC', 'BD'], angles: ['AOB', 'BOC', 'COD', 'DOA'] }),
  given: 'ABCD מעוין. האלכסונים נחתכים ב־O. E על OA ו־F על OC, כך ש־OE = OF.',
  facts: [RHOM('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OA'), on('F', 'OC'), eq('OE', 'OF')],
  goal: RHOM('EBFD'),
  plan: 'סעיף א: האלכסונים של EBFD חוצים זה את זה ← מקבילית · סעיף ב: והם מאונכים ← מעוין',
  stages: [
    { title: 'סעיף א', goal: PG('EBFD'), rows: [
      { claim: PG('ABCD'), reason: 'rhom-pgram', claimChips: PCH('ABCD') },
      { claim: eq('BO', 'OD'), reason: 'pgram-diags' },
      { claim: eq('OE', 'OF'), reason: 'given' },
      { claim: PG('EBFD'), reason: 'pgram-by-diags', claimChips: PCH('EBFD'), why: 'במרובע EBFD האלכסונים הם EF ו־BD. O אמצע של שניהם — מקבילית.' },
    ] },
    { title: 'סעיף ב', goal: RHOM('EBFD'), rows: [
      { claim: perp('AC', 'BD'), reason: 'rhom-diags-perp', claimChips: [perp('AC', 'BD'), eq('AC', 'BD'), perp('AB', 'BC')] },
      { claim: RHOM('EBFD'), reason: 'rhom-by-perp', claimChips: HCH('EBFD'), why: 'EBFD מקבילית, והאלכסונים שלה (EF על AC, ו־BD) מאונכים — מעוין.' },
    ] },
  ],
};
// master: two heights from A (∢ABC = 65°): AE ⊥ BC, AF ⊥ DC
const MP = (() => {
  const s = 8, k = 65 * RAD, B = [0, 0], C = [s, 0], A0 = [s * Math.cos(k), s * Math.sin(k)], D = [A0[0] + s, A0[1]];
  return { A: A0, B, C, D, E: foot(A0, B, C), F: foot(A0, D, C) };
})();
const MASTER = {
  id: 'master', dir: 'prove', theorem: 'rhom-by-adjacent',
  fig: turned(figure({ points: MP, draw: ['AB', 'BEC', 'CFD', 'DA', 'AE', 'AF'], tris: ['ABE', 'ADF'] }), 180),
  given: `${PGT('ABCD')}. AE ⊥ BC ו־AF ⊥ DC (E על BC, F על DC), ו־AE = AF.`,
  facts: [...PGF('ABCD'), on('E', 'BC'), on('F', 'DC'), perp('AE', 'BC'), perp('AF', 'DC'), eq('AE', 'AF')],
  goal: RHOM('ABCD'),
  plan: 'זוויות ישרות + זוויות נגדיות במקבילית ← ז.צ.ז ← AB = AD ← מעוין',
  stages: [
    { title: 'סעיף א', goal: cong('ABE', 'ADF'), rows: [
      { claim: eq('AE', 'AF'), reason: 'given' },
      { claim: eq(ang('AEB'), ang('AFD'), 90), reason: 'perp-def', why: 'AE ⊥ BC ו־AF ⊥ DC: הזוויות ב־E וב־F ישרות.' },
      { claim: eq(ang('ABE'), ang('ADF')), reason: 'pgram-angles', why: '∢ABE היא ∢B של המקבילית ו־∢ADF היא ∢D: זוויות נגדיות.' },
      { claim: eq(ang('BAE'), ang('DAF')), reason: 'angle-sum', why: 'בשני המשולשים כבר יש שתי זוויות שוות, ולכן גם הזווית השלישית שווה.' },
      { claim: cong('ABE', 'ADF'), reason: 'asa', why: 'שתי זוויות (ב־A וב־E) והצלע AE שביניהן — ז.צ.ז.' },
    ] },
    { title: 'סעיף ב', goal: RHOM('ABCD'), rows: [
      { claim: eq('AB', 'AD'), reason: 'cp-sides' },
      { claim: RHOM('ABCD'), reason: 'rhom-by-adjacent', claimChips: HCH('ABCD'), why: 'ABCD מקבילית, ושתי צלעות סמוכות שלה שוות (AB = AD) — מעוין.' },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = figure({ points: rhO(7, 62), draw: ['ABCDA', 'AOC', 'BOD'] });
const PG_M = figure({ points: { A: [0, 0], B: [9, 0], C: [11.5, 4.5], D: [2.5, 4.5] }, draw: ['ABCDA', 'AC'] });
const MEMORY = [
  // הגדרה
  { id: 'm-hd-1', theorem: 'rhom-def', kind: 'complete', q: 'השלימו: מעוין הוא מרובע שבו ___ שוות.', choices: ['כל הצלעות', 'הצלעות הנגדיות', 'כל הזוויות'], answer: 0,
    why: 'כל ארבע הצלעות. צלעות נגדיות שוות יש בכל מקבילית.' },
  { id: 'm-hd-2', theorem: 'rhom-def', kind: 'follows', q: 'KLMN מעוין, KL = 6. מה עוד ידוע?', choices: ['LM = 6', 'KM = 6', 'LN = 6'], answer: 0,
    why: 'כל הצלעות שוות: LM = MN = NK = 6. KM ו־LN הם אלכסונים.' },
  { id: 'm-hd-3', theorem: 'rhom-def', kind: 'which', q: 'במרובע ABCD הוכחנו AB = BC = CD = DA. לפי מה הוא מעוין?',
    choices: ['הגדרת מעוין', 'מקבילית שבה שתי צלעות סמוכות שוות היא מעוין', 'מרובע שבו הצלעות הנגדיות שוות הוא מקבילית'], answer: 0,
    why: 'כל ארבע הצלעות שוות — בדיוק ההגדרה. (המשפט ההפוך מתחיל ממקבילית.)' },
  { id: 'm-hd-4', theorem: 'rhom-def', kind: 'enough', q: 'במרובע ABCD: AB = AD ו־CB = CD. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'שני זוגות של צלעות סמוכות שוות — זה דלתון. במעוין כל ארבע שוות.',
    counter: { fig: KITE_D, marks: [eq('AB', 'AD'), eq('CB', 'CD')], note: 'דלתון: AB = AD ו־CB = CD, אבל AB ≠ BC.' } },
  // מעוין הוא מקבילית
  { id: 'm-hp-1', theorem: 'rhom-pgram', kind: 'complete', q: 'השלימו: כל מעוין הוא גם ___.', choices: ['מקבילית', 'מלבן', 'ריבוע'], answer: 0,
    why: 'מקבילית. מלבן או ריבוע — רק כשיש זווית ישרה.' },
  { id: 'm-hp-2', theorem: 'rhom-pgram', kind: 'follows', q: 'ABCD מעוין, ∢A = 70°. מה עוד ידוע?', choices: ['∢C = 70°', '∢B = 70°', '∢C = 110°'], answer: 0,
    why: 'מעוין הוא מקבילית: זוויות נגדיות שוות. ∢B = 110°.' },
  { id: 'm-hp-3', theorem: 'rhom-pgram', kind: 'which', q: 'ABCD מעוין. למה AB ∥ DC?', fig: MF,
    choices: ['מעוין הוא מקבילית (הגדרת מקבילית)', 'הגדרת מעוין', 'האלכסונים במעוין מאונכים'], answer: 0,
    why: 'הגדרת המעוין מדברת על הצלעות השוות. המקבילות באות מהמקבילית.' },
  { id: 'm-hp-4', theorem: 'rhom-pgram', kind: 'enough', q: 'ABCD מקבילית. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'כל מעוין הוא מקבילית, אבל לא כל מקבילית היא מעוין.',
    counter: { fig: PG_M, marks: [par('AB', 'DC'), par('AD', 'BC')], note: 'מקבילית שבה AB ארוכה מ־AD — לא מעוין.' } },
  // האלכסונים מאונכים
  { id: 'm-hx-1', theorem: 'rhom-diags-perp', kind: 'which', q: 'ABCD מעוין, והאלכסונים נחתכים ב־O. לפי מה ∢AOB = 90°?', fig: MF,
    choices: ['האלכסונים במעוין מאונכים זה לזה', 'מקבילית שבה האלכסונים מאונכים היא מעוין', 'הגדרת מעוין'], answer: 0,
    why: 'המעוין ידוע, והזווית הישרה היא המסקנה — המשפט.' },
  { id: 'm-hx-2', theorem: 'rhom-diags-perp', kind: 'complete', q: 'השלימו: האלכסונים במעוין ___ זה לזה.', choices: ['מאונכים', 'שווים', 'מקבילים'], answer: 0,
    why: 'מאונכים. שווים — רק בריבוע.' },
  { id: 'm-hx-3', theorem: 'rhom-diags-perp', kind: 'follows', q: 'ABCD מעוין, האלכסונים נחתכים ב־O, ו־∢OBA = 25°. כמה ∢OAB?', choices: ['65°', '25°', '90°'], answer: 0,
    why: '∢AOB = 90°, ולכן ∢OAB = 180° - 90° - 25° = 65°.' },
  { id: 'm-hx-4', theorem: 'rhom-diags-perp', kind: 'enough', q: 'ABCD מקבילית. האם בטוח AC ⊥ BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'רק במעוין.',
    counter: { fig: figure({ points: { A: [0, 0], B: [9, 0], C: [11.5, 4.5], D: [2.5, 4.5] }, draw: ['ABCDA', 'AC', 'BD'] }), marks: [par('AB', 'DC'), par('AD', 'BC')], note: 'מקבילית: הזווית בין האלכסונים לא ישרה.' } },
  // האלכסונים חוצים את הזוויות
  { id: 'm-hb-1', theorem: 'rhom-diags-bisect', kind: 'which', q: 'ABCD מעוין. לפי מה ∢ABD = ∢CBD?', fig: MF,
    choices: ['האלכסונים במעוין חוצים את הזוויות', 'הגדרת חוצה זווית', 'זוויות מתחלפות בין מקבילים'], answer: 0,
    why: '"חוצה זווית" לא כתוב בנתון; האלכסון BD חוצה את ∢B כי ABCD מעוין.' },
  { id: 'm-hb-2', theorem: 'rhom-diags-bisect', kind: 'complete', q: 'השלימו: האלכסונים במעוין חוצים את ___.', choices: ['הזוויות', 'הצלעות', 'המעוין לשני מלבנים'], answer: 0,
    why: 'כל אלכסון חוצה את שתי הזוויות שבקצותיו.' },
  { id: 'm-hb-3', theorem: 'rhom-diags-bisect', kind: 'follows', q: 'KLMN מעוין, ∢K = 80°. כמה ∢LKM?', choices: ['40°', '80°', '50°'], answer: 0,
    why: 'האלכסון KM חוצה את ∢K: חצי מ־80°.' },
  { id: 'm-hb-4', theorem: 'rhom-diags-bisect', kind: 'enough', q: 'ABCD מקבילית. האם האלכסון AC בטוח חוצה את ∢A?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'רק במעוין. במקבילית רגילה החלק ליד הצלע הארוכה קטן יותר.',
    counter: { fig: PG_M, marks: [par('AB', 'DC'), par('AD', 'BC')], note: '∢BAC קטנה מ־∢DAC: AC לא חוצה את ∢A.' } },
  // מקבילית + צלעות סמוכות שוות
  { id: 'm-ha-1', theorem: 'rhom-by-adjacent', kind: 'which', q: 'ABCD מקבילית, ו־AB = AD. לפי מה ABCD מעוין?',
    choices: ['מקבילית שבה שתי צלעות סמוכות שוות היא מעוין', 'הגדרת מעוין', 'מקבילית שבה האלכסונים מאונכים היא מעוין'], answer: 0,
    why: 'יש מקבילית ושתי צלעות סמוכות שוות — המשפט ההפוך.' },
  { id: 'm-ha-2', theorem: 'rhom-by-adjacent', kind: 'complete', q: 'השלימו: מקבילית שבה שתי צלעות ___ שוות היא מעוין.', choices: ['סמוכות', 'נגדיות', 'מקבילות'], answer: 0,
    why: 'סמוכות. צלעות נגדיות שוות יש בכל מקבילית.' },
  { id: 'm-ha-3', theorem: 'rhom-by-adjacent', kind: 'follows', q: 'PQRS מקבילית, ו־PQ = QR. מה נובע?', choices: ['PQRS מעוין', 'PQRS מלבן', 'PR = QS'], answer: 0,
    why: 'PQ ו־QR נפגשות ב־Q: צלעות סמוכות.' },
  { id: 'm-ha-4', theorem: 'rhom-by-adjacent', kind: 'enough', q: 'ABCD מקבילית, ו־AB = DC. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'AB ו־DC נגדיות — הן שוות בכל מקבילית. צריך צלעות סמוכות.' },
  // מקבילית + אלכסונים מאונכים
  { id: 'm-hq-1', theorem: 'rhom-by-perp', kind: 'which', q: 'ABCD מקבילית, ו־AC ⊥ BD. לפי מה ABCD מעוין?',
    choices: ['מקבילית שבה האלכסונים מאונכים זה לזה היא מעוין', 'האלכסונים במעוין מאונכים זה לזה', 'הגדרת מעוין'], answer: 0,
    why: 'מהאלכסונים אל המעוין — המשפט ההפוך.' },
  { id: 'm-hq-2', theorem: 'rhom-by-perp', kind: 'complete', q: 'השלימו: מקבילית שבה האלכסונים ___ זה לזה היא מעוין.', choices: ['מאונכים', 'שווים', 'חוצים'], answer: 0,
    why: 'מאונכים. מקבילית עם אלכסונים שווים היא מלבן.' },
  { id: 'm-hq-3', theorem: 'rhom-by-perp', kind: 'follows', q: 'KLMN מקבילית, האלכסונים נחתכים ב־O, ו־∢KOL = 90°. מה נובע?', choices: ['KLMN מעוין', 'KLMN מלבן', 'KM = LN'], answer: 0,
    why: 'זווית ישרה בין האלכסונים של מקבילית — מעוין.' },
  { id: 'm-hq-4', theorem: 'rhom-by-perp', kind: 'enough', q: 'במרובע ABCD: AC ⊥ BD, וזה הכול. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'צריך קודם מקבילית. בדלתון האלכסונים מאונכים.',
    counter: { fig: KITE_D, marks: [perp('AC', 'BD')], note: 'דלתון: AC ⊥ BD, אבל הוא לא מעוין.' } },
  // מקבילית + אלכסון חוצה זווית
  { id: 'm-hc-1', theorem: 'rhom-by-bisect', kind: 'which', q: 'ABCD מקבילית, ו־∢BAC = ∢DAC. לפי מה ABCD מעוין?',
    choices: ['מקבילית שבה אלכסון חוצה את זווית המקבילית היא מעוין', 'האלכסונים במעוין חוצים את הזוויות', 'זוויות נגדיות במקבילית שוות'], answer: 0,
    why: 'האלכסון AC חוצה את ∢A של המקבילית — המשפט ההפוך.' },
  { id: 'm-hc-2', theorem: 'rhom-by-bisect', kind: 'complete', q: 'השלימו: מקבילית שבה אלכסון ___ את זווית המקבילית היא מעוין.', choices: ['חוצה', 'מאונך ל', 'שווה ל'], answer: 0,
    why: 'חוצה: שתי הזוויות משני צדי האלכסון שוות.' },
  { id: 'm-hc-3', theorem: 'rhom-by-bisect', kind: 'follows', q: 'PQRS מקבילית, ו־QS חוצה את ∢PQR. מה נובע?', choices: ['PQRS מעוין', 'PQRS מלבן', 'PR = QS'], answer: 0,
    why: 'אלכסון חוצה זווית של מקבילית — מעוין.' },
  { id: 'm-hc-4', theorem: 'rhom-by-bisect', kind: 'enough', q: 'במרובע ABCD האלכסון AC חוצה את ∢A ואת ∢C, וזה הכול. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'בלי מקבילית זה יכול להיות דלתון: גם בו האלכסון הראשי חוצה את זוויות הראש.',
    counter: { fig: KITE_D, marks: [bis('AC', 'BAD')], note: 'דלתון: AC חוצה את ∢A ואת ∢C, אבל הוא לא מעוין.' } },
];

/* hint 1's question for this chapter's own reasons (problem.js only knows the shared ones) */
const ASKS = {
  'rhom-def': 'אלה צלעות של המעוין. מה ידוע על כל הצלעות במעוין?',
  'rhom-pgram': 'מעוין הוא גם…? כך מותר להשתמש בתכונות של מקבילית.',
  'rhom-diags-perp': 'אלה האלכסונים של המעוין. מה הזווית ביניהם?',
  'rhom-diags-bisect': 'הזוויות האלה הן משני צדי אלכסון של המעוין, באותו קודקוד. מה האלכסון עושה לזווית?',
  'rhom-by-adjacent': 'כבר הוכחנו שזו מקבילית? יש שתי צלעות סמוכות שוות?',
  'rhom-by-perp': 'כבר הוכחנו שזו מקבילית? מה ידוע על הזווית בין האלכסונים?',
  'rhom-by-bisect': 'כבר הוכחנו שזו מקבילית? האלכסון חוצה זווית?',
  'pgram-angles': 'אילו זוויות של המקבילית נמצאות זו מול זו?',
  'pgram-diags': 'O מפגש האלכסונים של המקבילית. מה האלכסונים עושים זה לזה?',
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
  id: 'g9-rhombus', grade: 9, n: 8, name: 'מעוין', when: 'מרץ', months: [3],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'alternate', 'corresponding',
    'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles',
    'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-adjacent', 'pgram-diags', 'pgram-by-sides', 'pgram-by-pair', 'pgram-by-diags',
    'rect-def', 'rect-pgram', 'rect-diags', 'rect-by-right', 'rect-by-diags',
    'rhom-def', 'rhom-pgram', 'rhom-diags-perp', 'rhom-diags-bisect', 'rhom-by-adjacent', 'rhom-by-perp', 'rhom-by-bisect'],
  cards: ['rhom', 'rhom-def', 'rhom-pgram', 'rhom-diags-perp', 'rhom-diags-bisect', 'rhom-by-adjacent', 'rhom-by-perp', 'rhom-by-bisect', 'pgram-angles', 'pgram-diags', 'pgram-by-diags', 'perp-def'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
