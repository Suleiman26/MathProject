/* Grade 8 · chapter 2: חפיפת משולשים (ינואר–פברואר, פריסת משרד החינוך תשפ"ז).
   Data only (the model in ../../model/ reads it). content/content.test.mjs proves every given and every line on its
   drawing's coordinates, checks every reason really proves its line, and checks the chips and the cards.
   Lessons: 1 סדר הקודקודים · 2 צ.ז.צ · 3 ז.צ.ז · 4 צ.צ.צ · 5 ניצב ויתר · 6 איזה משפט מתאים? · 7 חפיפה ואז מסקנה ·
   8 משולשים שמסתתרים, then "כמו במבחן" and the later-day master question.
   Wording of the cards: docs/proofs/ministry-theorems.md (D0–D3, D5 official; D8 = the usual wording, not official). */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, mid, bis, median, alt, on, par } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const D = Math.PI / 180;
const pol = (r, deg, o = [0, 0]) => [o[0] + r * Math.cos(deg * D), o[1] + r * Math.sin(deg * D)];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** A copy of three points: mirrored (flip), turned by deg about the origin, moved by d. */
const copy = (pts, deg, flip, d) => pts.map(([x, y]) => { const X = flip ? -x : x, c = Math.cos(deg * D), s = Math.sin(deg * D); return [X * c - y * s + d[0], X * s + y * c + d[1]]; });
/** Two separate triangles: n1 on `base`, n2 = a turned / mirrored copy of it (so they are congruent in this order). */
function pair(n1, n2, base, deg, flip, d) {
  const b2 = copy(base, deg, flip, d), points = {};
  [...n1].forEach((q, i) => { points[q] = base[i]; });
  [...n2].forEach((q, i) => { points[q] = b2[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** Two triangles that are NOT congruent but share two sides and the angle that is not between them (SSA):
    corner A, side AB = c, angle at A = deg, side BC = a (two solutions). */
function ssa(n1, n2, c, deg, a, d) {
  const u = [Math.cos(deg * D), Math.sin(deg * D)], k = 2 * c * u[0], t1 = (k + Math.sqrt(k * k - 4 * (c * c - a * a))) / 2, t2 = (k - Math.sqrt(k * k - 4 * (c * c - a * a))) / 2;
  const T1 = [[0, 0], [c, 0], [u[0] * t1, u[1] * t1]], T2 = [[0, 0], [c, 0], [u[0] * t2, u[1] * t2]].map(([x, y]) => [x + d[0], y + d[1]]);
  const points = {};
  [...n1].forEach((q, i) => { points[q] = T1[i]; });
  [...n2].forEach((q, i) => { points[q] = T2[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}

// base triangles for separate pairs (no two sides look equal)
const T7 = [[0, 0], [7, 0], [2, 4]];
const T6 = [[0, 0], [6, 0], [1, 4.5]];
const R46 = [[0, 4], [6, 0], [0, 0]];          // right angle at the third corner
const R53 = [[0, 5], [0, 0], [3.5, 0]];        // right angle at the second corner

// families
const X1 = figure({ points: { A: [0, 6], B: [10, 0], C: [1.2, 1], D: [8.8, 5], O: [5, 3] }, draw: ['AOB', 'COD', 'AC', 'BD'], tris: ['AOC', 'BOD'] });
const ISO = (A, B, C, Dp, names = 'ABCD') => { const [a, b, c, d] = [...names]; return figure({ points: { [a]: A, [b]: B, [c]: C, [d]: Dp }, draw: [a + b, a + c, b + d + c, a + d], tris: [a + b + d, a + c + d] }); };
const KITE = (B, Dp, C, names = 'ABCD') => { const [a, b, c, d] = [...names]; return figure({ points: { [a]: [0, 0], [b]: B, [c]: C, [d]: Dp }, draw: [a + b + c + d + a, a + c], tris: [a + b + c, a + d + c] }); };
const QUAD = (B, C, Dp, A) => figure({ points: { A, B, C, D: Dp }, draw: ['ABCDA', 'BD'], tris: ['ABD', 'CDB'] });
const PARZ = (A, B, C, Dp, O) => figure({ points: { A, B, C, D: Dp, O }, draw: ['AB', 'DC', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
const TRAP = (B, C, A, Dp) => figure({ points: { A, B, C, D: Dp }, draw: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'], tris: ['ABC', 'DCB'] });
/** Overlapping triangles with a common angle at the apex: D on AB, E on AC (AD = AE), the segments BE and CD. */
function OVER(A, B, C, t, names = 'ABCDE') {
  const [a, b, c, d, e] = [...names];
  return figure({ points: { [a]: A, [b]: B, [c]: C, [d]: lerp(A, B, t), [e]: lerp(A, C, t) }, draw: [a + d + b, a + e + c, b + e, c + d], tris: [a + b + e, a + c + d], long: [a + b, a + c] });
}
/** Two right triangles on one hypotenuse AC (B and D on the circle with diameter AC). */
const HYP = (deg, names = 'ABCD') => { const [a, b, c, d] = [...names]; return figure({ points: { [a]: [0, 0], [c]: [10, 0], [b]: pol(5, deg, [5, 0]), [d]: pol(5, -deg, [5, 0]) }, draw: [a + b + c + d + a, a + c], tris: [a + b + c, a + d + c] }); };

/* ── the chapter's cards ───────────────────────────────────────────────── */
const SAS_FIG = pair('ABC', 'DEF', T7, 0, false, [11, 0]);
const ASA_FIG = pair('ABC', 'DEF', T6, 0, false, [8.5, 0]);
const SSS_FIG = pair('ABC', 'DEF', T7, 0, false, [11, 0]);
const HL_FIG = pair('ABC', 'DEF', R46, 0, true, [16, 0]);
const CP_FIG = pair('ABC', 'DEF', T7, 180, false, [16, 4]);

export const CARDS = [
  {
    id: 'cong-def', short: 'משולשים חופפים', name: 'הגדרה', group: 'definition', src: 'D0',
    plain: 'חופפים = אפשר להניח אחד על השני, והם מכסים זה את זה בדיוק.',
    if: 'שני משולשים נקראים חופפים', then: 'אם אפשר להניח את אחד מהם על האחר כך שיכסה אותו בדיוק.',
    when: 'כותבים △ABC ≅ △DEF לפי הסדר: A מתאים ל־D, B ל־E, C ל־F.',
    fig: CP_FIG, marks: [cong('ABC', 'DEF')], example: { claim: cong('ABC', 'DEF'), reason: 'given' },
  },
  {
    id: 'sas', short: 'צ.ז.צ', name: 'משפט חפיפה', group: 'theorem', src: 'D1',
    plain: 'שתי צלעות והזווית שביניהן שוות? המשולשים חופפים.',
    if: 'אם שתי צלעות במשולש אחד שוות לשתי צלעות במשולש אחר, וגם הזוויות הכלואות בין הצלעות שוות זו לזו,', then: 'אז המשולשים חופפים (צלע-זווית-צלע).',
    when: 'מסומנות שתי צלעות שוות, והזווית השווה נמצאת בדיוק ביניהן.',
    fig: SAS_FIG, marks: [eq('AB', 'DE'), eq(ang('ABC'), ang('DEF')), eq('BC', 'EF')], example: { claim: cong('ABC', 'DEF'), reason: 'sas' },
  },
  {
    id: 'asa', short: 'ז.צ.ז', name: 'משפט חפיפה', group: 'theorem', src: 'D2',
    plain: 'שתי זוויות והצלע שביניהן שוות? המשולשים חופפים.',
    if: 'אם שתי זוויות במשולש אחד שוות לשתי זוויות במשולש אחר, וגם הצלעות הנמצאות בין הזוויות שוות זו לזו,', then: 'אז המשולשים חופפים (זווית-צלע-זווית).',
    when: 'מסומנות שתי זוויות שוות, והצלע השווה מחברת את שני הקודקודים שלהן.',
    fig: ASA_FIG, marks: [eq(ang('CAB'), ang('FDE')), eq('AB', 'DE'), eq(ang('ABC'), ang('DEF'))], example: { claim: cong('ABC', 'DEF'), reason: 'asa' },
  },
  {
    id: 'sss', short: 'צ.צ.צ', name: 'משפט חפיפה', group: 'theorem', src: 'D3',
    plain: 'שלוש הצלעות שוות? המשולשים חופפים.',
    if: 'אם שלוש צלעות במשולש אחד שוות לשלוש צלעות במשולש אחר', then: 'אז שני המשולשים חופפים (צלע-צלע-צלע).',
    when: 'יודעים על שלוש צלעות, ואין צורך באף זווית.',
    fig: SSS_FIG, marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq('CA', 'FD')], example: { claim: cong('ABC', 'DEF'), reason: 'sss' },
  },
  {
    id: 'hl', short: 'ניצב ויתר', name: 'משפט חפיפה', group: 'theorem', src: 'D5',
    plain: 'שני משולשים ישרי זווית, היתר שווה וניצב שווה? המשולשים חופפים.',
    if: 'שני משולשים ישרי זווית שלהם ניצב שווה ויתר שווה', then: 'חופפים זה לזה.',
    when: 'יש זווית ישרה בשני המשולשים. היתר הוא הצלע שמול הזווית הישרה.',
    fig: HL_FIG, marks: [eq(ang('ACB'), ang('DFE'), 90), eq('AB', 'DE'), eq('AC', 'DF')], example: { claim: cong('ABC', 'DEF'), reason: 'hl' },
  },
  {
    id: 'cp-sides', short: 'צלעות מתאימות במשולשים חופפים', name: 'נובע מחפיפה', group: 'follows', src: 'D8', unofficial: true,
    plain: 'המשולשים חופפים? כל צלע שווה לצלע שבמקום המתאים.',
    if: 'במשולשים חופפים,', then: 'צלעות מתאימות שוות זו לזו.',
    when: 'אחרי שהוכחנו חפיפה, וצריך להוכיח ששתי צלעות שוות.',
    fig: CP_FIG, marks: [cong('ABC', 'DEF'), eq('BC', 'EF')], example: { claim: eq('BC', 'EF'), reason: 'cp-sides' },
  },
  {
    id: 'cp-angles', short: 'זוויות מתאימות במשולשים חופפים', name: 'נובע מחפיפה', group: 'follows', src: 'D8', unofficial: true,
    plain: 'המשולשים חופפים? כל זווית שווה לזווית שבמקום המתאים.',
    if: 'במשולשים חופפים,', then: 'זוויות מתאימות שוות זו לזו.',
    when: 'אחרי שהוכחנו חפיפה, וצריך להוכיח ששתי זוויות שוות.',
    fig: CP_FIG, marks: [cong('ABC', 'DEF'), eq(ang('ABC'), ang('DEF'))], example: { claim: eq(ang('ABC'), ang('DEF')), reason: 'cp-angles' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lessons ───────────────────────────────────────────────────────────── */
const L1 = {
  id: 'order', n: 1, name: 'משולשים חופפים וסדר הקודקודים', theorem: 'cong-def', introduces: ['cong-def', 'cp-sides', 'cp-angles'],
  example: {
    whyRow: 1, whyChoices: ['cp-sides', 'given'],
    problem: {
      id: 'o-ex', fig: pair('ABC', 'DEF', T7, 180, false, [16, 4]), given: '△ABC ≅ △DEF.', facts: [cong('ABC', 'DEF')], goal: eq('BC', 'EF'),
      rows: [
        { claim: cong('ABC', 'DEF'), reason: 'given', why: 'כתוב בנתון. הסדר אומר: A מתאים ל־D, B ל־E ו־C ל־F.' },
        { claim: eq('BC', 'EF'), reason: 'cp-sides', why: 'BC מחברת את הקודקוד השני והשלישי של △ABC, ו־EF את השני והשלישי של △DEF: הן צלעות מתאימות.' },
      ],
    },
  },
  pick: [
    { id: 'o-p1', wrongText: { 1: "DE מתאימה ל־AB. לפי סדר האותיות A מתאים ל־D, ו־C מתאים ל־F — איזו צלע זו?", 2: "EF מתאימה ל־BC. לפי סדר האותיות A מתאים ל־D, ו־C מתאים ל־F — איזו צלע זו?" }, kind: 'order', q: '△ABC ≅ △DEF. איזו צלע מתאימה ל־AC?', choices: ['DF', 'DE', 'EF'], answer: 0, why: 'A מתאים ל־D ו־C מתאים ל־F, ולכן AC מתאימה ל־DF.' },
    { id: 'o-p2', wrongText: { 0: "∢R מתאימה ל־∢K: שתיהן ראשונות. L היא האות **השנייה** ב־△KLM — מה האות השנייה ב־△RTS?", 2: "∢S מתאימה ל־∢M: שתיהן שלישיות. L היא האות **השנייה** ב־△KLM — מה האות השנייה ב־△RTS?" }, kind: 'order', q: '△KLM ≅ △RTS. איזו זווית מתאימה ל־∢L?', choices: ['∢R', '∢T', '∢S'], answer: 1, why: 'L היא האות השנייה, ו־T היא האות השנייה: ∢L מתאימה ל־∢T.' },
  ],
  complete: [
    { id: 'o-c1', fig: pair('KLM', 'PRS', T6, 150, false, [13, 5]), given: '△KLM ≅ △PRS.', facts: [cong('KLM', 'PRS')], goal: eq(ang('KLM'), ang('PRS')),
      rows: [{ claim: cong('KLM', 'PRS'), reason: 'given' }, { claim: eq(ang('KLM'), ang('PRS')), reason: 'cp-angles' }] },
    { id: 'o-c2', fig: pair('ABC', 'DEF', T7, 0, true, [18, 0]), given: '△ABC ≅ △DEF.', facts: [cong('ABC', 'DEF')], goal: eq('AC', 'DF'),
      rows: [{ claim: cong('ABC', 'DEF'), reason: 'given' }, { claim: eq('AC', 'DF'), reason: 'cp-sides' }] },
  ],
  alone: [
    { id: 'o-a1', fig: pair('MNK', 'RST', T6, 200, true, [14, 4]), given: '△MNK ≅ △RST.', facts: [cong('MNK', 'RST')], goal: eq('NK', 'ST'),
      rows: [{ claim: cong('MNK', 'RST'), reason: 'given' }, { claim: eq('NK', 'ST'), reason: 'cp-sides' }] },
    { id: 'o-a2', fig: pair('ABC', 'FED', T7, 90, false, [14, -1]), given: '△ABC ≅ △FED.', facts: [cong('ABC', 'FED')], goal: eq(ang('ABC'), ang('FED')),
      rows: [{ claim: cong('ABC', 'FED'), reason: 'given' }, { claim: eq(ang('ABC'), ang('FED')), reason: 'cp-angles' }] },
    { id: 'o-a3', fig: pair('KLM', 'TRS', T6, 120, true, [15, 2]), given: '△KLM ≅ △TRS.', facts: [cong('KLM', 'TRS')], goal: eq('KM', 'TS'),
      rows: [{ claim: cong('KLM', 'TRS'), reason: 'given' }, { claim: eq('KM', 'TS'), reason: 'cp-sides' }] },
  ],
};

const L2 = {
  id: 'sas', n: 2, name: 'משפט צ.ז.צ', theorem: 'sas', introduces: ['sas'],
  example: {
    whyRow: 2, whyChoices: ['vertical', 'given'],
    problem: {
      id: 's-ex', fig: X1, given: 'הקטעים AB ו־CD נחתכים בנקודה O, ו־O אמצע של כל אחד מהם.', facts: [mid('O', 'AB'), mid('O', 'CD')], goal: cong('AOC', 'BOD'),
      rows: [
        { claim: eq('AO', 'OB'), reason: 'midpoint', why: 'O אמצע AB, אז הוא מחלק אותו לשני קטעים שווים.' },
        { claim: eq('CO', 'OD'), reason: 'midpoint', why: 'O אמצע CD, אז הוא מחלק אותו לשני קטעים שווים.' },
        { claim: eq(ang('AOC'), ang('BOD')), reason: 'vertical', why: 'AB ו־CD נחתכים ב־O, ו־∢AOC, ∢BOD נמצאות זו מול זו.' },
        { claim: cong('AOC', 'BOD'), reason: 'sas', why: 'שתי צלעות (AO, CO) והזווית שביניהן (∢AOC) שוות לשתי צלעות (BO, DO) ולזווית שביניהן (∢BOD).' },
      ],
    },
  },
  complete: [
    { id: 's-c1', fig: ISO([4, 7], [0, 0], [8, 0], [4, 0]), given: 'AB = AC ו־AD חוצה את ∢BAC.', facts: [eq('AB', 'AC'), bis('AD', 'BAC')], goal: cong('ABD', 'ACD'),
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector', reasonChips: ['bisector', 'given', 'vertical'] },
        { claim: eq('AD', 'AD'), reason: 'common-side' },
        { claim: cong('ABD', 'ACD'), reason: 'sas' },
      ] },
    { id: 's-c2', fig: QUAD([0, 0], [7, 0], [9, 4.5], [2, 4.5]), given: 'AD = BC ו־∢ADB = ∢CBD.', facts: [eq('AD', 'BC'), eq(ang('ADB'), ang('CBD'))], goal: cong('ABD', 'CDB'),
      rows: [
        { claim: eq('AD', 'BC'), reason: 'given' },
        { claim: eq(ang('ADB'), ang('CBD')), reason: 'given' },
        { claim: eq('BD', 'BD'), reason: 'common-side' },
        { claim: cong('ABD', 'CDB'), reason: 'sas' },
      ] },
  ],
  alone: [
    { id: 's-a1', fig: KITE([3, 3.6], [3, -3.6], [9, 0]), given: 'AB = AD ו־AC חוצה את ∢BAD.', facts: [eq('AB', 'AD'), bis('AC', 'BAD')], goal: cong('ABC', 'ADC'),
      rows: [
        { claim: eq('AB', 'AD'), reason: 'given' },
        { claim: eq(ang('BAC'), ang('DAC')), reason: 'bisector' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: cong('ABC', 'ADC'), reason: 'sas' },
      ] },
    { id: 's-a2', fig: figure({ points: { P: [0, 0], K: [-6, 1.5], M: [6, -1.5], L: [-1.5, -4], N: [1.5, 4] }, draw: ['KPM', 'LPN', 'KL', 'MN'], tris: ['KPL', 'MPN'] }),
      given: 'הקטעים KM ו־LN נחתכים בנקודה P, כך ש־P אמצע KM ו־LP = PN.', facts: [mid('P', 'KM'), eq('LP', 'PN')], goal: cong('KPL', 'MPN'),
      rows: [
        { claim: eq('KP', 'PM'), reason: 'midpoint' },
        { claim: eq('LP', 'PN'), reason: 'given' },
        { claim: eq(ang('KPL'), ang('MPN')), reason: 'vertical' },
        { claim: cong('KPL', 'MPN'), reason: 'sas' },
      ] },
    { id: 's-a3', fig: pair('KLM', 'RST', T7, 160, true, [15, 3]), given: 'KL = RS, LM = ST ו־∢KLM = ∢RST.', facts: [eq('KL', 'RS'), eq('LM', 'ST'), eq(ang('KLM'), ang('RST'))], goal: cong('KLM', 'RST'),
      rows: [
        { claim: eq('KL', 'RS'), reason: 'given' },
        { claim: eq(ang('KLM'), ang('RST')), reason: 'given' },
        { claim: eq('LM', 'ST'), reason: 'given' },
        { claim: cong('KLM', 'RST'), reason: 'sas' },
      ] },
  ],
};

const L3 = {
  id: 'asa', n: 3, name: 'משפט ז.צ.ז', theorem: 'asa', introduces: ['asa'],
  example: {
    whyRow: 1, whyChoices: ['alternate', 'vertical'],
    problem: {
      id: 'a-ex', fig: PARZ([0, 5], [6.5, 5], [8, 0], [1.5, 0], [4, 2.5]), given: 'AB ∥ CD. הקטעים AC ו־BD נחתכים בנקודה O, ו־O אמצע AC.',
      facts: [par('AB', 'CD'), mid('O', 'AC')], goal: cong('AOB', 'COD'),
      rows: [
        { claim: eq('AO', 'OC'), reason: 'midpoint', why: 'O אמצע AC, אז AO = OC.' },
        { claim: eq(ang('BAO'), ang('DCO')), reason: 'alternate', why: 'AB ∥ CD, ו־AC חותך את שניהם: ∢BAO ו־∢DCO הן זוויות מתחלפות.' },
        { claim: eq(ang('AOB'), ang('COD')), reason: 'vertical', why: 'AC ו־BD נחתכים ב־O, ו־∢AOB, ∢COD נמצאות זו מול זו.' },
        { claim: cong('AOB', 'COD'), reason: 'asa', why: 'שתי זוויות (∢BAO, ∢AOB) והצלע שביניהן (AO) שוות לשתי זוויות (∢DCO, ∢COD) ולצלע שביניהן (CO).' },
      ],
    },
  },
  complete: [
    { id: 'a-c1', fig: ISO([5, 6], [0, 0], [10, 0], [5, 0]), given: 'AD חוצה את ∢BAC ו־AD גובה לצלע BC.', facts: [bis('AD', 'BAC'), alt('AD', 'ABC')], goal: cong('ABD', 'ACD'),
      rows: [
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector' },
        { claim: eq('AD', 'AD'), reason: 'common-side' },
        { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'altitude' },
        { claim: cong('ABD', 'ACD'), reason: 'asa' },
      ] },
    { id: 'a-c2', fig: KITE([3.5, 4], [3.5, -4], [10, 0]), given: 'AC חוצה את ∢BAD ו־CA חוצה את ∢BCD.', facts: [bis('AC', 'BAD'), bis('CA', 'BCD')], goal: cong('ABC', 'ADC'),
      rows: [
        { claim: eq(ang('BAC'), ang('DAC')), reason: 'bisector' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: eq(ang('BCA'), ang('DCA')), reason: 'bisector' },
        { claim: cong('ABC', 'ADC'), reason: 'asa' },
      ] },
  ],
  alone: [
    { id: 'a-a1', fig: figure({ points: { M: [0, 0], E: [-5, 2], F: [5, -2], G: [-0.5, -4], H: [0.5, 4] }, draw: ['EMF', 'GMH', 'EG', 'FH'], tris: ['EMG', 'FMH'] }),
      given: 'הקטעים EF ו־GH נחתכים בנקודה M, כך ש־M אמצע EF ו־∢GEM = ∢HFM.', facts: [mid('M', 'EF'), eq(ang('GEM'), ang('HFM'))], goal: cong('EMG', 'FMH'),
      rows: [
        { claim: eq(ang('GEM'), ang('HFM')), reason: 'given' },
        { claim: eq('EM', 'MF'), reason: 'midpoint' },
        { claim: eq(ang('EMG'), ang('FMH')), reason: 'vertical' },
        { claim: cong('EMG', 'FMH'), reason: 'asa' },
      ] },
    { id: 'a-a2', fig: pair('ABC', 'DEF', T6, 200, true, [13, 3]), given: '∢ABC = ∢DEF, ∢ACB = ∢DFE ו־BC = EF.', facts: [eq(ang('ABC'), ang('DEF')), eq(ang('ACB'), ang('DFE')), eq('BC', 'EF')], goal: cong('ABC', 'DEF'),
      rows: [
        { claim: eq(ang('ABC'), ang('DEF')), reason: 'given' },
        { claim: eq('BC', 'EF'), reason: 'given' },
        { claim: eq(ang('ACB'), ang('DFE')), reason: 'given' },
        { claim: cong('ABC', 'DEF'), reason: 'asa' },
      ] },
    { id: 'a-a3', fig: turned(ISO([4, 5.5], [0, 0], [8, 0], [4, 0], 'KLMN'), 90), given: 'KN חוצה את ∢LKM ו־KN גובה לצלע LM.', facts: [bis('KN', 'LKM'), alt('KN', 'KLM')], goal: cong('KLN', 'KMN'),
      rows: [
        { claim: eq(ang('LKN'), ang('MKN')), reason: 'bisector' },
        { claim: eq('KN', 'KN'), reason: 'common-side' },
        { claim: eq(ang('KNL'), ang('KNM'), 90), reason: 'altitude' },
        { claim: cong('KLN', 'KMN'), reason: 'asa' },
      ] },
  ],
};

const L4 = {
  id: 'sss', n: 4, name: 'משפט צ.צ.צ', theorem: 'sss', introduces: ['sss'],
  example: {
    whyRow: 2, whyChoices: ['common-side', 'given'],
    problem: {
      id: 'c-ex', fig: KITE([2, 4], [2, -4], [7, 0]), given: 'AB = AD ו־CB = CD.', facts: [eq('AB', 'AD'), eq('CB', 'CD')], goal: cong('ABC', 'ADC'),
      rows: [
        { claim: eq('AB', 'AD'), reason: 'given', why: 'כתוב בנתון.' },
        { claim: eq('BC', 'DC'), reason: 'given', why: 'כתוב בנתון: CB = CD.' },
        { claim: eq('AC', 'AC'), reason: 'common-side', why: 'AC היא צלע בשני המשולשים: ב־△ABC וב־△ADC.' },
        { claim: cong('ABC', 'ADC'), reason: 'sss', why: 'שלוש הצלעות של △ABC שוות לשלוש הצלעות של △ADC.' },
      ],
    },
  },
  complete: [
    { id: 'c-c1', fig: QUAD([0, 0], [8, 0], [10.5, 4], [2.5, 4]), given: 'AB = CD ו־AD = CB.', facts: [eq('AB', 'CD'), eq('AD', 'CB')], goal: cong('ABD', 'CDB'),
      rows: [
        { claim: eq('AB', 'CD'), reason: 'given' },
        { claim: eq('AD', 'CB'), reason: 'given' },
        { claim: eq('BD', 'DB'), reason: 'common-side' },
        { claim: cong('ABD', 'CDB'), reason: 'sss' },
      ] },
    { id: 'c-c2', fig: ISO([3, 6.5], [0, 0], [6, 0], [3, 0]), given: 'AB = AC ו־AD תיכון לצלע BC.', facts: [eq('AB', 'AC'), median('AD', 'ABC')], goal: cong('ABD', 'ACD'),
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq('BD', 'DC'), reason: 'median' },
        { claim: eq('AD', 'AD'), reason: 'common-side' },
        { claim: cong('ABD', 'ACD'), reason: 'sss' },
      ] },
  ],
  alone: [
    { id: 'c-a1', fig: figure({ points: { K: [0, 0], M: [4, 0], L: [9, 3.5], N: [9, -3.5] }, draw: ['KLMNK', 'KM'], tris: ['KLM', 'KNM'] }),
      given: 'KL = KN ו־ML = MN.', facts: [eq('KL', 'KN'), eq('ML', 'MN')], goal: cong('KLM', 'KNM'),
      rows: [
        { claim: eq('KL', 'KN'), reason: 'given' },
        { claim: eq('LM', 'NM'), reason: 'given' },
        { claim: eq('KM', 'KM'), reason: 'common-side' },
        { claim: cong('KLM', 'KNM'), reason: 'sss' },
      ] },
    { id: 'c-a2', fig: pair('GHK', 'RST', [[0, 0], [6, 0], [1, 4.5]], 70, false, [14, -2]), given: 'GH = RS, HK = ST ו־GK = RT.', facts: [eq('GH', 'RS'), eq('HK', 'ST'), eq('GK', 'RT')], goal: cong('GHK', 'RST'),
      rows: [
        { claim: eq('GH', 'RS'), reason: 'given' },
        { claim: eq('HK', 'ST'), reason: 'given' },
        { claim: eq('GK', 'RT'), reason: 'given' },
        { claim: cong('GHK', 'RST'), reason: 'sss' },
      ] },
    { id: 'c-a3', fig: turned(ISO([3, 5], [0, 0], [6, 0], [3, 0], 'LKNM'), -90), given: 'LK = LN ו־M אמצע KN.', facts: [eq('LK', 'LN'), mid('M', 'KN')], goal: cong('LKM', 'LNM'),
      rows: [
        { claim: eq('LK', 'LN'), reason: 'given' },
        { claim: eq('KM', 'MN'), reason: 'midpoint' },
        { claim: eq('LM', 'LM'), reason: 'common-side' },
        { claim: cong('LKM', 'LNM'), reason: 'sss' },
      ] },
  ],
};

const L5 = {
  id: 'hl', n: 5, name: 'משפט ניצב ויתר', theorem: 'hl', introduces: ['hl'],
  example: {
    whyRow: 1, whyChoices: ['altitude', 'given'],
    problem: {
      id: 'h-ex', fig: ISO([4, 6.5], [0, 0], [8, 0], [4, 0]), given: 'AB = AC ו־AD גובה לצלע BC.', facts: [eq('AB', 'AC'), alt('AD', 'ABC')], goal: cong('ABD', 'ACD'),
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון. AB ו־AC יהיו היתרים: הן מול הזוויות הישרות.' },
        { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'altitude', why: 'AD גובה, ולכן ∢ADB ו־∢ADC ישרות: שני המשולשים ישרי זווית.' },
        { claim: eq('AD', 'AD'), reason: 'common-side', why: 'AD היא ניצב בשני המשולשים.' },
        { claim: cong('ABD', 'ACD'), reason: 'hl', why: 'שני משולשים ישרי זווית: היתר שווה (AB = AC) וניצב שווה (AD).' },
      ],
    },
  },
  complete: [
    { id: 'h-c1', fig: HYP(110), given: '∢ABC = ∢ADC = 90° ו־AB = AD.', facts: [eq(ang('ABC'), ang('ADC'), 90), eq('AB', 'AD')], goal: cong('ABC', 'ADC'),
      rows: [
        { claim: eq(ang('ABC'), ang('ADC'), 90), reason: 'given' },
        { claim: eq('AB', 'AD'), reason: 'given' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: cong('ABC', 'ADC'), reason: 'hl' },
      ] },
    { id: 'h-c2', fig: pair('ABC', 'DEF', R46, 0, true, [16, 0]), given: '∢ACB = ∢DFE = 90°, AB = DE ו־AC = DF.', facts: [eq(ang('ACB'), ang('DFE'), 90), eq('AB', 'DE'), eq('AC', 'DF')], goal: cong('ABC', 'DEF'),
      rows: [
        { claim: eq(ang('ACB'), ang('DFE'), 90), reason: 'given' },
        { claim: eq('AB', 'DE'), reason: 'given' },
        { claim: eq('AC', 'DF'), reason: 'given' },
        { claim: cong('ABC', 'DEF'), reason: 'hl' },
      ] },
  ],
  alone: [
    { id: 'h-a1', fig: turned(HYP(118, 'KLMN'), 90), given: '∢KLM = ∢KNM = 90° ו־LM = NM.', facts: [eq(ang('KLM'), ang('KNM'), 90), eq('LM', 'NM')], goal: cong('KLM', 'KNM'),
      rows: [
        { claim: eq(ang('KLM'), ang('KNM'), 90), reason: 'given' },
        { claim: eq('LM', 'NM'), reason: 'given' },
        { claim: eq('KM', 'KM'), reason: 'common-side' },
        { claim: cong('KLM', 'KNM'), reason: 'hl' },
      ] },
    { id: 'h-a2', fig: turned(ISO([3, 5.5], [0, 0], [6, 0], [3, 0], 'PRST'), 180), given: 'PR = PS ו־PT גובה לצלע RS.', facts: [eq('PR', 'PS'), alt('PT', 'PRS')], goal: cong('PRT', 'PST'),
      rows: [
        { claim: eq(ang('PTR'), ang('PTS'), 90), reason: 'altitude' },
        { claim: eq('PR', 'PS'), reason: 'given' },
        { claim: eq('PT', 'PT'), reason: 'common-side' },
        { claim: cong('PRT', 'PST'), reason: 'hl' },
      ] },
    { id: 'h-a3', fig: pair('GHK', 'LMN', R53, 150, false, [12, 5]), given: '∢GHK = ∢LMN = 90°, GK = LN ו־HK = MN.', facts: [eq(ang('GHK'), ang('LMN'), 90), eq('GK', 'LN'), eq('HK', 'MN')], goal: cong('GHK', 'LMN'),
      rows: [
        { claim: eq(ang('GHK'), ang('LMN'), 90), reason: 'given' },
        { claim: eq('GK', 'LN'), reason: 'given' },
        { claim: eq('HK', 'MN'), reason: 'given' },
        { claim: cong('GHK', 'LMN'), reason: 'hl' },
      ] },
  ],
};

const WHICH = ['צ.ז.צ', 'ז.צ.ז', 'צ.צ.צ', 'אי אפשר לדעת'];
const L6 = {
  id: 'which', n: 6, name: 'איזה משפט מתאים?', theorem: null, introduces: [],
  example: {
    whyRow: 3, whyChoices: ['asa', 'sas'],
    problem: {
      id: 'w-ex', fig: QUAD([0, 0], [7.5, 0], [9.5, 4.2], [2, 4.2]), given: '∢ABD = ∢CDB ו־∢ADB = ∢CBD.', facts: [eq(ang('ABD'), ang('CDB')), eq(ang('ADB'), ang('CBD'))], goal: cong('ABD', 'CDB'),
      rows: [
        { claim: eq(ang('ABD'), ang('CDB')), reason: 'given', why: 'כתוב בנתון.' },
        { claim: eq('BD', 'DB'), reason: 'common-side', why: 'BD היא צלע בשני המשולשים.' },
        { claim: eq(ang('ADB'), ang('CBD')), reason: 'given', why: 'כתוב בנתון.' },
        { claim: cong('ABD', 'CDB'), reason: 'asa', why: 'שתי זוויות שוות והצלע BD שביניהן — ז.צ.ז. (לא צ.ז.צ: יש כאן רק צלע אחת שווה.)' },
      ],
    },
  },
  pick: [
    { id: 'w-p1', wrongText: { 1: "לז.צ.ז צריך **שתי זוויות** שוות. כאן מסומנת רק זווית אחת.", 2: "לצ.צ.צ צריך **שלוש** צלעות שוות. כאן מסומנות שתיים.", 3: "אפשר לדעת: הזווית השווה נמצאת **בין** שתי הצלעות השוות. איזה משפט זה?" }, kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T7, 0, false, [11, 0]), marks: [eq('AB', 'DE'), eq(ang('ABC'), ang('DEF')), eq('BC', 'EF')], choices: WHICH, answer: 0, check: { cong: cong('ABC', 'DEF'), by: 'sas' }, why: 'שתי צלעות שוות, והזווית השווה נמצאת ביניהן.' },
    { id: 'w-p2', wrongText: { 0: "לצ.ז.צ צריך **שתי צלעות** שוות. כאן מסומנת רק צלע אחת.", 2: "לצ.צ.צ צריך **שלוש** צלעות שוות. כאן מסומנת רק אחת.", 3: "אפשר לדעת: הצלע השווה נמצאת **בין** שתי הזוויות השוות. איזה משפט זה?" }, kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T6, 0, true, [16, 0]), marks: [eq(ang('CAB'), ang('FDE')), eq('AB', 'DE'), eq(ang('ABC'), ang('DEF'))], choices: WHICH, answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'asa' }, why: 'שתי זוויות שוות, והצלע השווה מחברת אותן.' },
    { id: 'w-p3', wrongText: { 0: "לצ.ז.צ צריך זווית שווה — כאן לא מסומנת אף זווית. מה כן מסומן?", 1: "לז.צ.ז צריך שתי זוויות שוות — כאן לא מסומנת אף זווית. מה כן מסומן?", 3: "אפשר לדעת: כל שלוש הצלעות מסומנות שוות. איזה משפט זה?" }, kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T7, 180, false, [16, 4]), marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq('CA', 'FD')], choices: WHICH, answer: 2, check: { cong: cong('ABC', 'DEF'), by: 'sss' }, why: 'שלוש הצלעות שוות.' },
    { id: 'w-p4', wrongText: { 0: "לצ.ז.צ הזווית צריכה להיות **בין** שתי הצלעות השוות. כאן היא לא ביניהן.", 1: "לז.צ.ז צריך **שתי זוויות** שוות. כאן מסומנת רק אחת.", 2: "לצ.צ.צ צריך **שלוש** צלעות שוות. כאן מסומנות שתיים." }, kind: 'enough', q: 'מסומנות שתי צלעות שוות וזווית שווה. איזה משפט מתאים?', fig: ssa('ABC', 'DEF', 6, 35, 3.8, [10, 0]), marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq(ang('BAC'), ang('EDF'))], choices: WHICH, answer: 3, check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, why: 'הזווית לא נמצאת בין שתי הצלעות, ולכן הנתונים לא מספיקים: יש שני משולשים שונים עם אותם סימונים, כמו בציור.' },
  ],
  complete: [
    { id: 'w-c1', fig: ISO([3.5, 6], [0, 0], [7, 0], [3.5, 0]), given: 'AB = AC ו־BD = CD.', facts: [eq('AB', 'AC'), eq('BD', 'CD')], goal: cong('ABD', 'ACD'),
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq('BD', 'CD'), reason: 'given' },
        { claim: eq('AD', 'AD'), reason: 'common-side' },
        { claim: cong('ABD', 'ACD'), reason: 'sss' },
      ] },
    { id: 'w-c2', fig: PARZ([0, 4.5], [7, 4.5], [9, 0], [2, 0], [4.5, 2.25]), given: 'AB ∥ CD ו־AB = CD. הקטעים AC ו־BD נחתכים בנקודה O.', facts: [par('AB', 'CD'), eq('AB', 'CD')], goal: cong('AOB', 'COD'),
      rows: [
        { claim: eq(ang('BAO'), ang('DCO')), reason: 'alternate' },
        { claim: eq('AB', 'CD'), reason: 'given' },
        { claim: eq(ang('ABO'), ang('CDO')), reason: 'alternate' },
        { claim: cong('AOB', 'COD'), reason: 'asa' },
      ] },
  ],
  alone: [
    { id: 'w-a1', fig: turned(HYP(105), -90), given: '∢ABC = ∢ADC = 90° ו־BC = DC.', facts: [eq(ang('ABC'), ang('ADC'), 90), eq('BC', 'DC')], goal: cong('ABC', 'ADC'),
      rows: [
        { claim: eq(ang('ABC'), ang('ADC'), 90), reason: 'given' },
        { claim: eq('BC', 'DC'), reason: 'given' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: cong('ABC', 'ADC'), reason: 'hl' },
      ] },
    { id: 'w-a2', fig: figure({ points: { E: [0, 0], A: [-3, 5], B: [3, -5], C: [-7, -2], D: [7, 2] }, draw: ['AEB', 'CED', 'AC', 'BD'], tris: ['AEC', 'BED'] }),
      given: 'הקטעים AB ו־CD נחתכים בנקודה E, כך ש־AE = EB ו־CE = ED.', facts: [eq('AE', 'EB'), eq('CE', 'ED')], goal: cong('AEC', 'BED'),
      rows: [
        { claim: eq('AE', 'EB'), reason: 'given' },
        { claim: eq('CE', 'ED'), reason: 'given' },
        { claim: eq(ang('AEC'), ang('BED')), reason: 'vertical' },
        { claim: cong('AEC', 'BED'), reason: 'sas' },
      ] },
    { id: 'w-a3', fig: QUAD([0, 0], [8, 0], [10, 4.5], [2, 4.5]), given: 'AB = CD ו־∢ABD = ∢CDB.', facts: [eq('AB', 'CD'), eq(ang('ABD'), ang('CDB'))], goal: cong('ABD', 'CDB'),
      rows: [
        { claim: eq('AB', 'CD'), reason: 'given' },
        { claim: eq(ang('ABD'), ang('CDB')), reason: 'given' },
        { claim: eq('BD', 'DB'), reason: 'common-side' },
        { claim: cong('ABD', 'CDB'), reason: 'sas' },
      ] },
  ],
};

const L7 = {
  id: 'then', n: 7, name: 'חפיפה ואז מסקנה', theorem: 'cp-sides', introduces: [],
  example: {
    whyRow: 4, whyChoices: ['cp-sides', 'median'],
    problem: {
      id: 't-ex', fig: ISO([4.5, 6.5], [0, 0], [9, 0], [4.5, 0]), given: 'AB = AC ו־AD חוצה את ∢BAC.', facts: [eq('AB', 'AC'), bis('AD', 'BAC')], goal: eq('BD', 'CD'),
      plan: '2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ) ← BD = CD',
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון.' },
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector', why: 'AD חוצה את ∢BAC, ולכן שתי הזוויות שוות.' },
        { claim: eq('AD', 'AD'), reason: 'common-side', why: 'AD היא צלע בשני המשולשים.' },
        { claim: cong('ABD', 'ACD'), reason: 'sas', why: 'שתי צלעות (AB, AD) והזווית שביניהן שוות — צ.ז.צ.' },
        { claim: eq('BD', 'CD'), reason: 'cp-sides', why: 'BD ו־CD נמצאות מול הזוויות השוות ∢BAD ו־∢CAD: הן צלעות מתאימות במשולשים החופפים.' },
      ],
    },
  },
  complete: [
    { id: 't-c1', fig: KITE([4, 3], [4, -3], [9, 0]), given: 'AB = AD ו־CB = CD.', facts: [eq('AB', 'AD'), eq('CB', 'CD')], goal: eq(ang('ABC'), ang('ADC')),
      rows: [
        { claim: eq('AB', 'AD'), reason: 'given' },
        { claim: eq('BC', 'DC'), reason: 'given' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: cong('ABC', 'ADC'), reason: 'sss' },
        { claim: eq(ang('ABC'), ang('ADC')), reason: 'cp-angles' },
      ] },
    { id: 't-c2', fig: PARZ([0, 4], [6.5, 4], [9, 0], [2.5, 0], [4.5, 2]), given: 'AB ∥ CD. הקטעים AC ו־BD נחתכים בנקודה O, ו־O אמצע AC.', facts: [par('AB', 'CD'), mid('O', 'AC')], goal: eq('BO', 'OD'),
      rows: [
        { claim: eq(ang('BAO'), ang('DCO')), reason: 'alternate' },
        { claim: eq('AO', 'OC'), reason: 'midpoint' },
        { claim: eq(ang('AOB'), ang('COD')), reason: 'vertical' },
        { claim: cong('AOB', 'COD'), reason: 'asa' },
        { claim: eq('BO', 'OD'), reason: 'cp-sides' },
      ] },
  ],
  alone: [
    { id: 't-a1', fig: figure({ points: { P: [0, 0], K: [-6, 3], L: [6, -3], M: [-1, -3.2], N: [1, 3.2] }, draw: ['KPL', 'MPN', 'KM', 'LN'], tris: ['KPM', 'LPN'] }),
      given: 'הקטעים KL ו־MN נחתכים בנקודה P, ו־P אמצע של כל אחד מהם.', facts: [mid('P', 'KL'), mid('P', 'MN')], goal: eq(ang('KMP'), ang('LNP')),
      rows: [
        { claim: eq('KP', 'PL'), reason: 'midpoint' },
        { claim: eq('MP', 'PN'), reason: 'midpoint' },
        { claim: eq(ang('KPM'), ang('LPN')), reason: 'vertical' },
        { claim: cong('KPM', 'LPN'), reason: 'sas' },
        { claim: eq(ang('KMP'), ang('LNP')), reason: 'cp-angles' },
      ] },
    { id: 't-a2', fig: turned(HYP(112), 30), given: '∢ABC = ∢ADC = 90° ו־AB = AD.', facts: [eq(ang('ABC'), ang('ADC'), 90), eq('AB', 'AD')], goal: eq('BC', 'DC'),
      rows: [
        { claim: eq(ang('ABC'), ang('ADC'), 90), reason: 'given' },
        { claim: eq('AB', 'AD'), reason: 'given' },
        { claim: eq('AC', 'AC'), reason: 'common-side' },
        { claim: cong('ABC', 'ADC'), reason: 'hl' },
        { claim: eq('BC', 'DC'), reason: 'cp-sides' },
      ] },
    { id: 't-a3', fig: turned(KITE([3, 4.2], [3, -4.2], [11, 0], 'KLMN'), 180), given: 'KM חוצה את ∢LKN ו־MK חוצה את ∢LMN.', facts: [bis('KM', 'LKN'), bis('MK', 'LMN')], goal: eq('KL', 'KN'),
      rows: [
        { claim: eq(ang('LKM'), ang('NKM')), reason: 'bisector' },
        { claim: eq('KM', 'KM'), reason: 'common-side' },
        { claim: eq(ang('LMK'), ang('NMK')), reason: 'bisector' },
        { claim: cong('KLM', 'KNM'), reason: 'asa' },
        { claim: eq('KL', 'KN'), reason: 'cp-sides' },
      ] },
  ],
};

const L8 = {
  id: 'hidden', n: 8, name: 'משולשים שמסתתרים', theorem: null, introduces: [],
  example: {
    whyRow: 1, whyChoices: ['common-angle', 'vertical'],
    problem: {
      id: 'v-ex', fig: OVER([4, 8], [0, 0], [8, 0], 0.45), given: 'D על AB ו־E על AC, כך ש־AB = AC ו־AD = AE.', facts: [on('D', 'AB'), on('E', 'AC'), eq('AB', 'AC'), eq('AD', 'AE')], goal: cong('ABE', 'ACD'),
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון. AB היא צלע של △ABE, ו־AC של △ACD.' },
        { claim: eq(ang('BAE'), ang('CAD')), reason: 'common-angle', why: '∢A היא זווית בשני המשולשים: ב־△ABE וב־△ACD. המשולשים עולים זה על זה.' },
        { claim: eq('AE', 'AD'), reason: 'given', why: 'כתוב בנתון.' },
        { claim: cong('ABE', 'ACD'), reason: 'sas', why: 'שתי צלעות (AB, AE) והזווית שביניהן (∢A) שוות — צ.ז.צ.' },
      ],
    },
  },
  complete: [
    { id: 'v-c1', fig: TRAP([0, 0], [10, 0], [2.5, 5], [7.5, 5]), given: 'AB = DC ו־∢ABC = ∢DCB.', facts: [eq('AB', 'DC'), eq(ang('ABC'), ang('DCB'))], goal: cong('ABC', 'DCB'),
      rows: [
        { claim: eq('AB', 'DC'), reason: 'given' },
        { claim: eq(ang('ABC'), ang('DCB')), reason: 'given' },
        { claim: eq('BC', 'CB'), reason: 'common-side' },
        { claim: cong('ABC', 'DCB'), reason: 'sas' },
      ] },
    { id: 'v-c2', fig: OVER([4.5, 8.5], [0, 0], [9, 0], 0.35), given: 'D על AB ו־E על AC, כך ש־AB = AC ו־∢ABE = ∢ACD.', facts: [on('D', 'AB'), on('E', 'AC'), eq('AB', 'AC'), eq(ang('ABE'), ang('ACD'))], goal: cong('ABE', 'ACD'),
      rows: [
        { claim: eq(ang('BAE'), ang('CAD')), reason: 'common-angle' },
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq(ang('ABE'), ang('ACD')), reason: 'given' },
        { claim: cong('ABE', 'ACD'), reason: 'asa' },
      ] },
  ],
  alone: [
    { id: 'v-a1', fig: TRAP([0, 0], [9, 0], [2, 4.5], [7, 4.5]), given: '∢ABC = ∢DCB ו־∢ACB = ∢DBC.', facts: [eq(ang('ABC'), ang('DCB')), eq(ang('ACB'), ang('DBC'))], goal: cong('ABC', 'DCB'),
      rows: [
        { claim: eq(ang('ABC'), ang('DCB')), reason: 'given' },
        { claim: eq('BC', 'CB'), reason: 'common-side' },
        { claim: eq(ang('ACB'), ang('DBC')), reason: 'given' },
        { claim: cong('ABC', 'DCB'), reason: 'asa' },
      ] },
    { id: 'v-a2', fig: turned(OVER([4.5, 7.5], [0, 0], [9, 0], 0.3, 'KLMPR'), 180), given: 'P על KL ו־R על KM, כך ש־KL = KM ו־KP = KR.', facts: [on('P', 'KL'), on('R', 'KM'), eq('KL', 'KM'), eq('KP', 'KR')], goal: eq('LR', 'MP'),
      rows: [
        { claim: eq('KL', 'KM'), reason: 'given' },
        { claim: eq(ang('LKR'), ang('MKP')), reason: 'common-angle' },
        { claim: eq('KR', 'KP'), reason: 'given' },
        { claim: cong('KLR', 'KMP'), reason: 'sas' },
        { claim: eq('LR', 'MP'), reason: 'cp-sides' },
      ] },
    { id: 'v-a3', fig: TRAP([0, 0], [11, 0], [3, 4], [8, 4]), given: 'AB = DC ו־AC = DB.', facts: [eq('AB', 'DC'), eq('AC', 'DB')], goal: cong('ABC', 'DCB'),
      rows: [
        { claim: eq('AB', 'DC'), reason: 'given' },
        { claim: eq('AC', 'DB'), reason: 'given' },
        { claim: eq('BC', 'CB'), reason: 'common-side' },
        { claim: cong('ABC', 'DCB'), reason: 'sss' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ────────────────────── */
// two altitudes of one triangle (D on AC, E on AB, BD ⊥ AC, CE ⊥ AB, BD = CE): overlapping right triangles, ניצב ויתר,
// then the base angles. A new drawing and a new pattern — not a lesson's problem again.
const EX_A = [0, 7.5], EX_B = [-4, 0], EX_C = [4, 0];
const footOn = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return lerp(a, b, t); };
const EXAM_FIG = figure({ points: { A: EX_A, B: EX_B, C: EX_C, D: footOn(EX_B, EX_A, EX_C), E: footOn(EX_C, EX_A, EX_B) }, draw: ['AEB', 'ADC', 'BC', 'BD', 'CE'], tris: ['BEC', 'CDB'] });
const EXAM = {
  id: 'exam', fig: EXAM_FIG, given: 'D על AC ו־E על AB, כך ש־∢BEC = ∢CDB = 90° ו־BD = CE.',
  facts: [on('D', 'AC'), on('E', 'AB'), eq(ang('BEC'), ang('CDB'), 90), eq('BD', 'CE')],
  goal: eq(ang('ABC'), ang('ACB')),
  stages: [
    { title: 'סעיף א', goal: cong('BEC', 'CDB'), rows: [
      { claim: eq(ang('BEC'), ang('CDB'), 90), reason: 'given' },
      { claim: eq('BC', 'CB'), reason: 'common-side' },
      { claim: eq('CE', 'BD'), reason: 'given' },
      { claim: cong('BEC', 'CDB'), reason: 'hl' },
    ] },
    { title: 'סעיף ב', goal: eq(ang('ABC'), ang('ACB')), rows: [
      { claim: eq(ang('ABC'), ang('ACB')), reason: 'cp-angles' },
    ] },
  ],
};
const MASTER = {
  id: 'master', fig: turned(OVER([4, 7], [0, 0], [8, 0], 0.35), 160, true), given: 'D על AB ו־E על AC, כך ש־AD = AE ו־∢ADC = ∢AEB.',
  facts: [on('D', 'AB'), on('E', 'AC'), eq('AD', 'AE'), eq(ang('ADC'), ang('AEB'))],
  goal: eq('AB', 'AC'),
  stages: [
    { title: 'סעיף א', goal: cong('ADC', 'AEB'), rows: [
      { claim: eq(ang('CAD'), ang('BAE')), reason: 'common-angle' },
      { claim: eq('AD', 'AE'), reason: 'given' },
      { claim: eq(ang('ADC'), ang('AEB')), reason: 'given' },
      { claim: cong('ADC', 'AEB'), reason: 'asa' },
    ] },
    { title: 'סעיף ב', goal: eq('AB', 'AC'), rows: [
      { claim: eq('AB', 'AC'), reason: 'cp-sides' },
    ] },
  ],
};

/* ── memory questions (≥ 4 per theorem: which · complete · follows · enough) ── */
const MEMORY = [
  // צ.ז.צ
  { id: 'm-sas-1', theorem: 'sas', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T6, 180, false, [15, 4.5]), marks: [eq('AB', 'DE'), eq(ang('ABC'), ang('DEF')), eq('BC', 'EF')], choices: WHICH, answer: 0, check: { cong: cong('ABC', 'DEF'), by: 'sas' }, why: 'שתי צלעות שוות והזווית שביניהן.' },
  { id: 'm-sas-2', theorem: 'sas', kind: 'complete', q: 'השלימו: אם שתי צלעות במשולש אחד שוות לשתי צלעות במשולש אחר, וגם ___, אז המשולשים חופפים.', choices: ['הזוויות הכלואות בין הצלעות שוות זו לזו', 'הצלעות השלישיות שוות זו לזו', 'זווית אחת במשולש שווה לזווית במשולש האחר'], answer: 0, why: 'צ.ז.צ: הזווית חייבת להיות בין שתי הצלעות.' },
  { id: 'm-sas-3', theorem: 'sas', kind: 'enough', q: 'מסומנות שתי צלעות שוות וזווית שווה. האם המשולשים בטוח חופפים?', fig: ssa('ABC', 'DEF', 6, 32, 4.2, [9.5, 0]), marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq(ang('BAC'), ang('EDF'))], choices: ['כן, לפי צ.ז.צ', 'אי אפשר לדעת'], answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, why: 'הזווית לא בין שתי הצלעות, ולכן הנתונים לא מספיקים: יש שני משולשים שונים עם אותם סימונים, כמו בציור.' },
  { id: 'm-sas-4', theorem: 'sas', kind: 'follows', q: 'AB ו־CD נחתכים ב־O, ו־O אמצע של שניהם. מה עוד צריך כדי להגיע לצ.ז.צ ב־△AOC ו־△BOD?', choices: ['∢AOC = ∢BOD (זוויות קדקודיות)', 'AC = BD', '∢OAC = ∢OBD'], answer: 0, why: 'AO = OB ו־CO = OD; הזווית שביניהן היא הזווית ב־O.' },
  // ז.צ.ז
  { id: 'm-asa-1', theorem: 'asa', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T7, 0, true, [18, 0]), marks: [eq(ang('CAB'), ang('FDE')), eq('AB', 'DE'), eq(ang('ABC'), ang('DEF'))], choices: WHICH, answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'asa' }, why: 'שתי זוויות שוות והצלע שביניהן.' },
  { id: 'm-asa-2', theorem: 'asa', kind: 'complete', q: 'השלימו: אם שתי זוויות במשולש אחד שוות לשתי זוויות במשולש אחר, וגם ___, אז המשולשים חופפים.', choices: ['הצלעות הנמצאות בין הזוויות שוות זו לזו', 'הזוויות השלישיות שוות זו לזו', 'צלע אחת במשולש שווה לצלע במשולש האחר'], answer: 0, why: 'ז.צ.ז: הצלע נמצאת בין שתי הזוויות.' },
  { id: 'm-asa-3', theorem: 'asa', kind: 'enough', q: 'שלוש הזוויות שוות בהתאמה. האם המשולשים בטוח חופפים?', fig: figure({ points: { A: T6[0], B: T6[1], C: T6[2], D: [10, 0], E: [10 + 0.6 * T6[1][0], 0], F: [10 + 0.6 * T6[2][0], 0.6 * T6[2][1]] }, draw: ['ABCA', 'DEFD'], tris: ['ABC', 'DEF'] }), marks: [eq(ang('CAB'), ang('FDE')), eq(ang('ABC'), ang('DEF')), eq(ang('BCA'), ang('EFD'))], check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, choices: ['כן, לפי ז.צ.ז', 'אי אפשר לדעת'], answer: 1, why: 'בלי צלע שווה הנתונים לא מספיקים: משולש קטן ומשולש גדול יכולים להיות עם אותן זוויות, כמו בציור.' },
  { id: 'm-asa-4', theorem: 'asa', kind: 'follows', q: 'AD חוצה את ∢BAC ו־AD גובה לצלע BC. אילו שלושה דברים מביאים לז.צ.ז ב־△ABD ו־△ACD?', choices: ['∢BAD = ∢CAD, AD = AD, ∢ADB = ∢ADC', 'AB = AC, AD = AD, BD = CD', '∢B = ∢C, AB = AC, AD = AD'], answer: 0, why: 'שתי זוויות (ב־A וב־D) והצלע AD שביניהן.' },
  // צ.צ.צ
  { id: 'm-sss-1', theorem: 'sss', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', T6, 90, false, [13, 0]), marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq('CA', 'FD')], choices: WHICH, answer: 2, check: { cong: cong('ABC', 'DEF'), by: 'sss' }, why: 'שלוש הצלעות שוות.' },
  { id: 'm-sss-2', theorem: 'sss', kind: 'complete', q: 'השלימו: אם ___ במשולש אחד שוות לשלוש צלעות במשולש אחר, אז שני המשולשים חופפים.', choices: ['שלוש צלעות', 'שתי צלעות', 'שלוש זוויות'], answer: 0, why: 'צ.צ.צ: שלוש צלעות מול שלוש צלעות.' },
  { id: 'm-sss-3', theorem: 'sss', kind: 'enough', q: 'מסומנים שני זוגות של צלעות שוות. האם המשולשים בטוח חופפים?', fig: figure({ points: { A: [0, 0], B: [6, 0], C: [1, 4.5], D: [9, 0], E: [15, 0], F: pol(Math.hypot(5, 4.5), 100, [15, 0]) }, draw: ['ABCA', 'DEFD'], tris: ['ABC', 'DEF'] }), marks: [eq('AB', 'DE'), eq('BC', 'EF')], choices: ['כן, לפי צ.צ.צ', 'אי אפשר לדעת'], answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, why: 'לצ.צ.צ צריך שלושה זוגות. על הצלע השלישית לא ידוע כלום, ולכן הנתונים לא מספיקים: יש משולשים שונים עם אותם סימונים, כמו בציור.' },
  { id: 'm-sss-4', theorem: 'sss', kind: 'follows', q: 'AB = AD ו־CB = CD (ABCD מרובע עם האלכסון AC). מה עוד צריך לצ.צ.צ ב־△ABC ו־△ADC?', choices: ['AC = AC (צלע משותפת)', '∢BAC = ∢DAC', 'BD = BD'], answer: 0, why: 'הצלע השלישית בשני המשולשים היא AC עצמה.' },
  // ניצב ויתר
  { id: 'm-hl-1', theorem: 'hl', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', R46, 0, true, [16, 0]), marks: [eq(ang('ACB'), ang('DFE'), 90), eq('AB', 'DE'), eq('AC', 'DF')], choices: ['צ.ז.צ', 'צ.צ.צ', 'ניצב ויתר', 'אי אפשר לדעת'], answer: 2, check: { cong: cong('ABC', 'DEF'), by: 'hl' }, why: 'משולשים ישרי זווית: היתר שווה וניצב שווה.' },
  { id: 'm-hl-2', theorem: 'hl', kind: 'complete', q: 'השלימו: שני משולשים ישרי זווית שלהם ___ שווה ויתר שווה חופפים זה לזה.', choices: ['ניצב', 'זווית חדה', 'היקף'], answer: 0, why: 'ניצב ויתר.' },
  { id: 'm-hl-3', theorem: 'hl', kind: 'enough', q: 'שני משולשים ישרי זווית, והיתר שלהם שווה. האם הם בטוח חופפים?', fig: figure({ points: { C: [0, 0], A: [0, 5], B: [3, 0], F: [8, 0], D: [8, 2.2], E: [13.4, 0] }, draw: ['ABCA', 'DEFD'], tris: ['ABC', 'DEF'] }), marks: [eq(ang('ACB'), ang('DFE'), 90), eq('AB', 'DE')], choices: ['כן, לפי ניצב ויתר', 'אי אפשר לדעת'], answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, why: 'לניצב ויתר צריך גם ניצב שווה. בלי ניצב הנתונים לא מספיקים: יש משולשים שונים עם יתר שווה, כמו בציור.' },
  { id: 'm-hl-4', theorem: 'hl', kind: 'follows', q: 'במשולש ישר זווית, איזו צלע היא היתר?', choices: ['הצלע שמול הזווית הישרה', 'הצלע הקצרה ביותר', 'צלע שנוגעת בזווית הישרה'], answer: 0, why: 'היתר נמצא מול הזווית הישרה, והוא הצלע הארוכה.' },
  // צלעות מתאימות
  { id: 'm-cps-1', theorem: 'cp-sides', kind: 'follows', q: '△ABC ≅ △DEF. מה אפשר לכתוב?', choices: ['BC = EF', 'BC = DF', 'AB = EF'], answer: 0, why: 'B מתאים ל־E ו־C ל־F.' },
  { id: 'm-cps-2', theorem: 'cp-sides', kind: 'which', q: '△KLM ≅ △RST. איזו צלע מתאימה ל־KM?', choices: ['RT', 'RS', 'ST'], answer: 0, why: 'K מתאים ל־R ו־M ל־T.' },
  { id: 'm-cps-3', theorem: 'cp-sides', kind: 'complete', q: 'השלימו: במשולשים חופפים, צלעות מתאימות ___.', choices: ['שוות זו לזו', 'מקבילות זו לזו', 'מאונכות זו לזו'], answer: 0, why: 'זו המשמעות של חפיפה.' },
  { id: 'm-cps-4', theorem: 'cp-sides', kind: 'enough', q: 'AB = DE. האם מזה אפשר לכתוב △ABC ≅ △DEF?', choices: ['כן', 'לא — צריך משפט חפיפה'], answer: 1, why: 'הכיוון הפוך: קודם מוכיחים חפיפה, ורק אז כותבים צלעות מתאימות.' },
  // זוויות מתאימות
  { id: 'm-cpa-1', theorem: 'cp-angles', kind: 'follows', q: '△ABC ≅ △DEF. מה אפשר לכתוב?', choices: ['∢B = ∢E', '∢B = ∢F', '∢A = ∢E'], answer: 0, why: 'B מתאים ל־E.' },
  { id: 'm-cpa-2', theorem: 'cp-angles', kind: 'which', q: '△ABC ≅ △EDF. איזו זווית מתאימה ל־∢A?', choices: ['∢E', '∢D', '∢F'], answer: 0, why: 'A היא האות הראשונה, ו־E היא האות הראשונה.' },
  { id: 'm-cpa-3', theorem: 'cp-angles', kind: 'complete', q: 'השלימו: במשולשים חופפים, זוויות מתאימות ___.', choices: ['שוות זו לזו', 'משלימות ל־180°', 'קדקודיות'], answer: 0, why: 'זו המשמעות של חפיפה.' },
  { id: 'm-cpa-4', theorem: 'cp-angles', kind: 'enough', q: 'הוכחנו △AOC ≅ △BOD. מה הנימוק לשורה ∢OAC = ∢OBD?', choices: ['זוויות מתאימות במשולשים חופפים', 'זוויות קדקודיות', 'נתון'], answer: 0, why: 'A מתאים ל־B: ∢OAC ו־∢OBD הן זוויות מתאימות.' },
];

export default {
  id: 'g8-congruence', grade: 8, n: 2, name: 'חפיפת משולשים', when: 'ינואר–פברואר', months: [1, 2],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles'],
  cards: ['sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'cong-def', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding'],
  theorems: CARDS,
  lessons: [L1, L2, L3, L4, L5, L6, L7, L8],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
