/* Grade 9 · chapter 2: משולש שווה שוקיים — משפטים הפוכים (אוקטובר, פריסת משרד החינוך תשפ"ז כיתה ט: "משפטים הפוכים
   להוכחה כי משולש הוא שווה שוקיים." — "בכיתה ח התלמידים למדו את המשפט 'במשולש שווה שוקיים חוצה זווית הראש, הגובה לבסיס
   והתיכון לבסיס מתלכדים'. בכיתה ט ללמד משפטים הפוכים."). Data only; content/content.test.mjs proves every given and line.
   A deepening of grade 8 ch.4 (content/g8/isosceles.js): its cards iso-def, iso-base-angles, iso-apex, iso-conv-* are
   reused by id (their memory questions stay there). New here: the grade-9-only converse E6 [ת] "משולש שבו תיכון מתלכד
   עם חוצה זווית הוא משולש שווה שוקיים" (rule: model/rules/isosceles9.js) and the two-column shape card.
   Lessons (grade 9 shape pattern, longer two-stage proofs):
     1 חוצה זווית הראש, הגובה והתיכון לבסיס — משתמשים בצורה (אם זה משולש שווה שוקיים, אז…)
     2 משפטים הפוכים — מוכיחים את הצורה (מה מספיק) + מספיק או לא?
   then "כמו במבחן" and the later-day master question (both: prove the triangle is isosceles). */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, val, cong, mid, bis, median, alt, on, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The foot of the perpendicular from p to the line ab. */
const footOf = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return lerp(a, b, t); };
/** The point where the bisector of the angle at a meets bc. */
const bisFoot = (a, b, c) => { const lb = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - a[0], c[1] - a[1]); return lerp(b, c, lb / (lb + lc)); };
const nm = (names) => [...names];
const ISO = (p, apex) => shape('isosceles', p, apex);
/** Chips for "△XBC שווה שוקיים": the right apex, another apex, a wrong pair of sides. */
const ICH = (p, apex) => { const [b, c] = [...p].filter((q) => q !== apex); return [ISO(p, apex), ISO(p, b), eq(apex + b, b + c)]; };

/** An isosceles triangle X [0,h] (apex), B [-w,0], C [w,0], D [0,0] the foot, E [0,e] on XD; the triangles XBE, XCE. */
function ONAXIS(h, w, e, names = 'ABCDE', tris) {
  const [X, B, C, D, E] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [0, 0], [E]: [0, e] },
    draw: [X + B, X + C, B + D + C, X + E + D, E + B, E + C], tris: tris || [X + B + E, X + C + E], long: [X + D] });
}
/** An isosceles triangle with D [0,0] the foot and E on XB, F on XC (BE = CF, at t of the way up); triangles EBD, FCD. */
function LEGS(h, w, t, names = 'ABCDEF') {
  const [X, B, C, D, E, F] = nm(names);
  const P = { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [0, 0] };
  P[E] = lerp(P[B], P[X], t); P[F] = lerp(P[C], P[X], t);
  return figure({ points: P, draw: [X + E + B, X + F + C, B + D + C, X + D, D + E, D + F], tris: [E + B + D, F + C + D], long: [X + B, X + C] });
}
/** An isosceles triangle with two points D, E on the base, symmetric (BD = CE), and the segments from the apex. */
function TWO(h, w, d, names = 'ABCDE', angles = []) {
  const [X, B, C, D, E] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [-d, 0], [E]: [d, 0] }, draw: [X + B, X + C, B + D + E + C, X + D, X + E], tris: [X + B + D, X + C + E], angles });
}
/** An isosceles triangle X [0,h] B [-w,0] C [w,0] with the altitudes from B (foot E on XC) and from C (foot F on XB). */
function ALTS(h, w, names = 'ABCEF') {
  const [X, B, C, E, F] = nm(names);
  const P = { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0] };
  P[E] = footOf(P[B], P[X], P[C]); P[F] = footOf(P[C], P[X], P[B]);
  return figure({ points: P, draw: [X + F + B, X + E + C, B + C, B + E, C + F], tris: [B + F + C, C + E + B], long: [X + B, X + C] });
}
/** A plain isosceles triangle with the segment to the base midpoint D. */
const APEX = (h, w, names = 'ABCD') => { const [X, B, C, D] = nm(names); return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [0, 0] }, draw: [X + B, X + C, B + D + C, X + D], tris: [X + B + D, X + C + D] }); };

