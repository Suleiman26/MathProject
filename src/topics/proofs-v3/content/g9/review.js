/* Grade 9 · chapter 0: חזרה: חפיפה מכיתה ח׳ (ספטמבר, before the kite — design/proofs-plan/brief.md BINDING UPDATE 5,
   thinking.md §E). Data only; content/content.test.mjs proves every given and every line on its drawing.
   A short refresher at grade 9 level: every problem says its direction (משתמשים בצורה / מוכיחים את הצורה), and the
   longer ones are cut into stages (שלב א: חפיפה · שלב ב: מסקנה).
   Lessons: 1 ארבעת משפטי החפיפה · 2 חפיפה ואז מסקנה, then "כמו במבחן" and the later-day master question.
   No new cards and no new memory questions: it reuses the grade 8 cards (content/g8/congruence.js, content/g8/isosceles.js)
   by their ids, and the memory questions about them come from those chapters (content/index.js memoryOf). */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, mid, bis, median, alt, on, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const D = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The foot of the perpendicular from p to the line ab. */
const footOf = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return lerp(a, b, t); };
/** The point where the bisector of the angle at a meets bc. */
const bisFoot = (a, b, c) => { const lb = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - a[0], c[1] - a[1]); return lerp(b, c, lb / (lb + lc)); };
const nm = (names) => [...names];
/** A copy of three points: mirrored (flip), turned by deg about the origin, moved by d. */
const copy = (pts, deg, flip, d) => pts.map(([x, y]) => { const X = flip ? -x : x, c = Math.cos(deg * D), s = Math.sin(deg * D); return [X * c - y * s + d[0], X * s + y * c + d[1]]; });
/** Two separate triangles: n1 on `base`, n2 = a turned / mirrored copy of it (congruent in this order). */
function pair(n1, n2, base, deg, flip, d) {
  const b2 = copy(base, deg, flip, d), points = {};
  [...n1].forEach((q, i) => { points[q] = base[i]; });
  [...n2].forEach((q, i) => { points[q] = b2[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** Two triangles that are NOT congruent but share two sides and the angle that is not between them (SSA). */
function ssa(n1, n2, c, deg, a, d) {
  const u = [Math.cos(deg * D), Math.sin(deg * D)], k = 2 * c * u[0], t1 = (k + Math.sqrt(k * k - 4 * (c * c - a * a))) / 2, t2 = (k - Math.sqrt(k * k - 4 * (c * c - a * a))) / 2;
  const T1 = [[0, 0], [c, 0], [u[0] * t1, u[1] * t1]], T2 = [[0, 0], [c, 0], [u[0] * t2, u[1] * t2]].map(([x, y]) => [x + d[0], y + d[1]]);
  const points = {};
  [...n1].forEach((q, i) => { points[q] = T1[i]; });
  [...n2].forEach((q, i) => { points[q] = T2[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** An isosceles triangle X (apex [0,h]) B C (base ±w) with one segment from the apex to D on the base. */
function APEX(h, w, d = 0, names = 'ABCD') {
  const [X, B, C, Dp] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [Dp]: [d, 0] }, draw: [X + B, X + C, B + Dp + C, X + Dp], tris: [X + B + Dp, X + C + Dp] });
}
/** An isosceles triangle with two points D, E on the base (BD = EC) and the segments from the apex. */
function TWO(h, w, d, names = 'ABCDE') {
  const [X, B, C, Dp, E] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [Dp]: [-d, 0], [E]: [d, 0] }, draw: [X + B, X + C, B + Dp + E + C, X + Dp, X + E], tris: [X + B + Dp, X + C + E] });
}
/** Overlapping triangles with a common angle at the apex: D on AB, E on AC (AD = AE), the segments BE and CD. */
function OVER(A, B, C, t, names = 'ABCDE') {
  const [a, b, c, d, e] = nm(names);
  return figure({ points: { [a]: A, [b]: B, [c]: C, [d]: lerp(A, B, t), [e]: lerp(A, C, t) }, draw: [a + d + b, a + e + c, b + e, c + d], tris: [a + b + e, a + c + d], long: [a + b, a + c] });
}
/** A quadrilateral X B Y D cut by its diagonal XY into two triangles, the other diagonal BD drawn too. */
function QUAD(len, p, h, names = 'ABCD') {
  const [X, B, Y, Dp] = nm(names);
  return figure({ points: { [X]: [0, 0], [B]: [p, h], [Y]: [len, 0], [Dp]: [p, -h] }, draw: [X + B + Y + Dp + X, X + Y, B + Dp], tris: [X + B + Y, X + Dp + Y] });
}

const ISO = (p, apex) => shape('isosceles', p, apex);
const WHICH = ['צ.ז.צ', 'ז.צ.ז', 'צ.צ.צ', 'ניצב ויתר'];
const WHICH_NO = ['צ.ז.צ', 'ז.צ.ז', 'צ.צ.צ', 'אי אפשר לדעת'];

/* ── lesson 1: the four congruence theorems ───────────────────────────── */
const L1 = {
  id: 'four', n: 1, name: 'ארבעת משפטי החפיפה', theorem: null, introduces: ['sas', 'asa', 'sss', 'hl'],
  example: {
    whyRow: 3, whyChoices: ['sss', 'sas'],
    problem: {
      id: 'f-ex', dir: 'use', fig: turned(APEX(6, 3.6), 90), given: '△ABC שווה שוקיים (AB = AC). D אמצע הבסיס BC.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), mid('D', 'BC')], goal: cong('ABD', 'ACD'),
      plan: 'משתמשים בצורה: AB = AC ← 3 צלעות ← חפיפה (צ.צ.צ)',
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון: △ABC שווה שוקיים, והשוקיים הן AB ו־AC.' },
        { claim: eq('BD', 'DC'), reason: 'midpoint', why: 'D אמצע BC, אז הוא מחלק אותו לשני קטעים שווים.' },
        { claim: eq('AD', 'AD'), reason: 'common-side', why: 'AD היא צלע בשני המשולשים.' },
        { claim: cong('ABD', 'ACD'), reason: 'sss', why: 'שלוש הצלעות של △ABD שוות לשלוש הצלעות של △ACD — צ.צ.צ. (בלי אף זווית.)' },
      ],
    },
  },
  pick: [
    { id: 'f-p1', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', [[0, 4.5], [6, 0], [0, 0]], 0, true, [15, 0]), marks: [eq(ang('ACB'), ang('DFE'), 90), eq('AB', 'DE'), eq('BC', 'EF')],
      choices: WHICH, answer: 3, check: { cong: cong('ABC', 'DEF'), by: 'hl' }, why: 'שני משולשים ישרי זווית: היתר שווה (AB = DE) וניצב שווה (BC = EF).' },
    { id: 'f-p2', kind: 'which', q: 'איזה משפט מתאים כאן?', fig: pair('ABC', 'DEF', [[0, 0], [6.5, 0], [1.5, 4]], 150, false, [14, 3.5]), marks: [eq(ang('CAB'), ang('FDE')), eq('AB', 'DE'), eq(ang('ABC'), ang('DEF'))],
      choices: WHICH, answer: 1, check: { cong: cong('ABC', 'DEF'), by: 'asa' }, why: 'שתי זוויות שוות, והצלע השווה AB מחברת את שני הקודקודים שלהן.' },
    { id: 'f-p3', kind: 'enough', q: 'מסומנות שתי צלעות שוות וזווית שווה. איזה משפט מתאים?', fig: ssa('ABC', 'DEF', 6.5, 30, 4.4, [10, 0]), marks: [eq('AB', 'DE'), eq('BC', 'EF'), eq(ang('BAC'), ang('EDF'))],
      choices: WHICH_NO, answer: 3, check: { cong: cong('ABC', 'DEF'), by: 'none', different: true }, why: 'הזווית לא נמצאת בין שתי הצלעות. בציור רואים: המשולשים שונים.' },
  ],
  complete: [
    { id: 'f-c1', dir: 'use', fig: OVER([4.5, 8], [0, 0], [9, 0], 0.3), given: '△ABC שווה שוקיים (AB = AC). D על AB ו־E על AC, כך ש־∢ABE = ∢ACD.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), on('D', 'AB'), on('E', 'AC'), eq(ang('ABE'), ang('ACD'))], goal: cong('ABE', 'ACD'),
      plan: 'זווית + צלע + זווית ← חפיפה (ז.צ.ז)',
      rows: [
        { claim: eq(ang('BAE'), ang('CAD')), reason: 'common-angle' },
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq(ang('ABE'), ang('ACD')), reason: 'given' },
        { claim: cong('ABE', 'ACD'), reason: 'asa' },
      ] },
    { id: 'f-c2', dir: 'use', fig: turned(APEX(5.5, 4.2), 180), given: '△ABC שווה שוקיים (AB = AC), ו־AD גובה לבסיס BC.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), alt('AD', 'ABC')], goal: cong('ABD', 'ACD'),
      plan: 'זווית ישרה + יתר + ניצב ← חפיפה (ניצב ויתר)',
      rows: [
        { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'altitude' },
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq('AD', 'AD'), reason: 'common-side' },
        { claim: cong('ABD', 'ACD'), reason: 'hl' },
      ] },
  ],
  alone: [
    { id: 'f-a1', dir: 'use', fig: turned(figure({ points: { K: [0, 7], L: [-3.5, 0], M: [3.5, 0], N: [0, 0] }, draw: ['KL', 'KM', 'LNM', 'KN'], tris: ['KLN', 'KMN'] }), -90),
      given: '△KLM שווה שוקיים (KL = KM), ו־KN חוצה את זווית הראש ∢LKM (N על LM).', facts: [ISO('KLM', 'K'), eq('KL', 'KM'), bis('KN', 'LKM'), on('N', 'LM')], goal: cong('KLN', 'KMN'),
      rows: [
        { claim: eq('KL', 'KM'), reason: 'given' },
        { claim: eq(ang('LKN'), ang('MKN')), reason: 'bisector' },
        { claim: eq('KN', 'KN'), reason: 'common-side' },
        { claim: cong('KLN', 'KMN'), reason: 'sas' },
      ] },
    { id: 'f-a2', dir: 'use', fig: turned(TWO(5, 7, 2.5, 'PRSTU'), 180), given: '△PRS שווה שוקיים (PR = PS). T ו־U על RS, כך ש־∢RPT = ∢SPU.',
      facts: [ISO('PRS', 'P'), eq('PR', 'PS'), on('T', 'RS'), on('U', 'RS'), eq(ang('RPT'), ang('SPU'))], goal: cong('PRT', 'PSU'),
      rows: [
        { claim: eq(ang('RPT'), ang('SPU')), reason: 'given' },
        { claim: eq('PR', 'PS'), reason: 'given' },
        { claim: eq(ang('PRT'), ang('PSU')), reason: 'iso-base-angles', why: 'PR = PS, ולכן זוויות הבסיס ∢R ו־∢S שוות.', ask: 'PR = PS. אילו זוויות שוות בגלל זה?' },
        { claim: cong('PRT', 'PSU'), reason: 'asa' },
      ] },
    { id: 'f-a3', dir: 'use', fig: turned(APEX(6.5, 3.2, 0, 'EFGH'), 60), given: '△EFG שווה שוקיים (EF = EG), ו־EH גובה לבסיס FG.',
      facts: [ISO('EFG', 'E'), eq('EF', 'EG'), alt('EH', 'EFG')], goal: cong('EFH', 'EGH'),
      rows: [
        { claim: eq(ang('EHF'), ang('EHG'), 90), reason: 'altitude' },
        { claim: eq('EF', 'EG'), reason: 'given' },
        { claim: eq('EH', 'EH'), reason: 'common-side' },
        { claim: cong('EFH', 'EGH'), reason: 'hl' },
      ] },
  ],
};

