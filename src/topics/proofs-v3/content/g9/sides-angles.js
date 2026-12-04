/* Grade 9 · chapter 3: יחסי צלעות וזוויות במשולש (נובמבר, פריסת משרד החינוך תשפ"ז כיתה ט: "יחסי צלעות וזוויות").
   Data only; content/content.test.mjs proves every given and every line on its drawing.
   Wording (docs/proofs/ministry-theorems.md, [ת]): C7 "אם במשולש שתי צלעות שונות זו מזו, אז מול הצלע הגדולה מבניהן
   ממוקמת הזווית הגדולה." · C8 (its converse) "אם במשולש שתי זוויות שונות זו מזו, אז מול הזווית הגדולה מבינהן ממוקמת
   הצלע הגדולה." The triangle inequality (C6) is grade 8 (פברואר) in the Ministry list, so it is not here.
   Lessons: 1 מול הצלע הגדולה — הזווית הגדולה · 2 המשפט ההפוך: מול הזווית הגדולה — הצלע הגדולה, then "כמו במבחן" and
   the later-day master question. Proofs are school-test style: first find a fact with the tools the student has
   (שווה שוקיים, חפיפה, סכום זוויות, זוויות צמודות, זווית חיצונית), then compare. A comparison may go through one known
   equality ("AB = 8 > AD = AC = 5") — model/rules/sides-angles.js.
   Drawings are honest: the bigger side or angle is clearly bigger (every comparison ≥ 20 % or ≥ 15°).
   `dir` (משתמשים / מוכיחים בצורה) is set only where a shape is in the given; a pure comparison has no shape. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, val, gt, cong, mid, bis, on, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const rad = (d) => (d * Math.PI) / 180;
/** A triangle B [0,0], C [L,0] with ∢B = b°, ∢C = c°: { B, C, A }. */
function tri(L, b, c) {
  const ab = (L * Math.sin(rad(c))) / Math.sin(rad(b + c));
  return { B: [0, 0], C: [L, 0], A: [ab * Math.cos(rad(b)), ab * Math.sin(rad(b))] };
}
/** The point D on BC (B at the origin, C on the x-axis) with ∢BAD = d°, in the triangle t of tri(). */
function onBase(t, d) {
  const ab = Math.hypot(...t.A), b = Math.atan2(t.A[1], t.A[0]) * (180 / Math.PI);
  return [(ab * Math.sin(rad(d))) / Math.sin(rad(b + d)), 0];
}
/** Rename the points of a point map: names 'ABCD' → the letters in that order. */
const named = (pts, from, to) => Object.fromEntries([...from].map((q, i) => [to[i], pts[q]]));
/** A triangle with one point D on BC and the segment AD (the usual drawing of this chapter). */
const SPLIT = (P, names = 'ABCD', angles = []) => { const [A, B, C, D] = [...names]; return figure({ points: named(P, 'ABCD', names), draw: [A + B, A + C, B + D + C, A + D], tris: [A + B + D, A + D + C], angles }); };
const TRI = (P, names = 'ABC') => { const [A, B, C] = [...names]; return figure({ points: named(P, 'ABC', names), draw: [A + B + C + A], tris: [A + B + C] }); };
const ISO = (p, apex) => shape('isosceles', p, apex);
const RC = ['side-angle', 'angle-side', 'given'];                   // the two theorems side by side + the given

