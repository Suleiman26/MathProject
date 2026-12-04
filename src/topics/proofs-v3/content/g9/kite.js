/* Grade 9 · chapter 1: דלתון (ספטמבר, פריסת משרד החינוך תשפ"ז כיתה ט: "דלתון: הכרת הדלתון, זוויות בדלתון, האלכסון
   הראשי בדלתון"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons (the table, fitted to the grade 9 shape pattern):
     1 הגדרה: איך מוכיחים שמרובע הוא דלתון (+ מספיק או לא?) — the only way to prove a kite is its definition
       (docs/proofs/ministry-theorems.md: "No 'a quadrilateral is a kite if…' theorem exists in any official source")
     2 זוויות בדלתון — a property (אם זה דלתון, אז…)
     3 האלכסון הראשי — a property (אם זה דלתון, אז…)
   then "כמו במבחן" and the later-day master question (both משתמשים בצורה: a 'prove the kite' exam needs two
   congruences = four triangles in one drawing, and the board's "same side in both triangles" chip needs the side in every
   triangle of the drawing — so the long 'prove' proofs live in lesson 1, cut into stages).
   Every problem says its direction (dir): 'use' = the kite is in the given, 'prove' = the kite is the צ״ל.
   A kite in the given is written like a school test: "ABCD דלתון (AB = AD, CB = CD)" — the brackets say which corners
   are the heads (A, C), and the checking rules need them (model/rules/kite.js).
   Wording (docs/proofs/ministry-theorems.md): G1 [ת] definition · G2, G3 [ת] · G4 [ח8] p.66 · B1 [ת] (ניצב).
   Checking rules: model/rules/kite.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, mid, bis, on, perp, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** Kite points: heads X [0,0] and Y [len,0] (the main diagonal on the x-axis), side corners B [p,h] and D [p,-h].
    `names` = X B Y D in order around the kite. */
const kp = (len, p, h, names = 'ABCD') => { const [X, B, Y, D] = [...names]; return { [X]: [0, 0], [B]: [p, h], [Y]: [len, 0], [D]: [p, -h] }; };
/** A kite with its main diagonal: the two triangles of the main diagonal. */
const KD = (len, p, h, names = 'ABCD', deg = 0, flip = false) => {
  const [X, B, Y, D] = [...names];
  return turned(figure({ points: kp(len, p, h, names), draw: [X + B + Y + D + X, X + Y], tris: [X + B + Y, X + D + Y] }), deg, flip);
};
/** A kite with both diagonals meeting at O, and the triangles `tris` (default: the four small ones on the main diagonal). */
const KO = (len, p, h, names = 'ABCDO', deg = 0, tris, flip = false) => {
  const [X, B, Y, D, O] = [...names];
  const points = { ...kp(len, p, h, names.slice(0, 4)), [O]: [p, 0] };
  return turned(figure({ points, draw: [X + B + Y + D + X, X + O + Y, B + O + D], tris: tris || [X + O + B, X + O + D] }), deg, flip);
};

const KITE = (p) => shape('kite', p);
/** Claim chips for "… דלתון": the kite, and two shapes it is not. */
const KCH = (p) => [KITE(p), shape('parallelogram', p), shape('rhombus', p)];