/* ── lesson 2: congruence, then a conclusion — in two stages ──────────── */
// a triangle (not isosceles) with the bisector AD of ∢A, and E on AB, F on AC with AE = AF
const TA = [0.5, 7], TB = [-4, 0], TC = [6, 0], TD = bisFoot(TA, TB, TC);
const unit = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; };
const TE = [TA[0] + unit(TA, TB)[0] * 5, TA[1] + unit(TA, TB)[1] * 5], TF = [TA[0] + unit(TA, TC)[0] * 5, TA[1] + unit(TA, TC)[1] * 5];
// isosceles ABC, D the midpoint of BC, E and F the feet of the perpendiculars from D to AB and AC
const PA = [0, 6], PB = [-5, 0], PC = [5, 0], PD = [0, 0];
const L2 = {
  id: 'then', n: 2, name: 'חפיפה ואז מסקנה — בשני שלבים', theorem: 'cp-sides', introduces: ['cp-sides', 'cp-angles'],
  example: {
    whyRow: 5, whyChoices: ['iso-def', 'cp-sides'],
    problem: {
      id: 't-ex', dir: 'prove', fig: QUAD(10, 3, 3.6), given: 'ABCD מרובע. AB = AD, ו־AC חוצה את ∢BAD.',
      facts: [eq('AB', 'AD'), bis('AC', 'BAD')], goal: ISO('BCD', 'C'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← שלב ב: CB = CD ← שווה שוקיים',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'ADC'), rows: [
          { claim: eq('AB', 'AD'), reason: 'given', why: 'כתוב בנתון.' },
          { claim: eq(ang('BAC'), ang('DAC')), reason: 'bisector', why: 'AC חוצה את ∢BAD, ולכן שתי הזוויות שוות.' },
          { claim: eq('AC', 'AC'), reason: 'common-side', why: 'AC היא צלע בשני המשולשים.' },
          { claim: cong('ABC', 'ADC'), reason: 'sas', why: 'שתי צלעות (AB, AC) והזווית שביניהן (∢BAC) שוות — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('BCD', 'C'), rows: [
          { claim: eq('CB', 'CD'), reason: 'cp-sides', why: 'CB ו־CD נמצאות מול הזוויות השוות ∢BAC ו־∢DAC: הן צלעות מתאימות במשולשים החופפים.' },
          { claim: ISO('BCD', 'C'), reason: 'iso-def', why: 'ב־△BCD שתי צלעות שוות (CB = CD), ולכן לפי ההגדרה הוא שווה שוקיים, והראש C.',
            claimChips: [ISO('BCD', 'C'), eq('CB', 'BD'), shape('right-tri', 'BCD')] },
        ] },
      ],
    },
  },
  complete: [
    { id: 't-c1', dir: 'use', fig: TWO(6.5, 6, 2), given: '△ABC שווה שוקיים (AB = AC). D ו־E על BC, כך ש־BD = CE.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), on('D', 'BC'), on('E', 'BC'), eq('BD', 'CE')], goal: eq(ang('BAD'), ang('CAE')),
      plan: 'שלב א: זוויות הבסיס ← חפיפה (צ.ז.צ) ← שלב ב: זוויות מתאימות',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABD', 'ACE'), rows: [
          { claim: eq('AB', 'AC'), reason: 'given' },
          { claim: eq(ang('ABD'), ang('ACE')), reason: 'iso-base-angles', why: 'AB = AC, ולכן זוויות הבסיס ∢B ו־∢C שוות.' },
          { claim: eq('BD', 'CE'), reason: 'given' },
          { claim: cong('ABD', 'ACE'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('BAD'), ang('CAE')), rows: [
          { claim: eq(ang('BAD'), ang('CAE')), reason: 'cp-angles' },
        ] },
      ] },
    { id: 't-c2', dir: 'prove', fig: figure({ points: { A: PA, B: PB, C: PC, D: PD, E: footOf(PD, PB, PA), F: footOf(PD, PC, PA) }, draw: ['AEB', 'AFC', 'BDC', 'DE', 'DF'], tris: ['BED', 'CFD'] }),
      given: 'D אמצע BC. E על AB ו־F על AC, כך ש־∢BED = ∢CFD = 90° ו־BE = CF.',
      facts: [mid('D', 'BC'), on('E', 'AB'), on('F', 'AC'), eq(ang('BED'), ang('CFD'), 90), eq('BE', 'CF')], goal: ISO('ABC', 'A'),
      plan: 'שלב א: חפיפה (ניצב ויתר) ← שלב ב: ∢B = ∢C ← שווה שוקיים',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BED', 'CFD'), rows: [
          { claim: eq(ang('BED'), ang('CFD'), 90), reason: 'given' },
          { claim: eq('BD', 'CD'), reason: 'midpoint' },
          { claim: eq('BE', 'CF'), reason: 'given' },
          { claim: cong('BED', 'CFD'), reason: 'hl' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('ABC', 'A'), rows: [
          { claim: eq(ang('EBD'), ang('FCD')), reason: 'cp-angles' },
          { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא משולש שווה שוקיים.', ask: 'אילו שתי זוויות במשולש ABC כבר שוות?',
            reasonChips: ['iso-conv-angles', 'iso-def', 'iso-base-angles'], claimChips: [ISO('ABC', 'A'), ISO('BED', 'E'), eq('AB', 'BC')] },
        ] },
      ] },
  ],
  alone: [
    { id: 't-a1', dir: 'use', fig: turned(OVER([4, 7.5], [0, 0], [8, 0], 0.3, 'KLMPR'), 180), given: '△KLM שווה שוקיים (KL = KM). P על KL ו־R על KM, כך ש־KP = KR.',
      facts: [ISO('KLM', 'K'), eq('KL', 'KM'), on('P', 'KL'), on('R', 'KM'), eq('KP', 'KR')], goal: eq('LR', 'MP'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('KLR', 'KMP'), rows: [
          { claim: eq('KL', 'KM'), reason: 'given' },
          { claim: eq(ang('LKR'), ang('MKP')), reason: 'common-angle' },
          { claim: eq('KR', 'KP'), reason: 'given' },
          { claim: cong('KLR', 'KMP'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('LR', 'MP'), rows: [
          { claim: eq('LR', 'MP'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 't-a2', dir: 'prove', fig: figure({ points: { A: TA, B: TB, C: TC, D: TD, E: TE, F: TF }, draw: ['AEB', 'AFC', 'BDC', 'AD', 'DE', 'DF', 'EF'], tris: ['AED', 'AFD'] }),
      given: 'D על BC, ו־AD חוצה את ∢BAC. E על AB ו־F על AC, כך ש־AE = AF.',
      facts: [on('D', 'BC'), bis('AD', 'BAC'), on('E', 'AB'), on('F', 'AC'), eq('AE', 'AF')], goal: ISO('DEF', 'D'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AED', 'AFD'), rows: [
          { claim: eq('AE', 'AF'), reason: 'given' },
          { claim: eq(ang('EAD'), ang('FAD')), reason: 'bisector' },
          { claim: eq('AD', 'AD'), reason: 'common-side' },
          { claim: cong('AED', 'AFD'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('DEF', 'D'), rows: [
          { claim: eq('DE', 'DF'), reason: 'cp-sides' },
          { claim: ISO('DEF', 'D'), reason: 'iso-def', why: 'ב־△DEF שתי צלעות שוות (DE = DF), ולכן הוא שווה שוקיים.',
            claimChips: [ISO('DEF', 'D'), ISO('ABC', 'A'), eq('DE', 'EF')] },
        ] },
      ] },
    { id: 't-a3', dir: 'prove', fig: turned(QUAD(9, 3.5, 3, 'PQRS'), 120), given: 'PQRS מרובע. PQ = PS, ו־PR חוצה את ∢QPS.',
      facts: [eq('PQ', 'PS'), bis('PR', 'QPS')], goal: ISO('QRS', 'R'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('PQR', 'PSR'), rows: [
          { claim: eq('PQ', 'PS'), reason: 'given' },
          { claim: eq(ang('QPR'), ang('SPR')), reason: 'bisector' },
          { claim: eq('PR', 'PR'), reason: 'common-side' },
          { claim: cong('PQR', 'PSR'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('QRS', 'R'), rows: [
          { claim: eq('RQ', 'RS'), reason: 'cp-sides' },
          { claim: ISO('QRS', 'R'), reason: 'iso-def', why: 'ב־△QRS שתי צלעות שוות (RQ = RS), ולכן הוא שווה שוקיים.',
            claimChips: [ISO('QRS', 'R'), eq('RQ', 'QS'), shape('right-tri', 'QRS')] },
        ] },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ────────────────────── */
// exam: isosceles ABC, AD the median to the base, E on AD (two triangles only: ABE and ACE)
const EXAM = {
  id: 'exam', dir: 'use',
  fig: figure({ points: { A: [0, 7.5], B: [-4.2, 0], C: [4.2, 0], D: [0, 0], E: [0, 3] }, draw: ['AB', 'AC', 'BDC', 'AED', 'BE', 'CE'], tris: ['ABE', 'ACE'], long: ['AD'] }),
  given: '△ABC שווה שוקיים (AB = AC). AD תיכון לבסיס BC, ו־E נקודה על AD.',
  facts: [ISO('ABC', 'A'), eq('AB', 'AC'), median('AD', 'ABC'), on('E', 'AD')],
  goal: ISO('EBC', 'E'),
  stages: [
    { title: 'סעיף א', goal: cong('ABE', 'ACE'), rows: [
      { claim: eq('AB', 'AC'), reason: 'given' },
      { claim: bis('AD', 'BAC'), reason: 'iso-apex', why: 'במשולש שווה שוקיים התיכון לבסיס הוא גם חוצה זווית הראש.', ask: 'המשולש שווה שוקיים, ו־AD תיכון לבסיס. מה עוד הוא AD?',
        claimChips: [bis('AD', 'BAC'), eq('AD', 'BC'), eq('BE', 'AE')] },
      { claim: eq(ang('BAE'), ang('CAE')), reason: 'bisector' },
      { claim: eq('AE', 'AE'), reason: 'common-side' },
      { claim: cong('ABE', 'ACE'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', goal: ISO('EBC', 'E'), rows: [
      { claim: eq('EB', 'EC'), reason: 'cp-sides' },
      { claim: ISO('EBC', 'E'), reason: 'iso-def', why: 'ב־△EBC שתי צלעות שוות (EB = EC), ולכן הוא שווה שוקיים.',
        claimChips: [ISO('EBC', 'E'), ISO('ABE', 'B'), eq('EB', 'BC')] },
    ] },
  ],
};
// master: in △ABC, CE ⊥ AB and BD ⊥ AC, and BD = CE (so the triangle must be isosceles)
const MA = [0.3, 8], MB = [-4, 0], MC = [4.6, 0];
const MASTER = {
  id: 'master', dir: 'prove',
  fig: (() => {
    // isosceles on purpose (the proof shows it must be): apex above the middle of BC
    const A = [(MB[0] + MC[0]) / 2, MA[1]], B = MB, C = MC;
    return turned(figure({ points: { A, B, C, E: footOf(C, A, B), D: footOf(B, A, C) }, draw: ['AEB', 'ADC', 'BC', 'BD', 'CE'], tris: ['BEC', 'CDB'] }), 25);
  })(),
  given: 'E על AB ו־D על AC, כך ש־∢BEC = ∢CDB = 90° ו־BD = CE.',
  facts: [on('E', 'AB'), on('D', 'AC'), eq(ang('BEC'), ang('CDB'), 90), eq('BD', 'CE')],
  goal: ISO('ABC', 'A'),
  stages: [
    { title: 'סעיף א', goal: cong('BEC', 'CDB'), rows: [
      { claim: eq(ang('BEC'), ang('CDB'), 90), reason: 'given' },
      { claim: eq('BC', 'CB'), reason: 'common-side' },
      { claim: eq('CE', 'BD'), reason: 'given' },
      { claim: cong('BEC', 'CDB'), reason: 'hl' },
    ] },
    { title: 'סעיף ב', goal: ISO('ABC', 'A'), rows: [
      { claim: eq(ang('EBC'), ang('DCB')), reason: 'cp-angles' },
      { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא משולש שווה שוקיים.', ask: 'אילו שתי זוויות במשולש ABC כבר שוות?',
        claimChips: [ISO('ABC', 'A'), ISO('BEC', 'E'), eq('AB', 'BC')] },
    ] },
  ],
};

export default {
  id: 'g9-review', grade: 9, n: 0, name: 'חזרה: חפיפה מכיתה ח׳', when: 'ספטמבר', months: [9],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles',
    'iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt'],
  // the grade 8 cards, by id (no copies): the theorems sheet shows them under this chapter
  cards: ['sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'cong-def', 'iso-def', 'iso-base-angles', 'iso-conv-angles'],
  theorems: [],
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: [],
};