/* ── the chapter's cards ───────────────────────────────────────────────── */
const T578 = { A: [2.5, Math.sqrt(18.75)], B: [0, 0], C: [8, 0] };   // AB = 5, AC = 7, BC = 8
const T75 = tri(9, 75, 40);                                          // ∢B = 75°, ∢C = 40°, ∢A = 65°
export const CARDS = [
  {
    id: 'side-angle', short: 'מול הצלע הגדולה — הזווית הגדולה', name: 'משפט · יחסי צלעות וזוויות', group: 'theorem', src: 'C7',
    plain: 'במשולש, הזווית שמול הצלע הארוכה יותר — גדולה יותר. "מול" = הזווית שלא נוגעת בצלע.',
    if: 'אם במשולש שתי צלעות שונות זו מזו,', then: 'אז מול הצלע הגדולה מבניהן ממוקמת הזווית הגדולה.',
    when: 'יודעים איזו צלע גדולה יותר (נתון, מספרים, או צלע ששווה לצלע ידועה), וצריך להשוות בין הזוויות שמולן.',
    fig: TRI(T578), marks: [val(seg('AB'), 5), val(seg('AC'), 7)], example: { claim: gt(ang('ABC'), ang('ACB')), reason: 'side-angle' },
  },
  {
    id: 'angle-side', short: 'מול הזווית הגדולה — הצלע הגדולה', name: 'משפט הפוך · יחסי צלעות וזוויות', group: 'theorem', src: 'C8', converseOf: 'side-angle',
    plain: 'במשולש, הצלע שמול הזווית הגדולה יותר — ארוכה יותר.',
    if: 'אם במשולש שתי זוויות שונות זו מזו,', then: 'אז מול הזווית הגדולה מבינהן ממוקמת הצלע הגדולה.',
    when: 'יודעים איזו זווית גדולה יותר (נתון, או מחשבים זוויות), וצריך להשוות בין הצלעות שמולן.',
    fig: TRI(T75), marks: [val(ang('ABC'), 75, '°'), val(ang('ACB'), 40, '°')], example: { claim: gt('AC', 'AB'), reason: 'angle-side' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: opposite the bigger side, the bigger angle ─────────────── */
const EX1 = { A: [0, 4], B: [-Math.sqrt(48), 0], C: [3, 0], D: [-3, 0] };            // AB = 8, AC = AD = 5
const C1A = [4 + 4 * Math.cos(rad(110)), 4 * Math.sin(rad(110))];
const C1 = { A: C1A, B: [0, 0], D: [4, 0], C: [C1A[0] + Math.sqrt(64 - C1A[1] ** 2), 0] }; // BD = DA = 4, AC = 8
const PG = (ab, ac, deg) => { const C = [ac * Math.cos(rad(deg)), ac * Math.sin(rad(deg))]; return { A: [0, 0], B: [ab, 0], C, D: [ab + C[0], C[1]], O: [(ab + C[0]) / 2, C[1] / 2] }; };
const C2 = PG(7, 4, 70);                                                              // O the midpoint of AD and BC
const A1h = 4.8, A1n = Math.sqrt(36 - A1h ** 2);
const A1 = { K: [0, A1h], N: [-A1n, 0], M: [A1n, 0], L: [-Math.sqrt(81 - A1h ** 2), 0] }; // KN = KM = 6, KL = 9
const A2 = PG(8, 5, 60);
const A3P = [10 + 8 * Math.cos(rad(80)), 8 * Math.sin(rad(80))];                   // PR = 8, ∢PRT = 100°: ∢PTR ≈ 51°, ∢TPR ≈ 29°
const L1 = {
  id: 'side', n: 1, name: 'מול הצלע הגדולה — הזווית הגדולה', theorem: 'side-angle', introduces: ['side-angle'],
  intro: [
    { title: 'מה נמצא מול מה?', text: 'בכל משולש כל צלע נמצאת **מול** זווית אחת: הזווית שלא נוגעת בה.\nכאן: BC מול ∢A, AC מול ∢B, ו־AB מול ∢C.\nהמשפט: מול הצלע הגדולה נמצאת הזווית הגדולה. כאן AC = 7 גדולה מ־AB = 5 — ולכן ∢B גדולה מ־∢C.',
      fig: TRI(T578), marks: [val(seg('AB'), 5), val(seg('AC'), 7)] },
  ],
  example: {
    whyRow: 2, whyChoices: ['side-angle', 'angle-side'],
    problem: {
      id: 'sa-ex', theorem: 'side-angle', fig: SPLIT(EX1),
      given: 'D על BC, כך ש־∢ADC = ∢ACD. AB = 8 ו־AC = 5.',
      facts: [on('D', 'BC'), eq(ang('ADC'), ang('ACD')), val(seg('AB'), 8), val(seg('AC'), 5)], goal: gt(ang('ADB'), ang('ABD')),
      plan: 'שלב א: שתי זוויות שוות ← AD = AC = 5 · שלב ב: ב־△ABD מול AB = 8 נמצאת הזווית הגדולה',
      stages: [
        { title: 'שלב א: AD = AC', goal: eq('AD', 'AC'), rows: [
          { claim: eq(ang('ADC'), ang('ACD')), reason: 'given', why: 'כתוב בנתון: ב־△ADC שתי זוויות שוות.' },
          { claim: eq('AD', 'AC'), reason: 'iso-conv-angles', why: 'משולש שבו שתי זוויות שוות הוא שווה שוקיים: הצלעות שמול הזוויות השוות שוות, AD = AC = 5.' },
        ] },
        { title: 'שלב ב: משווים זוויות', goal: gt(ang('ADB'), ang('ABD')), rows: [
          { claim: gt(ang('ADB'), ang('ABD')), reason: 'side-angle', look: ['AB', 'AD'], reasonChips: RC,
            claimChips: [gt(ang('ADB'), ang('ABD')), gt(ang('ABD'), ang('ADB')), gt(ang('BAD'), ang('ADB'))],
            why: 'ב־△ABD: מול ∢ADB נמצאת AB = 8, ומול ∢B נמצאת AD = 5. AB הגדולה, ולכן ∢ADB היא הזווית הגדולה.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'sa-p1', kind: 'which', q: 'ב־△ABC: AB = 5, BC = 8, AC = 7. מהי הזווית הגדולה במשולש?', fig: TRI(T578), marks: [val(seg('AB'), 5), val(seg('BC'), 8), val(seg('AC'), 7)],
      choices: ['∢A', '∢B', '∢C'], answer: 0, why: 'הצלע הגדולה היא BC = 8, והזווית שמולה (שלא נוגעת בה) היא ∢A.' },
    { id: 'sa-p2', kind: 'enough', title: 'נכון או לא?', q: 'ב־△ABC: AB > AC. האם בטוח ש־∢B > ∢C?', choices: ['כן', 'לא: דווקא ∢C > ∢B'], answer: 1,
      why: 'מול AB נמצאת ∢C, ומול AC נמצאת ∢B. AB הגדולה — ולכן ∢C הגדולה.',
      wrongText: 'איזו זווית נמצאת מול AB — זו שלא נוגעת בה?',
      counter: { fig: TRI(named(T578, 'ABC', 'ACB')), marks: [val(seg('AB'), 7), val(seg('AC'), 5)], note: 'AB = 7 גדולה מ־AC = 5, והזווית הגדולה היא ∢C — זו שמול AB.' } },
    { id: 'sa-p3', kind: 'follows', q: 'ב־△KLM: KL = 4, LM = 6, KM = 9. מהי הזווית הקטנה במשולש?', choices: ['∢M', '∢K', '∢L'], answer: 0,
      why: 'הצלע הקטנה KL = 4, ומולה ∢M. (מול הצלע הקטנה — הזווית הקטנה.)' },
  ],
  complete: [
    { id: 'sa-c1', theorem: 'side-angle', fig: SPLIT(C1),
      given: 'D על BC, כך ש־∢DAB = ∢DBA. BD = 4 ו־AC = 8.',
      facts: [on('D', 'BC'), eq(ang('DAB'), ang('DBA')), val(seg('BD'), 4), val(seg('AC'), 8)], goal: gt(ang('ADC'), ang('ACD')),
      plan: 'שתי זוויות שוות ← DA = DB = 4 ← ב־△ADC מול AC = 8 נמצאת הזווית הגדולה',
      stages: [
        { title: 'שלב א: DA = DB', goal: eq('DA', 'DB'), rows: [
          { claim: eq(ang('DAB'), ang('DBA')), reason: 'given' },
          { claim: eq('DA', 'DB'), reason: 'iso-conv-angles', reasonChips: ['iso-conv-angles', 'iso-base-angles', 'given'], why: 'ב־△ABD שתי זוויות שוות, ולכן הצלעות שמולן שוות: DA = DB = 4.' },
        ] },
        { title: 'שלב ב: משווים זוויות', goal: gt(ang('ADC'), ang('ACD')), rows: [
          { claim: gt(ang('ADC'), ang('ACD')), reason: 'side-angle', reasonChips: RC,
            claimChips: [gt(ang('ADC'), ang('ACD')), gt(ang('ACD'), ang('ADC')), gt(ang('DAC'), ang('ADC'))],
            why: 'ב־△ADC: מול ∢ADC נמצאת AC = 8, ומול ∢C נמצאת AD = 4. AC הגדולה, ולכן ∢ADC גדולה מ־∢C.' },
        ] },
      ] },
    { id: 'sa-c2', theorem: 'side-angle', fig: figure({ points: C2, draw: ['AOD', 'COB', 'AC', 'BD', 'AB'], tris: ['AOC', 'DOB'] }),
      given: 'הקטעים AD ו־BC נחתכים בנקודה O, ו־O אמצע של שניהם. AB = 7 ו־AC = 4.',
      facts: [mid('O', 'AD'), mid('O', 'BC'), val(seg('AB'), 7), val(seg('AC'), 4)], goal: gt(ang('ADB'), ang('BAD')),
      plan: 'שלב א: צ.ז.צ ← DB = AC = 4 · שלב ב: ב־△ABD מול AB = 7 נמצאת הזווית הגדולה',
      stages: [
        { title: 'שלב א: DB = AC', goal: eq('DB', 'AC'), rows: [
          { claim: eq('AO', 'OD'), reason: 'midpoint' },
          { claim: eq('CO', 'OB'), reason: 'midpoint' },
          { claim: eq(ang('AOC'), ang('DOB')), reason: 'vertical' },
          { claim: cong('AOC', 'DOB'), reason: 'sas' },
          { claim: eq('DB', 'AC'), reason: 'cp-sides' },
        ] },
        { title: 'שלב ב: משווים זוויות', goal: gt(ang('ADB'), ang('BAD')), rows: [
          { claim: gt(ang('ADB'), ang('BAD')), reason: 'side-angle', reasonChips: RC,
            claimChips: [gt(ang('ADB'), ang('BAD')), gt(ang('BAD'), ang('ADB')), gt(ang('ADB'), ang('ABD'))],
            why: 'ב־△ABD: מול ∢ADB נמצאת AB = 7, ומול ∢BAD נמצאת DB = AC = 4. לכן ∢ADB גדולה מ־∢BAD.' },
        ] },
      ] },
  ],
  alone: [
    { id: 'sa-a1', theorem: 'side-angle', fig: turned(SPLIT(named(A1, 'KLMN', 'ABCD'), 'KLMN'), 150),
      given: 'N על LM, כך ש־∢KNM = ∢KMN. KL = 9 ו־KM = 6.',
      facts: [on('N', 'LM'), eq(ang('KNM'), ang('KMN')), val(seg('KL'), 9), val(seg('KM'), 6)], goal: gt(ang('KNL'), ang('KLN')),
      plan: 'שתי זוויות שוות ← KN = KM = 6 ← ב־△KLN מול KL = 9 נמצאת הזווית הגדולה',
      stages: [
        { title: 'שלב א: KN = KM', goal: eq('KN', 'KM'), rows: [
          { claim: eq(ang('KNM'), ang('KMN')), reason: 'given' },
          { claim: eq('KN', 'KM'), reason: 'iso-conv-angles', why: 'ב־△KNM שתי זוויות שוות, ולכן KN = KM = 6.', ask: 'מה כתוב בנתון על הזוויות של △KNM?' },
        ] },
        { title: 'שלב ב: משווים זוויות', goal: gt(ang('KNL'), ang('KLN')), rows: [
          { claim: gt(ang('KNL'), ang('KLN')), reason: 'side-angle', reasonChips: RC, look: ['KL', 'KN'],
            claimChips: [gt(ang('KNL'), ang('KLN')), gt(ang('KLN'), ang('KNL')), gt(ang('LKN'), ang('KNL'))], work: 'ב־△KLN: KL = 9 > KN = KM = 6, ולכן ∢KNL > ∢L',
            why: 'ב־△KLN: מול ∢KNL נמצאת KL = 9, ומול ∢L נמצאת KN = 6. לכן ∢KNL גדולה מ־∢L.', ask: 'ב־△KLN: איזו צלע נמצאת מול כל אחת מהזוויות, וכמה היא?' },
        ] },
      ] },
    { id: 'sa-a2', theorem: 'side-angle', fig: turned(figure({ points: named(A2, 'ABCDO', 'PQRSM'), draw: ['PMS', 'RMQ', 'PR', 'QS', 'PQ'], tris: ['PMR', 'SMQ'], angles: ['QPS'] }), 200),
      given: 'הקטעים PS ו־QR נחתכים בנקודה M, ו־M אמצע של שניהם. PQ = 8 ו־PR = 5.',
      facts: [mid('M', 'PS'), mid('M', 'QR'), val(seg('PQ'), 8), val(seg('PR'), 5)], goal: gt(ang('PSQ'), ang('QPS')),
      stages: [
        { title: 'שלב א: SQ = PR', goal: eq('SQ', 'PR'), rows: [
          { claim: eq('PM', 'MS'), reason: 'midpoint' },
          { claim: eq('RM', 'MQ'), reason: 'midpoint' },
          { claim: eq(ang('PMR'), ang('SMQ')), reason: 'vertical' },
          { claim: cong('PMR', 'SMQ'), reason: 'sas' },
          { claim: eq('SQ', 'PR'), reason: 'cp-sides' },
        ] },
        { title: 'שלב ב: משווים זוויות', goal: gt(ang('PSQ'), ang('QPS')), rows: [
          { claim: gt(ang('PSQ'), ang('QPS')), reason: 'side-angle', reasonChips: RC,
            claimChips: [gt(ang('PSQ'), ang('QPS')), gt(ang('QPS'), ang('PSQ')), gt(ang('PSQ'), ang('PQS'))], work: 'ב־△PQS: PQ = 8 > SQ = PR = 5, ולכן ∢PSQ > ∢QPS',
            why: 'ב־△PQS: מול ∢PSQ נמצאת PQ = 8, ומול ∢QPS נמצאת SQ = PR = 5. לכן ∢PSQ גדולה מ־∢QPS.', ask: 'ב־△PQS: מה נמצא מול ∢PSQ, ומה מול ∢QPS?' },
        ] },
      ] },
    { id: 'sa-a3', theorem: 'side-angle', fig: figure({ points: { Q: [0, 0], R: [10, 0], T: [5, 0], P: A3P }, draw: ['PQ', 'QTR', 'PT', 'PR'], tris: ['PQT', 'PTR'] }),
      given: 'ב־△PQR, T אמצע QR. QT = 5 ו־PR = 8.',
      facts: [mid('T', 'QR'), val(seg('QT'), 5), val(seg('PR'), 8)], goal: gt(ang('PTR'), ang('TPR')),
      plan: 'T אמצע ← TR = QT = 5 ← ב־△PTR מול PR = 8 נמצאת הזווית הגדולה',
      rows: [
        { claim: eq('QT', 'TR'), reason: 'midpoint' },
        { claim: gt(ang('PTR'), ang('TPR')), reason: 'side-angle', reasonChips: RC,
          claimChips: [gt(ang('PTR'), ang('TPR')), gt(ang('TPR'), ang('PTR')), gt(ang('PTR'), ang('PRT'))], work: 'ב־△PTR: PR = 8 > TR = QT = 5, ולכן ∢PTR > ∢TPR',
          why: 'ב־△PTR: מול ∢PTR נמצאת PR = 8, ומול ∢TPR נמצאת TR = QT = 5. לכן ∢PTR גדולה מ־∢TPR.', ask: 'ב־△PTR: מה נמצא מול ∢PTR, ומה מול ∢TPR?' },
      ] },
  ],
};

/* ── lesson 2: the converse — opposite the bigger angle, the bigger side ── */
const EX2t = tri(10, 45, 30), EX2 = { ...EX2t, D: onBase(EX2t, 75) };             // ∢DAC = 30° = ∢C → AD = DC
const P1t = tri(9, 45, 65);                                                           // ∢A = 70°
const K1t = tri(9, 75, 55);
const K2t = tri(8, 70, 70);
const Q1t = tri(10, 35, 40), Q1 = { ...Q1t, D: onBase(Q1t, 80) };                   // ∢BAD = 80°, ∢DAC = 25°
const Q2t = tri(10, 50, 50), Q2 = { ...Q2t, D: onBase(Q2t, 25) };                   // isosceles, ∢BAD = 25°
const B1t = tri(10, 30, 50), B1 = { ...B1t, D: onBase(B1t, 45) };                   // ∢LKN = 45°
const B2t = tri(10, 55, 55), B2 = { ...B2t, D: onBase(B2t, 50) };                   // isosceles, ∢RPT = 50°
const B3t = tri(10, 35, 20), B3 = { ...B3t, D: onBase(B3t, 80) };                   // ∢EHF = 65°
const RCV = ['angle-side', 'side-angle', 'given'];
const L2 = {
  id: 'angle', n: 2, name: 'המשפט ההפוך: מול הזווית הגדולה — הצלע הגדולה', theorem: 'angle-side', introduces: ['angle-side'],
  example: {
    whyRow: 3, whyChoices: ['angle-side', 'side-angle'],
    problem: {
      id: 'as-ex', theorem: 'angle-side', fig: SPLIT(EX2),
      given: 'D על BC, כך ש־AD = DC. ∢ABC = 45° ו־∢ACB = 30°.',
      facts: [on('D', 'BC'), eq('AD', 'DC'), val(ang('ABC'), 45, '°'), val(ang('ACB'), 30, '°')], goal: gt('AB', 'AD'),
      plan: 'שלב א: שווה שוקיים + זווית חיצונית ← ∢ADB = 60° · שלב ב: ב־△ABD מול ∢ADB נמצאת הצלע הגדולה',
      stages: [
        { title: 'שלב א: מחשבים את ∢ADB', goal: val(ang('ADB'), 60, '°'), rows: [
          { claim: eq('AD', 'DC'), reason: 'given', why: 'כתוב בנתון: AD = DC — כלומר △ADC שווה שוקיים, והראש D.' },
          { claim: eq(ang('DAC'), ang('DCA'), 30), reason: 'iso-base-angles', why: 'AD = DC, ולכן זוויות הבסיס של △ADC שוות: ∢DAC = ∢C = 30°.' },
          { claim: val(ang('ADB'), 60, '°'), reason: 'exterior', why: '∢ADB חיצונית ל־△ADC: היא שווה לסכום שתי הזוויות שאינן צמודות לה, 30° + 30° = 60°.' },
        ] },
        { title: 'שלב ב: משווים צלעות', goal: gt('AB', 'AD'), rows: [
          { claim: gt('AB', 'AD'), reason: 'angle-side', look: ['∢ADB', '∢ABD'], reasonChips: RCV,
            claimChips: [gt('AB', 'AD'), gt('AD', 'AB'), gt('AD', 'BD')],
            why: 'ב־△ABD: מול ∢ADB = 60° נמצאת AB, ומול ∢B = 45° נמצאת AD. ∢ADB הגדולה, ולכן AB > AD.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'as-p1', kind: 'which', q: 'ב־△ABC: ∢A = 70° ו־∢B = 45°. מהי הצלע הגדולה במשולש?', fig: TRI(P1t), marks: [val(ang('BAC'), 70, '°'), val(ang('ABC'), 45, '°')],
      choices: ['BC', 'AC', 'AB'], answer: 0, why: '∢C = 180° - 70° - 45° = 65°. הזווית הגדולה היא ∢A = 70°, ומולה BC.' },
    { id: 'as-p2', kind: 'enough', title: 'נכון או לא?', q: 'ב־△ABC: ∢B > ∢C. האם בטוח ש־AB > AC?', choices: ['כן', 'לא: דווקא AC > AB'], answer: 1,
      why: 'מול ∢B נמצאת AC, ומול ∢C נמצאת AB. ∢B הגדולה — ולכן AC הגדולה.',
      wrongText: 'איזו צלע נמצאת מול ∢B — זו שלא נוגעת בה?',
      counter: { fig: TRI(T75), marks: [val(ang('ABC'), 75, '°'), val(ang('ACB'), 40, '°')], note: '∢B = 75° גדולה מ־∢C = 40°, והצלע הגדולה היא AC — זו שמול ∢B.' } },
    { id: 'as-p3', kind: 'follows', q: 'במשולש ישר זווית: איזו צלע היא הארוכה ביותר?', choices: ['היתר', 'הניצב הארוך', 'אי אפשר לדעת'], answer: 0,
      why: 'הזווית הישרה היא הגדולה במשולש (שתי האחרות יחד 90°), ומולה נמצא היתר.' },
  ],
  calc: [
    { kind: 'num', id: 'as-k1', fig: TRI(K1t), given: 'ב־△ABC: ∢A = 50° ו־∢B = 75°.', facts: [val(ang('BAC'), 50, '°'), val(ang('ABC'), 75, '°')],
      ask: 'חשבו את ∢C.', of: ang('ACB'), answer: 55, unit: '°',
      wrong: { 125: 'זה ∢A + ∢B יחד. ∢C היא מה שנשאר עד 180°.' },
      steps: [
        { text: 'סכום הזוויות במשולש', reason: 'angle-sum' },
        { text: '∢C = 180° - 50° - 75° = 55°', claim: val(ang('ACB'), 55, '°') },
        { text: 'מול ∢B הגדולה: AC הארוכה', claim: gt('AC', 'AB'), reason: 'angle-side' },
      ] },
    { kind: 'num', id: 'as-k2', fig: TRI(K2t), given: '△ABC שווה שוקיים (AB = AC), ו־∢A = 40°.', facts: [eq('AB', 'AC'), val(ang('BAC'), 40, '°')],
      ask: 'חשבו את ∢B.', of: ang('ABC'), answer: 70, unit: '°',
      wrong: { 140: 'זה ∢B + ∢C יחד. הן שוות — כל אחת חצי.' },
      steps: [
        { text: '∢B = ∢C', claim: eq(ang('ABC'), ang('ACB')), reason: 'iso-base-angles' },
        { text: 'סכום הזוויות במשולש', reason: 'angle-sum' },
        { text: '∢B + ∢C = 180° - 40° = 140°' },
        { text: 'כל אחת חצי: ∢B = 70°', claim: val(ang('ABC'), 70, '°') },
        { text: 'מול ∢A הקטנה: BC הקצרה', claim: gt('AB', 'BC'), reason: 'angle-side' },
      ] },
  ],
  complete: [
    { id: 'as-c1', theorem: 'angle-side', fig: SPLIT(Q1),
      given: 'D על BC. ∢ABC = 35°, ∢BAD = 80° ו־∢DAC = 25°.',
      facts: [on('D', 'BC'), val(ang('ABC'), 35, '°'), val(ang('BAD'), 80, '°'), val(ang('DAC'), 25, '°')], goal: gt('AC', 'DC'),
      plan: 'סכום זוויות ← ∢ADB = 65° · זוויות צמודות ← ∢ADC = 115° · ב־△ADC מול הזווית הגדולה נמצאת הצלע הגדולה',
      rows: [
        { claim: val(ang('ADB'), 65, '°'), reason: 'angle-sum', reasonChips: ['angle-sum', 'adjacent', 'exterior'] },
        { claim: val(ang('ADC'), 115, '°'), reason: 'adjacent', reasonChips: ['adjacent', 'angle-sum', 'given'] },
        { claim: gt('AC', 'DC'), reason: 'angle-side', reasonChips: RCV, claimChips: [gt('AC', 'DC'), gt('DC', 'AC'), gt('AD', 'AC')],
          why: 'ב־△ADC: מול ∢ADC = 115° נמצאת AC, ומול ∢DAC = 25° נמצאת DC. לכן AC > DC.' },
      ] },
    { id: 'as-c2', dir: 'use', theorem: 'angle-side', fig: SPLIT(Q2, 'PQRS'),
      given: '△PQR שווה שוקיים (PQ = PR), ∢PQR = 50°. S על QR, כך ש־∢QPS = 25°.',
      facts: [ISO('PQR', 'P'), eq('PQ', 'PR'), val(ang('PQR'), 50, '°'), on('S', 'QR'), val(ang('QPS'), 25, '°')], goal: gt('PR', 'PS'),
      plan: 'זוויות הבסיס ← ∢R = 50° · זווית חיצונית ← ∢PSR = 75° · ב־△PSR מול הזווית הגדולה נמצאת הצלע הגדולה',
      rows: [
        { claim: eq(ang('PQS'), ang('PRS'), 50), reason: 'iso-base-angles', why: 'PQ = PR, ולכן זוויות הבסיס שוות: ∢R = ∢Q = 50°.' },
        { claim: val(ang('PSR'), 75, '°'), reason: 'exterior', why: '∢PSR חיצונית ל־△PQS: ∢PSR = ∢Q + ∢QPS = 50° + 25° = 75°.' },
        { claim: gt('PR', 'PS'), reason: 'angle-side', claimChips: [gt('PR', 'PS'), gt('PS', 'PR'), gt('SR', 'PR')],
          why: 'ב־△PSR: מול ∢PSR = 75° נמצאת PR, ומול ∢R = 50° נמצאת PS. לכן PR > PS.' },
      ] },
  ],
  alone: [
    { id: 'as-a1', theorem: 'angle-side', fig: turned(SPLIT(B1, 'KLMN'), 180),
      given: 'N על LM. ∢KLM = 30°, ∢LKN = 45° ו־∢KML = 50°.',
      facts: [on('N', 'LM'), val(ang('KLM'), 30, '°'), val(ang('LKN'), 45, '°'), val(ang('KML'), 50, '°')], goal: gt('KM', 'KN'),
      plan: 'זווית חיצונית ← ∢KNM = 75° ← ב־△KNM מול הזווית הגדולה נמצאת הצלע הגדולה',
      rows: [
        { claim: val(ang('KNM'), 75, '°'), reason: 'exterior', work: '∢KNM = ∢KLN + ∢LKN = 30° + 45° = 75°', ask: '∢KNM מחוץ ל־△KLN. אילו שתי זוויות שלו לא נוגעות בה?' },
        { claim: gt('KM', 'KN'), reason: 'angle-side', reasonChips: RCV, claimChips: [gt('KM', 'KN'), gt('KN', 'KM'), gt('NM', 'KM')], work: 'ב־△KNM: ∢KNM = 75° > ∢M = 50°, ולכן KM > KN',
          why: 'ב־△KNM: מול ∢KNM = 75° נמצאת KM, ומול ∢M = 50° נמצאת KN. לכן KM > KN.', ask: 'ב־△KNM: מה נמצא מול ∢KNM, ומה מול ∢M?' },
      ] },
    { id: 'as-a2', dir: 'use', theorem: 'angle-side', fig: turned(SPLIT(B2, 'PRST'), 90),
      given: '△PRS שווה שוקיים (PR = PS), ∢PRS = 55°. T על RS, כך ש־∢RPT = 50°.',
      facts: [ISO('PRS', 'P'), eq('PR', 'PS'), val(ang('PRS'), 55, '°'), on('T', 'RS'), val(ang('RPT'), 50, '°')], goal: gt('PS', 'PT'),
      plan: 'זוויות הבסיס ← ∢S = 55° · זווית חיצונית ← ∢PTS = 105° ← מול הזווית הגדולה נמצאת הצלע הגדולה',
      rows: [
        { claim: eq(ang('PRT'), ang('PST'), 55), reason: 'iso-base-angles', why: 'PR = PS, ולכן זוויות הבסיס שוות: ∢S = ∢R = 55°.', ask: 'PR = PS. אילו זוויות שוות בגלל זה?' },
        { claim: val(ang('PTS'), 105, '°'), reason: 'exterior', work: '∢PTS = ∢PRT + ∢RPT = 55° + 50° = 105°', ask: '∢PTS מחוץ ל־△PRT. אילו שתי זוויות שלו לא נוגעות בה?' },
        { claim: gt('PS', 'PT'), reason: 'angle-side', reasonChips: RCV, claimChips: [gt('PS', 'PT'), gt('PT', 'PS'), gt('TS', 'PS')], work: 'ב־△PTS: ∢PTS = 105° > ∢S = 55°, ולכן PS > PT',
          why: 'ב־△PTS: מול ∢PTS = 105° נמצאת PS, ומול ∢S = 55° נמצאת PT. לכן PS > PT.', ask: 'ב־△PTS: מה נמצא מול ∢PTS, ומה מול ∢S?' },
      ] },
    { id: 'as-a3', theorem: 'angle-side', fig: turned(SPLIT(B3, 'EFGH'), 0, true),
      given: 'H על FG. ∢EHG = 115° ו־∢EFG = 35°.',
      facts: [on('H', 'FG'), val(ang('EHG'), 115, '°'), val(ang('EFG'), 35, '°')], goal: gt('EF', 'EH'),
      plan: 'זוויות צמודות ← ∢EHF = 65° ← ב־△EFH מול הזווית הגדולה נמצאת הצלע הגדולה',
      rows: [
        { claim: val(ang('EHF'), 65, '°'), reason: 'adjacent', work: '∢EHF = 180° − ∢EHG = 180° − 115° = 65°', ask: '∢EHF ו־∢EHG על ישר אחד. כמה הן יחד?' },
        { claim: gt('EF', 'EH'), reason: 'angle-side', reasonChips: RCV, claimChips: [gt('EF', 'EH'), gt('EH', 'EF'), gt('EH', 'FH')], work: 'ב־△EFH: ∢EHF = 65° > ∢F = 35°, ולכן EF > EH',
          why: 'ב־△EFH: מול ∢EHF = 65° נמצאת EF, ומול ∢F = 35° נמצאת EH. לכן EF > EH.', ask: 'ב־△EFH: מה נמצא מול ∢EHF, ומה מול ∢F?' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ────────────────────── */
// exam: AB = AC, ∢B = b°, D on BC with ∢BAD = d° → א AB > AD · ב DC > AD. A retry brings other numbers (`variants`):
// ∢ADB = 180 − b − d > ∢B, ∢DAC = 180 − 2b − d > ∢C (each by ≥ 15°). `deg` turns a variant's drawing so that the
// retry (which turns it again, model/problem.js tryOf) still fills the box.
function examOf(b, d, deg = 0) {
  const T = tri(10, b, b), adb = 180 - b - d, adc = b + d, dac = 180 - 2 * b - d;
  return {
    fig: turned(SPLIT({ ...T, D: onBase(T, d) }), deg),
    given: `△ABC שווה שוקיים (AB = AC), ∢ABC = ${b}°. D על BC, כך ש־∢BAD = ${d}°.`,
    facts: [ISO('ABC', 'A'), eq('AB', 'AC'), val(ang('ABC'), b, '°'), on('D', 'BC'), val(ang('BAD'), d, '°')],
    stages: [
      { title: 'סעיף א', goal: gt('AB', 'AD'), rows: [
        { claim: val(ang('ADB'), adb, '°'), reason: 'angle-sum', work: `ב־△ABD: ∢ADB = 180° − ${b}° − ${d}° = ${adb}°`, ask: 'ב־△ABD ידועות שתי זוויות. כמה חסר עד 180°?' },
        { claim: gt('AB', 'AD'), reason: 'angle-side', claimChips: [gt('AB', 'AD'), gt('AD', 'AB'), gt('BD', 'AB')],
          work: `ב־△ABD: ∢ADB = ${adb}° > ∢B = ${b}°, ולכן AB > AD`, ask: 'ב־△ABD: מה נמצא מול ∢ADB, ומה מול ∢B?' },
      ] },
      { title: 'סעיף ב', goal: gt('DC', 'AD'), rows: [
        { claim: eq(ang('ABD'), ang('ACD'), b), reason: 'iso-base-angles', ask: 'AB = AC. אילו זוויות שוות בגלל זה?' },
        { claim: val(ang('ADC'), adc, '°'), reason: 'adjacent', work: `∢ADC = 180° − ∢ADB = 180° − ${adb}° = ${adc}°`, ask: '∢ADC ו־∢ADB על ישר אחד. כמה הן יחד?' },
        { claim: val(ang('DAC'), dac, '°'), reason: 'angle-sum', work: `ב־△ADC: ∢DAC = 180° − ${b}° − ${adc}° = ${dac}°`, ask: 'ב־△ADC ידועות שתי זוויות. כמה חסר עד 180°?' },
        { claim: gt('DC', 'AD'), reason: 'angle-side', claimChips: [gt('DC', 'AD'), gt('AD', 'DC'), gt('AC', 'DC')],
          work: `ב־△ADC: ∢DAC = ${dac}° > ∢C = ${b}°, ולכן DC > AD`, ask: 'ב־△ADC: מה נמצא מול ∢DAC, ומה מול ∢C?' },
      ] },
    ],
  };
}
const EXAM = { id: 'exam', dir: 'use', theorem: 'angle-side', ...examOf(40, 30), goal: gt('DC', 'AD'), variants: [examOf(35, 30, 45), examOf(45, 15, 40)] };
// master: ∢L = l°, ∢M = m°, KN bisects ∢K → א KM > KL · ב KM > KN. Retries: other numbers (`variants`).
function masterOf(l, m, deg = 180) {
  const T = tri(10, l, m), k = 180 - l - m, h = k / 2, knm = l + h;
  return {
    // ∢LKM (the whole angle at K, split by KN) is tappable on its own: line 2 names it
    fig: turned(SPLIT({ ...T, D: onBase(T, h) }, 'KLMN', ['LKM']), deg, true),
    given: `ב־△KLM: ∢KLM = ${l}° ו־∢KML = ${m}°. KN חוצה את ∢LKM (N על LM).`,
    facts: [val(ang('KLM'), l, '°'), val(ang('KML'), m, '°'), on('N', 'LM'), bis('KN', 'LKM')],
    stages: [
      { title: 'סעיף א', goal: gt('KM', 'KL'), rows: [
        { claim: gt('KM', 'KL'), reason: 'angle-side', claimChips: [gt('KM', 'KL'), gt('KL', 'KM'), gt('KL', 'LM')],
          work: `ב־△KLM: ∢L = ${l}° > ∢M = ${m}°, ולכן KM > KL`, ask: 'ב־△KLM: מה נמצא מול ∢L, ומה מול ∢M?' },
      ] },
      { title: 'סעיף ב', goal: gt('KM', 'KN'), rows: [
        { claim: val(ang('LKM'), k, '°'), reason: 'angle-sum', work: `ב־△KLM: ∢LKM = 180° − ${l}° − ${m}° = ${k}°`, ask: 'ב־△KLM ידועות שתי זוויות. כמה חסר עד 180°?' },
        { claim: eq(ang('LKN'), ang('NKM'), h), reason: 'bisector' },
        { claim: val(ang('KNM'), knm, '°'), reason: 'exterior', work: `∢KNM = ∢KLN + ∢LKN = ${l}° + ${h}° = ${knm}°`, ask: '∢KNM מחוץ ל־△KLN. אילו שתי זוויות שלו לא נוגעות בה?' },
        { claim: gt('KM', 'KN'), reason: 'angle-side', claimChips: [gt('KM', 'KN'), gt('KN', 'KM'), gt('NM', 'KM')],
          work: `ב־△KNM: ∢KNM = ${knm}° > ∢M = ${m}°, ולכן KM > KN`, ask: 'ב־△KNM: מה נמצא מול ∢KNM, ומה מול ∢M?' },
      ] },
    ],
  };
}
const MASTER = { id: 'master', theorem: 'angle-side', ...masterOf(60, 40), goal: gt('KM', 'KN'), variants: [masterOf(70, 30, 215), masterOf(75, 45)] };

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MEMORY = [
  { id: 'm-sa-1', theorem: 'side-angle', kind: 'which', q: 'ב־△ABC: AB = 5, AC = 7. לפי מה ∢B > ∢C?', fig: TRI(T578), marks: [val(seg('AB'), 5), val(seg('AC'), 7)],
    choices: ['מול הצלע הגדולה — הזווית הגדולה', 'מול הזווית הגדולה — הצלע הגדולה', 'במשולש שווה שוקיים זוויות הבסיס שוות'], answer: 0,
    why: 'יודעים צלעות ומקבלים זוויות: זה המשפט. ההפוך הולך מהזוויות אל הצלעות.' },
  { id: 'm-sa-2', theorem: 'side-angle', kind: 'complete', q: 'השלימו: אם במשולש שתי צלעות שונות זו מזו, אז מול הצלע הגדולה מבניהן ממוקמת ___.',
    choices: ['הזווית הגדולה', 'הזווית הקטנה', 'זווית ישרה'], answer: 0, why: 'מול הצלע הגדולה — הזווית הגדולה.' },
  { id: 'm-sa-3', theorem: 'side-angle', kind: 'follows', q: 'ב־△PQR: PQ = 9, QR = 4, PR = 7. מה נכון?', choices: ['∢R > ∢P', '∢P > ∢R', '∢Q הקטנה'], answer: 0,
    why: 'PQ = 9 מול ∢R, ו־QR = 4 מול ∢P. לכן ∢R > ∢P. (∢Q מול PR = 7 — היא לא הקטנה.)' },
  { id: 'm-sa-4', theorem: 'side-angle', kind: 'enough', q: 'ב־△ABC: AB > BC. האם בטוח ש־∢A > ∢C?', choices: ['כן', 'לא: דווקא ∢C > ∢A'], answer: 1,
    why: 'מול AB נמצאת ∢C, ומול BC נמצאת ∢A. AB הגדולה — ולכן ∢C הגדולה.' },
  { id: 'm-as-1', theorem: 'angle-side', kind: 'which', q: 'ב־△ABC: ∢B = 75°, ∢C = 40°. לפי מה AC > AB?', fig: TRI(T75), marks: [val(ang('ABC'), 75, '°'), val(ang('ACB'), 40, '°')],
    choices: ['מול הזווית הגדולה — הצלע הגדולה', 'מול הצלע הגדולה — הזווית הגדולה', 'משולש שבו שתי זוויות שוות הוא שווה שוקיים'], answer: 0,
    why: 'יודעים זוויות ומקבלים צלעות: זה המשפט ההפוך.' },
  { id: 'm-as-2', theorem: 'angle-side', kind: 'complete', q: 'השלימו: אם במשולש שתי זוויות שונות זו מזו, אז מול הזווית הגדולה מבינהן ממוקמת ___.',
    choices: ['הצלע הגדולה', 'הצלע הקטנה', 'הצלע האמצעית'], answer: 0, why: 'מול הזווית הגדולה — הצלע הגדולה.' },
  { id: 'm-as-3', theorem: 'angle-side', kind: 'follows', q: 'ב־△ABC: ∢A = 50°, ∢B = 60°. מהי הצלע הגדולה?', choices: ['AB', 'BC', 'AC'], answer: 0,
    why: '∢C = 180° - 50° - 60° = 70° היא הזווית הגדולה, ומולה AB.' },
  { id: 'm-as-4', theorem: 'angle-side', kind: 'enough', q: 'ב־△ABC: ∢A = 100°. האם BC בטוח הצלע הגדולה במשולש?', choices: ['כן', 'לא בהכרח'], answer: 0,
    why: 'שתי הזוויות האחרות יחד 80°, ולכן ∢A היא הגדולה. מולה BC.' },
];

export default {
  id: 'g9-sides-angles', grade: 9, n: 3, name: 'יחסי צלעות וזוויות במשולש', when: 'נובמבר', months: [11],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'vertical', 'adjacent', 'angle-sum', 'exterior', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles',
    'iso-def', 'iso-base-angles', 'iso-conv-angles', 'side-angle', 'angle-side'],
  cards: ['side-angle', 'angle-side', 'angle-sum', 'adjacent', 'exterior', 'iso-base-angles', 'iso-conv-angles'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