/* ── the chapter's own cards (the grade 8 cards are reused by id) ─────── */
const E6_FIG = APEX(6.5, 3.8);
export const CARDS = [
  {
    id: 'iso-shape', kind: 'shape', short: 'משולש שווה שוקיים', gender: 'm', group: 'shape', src: 'E0–E6',
    props: ['השוקיים שוות (ההגדרה)', 'זוויות הבסיס שוות זו לזו', 'חוצה זווית הראש, הגובה לבסיס והתיכון לבסיס מתלכדים'],
    suffices: ['שתי צלעות שוות (ההגדרה)', 'שתי זוויות שוות', 'חוצה זווית שהוא גם גובה', 'תיכון שהוא גם גובה', 'תיכון שהוא גם חוצה זווית (כיתה ט׳)'],
    fig: E6_FIG, marks: [eq('AB', 'AC')],
  },
  {
    id: 'iso-conv-med-bis', short: 'תיכון שהוא גם חוצה זווית', name: 'משפט הפוך · משולש שווה שוקיים', group: 'theorem', src: 'E6', converseOf: 'iso-apex',
    plain: 'הקטע מקודקוד הוא גם תיכון וגם חוצה זווית? המשולש שווה שוקיים, והקודקוד הזה הוא הראש.',
    if: 'משולש שבו תיכון מתלכד עם חוצה זווית', then: 'הוא משולש שווה שוקיים.',
    when: 'צריך להוכיח שמשולש שווה שוקיים, ויודעים שקטע אחד הוא גם תיכון וגם חוצה זווית (אותו קטע, מאותו קודקוד).',
    fig: E6_FIG, marks: [median('AD', 'ABC'), bis('AD', 'BAC')], example: { claim: ISO('ABC', 'A'), reason: 'iso-conv-med-bis' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the bisector of the apex angle, the altitude and the median to the base ── */
const K2_A = [0, 7], K2_B = [-7 * Math.tan((25 * Math.PI) / 180), 0];
const CB = { A: [0, 7], B: [-2.2, 0], C: [2.2, 0] };                 // a tall isosceles triangle for the counter-example
const L1 = {
  id: 'apex9', n: 1, name: 'חוצה זווית הראש, הגובה והתיכון לבסיס', theorem: 'iso-apex', introduces: ['iso-shape'],
  example: {
    whyRow: 1, whyChoices: ['iso-apex', 'altitude'],
    problem: {
      id: 'a9-ex', dir: 'use', theorem: 'iso-apex', fig: ONAXIS(7, 4, 3),
      given: '△ABC שווה שוקיים (AB = AC). AD גובה לבסיס BC, ו־E נקודה על AD.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), alt('AD', 'ABC'), on('E', 'AD')], goal: eq('EB', 'EC'),
      plan: 'שלב א: הגובה לבסיס הוא גם חוצה זווית הראש ← שלב ב: צ.ז.צ ← EB = EC',
      stages: [
        { title: 'שלב א: AD חוצה זווית', goal: bis('AD', 'BAC'), rows: [
          { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון: השוקיים AB ו־AC שוות, A הוא הראש ו־BC הבסיס.' },
          { claim: bis('AD', 'BAC'), reason: 'iso-apex', look: ['AD'],
            why: 'משתמשים בצורה: במשולש שווה שוקיים הגובה לבסיס הוא גם חוצה זווית הראש. AD גובה לבסיס, ולכן הוא חוצה את ∢BAC.' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('EB', 'EC'), rows: [
          { claim: eq(ang('BAE'), ang('CAE')), reason: 'bisector', why: 'AD חוצה את ∢BAC, ו־E על AD: שתי הזוויות ב־A שוות.' },
          { claim: eq('AE', 'AE'), reason: 'common-side', why: 'AE היא צלע בשני המשולשים.' },
          { claim: cong('ABE', 'ACE'), reason: 'sas', why: 'שתי צלעות (AB, AE) והזווית שביניהן (∢BAE) — צ.ז.צ.' },
          { claim: eq('EB', 'EC'), reason: 'cp-sides', why: 'EB ו־EC נמצאות מול הזוויות השוות ב־A: צלעות מתאימות במשולשים החופפים.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'a9-p1', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "△ABC שווה שוקיים (AB = AC), AD תיכון לבסיס BC. הוכיחו: AD ⊥ BC". מה עושים?',
      choices: ['משתמשים בצורה: התיכון לבסיס הוא גם הגובה', 'מוכיחים את הצורה: מראים ש־AB = AC'], answer: 0,
      why: 'המשולש שווה השוקיים כתוב בנתון, ולכן משתמשים בתכונה שלו: חוצה זווית הראש, הגובה והתיכון לבסיס מתלכדים.' },
    { id: 'a9-p2', kind: 'enough', title: 'מספיק או לא?', q: '△ABC שווה שוקיים (AB = AC), ו־BE חוצה את ∢ABC (E על AC). האם BE בטוח גם תיכון לצלע AC?',
      choices: ['כן, במשולש שווה שוקיים חוצה זווית הוא גם תיכון', 'לא בהכרח'], answer: 1,
      why: 'המשפט מדבר רק על הקטע שיוצא מהראש A אל הבסיס. BE יוצא מקודקוד הבסיס B.',
      wrongText: 'המשפט מדבר רק על הקטע שיוצא מהראש. מאיזה קודקוד יוצא BE?',
      counter: { fig: figure({ points: { ...CB, E: bisFoot(CB.B, CB.A, CB.C) }, draw: ['AB', 'AEC', 'BC', 'BE'] }), marks: [eq('AB', 'AC'), bis('BE', 'ABC')],
        note: 'BE חוצה את ∢B, אבל E רחוקה מאמצע AC: AE ארוך בהרבה מ־EC.' } },
  ],
  calc: [
    { kind: 'num', id: 'a9-k1', fig: figure({ points: { A: [0, 6], B: [-4, 0], C: [4, 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'], scale: 1.25 }),
      given: '△ABC שווה שוקיים (AB = AC). AD חוצה את זווית הראש, ו־BC = 10.',
      facts: [eq('AB', 'AC'), bis('AD', 'BAC'), val(seg('BC'), 10)], marks: [eq('AB', 'AC'), bis('AD', 'BAC')],
      ask: 'חשבו את BD.', of: seg('BD'), answer: 5, unit: '',
      look: ['AD', 'BC'], lookAsk: 'AD חוצה את זווית הראש. מה עוד הוא, במשולש שווה שוקיים?',
      wrong: { 10: 'זה כל הבסיס BC. D נמצאת על BC — כמה מהבסיס הוא BD?' },
      steps: [
        { text: 'AD גם התיכון לבסיס', claim: median('AD', 'ABC'), reason: 'iso-apex' },
        { text: 'AD תיכון: D אמצע BC', reason: 'median' },
        { text: 'BD חצי מ־BC: BD = 5', claim: val(seg('BD'), 5) },
      ] },
    { kind: 'num', id: 'a9-k2', fig: figure({ points: { A: K2_A, B: K2_B, C: [-K2_B[0], 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] }),
      given: '△ABC שווה שוקיים (AB = AC). D אמצע הבסיס BC, ו־∢BAD = 25°.',
      facts: [eq('AB', 'AC'), mid('D', 'BC'), val(ang('BAD'), 25, '°')],
      ask: 'חשבו את ∢ABC.', of: ang('ABC'), answer: 65, unit: '°',
      look: ['AD', '∢BAD', '∢ADB'], lookAsk: 'AD הוא התיכון לבסיס. מה עוד הוא? ומה זה אומר על ∢ADB?',
      wrong: { 25: 'זו ∢BAD, הנתונה. מחפשים את ∢B.', 50: 'זו כל זווית הראש ∢BAC. מחפשים את ∢B.', 155: 'שכחתם את הזווית הישרה ב־D: ∢ADB = 90°.' },
      steps: [
        { text: 'AD גם הגובה לבסיס', claim: alt('AD', 'ABC'), reason: 'iso-apex' },
        { text: '∢ADB = 90°', claim: val(ang('ADB'), 90, '°'), reason: 'altitude' },
        { text: 'סכום הזוויות ב־△ABD', reason: 'angle-sum' },
        { text: '∢ABC = 180° - 90° - 25° = 65°', claim: val(ang('ABC'), 65, '°') },
      ] },
  ],
  complete: [
    { id: 'a9-c1', dir: 'use', theorem: 'iso-apex', fig: turned(ONAXIS(8, 5, 2.5, 'ABCDE', ['EDB', 'EDC']), 180),
      given: '△ABC שווה שוקיים (AB = AC). AD תיכון לבסיס BC, ו־E נקודה על AD.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), median('AD', 'ABC'), on('E', 'AD')], goal: eq(ang('EBD'), ang('ECD')),
      plan: 'שלב א: התיכון לבסיס הוא גם גובה ← שלב ב: זוויות ישרות + צ.ז.צ ← ∢EBD = ∢ECD',
      stages: [
        { title: 'שלב א: AD גובה', goal: alt('AD', 'ABC'), rows: [
          { claim: alt('AD', 'ABC'), reason: 'iso-apex', reasonChips: ['iso-apex', 'median', 'iso-conv-med-alt'],
            why: 'במשולש שווה שוקיים התיכון לבסיס הוא גם הגובה לבסיס.', ask: 'המשולש שווה שוקיים, ו־AD תיכון לבסיס. מה עוד הוא?' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq(ang('EBD'), ang('ECD')), rows: [
          { claim: eq('BD', 'DC'), reason: 'median' },
          { claim: eq(ang('EDB'), ang('EDC'), 90), reason: 'altitude', why: 'AD גובה, ולכן שתי הזוויות ב־D ישרות.' },
          { claim: eq('ED', 'ED'), reason: 'common-side' },
          { claim: cong('EDB', 'EDC'), reason: 'sas' },
          { claim: eq(ang('EBD'), ang('ECD')), reason: 'cp-angles' },
        ] },
      ] },
    { id: 'a9-c2', dir: 'use', theorem: 'iso-apex', fig: LEGS(6.5, 4.5, 0.45),
      given: '△ABC שווה שוקיים (AB = AC). AD חוצה את זווית הראש (D על BC). E על AB ו־F על AC, כך ש־BE = CF.',
      facts: [ISO('ABC', 'A'), eq('AB', 'AC'), bis('AD', 'BAC'), on('D', 'BC'), on('E', 'AB'), on('F', 'AC'), eq('BE', 'CF')], goal: eq('DE', 'DF'),
      plan: 'שלב א: חוצה זווית הראש הוא גם תיכון ← BD = DC · שלב ב: זוויות הבסיס + צ.ז.צ ← DE = DF',
      stages: [
        { title: 'שלב א: D אמצע BC', goal: eq('BD', 'DC'), rows: [
          { claim: median('AD', 'ABC'), reason: 'iso-apex', why: 'במשולש שווה שוקיים חוצה זווית הראש הוא גם התיכון לבסיס.',
            claimChips: [median('AD', 'ABC'), eq('AD', 'BC'), eq('BD', 'AD')] },
          { claim: eq('BD', 'DC'), reason: 'median', why: 'AD תיכון, ולכן D אמצע BC.' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('DE', 'DF'), rows: [
          { claim: eq(ang('EBD'), ang('FCD')), reason: 'iso-base-angles', why: 'AB = AC, ולכן זוויות הבסיס ∢B ו־∢C שוות.' },
          { claim: eq('BE', 'CF'), reason: 'given' },
          { claim: cong('EBD', 'FCD'), reason: 'sas' },
          { claim: eq('DE', 'DF'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'a9-a1', dir: 'use', theorem: 'iso-apex', fig: turned(ONAXIS(7.5, 3.2, 2.2, 'KLMNP'), 90),
      given: '△KLM שווה שוקיים (KL = KM). KN תיכון לבסיס LM, ו־P נקודה על KN.',
      facts: [ISO('KLM', 'K'), eq('KL', 'KM'), median('KN', 'KLM'), on('P', 'KN')], goal: eq('PL', 'PM'),
      stages: [
        { title: 'שלב א: KN חוצה זווית', goal: bis('KN', 'LKM'), rows: [
          { claim: bis('KN', 'LKM'), reason: 'iso-apex', why: 'במשולש שווה שוקיים התיכון לבסיס הוא גם חוצה זווית הראש.', ask: 'המשולש שווה שוקיים, ו־KN תיכון לבסיס. מה עוד הוא?',
            claimChips: [bis('KN', 'LKM'), eq('KN', 'LM'), eq('LN', 'KN')] },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('PL', 'PM'), rows: [
          { claim: eq(ang('LKP'), ang('MKP')), reason: 'bisector' },
          { claim: eq('KL', 'KM'), reason: 'given' },
          { claim: eq('KP', 'KP'), reason: 'common-side' },
          { claim: cong('KLP', 'KMP'), reason: 'sas' },
          { claim: eq('PL', 'PM'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'a9-a2', dir: 'use', theorem: 'iso-apex', fig: turned(LEGS(7, 5, 0.45, 'EFGHPR'), 180),
      given: '△EFG שווה שוקיים (EF = EG). EH גובה לבסיס FG. P על EF ו־R על EG, כך ש־FP = GR.',
      facts: [ISO('EFG', 'E'), eq('EF', 'EG'), alt('EH', 'EFG'), on('P', 'EF'), on('R', 'EG'), eq('FP', 'GR')], goal: eq('HP', 'HR'),
      stages: [
        { title: 'שלב א: H אמצע FG', goal: eq('FH', 'HG'), rows: [
          { claim: median('EH', 'EFG'), reason: 'iso-apex', why: 'במשולש שווה שוקיים הגובה לבסיס הוא גם התיכון לבסיס.', ask: 'המשולש שווה שוקיים, ו־EH גובה לבסיס. מה עוד הוא?',
            claimChips: [median('EH', 'EFG'), eq('EH', 'FG'), eq('FH', 'EH')] },
          { claim: eq('FH', 'HG'), reason: 'median' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('HP', 'HR'), rows: [
          { claim: eq(ang('PFH'), ang('RGH')), reason: 'iso-base-angles', why: 'EF = EG, ולכן זוויות הבסיס ∢F ו־∢G שוות.', ask: 'EF = EG. אילו זוויות שוות בגלל זה?' },
          { claim: eq('FP', 'GR'), reason: 'given' },
          { claim: cong('PFH', 'RGH'), reason: 'sas' },
          { claim: eq('HP', 'HR'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'a9-a3', dir: 'use', theorem: 'iso-apex', fig: turned(ONAXIS(7, 4.2, 2.6, 'PRSTU', ['UTR', 'UTS']), 60),
      given: '△PRS שווה שוקיים (PR = PS). PT חוצה את זווית הראש (T על RS), ו־U נקודה על PT.',
      facts: [ISO('PRS', 'P'), eq('PR', 'PS'), bis('PT', 'RPS'), on('T', 'RS'), on('U', 'PT')], goal: eq(ang('RUT'), ang('SUT')),
      stages: [
        { title: 'שלב א: PT גובה ותיכון', goal: median('PT', 'PRS'), rows: [
          { claim: alt('PT', 'PRS'), reason: 'iso-apex', why: 'במשולש שווה שוקיים חוצה זווית הראש הוא גם הגובה לבסיס.', ask: 'המשולש שווה שוקיים, ו־PT חוצה את זווית הראש. מה עוד הוא?',
            claimChips: [alt('PT', 'PRS'), eq('PT', 'RS'), eq('RT', 'PT')] },
          { claim: median('PT', 'PRS'), reason: 'iso-apex', why: 'חוצה זווית הראש הוא גם התיכון לבסיס.', ask: 'ומה עוד הוא PT?',
            claimChips: [median('PT', 'PRS'), eq('PU', 'UT'), eq('RS', 'PT')] },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq(ang('RUT'), ang('SUT')), rows: [
          { claim: eq('RT', 'TS'), reason: 'median' },
          { claim: eq(ang('UTR'), ang('UTS'), 90), reason: 'altitude' },
          { claim: eq('UT', 'UT'), reason: 'common-side' },
          { claim: cong('UTR', 'UTS'), reason: 'sas' },
          { claim: eq(ang('RUT'), ang('SUT')), reason: 'cp-angles' },
        ] },
      ] },
  ],
};

/* ── lesson 2: the converse theorems — how to prove a triangle is isosceles ── */
const SC = { A: [-1, 5.5], B: [-4, 0], C: [7, 0] };                  // a scalene triangle for the counter-examples: AB ≈ 6.3, AC ≈ 9.7
const K4_W = 3.5, K4_H = 3.5 * Math.tan((62 * Math.PI) / 180);
const L2 = {
  id: 'conv9', n: 2, name: 'משפטים הפוכים: איך מוכיחים שמשולש שווה שוקיים', theorem: 'iso-conv-med-bis', introduces: ['iso-conv-med-bis'],
  intro: [
    { title: 'חמש דרכים להוכיח שמשולש שווה שוקיים',
      text: 'כשצריך **להוכיח** שמשולש שווה שוקיים, מספיק אחד מאלה:\n• שתי צלעות שוות (ההגדרה)\n• שתי זוויות שוות\n• קטע אחד שהוא גם חוצה זווית וגם גובה\n• קטע אחד שהוא גם תיכון וגם גובה\n• **חדש בכיתה ט׳:** קטע אחד שהוא גם תיכון וגם חוצה זווית (בציור)',
      fig: E6_FIG, marks: [median('AD', 'ABC'), bis('AD', 'BAC')] },
  ],
  example: {
    whyRow: 5, whyChoices: ['iso-conv-angles', 'iso-base-angles'],
    problem: {
      id: 'c9-ex', dir: 'prove', theorem: 'iso-conv-angles', fig: ALTS(9, 3.5),
      given: 'E על AC ו־F על AB, כך ש־∢BEC = ∢CFB = 90°, ו־BE = CF.',
      facts: [on('E', 'AC'), on('F', 'AB'), eq(ang('BEC'), ang('CFB'), 90), eq('BE', 'CF')], goal: ISO('ABC', 'A'),
      plan: 'שלב א: חפיפה (ניצב ויתר) ← שלב ב: שתי זוויות שוות ← שווה שוקיים',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BFC', 'CEB'), rows: [
          { claim: eq(ang('BFC'), ang('CEB'), 90), reason: 'given', why: 'כתוב בנתון: שני המשולשים ישרי זווית, ב־F וב־E.' },
          { claim: eq('BC', 'CB'), reason: 'common-side', why: 'BC הוא היתר בשני המשולשים.' },
          { claim: eq('CF', 'BE'), reason: 'given', why: 'כתוב בנתון: ניצב שווה.' },
          { claim: cong('BFC', 'CEB'), reason: 'hl', why: 'שני משולשים ישרי זווית עם יתר שווה (BC) וניצב שווה (CF = BE) — ניצב ויתר.' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('ABC', 'A'), rows: [
          { claim: eq(ang('FBC'), ang('ECB')), reason: 'cp-angles', why: '∢FBC ו־∢ECB נמצאות מול הניצבים השווים CF ו־BE: זוויות מתאימות.' },
          { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', look: ['∢FBC', '∢ECB'], claimChips: ICH('ABC', 'A'),
            why: 'מוכיחים את הצורה: ∢B = ∢C, ומשולש שבו שתי זוויות שוות הוא שווה שוקיים. הזוויות השוות ליד BC, ולכן A הוא הראש.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'c9-p1', kind: 'which', q: 'מסומן BD = DC ו־∢BAD = ∢CAD. לפי מה △ABC שווה שוקיים?', fig: turned(APEX(6, 4), 90), marks: [median('AD', 'ABC'), bis('AD', 'BAC')],
      choices: ['משולש שבו חוצה זווית מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם חוצה זווית', 'משולש שבו שתי זוויות שוות'], answer: 2,
      why: 'AD תיכון (BD = DC) וגם חוצה זווית (∢BAD = ∢CAD). זה המשפט החדש של כיתה ט׳.' },
    { id: 'c9-p2', kind: 'enough', title: 'מספיק או לא?', q: 'ב־△ABC: AD גובה לצלע BC, ו־BE חוצה את ∢ABC. האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: '"מתלכדים" פירושו: אותו קטע. כאן הגובה והחוצה הם שני קטעים שונים, מקודקודים שונים.',
      wrongText: 'במשפט כתוב "מתלכדים". מאיזה קודקוד יוצא הגובה, ומאיזה יוצא החוצה?',
      counter: { fig: figure({ points: { ...SC, D: [-1, 0], E: bisFoot(SC.B, SC.A, SC.C) }, draw: ['AB', 'AEC', 'BDC', 'AD', 'BE'] }), marks: [alt('AD', 'ABC'), bis('BE', 'ABC')],
        note: 'AD גובה ו־BE חוצה זווית, אבל AB ו־AC שונות מאוד: המשולש לא שווה שוקיים.' } },
    { id: 'c9-p3', kind: 'enough', title: 'מספיק או לא?', q: 'ב־△ABC: AD תיכון לצלע BC, וגם AD חוצה את ∢BAC. האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'כן: אותו קטע הוא גם תיכון וגם חוצה זווית. משולש כזה הוא שווה שוקיים, והראש A.' },
  ],
  calc: [
    { kind: 'num', id: 'c9-k1', fig: figure({ points: { A: [0, 6], B: [-3, 0], C: [3, 0] }, draw: ['ABCA'], tris: ['ABC'], scale: 7 / Math.hypot(3, 6) }),
      given: 'ב־△ABC: ∢ABC = ∢ACB, ו־AB = 7.', facts: [eq(ang('ABC'), ang('ACB')), val(seg('AB'), 7)],
      ask: 'חשבו את AC.', of: seg('AC'), answer: 7, unit: '',
      look: ['∢ABC', '∢ACB'], lookAsk: 'שתי זוויות במשולש שוות. מה זה אומר על הצלעות שמולן?',
      steps: [
        { text: 'מול הזוויות השוות: AC = AB', claim: eq('AC', 'AB'), reason: 'iso-conv-angles' },
        { text: 'AC = 7', claim: val(seg('AC'), 7) },
      ] },
    { kind: 'num', id: 'c9-k2', fig: figure({ points: { A: [0, K4_H], B: [-K4_W, 0], C: [K4_W, 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] }),
      given: 'ב־△ABC, AD תיכון לצלע BC, וגם AD חוצה את ∢BAC. ∢ABC = 62°.',
      facts: [median('AD', 'ABC'), bis('AD', 'BAC'), val(ang('ABC'), 62, '°')],
      ask: 'חשבו את ∢BAC.', of: ang('BAC'), answer: 56, unit: '°',
      look: ['AD', '∢ABC', '∢ACB'], lookAsk: 'AD הוא גם תיכון וגם חוצה זווית. איזה משולש זה, ומה ידוע על ∢C?',
      tool: 'iso-conv-med-bis',
      wrong: { 62: 'זו ∢B (וגם ∢C). מחפשים את זווית הראש ∢BAC.', 118: 'חיסרתם רק זווית אחת. המשולש שווה שוקיים, ולכן גם ∢C = 62°.', 28: 'זה חצי מזווית הראש (∢BAD). מחפשים את כל ∢BAC.' },
      steps: [
        { text: '△ABC שווה שוקיים, הראש A', claim: ISO('ABC', 'A'), reason: 'iso-conv-med-bis' },
        { text: 'זוויות הבסיס שוות', reason: 'iso-base-angles' },
        { text: '∢ACB = ∢ABC = 62°', claim: val(ang('ACB'), 62, '°') },
        { text: 'סכום הזוויות במשולש', reason: 'angle-sum' },
        { text: '∢BAC = 180° - 62° - 62° = 56°', claim: val(ang('BAC'), 56, '°') },
      ] },
  ],
  complete: [
    { id: 'c9-c1', dir: 'prove', theorem: 'iso-conv-med-bis', fig: ONAXIS(7.5, 4.5, 1.8),
      given: 'ב־△ABC, AD תיכון לצלע BC וגם AD חוצה את ∢BAC. E נקודה על AD.',
      facts: [median('AD', 'ABC'), bis('AD', 'BAC'), on('E', 'AD')], goal: eq('EB', 'EC'),
      plan: 'שלב א: תיכון + חוצה זווית ← שווה שוקיים ← AB = AC · שלב ב: צ.ז.צ ← EB = EC',
      stages: [
        { title: 'שלב א: שווה שוקיים', goal: eq('AB', 'AC'), rows: [
          { claim: ISO('ABC', 'A'), reason: 'iso-conv-med-bis', reasonChips: ['iso-conv-med-bis', 'iso-conv-med-alt', 'iso-apex'], look: ['AD'],
            why: 'AD הוא גם תיכון וגם חוצה זווית: משולש שבו תיכון מתלכד עם חוצה זווית הוא שווה שוקיים.', ask: 'מה ידוע על AD? הוא שני דברים יחד.' },
          { claim: eq('AB', 'AC'), reason: 'iso-def', reasonChips: ['iso-def', 'iso-base-angles', 'given'], why: 'במשולש שווה שוקיים השוקיים שוות: AB = AC.' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('EB', 'EC'), rows: [
          { claim: eq(ang('BAE'), ang('CAE')), reason: 'bisector' },
          { claim: eq('AE', 'AE'), reason: 'common-side' },
          { claim: cong('ABE', 'ACE'), reason: 'sas' },
          { claim: eq('EB', 'EC'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'c9-c2', dir: 'prove', theorem: 'iso-conv-angles', fig: TWO(6.5, 6, 3.5),
      given: 'D ו־E על BC, כך ש־BD = CE. ∢ABC = ∢ACB.',
      facts: [on('D', 'BC'), on('E', 'BC'), eq('BD', 'CE'), eq(ang('ABC'), ang('ACB'))], goal: eq(ang('BAD'), ang('CAE')),
      plan: 'שלב א: שתי זוויות שוות ← AB = AC · שלב ב: צ.ז.צ ← ∢BAD = ∢CAE',
      stages: [
        { title: 'שלב א: AB = AC', goal: eq('AB', 'AC'), rows: [
          { claim: eq(ang('ABD'), ang('ACE')), reason: 'given' },
          { claim: eq('AB', 'AC'), reason: 'iso-conv-angles', reasonChips: ['iso-conv-angles', 'iso-base-angles', 'iso-def'],
            why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא שווה שוקיים, והצלעות שמול הזוויות השוות שוות.' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq(ang('BAD'), ang('CAE')), rows: [
          { claim: eq('BD', 'CE'), reason: 'given' },
          { claim: cong('ABD', 'ACE'), reason: 'sas' },
          { claim: eq(ang('BAD'), ang('CAE')), reason: 'cp-angles' },
        ] },
      ] },
  ],
  alone: [
    { id: 'c9-a1', dir: 'prove', theorem: 'iso-conv-angles', fig: turned(ALTS(8.5, 4, 'KLMPR'), 180),
      given: 'P על KM ו־R על KL, כך ש־∢LPM = ∢MRL = 90°, ו־LP = MR.',
      facts: [on('P', 'KM'), on('R', 'KL'), eq(ang('LPM'), ang('MRL'), 90), eq('LP', 'MR')], goal: ISO('KLM', 'K'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('LRM', 'MPL'), rows: [
          { claim: eq(ang('LRM'), ang('MPL'), 90), reason: 'given' },
          { claim: eq('LM', 'ML'), reason: 'common-side' },
          { claim: eq('MR', 'LP'), reason: 'given' },
          { claim: cong('LRM', 'MPL'), reason: 'hl' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('KLM', 'K'), rows: [
          { claim: eq(ang('RLM'), ang('PML')), reason: 'cp-angles' },
          { claim: ISO('KLM', 'K'), reason: 'iso-conv-angles', claimChips: ICH('KLM', 'K'), look: ['∢RLM', '∢PML'],
            why: '∢L = ∢M: משולש שבו שתי זוויות שוות הוא שווה שוקיים, והראש K.', ask: 'אילו שתי זוויות במשולש KLM כבר שוות?' },
        ] },
      ] },
    { id: 'c9-a2', dir: 'prove', theorem: 'iso-conv-med-bis', fig: turned(figure({ points: { P: [0, 0], R: [-3, 7], S: [3, 7], T: [0, 7] }, draw: ['PR', 'PS', 'RTS', 'PT'], tris: ['PRT', 'PST'] }), 40),
      given: 'ב־△PRS, PT תיכון לצלע RS וגם PT חוצה את ∢RPS.',
      facts: [median('PT', 'PRS'), bis('PT', 'RPS')], goal: eq(ang('PTR'), ang('PTS'), 90),
      stages: [
        { title: 'שלב א: שווה שוקיים', goal: ISO('PRS', 'P'), rows: [
          { claim: ISO('PRS', 'P'), reason: 'iso-conv-med-bis', claimChips: ICH('PRS', 'P'), look: ['PT'],
            why: 'PT הוא גם תיכון וגם חוצה זווית: המשולש שווה שוקיים, והראש P.', ask: 'מה ידוע על PT? הוא שני דברים יחד.' },
        ] },
        { title: 'שלב ב: PT ⊥ RS', goal: eq(ang('PTR'), ang('PTS'), 90), rows: [
          { claim: alt('PT', 'PRS'), reason: 'iso-apex', why: 'עכשיו המשולש שווה שוקיים: התיכון לבסיס הוא גם הגובה לבסיס.', ask: 'המשולש שווה שוקיים. מה עוד הוא PT?',
            claimChips: [alt('PT', 'PRS'), eq('PT', 'RS'), eq('RT', 'PT')] },
          { claim: eq(ang('PTR'), ang('PTS'), 90), reason: 'altitude' },
        ] },
      ] },
    { id: 'c9-a3', dir: 'prove', theorem: 'iso-conv-bis-alt', fig: turned(ONAXIS(7, 3.5, 1.5, 'EFGHK'), -90),
      given: 'ב־△EFG, EH חוצה את ∢FEG וגם EH גובה לצלע FG. K נקודה על EH.',
      facts: [bis('EH', 'FEG'), alt('EH', 'EFG'), on('K', 'EH')], goal: eq('KF', 'KG'),
      stages: [
        { title: 'שלב א: EF = EG', goal: eq('EF', 'EG'), rows: [
          { claim: ISO('EFG', 'E'), reason: 'iso-conv-bis-alt', claimChips: ICH('EFG', 'E'), look: ['EH'],
            why: 'EH הוא גם חוצה זווית וגם גובה: המשולש שווה שוקיים, והראש E.', ask: 'מה ידוע על EH? הוא שני דברים יחד.' },
          { claim: eq('EF', 'EG'), reason: 'iso-def', why: 'במשולש שווה שוקיים השוקיים שוות.', ask: 'מהן השוקיים של △EFG?' },
        ] },
        { title: 'שלב ב: חפיפה ומסקנה', goal: eq('KF', 'KG'), rows: [
          { claim: eq(ang('FEK'), ang('GEK')), reason: 'bisector' },
          { claim: eq('EK', 'EK'), reason: 'common-side' },
          { claim: cong('EFK', 'EGK'), reason: 'sas' },
          { claim: eq('KF', 'KG'), reason: 'cp-sides' },
        ] },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ────────────────────── */
// exam: D, E on BC with BD = CE and AD = AE → the triangle is isosceles
const EXAM = {
  id: 'exam', dir: 'prove', theorem: 'iso-conv-angles', fig: TWO(7, 6, 2.5, 'ABCDE', ['ADE', 'AED']),
  given: 'D ו־E על BC, כך ש־BD = CE ו־AD = AE.',
  facts: [on('D', 'BC'), on('E', 'BC'), eq('BD', 'CE'), eq('AD', 'AE')], goal: ISO('ABC', 'A'),
  stages: [
    { title: 'סעיף א', goal: cong('ABD', 'ACE'), rows: [
      { claim: eq('AD', 'AE'), reason: 'given' },
      { claim: eq(ang('ADE'), ang('AED')), reason: 'iso-base-angles', why: 'AD = AE: △ADE שווה שוקיים, ולכן זוויות הבסיס שלו ∢ADE ו־∢AED שוות.' },
      { claim: eq(ang('ADB'), ang('AEC')), reason: 'adjacent', why: '∢ADB צמודה ל־∢ADE, ו־∢AEC צמודה ל־∢AED: זוויות הצמודות לזוויות שוות — שוות.' },
      { claim: eq('BD', 'CE'), reason: 'given' },
      { claim: cong('ABD', 'ACE'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', goal: ISO('ABC', 'A'), rows: [
      { claim: eq(ang('ABD'), ang('ACE')), reason: 'cp-angles' },
      { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', claimChips: ICH('ABC', 'A'), look: ['∢ABD', '∢ACE'],
        why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא שווה שוקיים.', ask: 'אילו שתי זוויות במשולש ABC כבר שוות?' },
    ] },
  ],
};

// master: D the midpoint of BC, E on AB, F on AC with BE = CF and DE = DF → the triangle is isosceles
const MA = [0, 8], MB = [-5, 0], MC = [5, 0];
const MASTER = {
  id: 'master', dir: 'prove', theorem: 'iso-conv-angles',
  fig: turned(figure({ points: { A: MA, B: MB, C: MC, D: [0, 0], E: lerp(MB, MA, 0.4), F: lerp(MC, MA, 0.4) }, draw: ['AEB', 'AFC', 'BDC', 'DE', 'DF'], tris: ['BED', 'CFD'], long: ['AB', 'AC'] }), 180),
  given: 'D אמצע BC. E על AB ו־F על AC, כך ש־BE = CF ו־DE = DF.',
  facts: [mid('D', 'BC'), on('E', 'AB'), on('F', 'AC'), eq('BE', 'CF'), eq('DE', 'DF')], goal: ISO('ABC', 'A'),
  stages: [
    { title: 'סעיף א', goal: cong('BED', 'CFD'), rows: [
      { claim: eq('BD', 'CD'), reason: 'midpoint' },
      { claim: eq('BE', 'CF'), reason: 'given' },
      { claim: eq('ED', 'FD'), reason: 'given' },
      { claim: cong('BED', 'CFD'), reason: 'sss' },
    ] },
    { title: 'סעיף ב', goal: ISO('ABC', 'A'), rows: [
      { claim: eq(ang('EBD'), ang('FCD')), reason: 'cp-angles' },
      { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', claimChips: ICH('ABC', 'A'), look: ['∢EBD', '∢FCD'],
        why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא שווה שוקיים.', ask: 'אילו שתי זוויות במשולש ABC כבר שוות?' },
    ] },
  ],
};

/* ── memory questions for the new cards (≥ 4 each: which · complete · follows · enough) ── */
const CHOOSE4 = ['משולש שבו חוצה זווית מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם חוצה זווית'];
const SM = SC;                                                        // the same scalene triangle
const MEMORY = [
  // the shape card (lesson 1): use the shape, or prove it?
  { id: 'm-iso9-1', theorem: 'iso-shape', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "AD תיכון לצלע BC וגם AD חוצה את ∢BAC. הוכיחו: △ABC שווה שוקיים". מה עושים?',
    choices: ['מוכיחים את הצורה: מראים שמשהו מספיק', 'משתמשים בצורה: התכונות שלה כבר ידועות'], answer: 0,
    why: 'המשולש שווה השוקיים הוא מה שצריך להוכיח, לא נתון. לכן מוכיחים את הצורה (כאן: תיכון שהוא גם חוצה זווית).' },
  { id: 'm-iso9-2', theorem: 'iso-shape', kind: 'follows', q: '△ABC שווה שוקיים (AB = AC), ו־AD חוצה את זווית הראש (D על BC). מה נובע מזה?',
    choices: ['AD גם הגובה לבסיס וגם התיכון לבסיס', 'AD = BC', 'AD = AB'], answer: 0,
    why: 'משתמשים בצורה: במשולש שווה שוקיים חוצה זווית הראש, הגובה לבסיס והתיכון לבסיס מתלכדים.' },
  { id: 'm-iso9-3', theorem: 'iso-shape', kind: 'complete', q: 'השלימו: כדי להוכיח שמשולש שווה שוקיים, מספיק להראות ש־___.',
    choices: ['שתי זוויות בו שוות', 'יש בו זווית חדה', 'יש בו תיכון'], answer: 0,
    why: 'משולש שבו שתי זוויות שוות הוא שווה שוקיים. (מספיקות גם שתי צלעות שוות, או קטע אחד שהוא שני דברים יחד.)' },
  { id: 'm-iso9-4', theorem: 'iso-shape', kind: 'enough', q: 'ב־△ABC: AD גובה לצלע BC. האם זה מספיק כדי לדעת ש־△ABC שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'גובה לבד לא מספיק. צריך שאותו קטע יהיה גם תיכון, או גם חוצה זווית.' },
  { id: 'm-cmb-1', theorem: 'iso-conv-med-bis', kind: 'which', q: 'מסומן: BD = DC, ו־AD חוצה את ∢A. לפי מה △ABC שווה שוקיים?', fig: turned(APEX(6, 4), 180),
    marks: [median('AD', 'ABC'), bis('AD', 'BAC')], choices: CHOOSE4, answer: 2, why: 'AD תיכון (BD = DC) וגם חוצה זווית.' },
  { id: 'm-cmb-2', theorem: 'iso-conv-med-bis', kind: 'complete', q: 'השלימו: משולש שבו תיכון מתלכד עם ___ הוא משולש שווה שוקיים. (המשפט של כיתה ט׳)',
    choices: ['חוצה זווית', 'צלע', 'תיכון אחר'], answer: 0, why: 'תיכון שהוא גם חוצה זווית. (גם תיכון שהוא גם גובה — זה המשפט מכיתה ח׳.)' },
  { id: 'm-cmb-3', theorem: 'iso-conv-med-bis', kind: 'follows', q: 'AD תיכון לצלע BC, וגם AD חוצה את ∢BAC. מה אפשר לכתוב?',
    choices: ['AB = AC', 'AB = BC', 'AD = BC'], answer: 0, why: 'המשולש שווה שוקיים, והראש הוא A (משם יוצא AD): AB = AC.' },
  { id: 'm-cmb-4', theorem: 'iso-conv-med-bis', kind: 'enough', q: 'ב־△ABC: AD תיכון לצלע BC, ו־BE חוצה את ∢ABC. האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'התיכון והחוצה צריכים להיות אותו קטע. כאן הם שני קטעים שונים.',
    counter: { fig: figure({ points: { ...SM, D: [1.5, 0], E: bisFoot(SM.B, SM.A, SM.C) }, draw: ['AB', 'AEC', 'BDC', 'AD', 'BE'] }), marks: [median('AD', 'ABC'), bis('BE', 'ABC')],
      note: 'AD תיכון ו־BE חוצה זווית, אבל AB ו־AC שונות: המשולש לא שווה שוקיים.' } },
];

export default {
  id: 'g9-isosceles', grade: 9, n: 2, name: 'משולש שווה שוקיים — משפטים הפוכים', when: 'אוקטובר', months: [10],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles',
    'iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt', 'iso-conv-med-bis'],
  cards: ['iso-shape', 'iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt', 'iso-conv-med-bis', 'median', 'bisector', 'altitude'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