/* ── the chapter's cards ───────────────────────────────────────────────── */
const CARD_FIG = KO(10, 2.5, 3.5, 'ABCDO', 0, ['ABC', 'ADC']);
const SIDE_FIG = KD(9, 3.5, 3);
export const CARDS = [
  {
    id: 'kite', kind: 'shape', short: 'דלתון', gender: 'm', group: 'shape', src: 'G1–G4',
    props: ['זוויות הצד שוות זו לזו', 'האלכסון הראשי חוצה את זוויות הראש', 'האלכסון הראשי חוצה את האלכסון המשני ומאונך לו', 'האלכסון הראשי מחלק את הדלתון לשני משולשים חופפים'],
    suffices: ['שני זוגות זרים של צלעות סמוכות שוות (ההגדרה)'],
    note: 'אין משפט אחר: את שני הזוגות מוכיחים, לרוב בעזרת חפיפה.',
    fig: CARD_FIG, marks: [eq('AB', 'AD'), eq('CB', 'CD')],
  },
  {
    id: 'kite-def', short: 'הגדרת דלתון', name: 'הגדרה', group: 'definition', src: 'G1',
    plain: 'מרובע עם שני זוגות של צלעות סמוכות שוות, בלי צלע ששייכת לשני הזוגות. הקדקודים שבהם נפגשות הצלעות השוות הם הקדקודים הראשיים.',
    if: 'הדלתון הוא מרובע', then: 'שלו שני זוגות זרים של צלעות סמוכות השוות זו לזו.',
    when: 'בשני הכיוונים: ABCD דלתון ← AB = AD ו־CB = CD; הוכחנו שני זוגות כאלה ← ABCD דלתון.',
    fig: SIDE_FIG, marks: [eq('AB', 'AD'), eq('CB', 'CD')], example: { claim: KITE('ABCD'), reason: 'kite-def' },
  },
  {
    id: 'kite-side-angles', short: 'זוויות הצד בדלתון', name: 'משפט · דלתון', group: 'theorem', src: 'G2', oneColour: true,
    plain: 'בדלתון, שתי הזוויות שבקדקודים שאינם ראשיים (זוויות הצד) שוות.',
    if: 'זוויות הצד בדלתון', then: 'שוות זו לזו.',
    when: 'יודעים שהמרובע דלתון, וצריך זוויות שוות בשני הקדקודים שאינם ראשיים (ב־ABCD עם AB = AD: ∢B ו־∢D).',
    fig: SIDE_FIG, marks: [eq('AB', 'AD'), eq('CB', 'CD'), eq(ang('ABC'), ang('ADC'))], example: { claim: eq(ang('ABC'), ang('ADC')), reason: 'kite-side-angles' },
  },
  {
    id: 'kite-main-diag', short: 'האלכסון הראשי בדלתון', name: 'משפט · דלתון', group: 'theorem', src: 'G3', oneColour: true,
    plain: 'האלכסון שמחבר את שני הקדקודים הראשיים חוצה את זוויות הראש, חוצה את האלכסון השני ומאונך לו.',
    if: 'האלכסון הראשי של הדלתון', then: 'חוצה את זוויות הראש, חוצה את האלכסון המשני ומאונך לו.',
    when: 'יודעים שהמרובע דלתון, ובשאלה יש אלכסון: זוויות ליד הקדקוד הראשי, אמצע האלכסון המשני או זווית ישרה.',
    fig: CARD_FIG, marks: [bis('AC', 'BAD'), mid('O', 'BD'), perp('AC', 'BD')], example: { claim: perp('AC', 'BD'), reason: 'kite-main-diag' },
  },
  {
    id: 'kite-cong', short: 'האלכסון הראשי מחלק לשני משולשים חופפים', name: 'משפט · דלתון', group: 'theorem', src: 'G4', oneColour: true,
    plain: 'האלכסון הראשי חותך את הדלתון לשני משולשים חופפים.',
    if: 'האלכסון הראשי בדלתון', then: 'מחלק את הדלתון לשני משולשים חופפים.',
    when: 'יודעים שהמרובע דלתון, וצריך את שני המשולשים שמשני צדי האלכסון הראשי (או צלע / זווית מתאימה בהם).',
    fig: SIDE_FIG, marks: [cong('ABC', 'ADC')], example: { claim: cong('ABC', 'ADC'), reason: 'kite-cong' },
  },
  {
    id: 'perp-def', short: 'ישרים מאונכים', name: 'הגדרה', group: 'definition', src: 'B1', oneColour: true,
    plain: 'שני ישרים מאונכים? בנקודה שבה הם נחתכים יש זוויות ישרות (90°).',
    if: 'ישר (או קטע) ניצב לישר (או קטע) אחר', then: 'אם הם נחתכים בזווית ישרה.',
    when: 'כתוב בנתון ⊥ — בנקודת החיתוך כותבים את הזוויות הישרות.',
    fig: figure({ points: { A: [0, 0], C: [8, 0], B: [3, 3], D: [3, -2.4], O: [3, 0] }, draw: ['AOC', 'BOD'], angles: ['AOB', 'AOD'] }),
    marks: [perp('AC', 'BD')], example: { claim: eq(ang('AOB'), ang('AOD'), 90), reason: 'perp-def' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the definition — and how to prove that a quadrilateral is a kite ── */
const L1 = {
  id: 'def', n: 1, name: 'הגדרה: איך מוכיחים שמרובע הוא דלתון', theorem: 'kite-def', introduces: ['kite-def', 'kite', 'perp-def'],
  example: {
    whyRow: 6, whyChoices: ['kite-def', 'cp-sides'],
    problem: {
      id: 'd-ex', dir: 'prove', fig: KD(10, 2.5, 3.5), given: 'ABCD מרובע. האלכסון AC חוצה את ∢BAD ואת ∢BCD.',
      facts: [bis('AC', 'BAD'), bis('CA', 'BCD')], goal: KITE('ABCD'),
      plan: 'שלב א: חפיפה (ז.צ.ז) ← שלב ב: שני זוגות של צלעות סמוכות שוות ← דלתון',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'ADC'), rows: [
          { claim: eq(ang('BAC'), ang('DAC')), reason: 'bisector', why: 'AC חוצה את ∢BAD, ולכן שתי הזוויות ב־A שוות.' },
          { claim: eq('AC', 'AC'), reason: 'common-side', why: 'AC היא צלע בשני המשולשים.' },
          { claim: eq(ang('BCA'), ang('DCA')), reason: 'bisector', why: 'CA חוצה את ∢BCD, ולכן שתי הזוויות ב־C שוות.' },
          { claim: cong('ABC', 'ADC'), reason: 'asa', why: 'שתי זוויות (ב־A וב־C) והצלע AC שביניהן — ז.צ.ז.' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('ABCD'), rows: [
          { claim: eq('AB', 'AD'), reason: 'cp-sides', why: 'AB ו־AD הן צלעות מתאימות במשולשים החופפים.' },
          { claim: eq('CB', 'CD'), reason: 'cp-sides', why: 'CB ו־CD הן צלעות מתאימות במשולשים החופפים.' },
          { claim: KITE('ABCD'), reason: 'kite-def', claimChips: KCH('ABCD'),
            why: 'AB = AD (נפגשות ב־A) ו־CB = CD (נפגשות ב־C): שני זוגות של צלעות סמוכות שוות, ואין צלע בשני הזוגות. לפי ההגדרה — דלתון.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'd-p1', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD מרובע … הוכיחו ש־ABCD דלתון". מה עושים?',
      choices: ['מוכיחים את הצורה: מראים שני זוגות של צלעות סמוכות שוות', 'משתמשים בצורה: כותבים "AB = AD כי ABCD דלתון"'], answer: 0,
      why: 'הדלתון הוא מה שצריך להוכיח, ולכן אסור להשתמש בו. מוכיחים את מה שמספיק: שני זוגות של צלעות סמוכות שוות.' },
    { id: 'd-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD ידוע רק ש־AB = AD. האם ABCD בטוח דלתון?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'צריך שני זוגות של צלעות סמוכות שוות. כאן יש רק זוג אחד.',
      counter: { fig: figure({ points: { A: [0, 0], B: [3, 4], C: [9, 1.5], D: [3, -4] }, draw: ['ABCDA'] }), marks: [eq('AB', 'AD')], note: 'AB = AD, אבל CB ו־CD שונות: זה לא דלתון.' } },
    { id: 'd-p3', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB = CD ו־BC = DA. האם ABCD בטוח דלתון?', choices: ['כן, יש שני זוגות שווים', 'לא בהכרח'], answer: 1,
      why: 'אלה זוגות של צלעות נגדיות, לא סמוכות. מרובע כזה הוא מקבילית (תלמדו עליה בהמשך) — לא דלתון.',
      counter: { fig: figure({ points: { A: [0, 0], B: [6.5, 0], C: [8.5, 3.5], D: [2, 3.5] }, draw: ['ABCDA'] }), marks: [eq('AB', 'CD'), eq('BC', 'DA')], note: 'AB = CD ו־BC = DA, אבל זו מקבילית: אין בה זוג של צלעות סמוכות שוות.' } },
  ],
  complete: [
    { id: 'd-c1', dir: 'prove', fig: KO(9, 3.5, 3, 'ABCDO', 90, ['COB', 'COD']), given: 'במרובע ABCD האלכסונים AC ו־BD מאונכים ונחתכים בנקודה O. O אמצע BD, ו־AB = AD.',
      facts: [perp('AC', 'BD'), on('O', 'AC'), mid('O', 'BD'), eq('AB', 'AD')], goal: KITE('ABCD'),
      plan: 'זוג אחד כבר בנתון (AB = AD) ← שלב א: חפיפה (צ.ז.צ) ← שלב ב: CB = CD ← דלתון',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('COB', 'COD'), rows: [
          { claim: eq(ang('COB'), ang('COD'), 90), reason: 'perp-def', why: 'AC ⊥ BD, ולכן בנקודת החיתוך O הזוויות ישרות.' },
          { claim: eq('BO', 'OD'), reason: 'midpoint' },
          { claim: eq('CO', 'CO'), reason: 'common-side' },
          { claim: cong('COB', 'COD'), reason: 'sas' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('ABCD'), rows: [
          { claim: eq('CB', 'CD'), reason: 'cp-sides' },
          { claim: KITE('ABCD'), reason: 'kite-def', claimChips: KCH('ABCD'), why: 'AB = AD (נתון) ו־CB = CD: שני זוגות של צלעות סמוכות שוות — דלתון.' },
        ] },
      ] },
    { id: 'd-c2', dir: 'prove', fig: KD(11, 4, 3.2, 'ABCD', 180), given: 'ABCD מרובע. CA חוצה את ∢BCD, ו־CB = CD.',
      facts: [bis('CA', 'BCD'), eq('CB', 'CD')], goal: KITE('ABCD'),
      plan: 'זוג אחד בנתון (CB = CD) ← שלב א: חפיפה (צ.ז.צ) ← שלב ב: AB = AD ← דלתון',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('CBA', 'CDA'), rows: [
          { claim: eq('CB', 'CD'), reason: 'given' },
          { claim: eq(ang('BCA'), ang('DCA')), reason: 'bisector' },
          { claim: eq('CA', 'CA'), reason: 'common-side' },
          { claim: cong('CBA', 'CDA'), reason: 'sas' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('ABCD'), rows: [
          { claim: eq('AB', 'AD'), reason: 'cp-sides' },
          { claim: KITE('ABCD'), reason: 'kite-def', claimChips: KCH('ABCD'), why: 'CB = CD ו־AB = AD: שני זוגות של צלעות סמוכות שוות — דלתון.',
            reasonChips: ['kite-def', 'cp-sides', 'given'] },
        ] },
      ] },
  ],
  alone: [
    { id: 'd-a1', dir: 'prove', fig: KD(10, 4, 2.8, 'PQRS', 90), given: 'PQRS מרובע. PR חוצה את ∢QPS, ו־PQ = PS.',
      facts: [bis('PR', 'QPS'), eq('PQ', 'PS')], goal: KITE('PQRS'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('PQR', 'PSR'), rows: [
          { claim: eq('PQ', 'PS'), reason: 'given' },
          { claim: eq(ang('QPR'), ang('SPR')), reason: 'bisector' },
          { claim: eq('PR', 'PR'), reason: 'common-side' },
          { claim: cong('PQR', 'PSR'), reason: 'sas' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('PQRS'), rows: [
          { claim: eq('RQ', 'RS'), reason: 'cp-sides' },
          { claim: KITE('PQRS'), reason: 'kite-def', claimChips: KCH('PQRS'), why: 'PQ = PS ו־RQ = RS: שני זוגות של צלעות סמוכות שוות — דלתון.' },
        ] },
      ] },
    { id: 'd-a2', dir: 'prove', fig: KO(10, 2.5, 3.5, 'EFGHO', -90, ['GOF', 'GOH']), given: 'במרובע EFGH האלכסונים EG ו־FH מאונכים ונחתכים בנקודה O. O אמצע FH, ו־EF = EH.',
      facts: [perp('EG', 'FH'), on('O', 'EG'), mid('O', 'FH'), eq('EF', 'EH')], goal: KITE('EFGH'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('GOF', 'GOH'), rows: [
          { claim: eq(ang('GOF'), ang('GOH'), 90), reason: 'perp-def', why: 'EG ⊥ FH, ולכן בנקודת החיתוך O הזוויות ישרות.', ask: 'מה כתוב בנתון על האלכסונים EG ו־FH?' },
          { claim: eq('FO', 'OH'), reason: 'midpoint' },
          { claim: eq('GO', 'GO'), reason: 'common-side' },
          { claim: cong('GOF', 'GOH'), reason: 'sas' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('EFGH'), rows: [
          { claim: eq('GF', 'GH'), reason: 'cp-sides' },
          { claim: KITE('EFGH'), reason: 'kite-def', claimChips: KCH('EFGH'), why: 'EF = EH (נתון) ו־GF = GH: שני זוגות של צלעות סמוכות שוות — דלתון.' },
        ] },
      ] },
    { id: 'd-a3', dir: 'prove', fig: KD(9, 3.5, 3, 'KLMN', 200, true), given: 'KLMN מרובע. האלכסון KM חוצה את ∢LKN ואת ∢LMN.',
      facts: [bis('KM', 'LKN'), bis('MK', 'LMN')], goal: KITE('KLMN'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('KLM', 'KNM'), rows: [
          { claim: eq(ang('LKM'), ang('NKM')), reason: 'bisector' },
          { claim: eq('KM', 'KM'), reason: 'common-side' },
          { claim: eq(ang('LMK'), ang('NMK')), reason: 'bisector' },
          { claim: cong('KLM', 'KNM'), reason: 'asa' },
        ] },
        { title: 'שלב ב: דלתון', goal: KITE('KLMN'), rows: [
          { claim: eq('KL', 'KN'), reason: 'cp-sides' },
          { claim: eq('ML', 'MN'), reason: 'cp-sides' },
          { claim: KITE('KLMN'), reason: 'kite-def', claimChips: KCH('KLMN'), why: 'KL = KN ו־ML = MN: שני זוגות של צלעות סמוכות שוות — דלתון.' },
        ] },
      ] },
  ],
};

/* ── lesson 2: the angles of a kite ───────────────────────────────────── */
const K2 = kp(10, 2.5, 3.5);
const K2E = lerp(K2.B, K2.A, 0.7), K2F = lerp(K2.D, K2.A, 0.7);
const K3 = kp(10, 4, 2.8);
const K3K = lerp(K3.B, K3.C, 0.25), K3L = lerp(K3.D, K3.C, 0.25);
const K4 = kp(10, 3, 3.6, 'KLMN');
const K4P = lerp(K4.L, K4.M, 0.7), K4R = lerp(K4.N, K4.M, 0.7);
const K5 = kp(9, 3.5, 3, 'BADC');                     // heads B and D, side corners A and C
const K5E = lerp(K5.A, K5.D, 0.25), K5F = lerp(K5.C, K5.D, 0.25);
const K6 = kp(11, 4, 3.2, 'PQRS');
const K6T = lerp(K6.Q, K6.R, 0.25), K6U = lerp(K6.S, K6.R, 0.25);
const L2 = {
  id: 'angles', n: 2, name: 'זוויות בדלתון', theorem: 'kite-side-angles', introduces: ['kite-side-angles'],
  example: {
    whyRow: 2, whyChoices: ['kite-side-angles', 'kite-main-diag'],
    problem: {
      id: 'g-ex', dir: 'use', fig: figure({ points: { ...K2, E: K2E, F: K2F }, draw: ['AEB', 'BC', 'CD', 'DFA', 'CE', 'CF'], tris: ['CBE', 'CDF'] }),
      given: 'ABCD דלתון (AB = AD, CB = CD). E על AB ו־F על AD, כך ש־∢BCE = ∢DCF.',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('E', 'AB'), on('F', 'AD'), eq(ang('BCE'), ang('DCF'))], goal: eq('CE', 'CF'),
      plan: 'משתמשים בדלתון: זוויות הצד שוות ← ז.צ.ז ← CE = CF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('CBE', 'CDF'), rows: [
          { claim: eq(ang('BCE'), ang('DCF')), reason: 'given', why: 'כתוב בנתון.' },
          { claim: eq('CB', 'CD'), reason: 'given', why: 'כתוב בנתון: זה אחד משני הזוגות של הדלתון.' },
          { claim: eq(ang('CBE'), ang('CDF')), reason: 'kite-side-angles', look: ['∢CBE', '∢CDF'],
            why: 'ABCD דלתון, והקדקודים הראשיים A ו־C. ∢CBE היא זווית הצד ב־B (E על AB), ו־∢CDF היא זווית הצד ב־D: זוויות הצד בדלתון שוות.' },
          { claim: cong('CBE', 'CDF'), reason: 'asa', why: 'שתי זוויות (ב־C וב־B) והצלע CB שביניהן — ז.צ.ז.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CE', 'CF'), rows: [
          { claim: eq('CE', 'CF'), reason: 'cp-sides', why: 'CE ו־CF נמצאות מול הזוויות השוות ∢CBE ו־∢CDF: צלעות מתאימות במשולשים החופפים.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'g-p1', kind: 'which', q: 'ABCD דלתון (AB = AD, CB = CD). אילו זוויות בטוח שוות?', fig: turned(figure({ points: kp(9, 3.5, 3), draw: ['ABCDA'] }), 90), marks: [eq('AB', 'AD'), eq('CB', 'CD')],
      choices: ['∢ABC = ∢ADC', '∢BAD = ∢BCD', '∢ABC = ∢BAD'], answer: 0,
      why: 'זוויות הצד: ב־B וב־D, שם נפגשות שתי צלעות לא שוות. זוויות הראש ∢A ו־∢C בדרך כלל שונות זו מזו.' },
    { id: 'g-p2', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD דלתון (AB = AD, CB = CD) … הוכיחו: ∢ABC = ∢ADC". מה עושים?',
      choices: ['משתמשים בצורה: היא כתובה בנתון', 'מוכיחים את הצורה: היא מה שצריך להוכיח'], answer: 0,
      why: 'הדלתון כתוב בנתון. לכן משתמשים בתכונות שלו — כאן: זוויות הצד בדלתון שוות.' },
  ],
  complete: [
    { id: 'g-c1', dir: 'use', fig: KD(11, 4, 3.2, 'ABCD', 90), given: 'ABCD דלתון (AB = AD, CB = CD).',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD')], goal: eq(ang('ABC'), ang('ADC')),
      plan: 'כך מוכיחים את המשפט עצמו: 3 צלעות ← חפיפה (צ.צ.צ) ← זוויות מתאימות',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'ADC'), rows: [
          { claim: eq('AB', 'AD'), reason: 'given' },
          { claim: eq('CB', 'CD'), reason: 'given' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('ABC', 'ADC'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('ABC'), ang('ADC')), rows: [
          { claim: eq(ang('ABC'), ang('ADC')), reason: 'cp-angles', reasonChips: ['cp-angles', 'given', 'common-side'] },
        ] },
      ] },
    { id: 'g-c2', dir: 'use', fig: turned(figure({ points: { ...K3, K: K3K, L: K3L }, draw: ['AB', 'BKC', 'CLD', 'DA', 'AK', 'AL'], tris: ['ABK', 'ADL'] }), 180),
      given: 'ABCD דלתון (AB = AD, CB = CD). K על BC ו־L על DC, כך ש־BK = DL.',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('K', 'BC'), on('L', 'DC'), eq('BK', 'DL')], goal: eq('AK', 'AL'),
      plan: 'זוויות הצד שוות ← 2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ) ← AK = AL',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABK', 'ADL'), rows: [
          { claim: eq('AB', 'AD'), reason: 'given' },
          { claim: eq(ang('ABK'), ang('ADL')), reason: 'kite-side-angles', why: 'ABCD דלתון: זוויות הצד ∢B ו־∢D שוות (K על BC, L על DC).' },
          { claim: eq('BK', 'DL'), reason: 'given' },
          { claim: cong('ABK', 'ADL'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AK', 'AL'), rows: [
          { claim: eq('AK', 'AL'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'g-a1', dir: 'use', fig: turned(figure({ points: { ...K4, P: K4P, R: K4R }, draw: ['KL', 'LPM', 'MRN', 'NK', 'KP', 'KR'], tris: ['KLP', 'KNR'] }), 90),
      given: 'KLMN דלתון (KL = KN, ML = MN). P על LM ו־R על NM, כך ש־∢LKP = ∢NKR.',
      facts: [KITE('KLMN'), eq('KL', 'KN'), eq('ML', 'MN'), on('P', 'LM'), on('R', 'NM'), eq(ang('LKP'), ang('NKR'))], goal: eq('KP', 'KR'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('KLP', 'KNR'), rows: [
          { claim: eq(ang('LKP'), ang('NKR')), reason: 'given' },
          { claim: eq('KL', 'KN'), reason: 'given' },
          { claim: eq(ang('KLP'), ang('KNR')), reason: 'kite-side-angles', why: 'KLMN דלתון (הקדקודים הראשיים K ו־M): זוויות הצד ∢L ו־∢N שוות.', ask: 'KLMN דלתון. אילו זוויות שלו שוות?' },
          { claim: cong('KLP', 'KNR'), reason: 'asa' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('KP', 'KR'), rows: [
          { claim: eq('KP', 'KR'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'g-a2', dir: 'use', fig: turned(figure({ points: { ...K5, E: K5E, F: K5F }, draw: ['BA', 'AED', 'DFC', 'CB', 'BE', 'BF'], tris: ['BAE', 'BCF'] }), 30),
      given: 'ABCD דלתון (BA = BC, DA = DC). E על AD ו־F על CD, כך ש־AE = CF.',
      facts: [KITE('ABCD'), eq('BA', 'BC'), eq('DA', 'DC'), on('E', 'AD'), on('F', 'CD'), eq('AE', 'CF')], goal: eq('BE', 'BF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BAE', 'BCF'), rows: [
          { claim: eq('BA', 'BC'), reason: 'given' },
          { claim: eq(ang('BAE'), ang('BCF')), reason: 'kite-side-angles', why: 'כאן הקדקודים הראשיים הם B ו־D, ולכן זוויות הצד הן ∢A ו־∢C — והן שוות.', ask: 'מהם הקדקודים הראשיים כאן, ואילו זוויות הן זוויות הצד?' },
          { claim: eq('AE', 'CF'), reason: 'given' },
          { claim: cong('BAE', 'BCF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('BE', 'BF'), rows: [
          { claim: eq('BE', 'BF'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'g-a3', dir: 'use', fig: turned(figure({ points: { ...K6, T: K6T, U: K6U }, draw: ['PQ', 'QTR', 'RUS', 'SP', 'PT', 'PU'], tris: ['PQT', 'PSU'] }), 170, true),
      given: 'PQRS דלתון (PQ = PS, RQ = RS). T על QR ו־U על SR, כך ש־QT = SU.',
      facts: [KITE('PQRS'), eq('PQ', 'PS'), eq('RQ', 'RS'), on('T', 'QR'), on('U', 'SR'), eq('QT', 'SU')], goal: eq(ang('QPT'), ang('SPU')),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('PQT', 'PSU'), rows: [
          { claim: eq('PQ', 'PS'), reason: 'given' },
          { claim: eq(ang('PQT'), ang('PSU')), reason: 'kite-side-angles', why: 'PQRS דלתון (הקדקודים הראשיים P ו־R): זוויות הצד ∢Q ו־∢S שוות.' },
          { claim: eq('QT', 'SU'), reason: 'given' },
          { claim: cong('PQT', 'PSU'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('QPT'), ang('SPU')), rows: [
          { claim: eq(ang('QPT'), ang('SPU')), reason: 'cp-angles' },
        ] },
      ] },
  ],
};

/* ── lesson 3: the main diagonal ──────────────────────────────────────── */
const K7 = kp(10, 4, 2.8);
const K7P = lerp(K7.A, K7.B, 0.75), K7Q = lerp(K7.A, K7.D, 0.75);
const L3 = {
  id: 'diag', n: 3, name: 'האלכסון הראשי', theorem: 'kite-main-diag', introduces: ['kite-main-diag', 'kite-cong'],
  example: {
    whyRow: 1, whyChoices: ['kite-main-diag', 'kite-side-angles'],
    problem: {
      id: 'm-ex', dir: 'use', fig: figure({ points: { ...kp(9, 3.5, 3), E: [5, 0] }, draw: ['ABCDA', 'AEC', 'BE', 'DE'], tris: ['ABE', 'ADE'] }),
      given: 'ABCD דלתון (AB = AD, CB = CD). E נקודה על האלכסון AC.',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('E', 'AC')], goal: eq('EB', 'ED'),
      plan: 'האלכסון הראשי חוצה את זווית הראש ← צ.ז.צ ← EB = ED',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'ADE'), rows: [
          { claim: eq('AB', 'AD'), reason: 'given', why: 'כתוב בנתון. לכן A ו־C הם הקדקודים הראשיים, ו־AC הוא האלכסון הראשי.' },
          { claim: eq(ang('BAE'), ang('DAE')), reason: 'kite-main-diag', look: ['∢BAE', '∢DAE'],
            why: 'AC הוא האלכסון הראשי, והאלכסון הראשי חוצה את זווית הראש ∢BAD. E על AC, ולכן ∢BAE = ∢DAE.' },
          { claim: eq('AE', 'AE'), reason: 'common-side', why: 'AE היא צלע בשני המשולשים.' },
          { claim: cong('ABE', 'ADE'), reason: 'sas', why: 'שתי צלעות (AB, AE) והזווית שביניהן (∢BAE) — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('EB', 'ED'), rows: [
          { claim: eq('EB', 'ED'), reason: 'cp-sides', why: 'EB ו־ED נמצאות מול הזוויות השוות ∢BAE ו־∢DAE: צלעות מתאימות.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'm-p1', kind: 'follows', q: 'ABCD דלתון (AB = AD, CB = CD), והאלכסונים נחתכים ב־O. מה נכון?', fig: KO(10, 2.5, 3.5, 'ABCDO', 90, []), marks: [eq('AB', 'AD'), eq('CB', 'CD')],
      choices: ['BO = OD ו־AC ⊥ BD', 'AO = OC ו־AC ⊥ BD', 'AO = OC ו־BO = OD'], answer: 0,
      why: 'האלכסון הראשי AC חוצה את האלכסון המשני BD ומאונך לו. את AC עצמו אף אחד לא חוצה: AO ≠ OC.' },
    { id: 'm-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים מאונכים זה לזה. האם ABCD בטוח דלתון?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'בדלתון האלכסונים מאונכים, אבל לא כל מרובע עם אלכסונים מאונכים הוא דלתון.',
      counter: { fig: figure({ points: { A: [0, 0], B: [3, 3], C: [10, 0], D: [3, -5], O: [3, 0] }, draw: ['ABCDA', 'AOC', 'BOD'] }), marks: [perp('AC', 'BD')], note: 'AC ⊥ BD, אבל אף אלכסון לא חוצה את השני — ו־AB ≠ AD, CB ≠ CD: זה לא דלתון.' } },
  ],
  complete: [
    { id: 'm-c1', dir: 'use', fig: turned(figure({ points: { ...kp(11, 4, 3.2), O: [4, 0], K: [7.5, 0] }, draw: ['ABCDA', 'AOKC', 'BOD', 'BK', 'DK'], tris: ['BOK', 'DOK'] }), 90),
      given: 'ABCD דלתון (AB = AD, CB = CD). האלכסונים נחתכים בנקודה O, ו־K על OC.',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('O', 'AC'), on('O', 'BD'), on('K', 'OC')], goal: eq('KB', 'KD'),
      plan: 'האלכסון הראשי חוצה את BD ומאונך לו ← צ.ז.צ ← KB = KD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BOK', 'DOK'), rows: [
          { claim: eq('BO', 'OD'), reason: 'kite-main-diag', why: 'האלכסון הראשי AC חוצה את האלכסון המשני BD: O אמצע BD.' },
          { claim: eq(ang('BOK'), ang('DOK'), 90), reason: 'kite-main-diag', why: 'האלכסון הראשי מאונך לאלכסון המשני: הזוויות ב־O ישרות.' },
          { claim: eq('OK', 'OK'), reason: 'common-side' },
          { claim: cong('BOK', 'DOK'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('KB', 'KD'), rows: [
          { claim: eq('KB', 'KD'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'm-c2', dir: 'use', fig: turned(figure({ points: { ...K7, P: K7P, Q: K7Q }, draw: ['APB', 'BC', 'CD', 'DQA', 'AC', 'CP', 'CQ'], tris: ['APC', 'AQC'] }), -30),
      given: 'ABCD דלתון (AB = AD, CB = CD). P על AB ו־Q על AD, כך ש־AP = AQ.',
      facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('P', 'AB'), on('Q', 'AD'), eq('AP', 'AQ')], goal: eq('CP', 'CQ'),
      plan: 'שלב א: האלכסון הראשי ← △ABC ≅ △ADC ← ∢A נחצית ← צ.ז.צ · שלב ב: CP = CQ',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('APC', 'AQC'), rows: [
          { claim: cong('ABC', 'ADC'), reason: 'kite-cong', why: 'האלכסון הראשי AC מחלק את הדלתון לשני משולשים חופפים.' },
          { claim: eq(ang('PAC'), ang('QAC')), reason: 'cp-angles', why: '∢BAC ו־∢DAC הן זוויות מתאימות במשולשים החופפים (P על AB, Q על AD).' },
          { claim: eq('AP', 'AQ'), reason: 'given' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('APC', 'AQC'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CP', 'CQ'), rows: [
          { claim: eq('CP', 'CQ'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'm-a1', dir: 'use', fig: turned(figure({ points: { ...kp(10, 3, 3.6, 'KLMN'), O: [3, 0], P: [1.5, 0] }, draw: ['KLMNK', 'KPOM', 'LON', 'LP', 'NP'], tris: ['LOP', 'NOP'] }), 90),
      given: 'KLMN דלתון (KL = KN, ML = MN). האלכסונים נחתכים בנקודה O, ו־P על KO.',
      facts: [KITE('KLMN'), eq('KL', 'KN'), eq('ML', 'MN'), on('O', 'KM'), on('O', 'LN'), on('P', 'KO')], goal: eq('PL', 'PN'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('LOP', 'NOP'), rows: [
          { claim: eq('LO', 'ON'), reason: 'kite-main-diag', why: 'האלכסון הראשי KM חוצה את האלכסון המשני LN.', ask: 'מהו האלכסון הראשי, ומה הוא עושה לאלכסון LN?' },
          { claim: eq(ang('LOP'), ang('NOP'), 90), reason: 'kite-main-diag', why: 'האלכסון הראשי KM מאונך ל־LN: הזוויות ב־O ישרות.', ask: 'מהו האלכסון הראשי, ומה הוא עושה לאלכסון LN?' },
          { claim: eq('OP', 'OP'), reason: 'common-side' },
          { claim: cong('LOP', 'NOP'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('PL', 'PN'), rows: [
          { claim: eq('PL', 'PN'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'm-a2', dir: 'use', fig: turned(figure({ points: { ...kp(10, 3.5, 3.2, 'BADC'), E: [5.2, 0] }, draw: ['BADCB', 'BED', 'AE', 'CE'], tris: ['BAE', 'BCE'] }), 160),
      given: 'ABCD דלתון (BA = BC, DA = DC). E נקודה על האלכסון BD.',
      facts: [KITE('ABCD'), eq('BA', 'BC'), eq('DA', 'DC'), on('E', 'BD')], goal: eq('EA', 'EC'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BAE', 'BCE'), rows: [
          { claim: eq('BA', 'BC'), reason: 'given' },
          { claim: eq(ang('ABE'), ang('CBE')), reason: 'kite-main-diag', why: 'כאן הקדקודים הראשיים B ו־D, ולכן BD הוא האלכסון הראשי: הוא חוצה את זווית הראש ∢ABC.', ask: 'מהו האלכסון הראשי כאן? מה הוא עושה לזווית ב־B?' },
          { claim: eq('BE', 'BE'), reason: 'common-side' },
          { claim: cong('BAE', 'BCE'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('EA', 'EC'), rows: [
          { claim: eq('EA', 'EC'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'm-a3', dir: 'use', fig: KO(9, 3.5, 3, 'EFGHO', -120, ['EOF', 'EOH']),
      given: 'EFGH דלתון (EF = EH, GF = GH). האלכסונים נחתכים בנקודה O.',
      facts: [KITE('EFGH'), eq('EF', 'EH'), eq('GF', 'GH'), on('O', 'EG'), on('O', 'FH')], goal: cong('EOF', 'EOH'),
      rows: [
        { claim: eq('FO', 'OH'), reason: 'kite-main-diag', why: 'האלכסון הראשי EG חוצה את האלכסון המשני FH.', ask: 'מהו האלכסון הראשי, ומה הוא עושה לאלכסון FH?' },
        { claim: eq(ang('EOF'), ang('EOH'), 90), reason: 'kite-main-diag', why: 'האלכסון הראשי EG מאונך ל־FH: הזוויות ב־O ישרות.', ask: 'מהו האלכסון הראשי, ומה הוא עושה לאלכסון FH?' },
        { claim: eq('EO', 'EO'), reason: 'common-side' },
        { claim: cong('EOF', 'EOH'), reason: 'sas' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
const KX = kp(10, 3.5, 3.2);
const KXE = lerp(KX.B, KX.C, 0.75), KXF = lerp(KX.D, KX.C, 0.75);
const EXAM = {
  id: 'exam', dir: 'use',
  fig: turned(figure({ points: { ...KX, E: KXE, F: KXF }, draw: ['AB', 'BEC', 'CFD', 'DA', 'AE', 'AF', 'EF'], tris: ['ABE', 'ADF'] }), 0),
  given: 'ABCD דלתון (AB = AD, CB = CD). E על BC ו־F על DC, כך ש־∢BAE = ∢DAF.',
  facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('E', 'BC'), on('F', 'DC'), eq(ang('BAE'), ang('DAF'))],
  goal: shape('isosceles', 'AEF', 'A'),
  stages: [
    { title: 'סעיף א', goal: cong('ABE', 'ADF'), rows: [
      { claim: eq(ang('BAE'), ang('DAF')), reason: 'given' },
      { claim: eq('AB', 'AD'), reason: 'given' },
      { claim: eq(ang('ABE'), ang('ADF')), reason: 'kite-side-angles' },
      { claim: cong('ABE', 'ADF'), reason: 'asa' },
    ] },
    { title: 'סעיף ב', goal: shape('isosceles', 'AEF', 'A'), rows: [
      { claim: eq('AE', 'AF'), reason: 'cp-sides' },
      { claim: shape('isosceles', 'AEF', 'A'), reason: 'iso-def', why: 'ב־△AEF שתי צלעות שוות (AE = AF), ולכן הוא שווה שוקיים.',
        claimChips: [shape('isosceles', 'AEF', 'A'), shape('isosceles', 'ECF', 'C'), eq('AE', 'EF')] },
    ] },
  ],
};
// master: a kite, E on AB and F on AD with AE = AF, K on the main diagonal AC
const KM = kp(11, 4, 3.4);
// E, F at 0.55 of AB, AD and K at the middle of AC: no slivers at the head corner (check 2, finding 21)
const KME = lerp(KM.A, KM.B, 0.55), KMF = lerp(KM.A, KM.D, 0.55), KMK = [5.5, 0];
const MASTER = {
  id: 'master', dir: 'use',
  fig: turned(figure({ points: { ...KM, E: KME, F: KMF, K: KMK }, draw: ['AEB', 'BC', 'CD', 'DFA', 'AKC', 'KE', 'KF', 'EF'], tris: ['AEK', 'AFK'] }), 180),
  given: 'ABCD דלתון (AB = AD, CB = CD). E על AB ו־F על AD, כך ש־AE = AF. K נקודה על האלכסון AC.',
  facts: [KITE('ABCD'), eq('AB', 'AD'), eq('CB', 'CD'), on('E', 'AB'), on('F', 'AD'), eq('AE', 'AF'), on('K', 'AC')],
  goal: shape('isosceles', 'KEF', 'K'),
  stages: [
    { title: 'סעיף א', goal: cong('AEK', 'AFK'), rows: [
      { claim: eq('AE', 'AF'), reason: 'given' },
      { claim: eq(ang('EAK'), ang('FAK')), reason: 'kite-main-diag' },
      { claim: eq('AK', 'AK'), reason: 'common-side' },
      { claim: cong('AEK', 'AFK'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', goal: shape('isosceles', 'KEF', 'K'), rows: [
      { claim: eq('KE', 'KF'), reason: 'cp-sides' },
      { claim: shape('isosceles', 'KEF', 'K'), reason: 'iso-def', why: 'ב־△KEF שתי צלעות שוות (KE = KF), ולכן הוא שווה שוקיים.',
        claimChips: [shape('isosceles', 'KEF', 'K'), shape('isosceles', 'AEF', 'A'), eq('KE', 'EF')] },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MK = KD(10, 3, 3.6, 'ABCD', 90);
const MKO = KO(10, 3, 3.6, 'ABCDO', 90, ['ABC', 'ADC']);
const MEMORY = [
  // הגדרת דלתון
  { id: 'm-kd-1', theorem: 'kite-def', kind: 'enough', q: 'במרובע KLMN: KL = LM ו־MN = NK. האם KLMN דלתון?', choices: ['כן', 'לא בהכרח'], answer: 0,
    why: 'KL ו־LM סמוכות (נפגשות ב־L), MN ו־NK סמוכות (נפגשות ב־N), ואין צלע בשני הזוגות. זה דלתון, והקדקודים הראשיים L ו־N.' },
  { id: 'm-kd-2', theorem: 'kite-def', kind: 'complete', q: 'השלימו: הדלתון הוא מרובע שלו שני זוגות זרים של ___ השוות זו לזו.', choices: ['צלעות סמוכות', 'צלעות נגדיות', 'זוויות נגדיות'], answer: 0,
    why: 'צלעות סמוכות = צלעות שנפגשות בקדקוד. צלעות נגדיות שוות — זו מקבילית.' },
  { id: 'm-kd-3', theorem: 'kite-def', kind: 'which', q: 'מסומן AB = AD ו־CB = CD. מהו האלכסון הראשי?', fig: MK, marks: [eq('AB', 'AD'), eq('CB', 'CD')], choices: ['AC', 'BD'], answer: 0,
    why: 'האלכסון הראשי מחבר את שני הקדקודים הראשיים, A ו־C: שם נפגשות הצלעות השוות.' },
  { id: 'm-kd-4', theorem: 'kite-def', kind: 'follows', q: 'במרובע ABCD הוכחנו AB = AD ו־CB = CD. מה אפשר לכתוב, ולמה?', choices: ['ABCD דלתון — לפי ההגדרה', 'ABCD מקבילית — צלעות נגדיות שוות', 'אי אפשר לדעת'], answer: 0,
    why: 'שני זוגות זרים של צלעות סמוכות שוות — זו בדיוק ההגדרה של דלתון.' },
  // זוויות הצד
  { id: 'm-ksa-1', theorem: 'kite-side-angles', kind: 'which', q: 'ABCD דלתון (AB = AD, CB = CD). לפי מה ∢ABC = ∢ADC?', fig: MK, marks: [eq('AB', 'AD'), eq('CB', 'CD'), eq(ang('ABC'), ang('ADC'))],
    choices: ['זוויות הצד בדלתון שוות זו לזו', 'האלכסון הראשי חוצה את זוויות הראש', 'במשולש שווה שוקיים זוויות הבסיס שוות'], answer: 0,
    why: '∢B ו־∢D הן זוויות הצד של הדלתון (לא בקדקודים הראשיים).' },
  { id: 'm-ksa-2', theorem: 'kite-side-angles', kind: 'complete', q: 'השלימו: ___ בדלתון שוות זו לזו.', choices: ['זוויות הצד', 'זוויות הראש', 'כל הזוויות'], answer: 0,
    why: 'זוויות הצד שוות. שתי זוויות הראש בדרך כלל שונות.' },
  { id: 'm-ksa-3', theorem: 'kite-side-angles', kind: 'follows', q: 'KLMN דלתון (KL = KN, ML = MN). אילו זוויות שוות?', choices: ['∢KLM = ∢KNM', '∢LKN = ∢LMN', '∢KLM = ∢LKN'], answer: 0,
    why: 'הקדקודים הראשיים K ו־M. זוויות הצד: ב־L וב־N.' },
  { id: 'm-ksa-4', theorem: 'kite-side-angles', kind: 'enough', q: 'ABCD דלתון (AB = AD, CB = CD). האם בטוח ש־∢BAD = ∢BCD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: '∢BAD ו־∢BCD הן זוויות הראש, והן בדרך כלל שונות. רק זוויות הצד ∢B ו־∢D בטוח שוות.' },
  // האלכסון הראשי
  { id: 'm-kmd-1', theorem: 'kite-main-diag', kind: 'which', q: 'ABCD דלתון (AB = AD, CB = CD), והאלכסונים נחתכים ב־O. לפי מה BO = OD?', fig: MKO, marks: [eq('AB', 'AD'), eq('CB', 'CD')],
    choices: ['האלכסון הראשי חוצה את האלכסון המשני', 'זוויות הצד בדלתון שוות', 'הגדרת אמצע קטע'], answer: 0,
    why: 'AC הוא האלכסון הראשי, והוא חוצה את BD. "אמצע קטע" צריך להיות כתוב בנתון.' },
  { id: 'm-kmd-2', theorem: 'kite-main-diag', kind: 'complete', q: 'השלימו: האלכסון הראשי של הדלתון חוצה את זוויות הראש, ___ ומאונך לו.', choices: ['חוצה את האלכסון המשני', 'שווה לאלכסון המשני', 'מקביל לצלע'], answer: 0,
    why: 'שלושה דברים: חוצה את זוויות הראש, חוצה את האלכסון המשני, ומאונך לו.' },
  { id: 'm-kmd-3', theorem: 'kite-main-diag', kind: 'follows', q: 'ABCD דלתון (AB = AD, CB = CD). מה נובע על האלכסון AC?', choices: ['AC ⊥ BD, ו־AC חוצה את ∢BAD', 'AC = BD', 'AC חוצה את ∢ABC'], answer: 0,
    why: 'AC הוא האלכסון הראשי: מאונך ל־BD וחוצה את זוויות הראש ∢A ו־∢C.' },
  { id: 'm-kmd-4', theorem: 'kite-main-diag', kind: 'enough', q: 'ABCD דלתון (AB = AD, CB = CD), והאלכסונים נחתכים ב־O. האם בטוח ש־AO = OC?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'האלכסון הראשי חוצה את המשני — לא את עצמו.',
    counter: { fig: MKO, marks: [mid('O', 'BD')], note: 'O אמצע BD, אבל AO קצר בהרבה מ־OC.' } },
  // שני משולשים חופפים
  { id: 'm-kc-1', theorem: 'kite-cong', kind: 'which', q: 'ABCD דלתון (AB = AD, CB = CD). לפי איזה משפט על הדלתון △ABC ≅ △ADC?', fig: MK, marks: [eq('AB', 'AD'), eq('CB', 'CD')],
    choices: ['האלכסון הראשי מחלק את הדלתון לשני משולשים חופפים', 'זוויות הצד בדלתון שוות זו לזו', 'צ.ז.צ'], answer: 0,
    why: 'זה המשפט על האלכסון הראשי. (בלי המשפט אפשר גם בצ.צ.צ — כך מוכיחים אותו. צ.ז.צ לא מתאים: אין זווית ידועה.)' },
  { id: 'm-kc-2', theorem: 'kite-cong', kind: 'complete', q: 'השלימו: האלכסון הראשי בדלתון מחלק את הדלתון ל___.', choices: ['שני משולשים חופפים', 'שני משולשים שווי שוקיים', 'ארבעה משולשים חופפים'], answer: 0,
    why: 'שני משולשים חופפים, אחד מכל צד של האלכסון הראשי.' },
  { id: 'm-kc-3', theorem: 'kite-cong', kind: 'follows', q: 'KLMN דלתון (KL = KN, ML = MN). אילו משולשים חופפים לפי המשפט?', choices: ['△KLM ≅ △KNM', '△LKN ≅ △LMN', '△KLM ≅ △NKM'], answer: 0,
    why: 'האלכסון הראשי KM. K מתאים ל־K, M ל־M, ו־L ל־N.' },
  { id: 'm-kc-4', theorem: 'kite-cong', kind: 'enough', q: 'ABCD דלתון (AB = AD, CB = CD). האם בטוח ש־△ABD ≅ △CBD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'BD הוא האלכסון המשני. הוא מחלק את הדלתון לשני משולשים שווי שוקיים, שבדרך כלל שונים זה מזה.' },
  // ישרים מאונכים
  { id: 'm-pd-1', theorem: 'perp-def', kind: 'follows', q: 'AC ⊥ BD, והם נחתכים ב־O. מה אפשר לכתוב?', choices: ['∢AOB = 90°', 'AO = OC', '∢OAB = ∢OBA'], answer: 0,
    why: 'ישרים מאונכים נחתכים בזווית ישרה.' },
  { id: 'm-pd-2', theorem: 'perp-def', kind: 'complete', q: 'השלימו: ישר (או קטע) ניצב לישר (או קטע) אחר אם הם נחתכים ב___.', choices: ['זווית ישרה', 'זווית חדה', 'נקודת האמצע'], answer: 0,
    why: 'ניצב = נחתכים בזווית ישרה.' },
  { id: 'm-pd-3', theorem: 'perp-def', kind: 'which', q: 'בנתון כתוב AC ⊥ BD (נחתכים ב־O). מה הנימוק לשורה "∢AOB = ∢AOD = 90°"?', choices: ['ישרים מאונכים (הגדרה)', 'זוויות קדקודיות', 'האלכסון הראשי בדלתון'], answer: 0,
    why: 'כתוב ⊥, ולכן לפי ההגדרה הזוויות בנקודת החיתוך ישרות.' },
  { id: 'm-pd-4', theorem: 'perp-def', kind: 'enough', q: 'O על AC ועל BD, ו־∢AOB = 90°. האם AC ⊥ BD?', choices: ['כן', 'אי אפשר לדעת'], answer: 0,
    why: 'הישרים נחתכים בזווית ישרה — זו בדיוק ההגדרה של ישרים מאונכים.' },
];

export default {
  id: 'g9-kite', grade: 9, n: 1, name: 'דלתון', when: 'ספטמבר', months: [9],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles',
    'iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'kite-def', 'kite-side-angles', 'kite-main-diag', 'kite-cong'],
  cards: ['kite', 'kite-def', 'kite-side-angles', 'kite-main-diag', 'kite-cong', 'perp-def', 'bisector', 'midpoint'],
  theorems: CARDS,
  lessons: [L1, L2, L3],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
