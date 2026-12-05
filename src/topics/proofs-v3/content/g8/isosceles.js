/* Grade 8 · chapter 4: משולש שווה שוקיים (מרץ, פריסת משרד החינוך תשפ"ז: "משולש שווה שוקיים · משפטים הפוכים למשולש
   שווה שוקיים"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons: 1 הגדרה ומשפט: זוויות הבסיס שוות · 2 חוצה זווית הראש הוא גם תיכון וגובה · 3 משפטים הפוכים, then
   "כמו במבחן" and the later-day master question.
   Math fix (thinking.md §G): the DEFINITION is two equal sides; equal base angles is a THEOREM (two cards).
   Wording (docs/proofs/ministry-theorems.md): E0 [ח8] p.54 · E1, E3 [ת] · converses for grade 8: E2, E4, E5 [ת]
   (E6 "תיכון מתלכד עם חוצה זווית" is grade 9 only, so it is not here). The proofs also use chapter 2 (sas/asa/sss/hl,
   corresponding parts) and the basic reasons. Checking rules: model/rules/isosceles.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, mid, bis, median, alt, on, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The foot of the perpendicular from p to the line ab. */
const footOf = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return lerp(a, b, t); };
/** Where the lines ab and cd meet. */
const meet = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; return lerp(a, b, t); };
/** The point where the bisector of the angle at a meets bc. */
const bisFoot = (a, b, c) => { const lb = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - a[0], c[1] - a[1]); return lerp(b, c, lb / (lb + lc)); };
const nm = (names) => [...names];

/** An isosceles triangle X (apex, at [0,h]) B C (base, ±w) with one segment from the apex to D on the base. */
function APEX(h, w, d = 0, names = 'ABCD') {
  const [X, B, C, D] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [d, 0] }, draw: [X + B, X + C, B + D + C, X + D], tris: [X + B + D, X + C + D] });
}
/** An isosceles triangle with two points D, E on the base, symmetric (BD = EC), and the segments from the apex. */
function TWO(h, w, d, names = 'ABCDE') {
  const [X, B, C, D, E] = nm(names);
  return figure({ points: { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0], [D]: [-d, 0], [E]: [d, 0] }, draw: [X + B, X + C, B + D + E + C, X + D, X + E], tris: [X + B + D, X + C + E] });
}
/** An isosceles triangle with D on XB and E on XC (BD = CE) and the crossing segments DC, EB. */
function LEGS(h, w, t, names = 'ABCDE') {
  const [X, B, C, D, E] = nm(names);
  const P = { [X]: [0, h], [B]: [-w, 0], [C]: [w, 0] };
  P[D] = lerp(P[B], P[X], t); P[E] = lerp(P[C], P[X], t);
  return figure({ points: P, draw: [X + D + B, X + E + C, B + C, D + C, E + B], tris: [D + B + C, E + C + B], long: [X + B, X + C] });
}
/** Any triangle (not isosceles) with one segment from A to D on BC. */
function ONE(A, B, C, Dp) { return figure({ points: { A, B, C, D: Dp }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] }); }
/** A plain triangle. */
const TRI = (pts, names = 'ABC') => { const [a, b, c] = nm(names); return figure({ points: { [a]: pts[0], [b]: pts[1], [c]: pts[2] }, draw: [a + b + c + a], tris: [a + b + c] }); };

// not isosceles triangles for "is it enough?" (sides clearly different)
const SA = [-1, 5.5], SB = [-3.5, 0], SC = [7, 0];

/* ── the chapter's cards ───────────────────────────────────────────────── */
const ISO_FIG = APEX(6.5, 3.8);
const BASE_FIG = TRI([[0, 6.5], [-3.8, 0], [3.8, 0]]);
export const CARDS = [
  {
    id: 'iso-def', short: 'הגדרת משולש שווה שוקיים', name: 'הגדרה', group: 'definition', src: 'E0',
    plain: 'שתי צלעות שוות (השוקיים)? המשולש שווה שוקיים. הצלע השלישית היא הבסיס, והזווית שמולה היא זווית הראש.',
    if: 'משולש שווה שוקיים הוא משולש', then: 'שבו שתי צלעות שוות באורכן.',
    when: 'בשני הכיוונים: יודעים שהמשולש שווה שוקיים — כותבים שהשוקיים שוות; הוכחנו שתי צלעות שוות — המשולש שווה שוקיים.',
    fig: BASE_FIG, marks: [eq('AB', 'AC')], example: { claim: eq('AB', 'AC'), reason: 'iso-def' },
  },
  {
    id: 'iso-base-angles', short: 'זוויות הבסיס במשולש שווה שוקיים', name: 'משפט · משולש שווה שוקיים', group: 'theorem', src: 'E1',
    plain: 'שתי צלעות שוות? שתי הזוויות שליד הצלע השלישית (זוויות הבסיס) שוות.',
    if: 'במשולש שווה שוקיים', then: 'זוויות הבסיס שוות זו לזו.',
    when: 'יודעים ששתי צלעות במשולש שוות, וצריך שתי זוויות שוות: הזוויות שליד הבסיס.',
    fig: BASE_FIG, marks: [eq('AB', 'AC'), eq(ang('ABC'), ang('ACB'))], example: { claim: eq(ang('ABC'), ang('ACB')), reason: 'iso-base-angles' },
  },
  {
    id: 'iso-apex', short: 'חוצה, גובה ותיכון מתלכדים', name: 'משפט · משולש שווה שוקיים', group: 'theorem', src: 'E3',
    plain: 'במשולש שווה שוקיים, הקטע מהראש לבסיס הוא גם חוצה זווית, גם גובה וגם תיכון. יודעים אחד — מקבלים את שלושתם.',
    if: 'במשולש שווה שוקיים', then: 'חוצה זווית הראש, הגובה לבסיס והתיכון לבסיס מתלכדים.',
    when: 'המשולש שווה שוקיים, ויודעים שקטע מהראש הוא אחד מהשלושה (חוצה, גובה או תיכון). צריך אחד מהשניים האחרים.',
    fig: ISO_FIG, marks: [eq('AB', 'AC'), bis('AD', 'BAC'), alt('AD', 'ABC'), median('AD', 'ABC')], example: { claim: median('AD', 'ABC'), reason: 'iso-apex' },
  },
  {
    id: 'iso-conv-angles', short: 'משולש שבו שתי זוויות שוות', name: 'משפט הפוך · משולש שווה שוקיים', group: 'theorem', src: 'E2', converseOf: 'iso-base-angles',
    plain: 'שתי זוויות במשולש שוות? המשולש שווה שוקיים: הצלעות שמול הזוויות השוות שוות.',
    if: 'משולש שבו שתי זוויות שוות', then: 'הוא משולש שווה שוקיים.',
    when: 'צריך להוכיח שמשולש שווה שוקיים (או ששתי צלעות שוות), ויודעים ששתי זוויות בו שוות.',
    fig: BASE_FIG, marks: [eq(ang('ABC'), ang('ACB'))], example: { claim: shape('isosceles', 'ABC', 'A'), reason: 'iso-conv-angles' },
  },
  {
    id: 'iso-conv-bis-alt', short: 'חוצה זווית שהוא גם גובה', name: 'משפט הפוך · משולש שווה שוקיים', group: 'theorem', src: 'E4', converseOf: 'iso-apex',
    plain: 'הקטע מקודקוד הוא גם חוצה זווית וגם גובה? המשולש שווה שוקיים.',
    if: 'משולש שבו חוצה זווית מתלכד עם גובה', then: 'הוא משולש שווה שוקיים.',
    when: 'צריך להוכיח שמשולש שווה שוקיים, ויודעים שקטע אחד הוא גם חוצה זווית וגם גובה.',
    fig: ISO_FIG, marks: [bis('AD', 'BAC'), alt('AD', 'ABC')], example: { claim: shape('isosceles', 'ABC', 'A'), reason: 'iso-conv-bis-alt' },
  },
  {
    id: 'iso-conv-med-alt', short: 'תיכון שהוא גם גובה', name: 'משפט הפוך · משולש שווה שוקיים', group: 'theorem', src: 'E5', converseOf: 'iso-apex',
    plain: 'הקטע מקודקוד הוא גם תיכון וגם גובה? המשולש שווה שוקיים.',
    if: 'משולש שבו תיכון מתלכד עם גובה', then: 'הוא משולש שווה שוקיים.',
    when: 'צריך להוכיח שמשולש שווה שוקיים, ויודעים שקטע אחד הוא גם תיכון וגם גובה.',
    fig: ISO_FIG, marks: [median('AD', 'ABC'), alt('AD', 'ABC')], example: { claim: shape('isosceles', 'ABC', 'A'), reason: 'iso-conv-med-alt' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

const ISO = (p, apex) => shape('isosceles', p, apex);

/* ── lesson 1: the definition and the base angles ─────────────────────── */
const L1 = {
  id: 'base', n: 1, name: 'הגדרה ומשפט: במשולש שווה שוקיים זוויות הבסיס שוות', theorem: 'iso-base-angles', introduces: ['iso-def', 'iso-base-angles'],
  example: {
    whyRow: 1, whyChoices: ['iso-base-angles', 'given'],
    problem: {
      id: 'b-ex', fig: TWO(7, 6, 2), given: 'AB = AC. הנקודות D ו־E על BC, כך ש־BD = CE.',
      facts: [eq('AB', 'AC'), on('D', 'BC'), on('E', 'BC'), eq('BD', 'CE')], goal: cong('ABD', 'ACE'),
      plan: 'AB = AC ← זוויות הבסיס שוות ← 2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ)',
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given', why: 'כתוב בנתון. לכן △ABC שווה שוקיים: AB ו־AC הן השוקיים, ו־BC הוא הבסיס.' },
        { claim: eq(ang('ABD'), ang('ACE')), reason: 'iso-base-angles', why: 'AB = AC, ולכן זוויות הבסיס ∢B ו־∢C שוות. ∢ABD היא בדיוק ∢B, ו־∢ACE היא ∢C.', ask: 'AB = AC. אילו זוויות במשולש ABC שוות בגלל זה?' },
        { claim: eq('BD', 'CE'), reason: 'given', why: 'כתוב בנתון.' },
        { claim: cong('ABD', 'ACE'), reason: 'sas', why: 'שתי צלעות (AB, BD) והזווית שביניהן (∢B) שוות לשתי צלעות (AC, CE) ולזווית שביניהן (∢C) — צ.ז.צ.' },
      ],
    },
  },
  pick: [
    { id: 'b-p1', wrongText: { 1: "שתי זוויות שוות — זו תכונה (משפט) של משולש שווה שוקיים, לא ההגדרה שלו. ההגדרה מדברת על צלעות.", 2: "כל הצלעות שוות — זה משולש שווה צלעות. בשווה שוקיים מספיק פחות." }, kind: 'complete', q: 'מה ההגדרה של משולש שווה שוקיים?', choices: ['משולש שבו שתי צלעות שוות באורכן', 'משולש שבו שתי זוויות שוות', 'משולש שבו כל הצלעות שוות'], answer: 0,
      why: 'ההגדרה מדברת על צלעות. זוויות הבסיס השוות הן משפט — מוכיחים אותן מההגדרה.' },
    { id: 'b-p2', wrongText: { 1: "KL היא אחת השוקיים (השוות). הבסיס הוא הצלע השלישית — מול הקודקוד K.", 2: "הבסיס LM נכון, אבל זוויות הבסיס הן הזוויות **שעל** הבסיס — בשני קצותיו." }, kind: 'which', q: 'במשולש הזה KL = KM. מה הבסיס, ומהן זוויות הבסיס?', fig: turned(TRI([[0, 6], [-3.5, 0], [3.5, 0]], 'KLM'), 180), marks: [eq('KL', 'KM')],
      choices: ['הבסיס LM; זוויות הבסיס ∢L ו־∢M', 'הבסיס KL; זוויות הבסיס ∢K ו־∢L', 'הבסיס LM; זוויות הבסיס ∢K ו־∢L'], answer: 0,
      why: 'השוקיים הן KL ו־KM. הצלע השלישית, LM, היא הבסיס, והזוויות שלידה הן זוויות הבסיס. ∢K היא זווית הראש — גם כשהציור הפוך.' },
  ],
  complete: [
    { id: 'b-c1', fig: LEGS(8, 5, 0.4), given: 'AB = AC. D על AB ו־E על AC, כך ש־BD = CE.',
      facts: [eq('AB', 'AC'), on('D', 'AB'), on('E', 'AC'), eq('BD', 'CE')], goal: cong('DBC', 'ECB'),
      plan: 'זוויות הבסיס שוות ← 2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ)',
      rows: [
        { claim: eq('BD', 'CE'), reason: 'given' },
        { claim: eq(ang('DBC'), ang('ECB')), reason: 'iso-base-angles', reasonChips: ['iso-base-angles', 'iso-def', 'given'], why: 'AB = AC, ולכן זוויות הבסיס ∢B ו־∢C שוות.', ask: 'AB = AC. אילו זוויות שוות בגלל זה?' },
        { claim: eq('BC', 'CB'), reason: 'common-side' },
        { claim: cong('DBC', 'ECB'), reason: 'sas' },
      ] },
    { id: 'b-c2', fig: TWO(5.5, 7, 3), given: 'AB = AC. D ו־E על BC, כך ש־∢BAD = ∢CAE.',
      facts: [eq('AB', 'AC'), on('D', 'BC'), on('E', 'BC'), eq(ang('BAD'), ang('CAE'))], goal: cong('ABD', 'ACE'),
      plan: 'זווית + צלע + זווית בסיס ← חפיפה (ז.צ.ז)',
      rows: [
        { claim: eq(ang('BAD'), ang('CAE')), reason: 'given' },
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: eq(ang('ABD'), ang('ACE')), reason: 'iso-base-angles', reasonChips: ['iso-base-angles', 'iso-def', 'given'], why: 'AB = AC, ולכן זוויות הבסיס ∢B ו־∢C שוות.', ask: 'AB = AC. אילו זוויות שוות בגלל זה?',
          claimChips: [eq(ang('ABD'), ang('ACE')), eq(ang('ADB'), ang('AEC')), eq(ang('ABD'), ang('BAD'))] },
        { claim: cong('ABD', 'ACE'), reason: 'asa' },
      ] },
  ],
  alone: [
    { id: 'b-a1', fig: turned(TWO(6.5, 5.5, 1.5, 'KLMPR'), 90), given: 'KL = KM. P ו־R על LM, כך ש־LP = MR.',
      facts: [eq('KL', 'KM'), on('P', 'LM'), on('R', 'LM'), eq('LP', 'MR')], goal: eq('KP', 'KR'),
      rows: [
        { claim: eq('KL', 'KM'), reason: 'given' },
        { claim: eq(ang('KLP'), ang('KMR')), reason: 'iso-base-angles', why: 'KL = KM, ולכן זוויות הבסיס ∢L ו־∢M שוות.', ask: 'KL = KM. אילו זוויות שוות בגלל זה?' },
        { claim: eq('LP', 'MR'), reason: 'given' },
        { claim: cong('KLP', 'KMR'), reason: 'sas' },
        { claim: eq('KP', 'KR'), reason: 'cp-sides' },
      ] },
    { id: 'b-a2', fig: turned(LEGS(7.5, 4.5, 0.35, 'MNKPR'), -90), given: 'MN = MK. P על MN ו־R על MK, כך ש־NP = KR.',
      facts: [eq('MN', 'MK'), on('P', 'MN'), on('R', 'MK'), eq('NP', 'KR')], goal: eq('PK', 'RN'),
      rows: [
        { claim: eq('NP', 'KR'), reason: 'given' },
        { claim: eq(ang('PNK'), ang('RKN')), reason: 'iso-base-angles', why: 'MN = MK, ולכן זוויות הבסיס ∢N ו־∢K שוות.', ask: 'MN = MK. אילו זוויות שוות בגלל זה?' },
        { claim: eq('NK', 'KN'), reason: 'common-side' },
        { claim: cong('PNK', 'RKN'), reason: 'sas' },
        { claim: eq('PK', 'RN'), reason: 'cp-sides' },
      ] },
    { id: 'b-a3', fig: turned(TWO(6, 6.5, 2.5, 'EFGHK'), 180), given: 'EF = EG. H ו־K על FG, כך ש־∢FEH = ∢GEK.',
      facts: [eq('EF', 'EG'), on('H', 'FG'), on('K', 'FG'), eq(ang('FEH'), ang('GEK'))], goal: cong('EFH', 'EGK'),
      rows: [
        { claim: eq(ang('FEH'), ang('GEK')), reason: 'given' },
        { claim: eq('EF', 'EG'), reason: 'given' },
        { claim: eq(ang('EFH'), ang('EGK')), reason: 'iso-base-angles', why: 'EF = EG, ולכן זוויות הבסיס ∢F ו־∢G שוות.', ask: 'EF = EG. אילו זוויות שוות בגלל זה?' },
        { claim: cong('EFH', 'EGK'), reason: 'asa' },
      ] },
  ],
};

/* ── lesson 2: the bisector of the apex angle is also the median and the altitude ── */
const SB_D = bisFoot(SA, SB, SC);
const L2 = {
  id: 'apex', n: 2, name: 'חוצה זווית הראש הוא גם תיכון וגובה', theorem: 'iso-apex', introduces: ['iso-apex'],
  example: {
    whyRow: 1, whyChoices: ['iso-apex', 'bisector'],
    problem: {
      id: 'h-ex', theorem: 'iso-apex', fig: APEX(6.5, 4), given: 'AB = AC. D על BC, ו־AD חוצה את ∢BAC.',
      facts: [eq('AB', 'AC'), bis('AD', 'BAC'), on('D', 'BC')], goal: eq(ang('ADB'), ang('ADC'), 90),
      plan: 'שווה שוקיים + חוצה זווית הראש ← AD גם גובה ← זוויות ישרות',
      rows: [
        { claim: ISO('ABC', 'A'), reason: 'iso-def', why: 'AB = AC: שתי צלעות שוות, ולכן לפי ההגדרה △ABC שווה שוקיים. A הוא הראש ו־BC הבסיס.', look: ['AB', 'AC'] },
        { claim: alt('AD', 'ABC'), reason: 'iso-apex', why: 'AD חוצה את זווית הראש. במשולש שווה שוקיים חוצה זווית הראש הוא גם הגובה לבסיס.' },
        { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'altitude', why: 'AD גובה, ולכן הוא מאונך ל־BC: שתי הזוויות ב־D ישרות.' },
      ],
    },
  },
  pick: [
    { id: 'h-p1', wrongText: { 1: "זה לא הכול: במשולש שווה שוקיים חוצה זווית הראש הוא גם תיכון **וגם** גובה.", 2: "זה לא הכול: במשולש שווה שוקיים חוצה זווית הראש הוא גם גובה **וגם** תיכון." }, kind: 'follows', q: 'AB = AC ו־AD חוצה את ∢BAC. מה עוד נכון על AD?', fig: APEX(6, 4.5, 0, 'ABCD'), marks: [eq('AB', 'AC'), bis('AD', 'BAC')],
      choices: ['AD גם תיכון וגם גובה', 'AD רק תיכון', 'AD רק גובה'], answer: 0, why: 'במשולש שווה שוקיים חוצה זווית הראש, הגובה לבסיס והתיכון לבסיס הם אותו קטע.' },
    { id: 'h-p2', wrongText: { 0: "לא תמיד: חוצה זווית הוא גם תיכון רק במשולש שווה שוקיים (חוצה את זווית הראש). מה חסר בנתון?" }, kind: 'enough', q: 'ב־△ABC, AD חוצה את ∢BAC. האם אפשר לכתוב "AD תיכון לצלע BC"?', choices: ['כן, חוצה זווית הוא תמיד גם תיכון', 'רק אם ידוע ש־AB = AC'], answer: 1,
      why: 'המשפט עובד רק במשולש שווה שוקיים, ורק לקטע שיוצא מהראש.',
      counter: { fig: ONE(SA, SB, SC, SB_D), marks: [bis('AD', 'BAC')], note: 'AD חוצה את ∢A, אבל AB ≠ AC — ו־BD יוצא קצר בהרבה מ־DC: AD לא תיכון.' } },
  ],
  complete: [
    { id: 'h-c1', theorem: 'iso-apex', fig: APEX(7, 3.5), given: 'AB = AC ו־AD תיכון לצלע BC.', facts: [eq('AB', 'AC'), median('AD', 'ABC')], goal: eq(ang('BAD'), ang('CAD')),
      plan: 'שווה שוקיים + תיכון לבסיס ← AD גם חוצה זווית ← שתי זוויות שוות',
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: bis('AD', 'BAC'), reason: 'iso-apex', reasonChips: ['iso-apex', 'median', 'given'], why: 'AB = AC ו־AD תיכון לבסיס. במשולש שווה שוקיים התיכון לבסיס הוא גם חוצה זווית הראש.', ask: 'המשולש שווה שוקיים, ו־AD תיכון לבסיס. מה עוד הוא?' },
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector', reasonChips: ['bisector', 'iso-apex', 'median'], why: 'AD חוצה את ∢BAC, ולכן שתי הזוויות שוות.', ask: 'מה כבר הוכחנו על AD?' },
      ] },
    { id: 'h-c2', theorem: 'iso-apex', fig: APEX(6, 4.5), given: 'AB = AC ו־AD גובה לצלע BC.', facts: [eq('AB', 'AC'), alt('AD', 'ABC')], goal: eq('BD', 'DC'),
      plan: 'שווה שוקיים + גובה לבסיס ← AD גם תיכון ← BD = DC',
      rows: [
        { claim: eq('AB', 'AC'), reason: 'given' },
        { claim: median('AD', 'ABC'), reason: 'iso-apex', reasonChips: ['iso-apex', 'altitude', 'given'], why: 'במשולש שווה שוקיים הגובה לבסיס הוא גם התיכון לבסיס.', ask: 'המשולש שווה שוקיים, ו־AD גובה לבסיס. מה עוד הוא?',
          claimChips: [median('AD', 'ABC'), eq('AD', 'BD'), eq(ang('ABD'), ang('BAD'))] },
        { claim: eq('BD', 'DC'), reason: 'median', reasonChips: ['median', 'iso-apex', 'given'], why: 'AD תיכון, ולכן D אמצע BC: BD = DC.', ask: 'מה כבר הוכחנו על AD?' },
      ] },
  ],
  alone: [
    { id: 'h-a1', theorem: 'iso-apex', fig: figure({ points: { K: [-6, 0], L: [0, 4], M: [0, -4], N: [0, 0] }, draw: ['KL', 'KM', 'LNM', 'KN'], tris: ['KLN', 'KMN'] }),
      given: 'KL = KM. N על LM, ו־KN חוצה את ∢LKM.', facts: [eq('KL', 'KM'), bis('KN', 'LKM'), on('N', 'LM')], goal: eq('LN', 'NM'),
      rows: [
        { claim: median('KN', 'KLM'), reason: 'iso-apex', why: 'KL = KM, ו־KN חוצה את זווית הראש: במשולש שווה שוקיים הוא גם התיכון לבסיס.', ask: 'KL = KM ו־KN חוצה את זווית הראש. מה עוד הוא KN?',
          claimChips: [median('KN', 'KLM'), eq('LN', 'NM'), eq('KN', 'LM')] },
        { claim: eq('LN', 'NM'), reason: 'median', why: 'KN תיכון, ולכן N אמצע LM: LN = NM.', ask: 'מה כבר הוכחנו על KN?' },
      ] },
    { id: 'h-a2', theorem: 'iso-apex', fig: turned(APEX(6.5, 4, 0, 'PRST'), 180), given: '△PRS שווה שוקיים (PR = PS), ו־PT גובה לצלע RS.',
      facts: [ISO('PRS', 'P'), eq('PR', 'PS'), alt('PT', 'PRS')], goal: eq(ang('RPT'), ang('SPT')),
      rows: [
        { claim: bis('PT', 'RPS'), reason: 'iso-apex', why: 'במשולש שווה שוקיים הגובה לבסיס הוא גם חוצה זווית הראש.', ask: '△PRS שווה שוקיים ו־PT גובה לבסיס. מה עוד הוא PT?',
          claimChips: [bis('PT', 'RPS'), eq(ang('RPT'), ang('SPT')), eq('RT', 'PT')] },
        { claim: eq(ang('RPT'), ang('SPT')), reason: 'bisector', why: 'PT חוצה את ∢RPS, ולכן שתי הזוויות שוות.', ask: 'מה כבר הוכחנו על PT?' },
      ] },
    { id: 'h-a3', theorem: 'iso-apex', fig: turned(APEX(7.5, 3, 0, 'ABCM'), -30), given: 'AB = AC ו־AM תיכון לצלע BC.', facts: [eq('AB', 'AC'), median('AM', 'ABC')], goal: eq(ang('AMB'), ang('AMC'), 90),
      rows: [
        { claim: alt('AM', 'ABC'), reason: 'iso-apex', why: 'AB = AC ו־AM תיכון לבסיס: במשולש שווה שוקיים הוא גם הגובה לבסיס.', ask: 'AB = AC ו־AM תיכון לבסיס. מה עוד הוא AM?',
          claimChips: [alt('AM', 'ABC'), eq(ang('AMB'), ang('AMC'), 90), eq('AM', 'BC')] },
        { claim: eq(ang('AMB'), ang('AMC'), 90), reason: 'altitude', why: 'AM גובה, ולכן הוא מאונך ל־BC: שתי הזוויות ב־M ישרות.', ask: 'מה כבר הוכחנו על AM?' },
      ] },
  ],
};

/* ── lesson 3: the converse theorems ──────────────────────────────────── */
const SM_D = [(SB[0] + SC[0]) / 2, 0];
const L3 = {
  id: 'converse', n: 3, name: 'משפטים הפוכים: איך מוכיחים שמשולש שווה שוקיים', theorem: 'iso-conv-angles', introduces: ['iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt'],
  example: {
    whyRow: 1, whyChoices: ['iso-conv-angles', 'iso-base-angles'],
    problem: {
      id: 'v-ex', theorem: 'iso-conv-angles', fig: APEX(5.5, 4.5), given: '∢ABC = ∢ACB. D על BC, ו־AD חוצה את ∢BAC.', facts: [eq(ang('ABC'), ang('ACB')), bis('AD', 'BAC'), on('D', 'BC')], goal: eq('BD', 'DC'),
      plan: 'שתי זוויות שוות ← שווה שוקיים ← חוצה זווית הראש הוא גם תיכון ← BD = DC',
      rows: [
        { claim: eq(ang('ABC'), ang('ACB')), reason: 'given', why: 'כתוב בנתון: שתי זוויות במשולש ABC שוות.' },
        { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', look: ['∢ABC', '∢ACB'],
          why: 'יודעים שתי זוויות שוות, ומקבלים משולש שווה שוקיים — זה המשפט ההפוך. הזוויות השוות ליד BC, ולכן BC הבסיס ו־A הראש.' },
        { claim: median('AD', 'ABC'), reason: 'iso-apex', why: 'עכשיו △ABC שווה שוקיים, ו־AD חוצה את זווית הראש: לכן הוא גם התיכון לבסיס.' },
        { claim: eq('BD', 'DC'), reason: 'median', why: 'AD תיכון, ולכן D אמצע BC: BD = DC.' },
      ],
    },
  },
  pick: [
    { id: 'v-p1', wrongText: { 0: "לא מסומנות כאן זוויות שוות. מה כן מסומן על AD?", 1: "לא מסומן כאן חוצה זווית. מה כן מסומן על AD?" }, kind: 'which', q: 'מה מוכיח כאן ש־△ABC שווה שוקיים?', fig: APEX(5, 5.5), marks: [median('AD', 'ABC'), alt('AD', 'ABC')],
      choices: ['משולש שבו שתי זוויות שוות', 'משולש שבו חוצה זווית מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם גובה'], answer: 2,
      why: 'מסומנים BD = DC (AD תיכון) וזווית ישרה ב־D (AD גובה): תיכון שהוא גם גובה.' },
    { id: 'v-p2', wrongText: { 0: "תיכון לבד לא מספיק: בכל משולש יש תיכון. צריך עוד משהו (למשל שהוא גם גובה)." }, kind: 'enough', q: 'ב־△ABC, AD תיכון לצלע BC (אין עוד נתונים). האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'תיכון לבד לא מספיק: צריך שהוא יהיה גם גובה (או ששתי זוויות שוות).',
      counter: { fig: ONE(SA, SB, SC, SM_D), marks: [median('AD', 'ABC')], note: 'BD = DC, אבל AB ו־AC שונות מאוד: המשולש לא שווה שוקיים.' } },
  ],
  complete: [
    { id: 'v-c1', theorem: 'iso-conv-med-alt', fig: APEX(5, 6), given: 'AD תיכון לצלע BC ו־AD גובה לצלע BC.', facts: [median('AD', 'ABC'), alt('AD', 'ABC')], goal: eq(ang('B'), ang('C')),
      plan: 'תיכון + גובה ← שווה שוקיים ← זוויות הבסיס שוות',
      rows: [
        { claim: ISO('ABC', 'A'), reason: 'iso-conv-med-alt', reasonChips: ['iso-conv-med-alt', 'iso-conv-bis-alt', 'iso-apex'], look: ['AD'],
          why: 'AD הוא גם תיכון וגם גובה: משולש שבו תיכון מתלכד עם גובה הוא שווה שוקיים.', ask: 'מה ידוע על AD? הוא שני דברים יחד.' },
        { claim: eq(ang('B'), ang('C')), reason: 'iso-base-angles', reasonChips: ['iso-base-angles', 'iso-conv-angles', 'given'], why: '△ABC שווה שוקיים (הראש A), ולכן זוויות הבסיס ∢B ו־∢C שוות.' },
      ] },
    { id: 'v-c2', theorem: 'iso-conv-angles', fig: TWO(6, 6.5, 2.5), given: 'D ו־E על BC, כך ש־BD = CE, AD = AE ו־∢ADB = ∢AEC.',
      facts: [on('D', 'BC'), on('E', 'BC'), eq('BD', 'CE'), eq('AD', 'AE'), eq(ang('ADB'), ang('AEC'))], goal: ISO('ABC', 'A'),
      plan: 'חפיפה (צ.ז.צ) ← זוויות מתאימות ← שתי זוויות שוות ← שווה שוקיים',
      rows: [
        { claim: eq('BD', 'CE'), reason: 'given' },
        { claim: eq(ang('ADB'), ang('AEC')), reason: 'given' },
        { claim: eq('AD', 'AE'), reason: 'given' },
        { claim: cong('BDA', 'CEA'), reason: 'sas' },
        { claim: eq(ang('ABD'), ang('ACE')), reason: 'cp-angles', claimChips: [eq(ang('ABD'), ang('ACE')), eq(ang('ABD'), ang('ADB')), eq('AB', 'BC')] },
        { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא שווה שוקיים.', look: ['∢ABD', '∢ACE'], ask: 'אילו שתי זוויות במשולש ABC כבר שוות?',
          reasonChips: ['iso-conv-angles', 'iso-base-angles', 'iso-def'], claimChips: [ISO('ABC', 'A'), ISO('ABD', 'D'), eq('BD', 'AD')] },
      ] },
  ],
  alone: [
    { id: 'v-a1', theorem: 'iso-conv-angles', fig: turned(TRI([[0, 7], [-3, 0], [3, 0]], 'KLM'), 150), given: '∢KLM = ∢KML.', facts: [eq(ang('KLM'), ang('KML'))], goal: eq('KL', 'KM'),
      rows: [
        { claim: ISO('KLM', 'K'), reason: 'iso-conv-angles', why: 'שתי זוויות במשולש שוות, ולכן הוא שווה שוקיים. הזוויות השוות ליד LM, ולכן K הוא הראש.', look: ['∢KLM', '∢KML'],
          ask: 'מה כתוב בנתון על הזוויות של △KLM?', claimChips: [ISO('KLM', 'K'), eq('KL', 'KM'), eq('LM', 'KM')] },
        { claim: eq('KL', 'KM'), reason: 'iso-def', why: 'במשולש שווה שוקיים השוקיים שוות: KL = KM.', ask: 'מה אומרת ההגדרה של משולש שווה שוקיים? מהן השוקיים כאן?' },
      ] },
    { id: 'v-a2', theorem: 'iso-conv-med-alt', fig: figure({ points: { P: [0, 0], R: [-4, 6], S: [4, 6], T: [0, 6] }, draw: ['PR', 'PS', 'RTS', 'PT'], tris: ['PRT', 'PST'] }),
      given: 'PT תיכון לצלע RS ו־PT גובה לצלע RS.', facts: [median('PT', 'PRS'), alt('PT', 'PRS')], goal: eq(ang('PRS'), ang('PSR')),
      rows: [
        { claim: ISO('PRS', 'P'), reason: 'iso-conv-med-alt', why: 'PT הוא גם תיכון וגם גובה: משולש שבו תיכון מתלכד עם גובה הוא שווה שוקיים.', look: ['PT'],
          ask: 'מה ידוע על PT? הוא שני דברים יחד.', claimChips: [ISO('PRS', 'P'), ISO('PRT', 'T'), eq('PR', 'RS')] },
        { claim: eq(ang('PRS'), ang('PSR')), reason: 'iso-base-angles', why: '△PRS שווה שוקיים (הראש P), ולכן זוויות הבסיס ∢PRS ו־∢PSR שוות.' },
      ] },
    { id: 'v-a3', theorem: 'iso-conv-bis-alt', fig: figure({ points: { E: [7, 0], F: [0, 3.5], G: [0, -3.5], H: [0, 0] }, draw: ['EF', 'EG', 'FHG', 'EH'], tris: ['EFH', 'EGH'] }),
      given: 'EH חוצה את ∢FEG ו־EH גובה לצלע FG.', facts: [bis('EH', 'FEG'), alt('EH', 'EFG')], goal: eq('FH', 'HG'),
      rows: [
        { claim: ISO('EFG', 'E'), reason: 'iso-conv-bis-alt', why: 'EH הוא גם חוצה זווית וגם גובה: משולש שבו חוצה זווית מתלכד עם גובה הוא שווה שוקיים.', look: ['EH'],
          ask: 'מה ידוע על EH? הוא שני דברים יחד.', claimChips: [ISO('EFG', 'E'), ISO('EFH', 'H'), eq('EF', 'FG')] },
        { claim: median('EH', 'EFG'), reason: 'iso-apex', why: 'עכשיו המשולש שווה שוקיים, ו־EH חוצה את זווית הראש: הוא גם התיכון לבסיס.', ask: 'המשולש שווה שוקיים. מה עוד הוא EH?',
          claimChips: [median('EH', 'EFG'), eq('FH', 'HG'), eq('EH', 'FG')] },
        { claim: eq('FH', 'HG'), reason: 'median', why: 'EH תיכון, ולכן H אמצע FG: FH = HG.', ask: 'מה כבר הוכחנו על EH?' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ────────────────────── */
// exam: D the midpoint of BC, DE ⊥ AB, DF ⊥ AC, DE = DF (so the triangle must be isosceles)
const EA = [0, 8], EB = [-5, 0], EC = [5, 0], ED = [0, 0];
const EXAM_FIG = figure({ points: { A: EA, B: EB, C: EC, D: ED, E: footOf(ED, EB, EA), F: footOf(ED, EC, EA) }, draw: ['AEB', 'AFC', 'BDC', 'DE', 'DF'], tris: ['BED', 'CFD'] });
const EXAM = {
  id: 'exam', fig: EXAM_FIG, given: 'D אמצע BC. E על AB ו־F על AC, כך ש־∢BED = ∢CFD = 90° ו־DE = DF.',
  facts: [mid('D', 'BC'), on('E', 'AB'), on('F', 'AC'), eq(ang('BED'), ang('CFD'), 90), eq('DE', 'DF')],
  goal: ISO('ABC', 'A'),
  stages: [
    { title: 'סעיף א', goal: cong('BED', 'CFD'), rows: [
      { claim: eq(ang('BED'), ang('CFD'), 90), reason: 'given' },
      { claim: eq('BD', 'CD'), reason: 'midpoint' },
      { claim: eq('ED', 'FD'), reason: 'given' },
      { claim: cong('BED', 'CFD'), reason: 'hl' },
    ] },
    { title: 'סעיף ב', goal: ISO('ABC', 'A'), rows: [
      { claim: eq(ang('EBD'), ang('FCD')), reason: 'cp-angles' },
      { claim: ISO('ABC', 'A'), reason: 'iso-conv-angles', why: '∢B = ∢C: משולש שבו שתי זוויות שוות הוא שווה שוקיים.', look: ['∢EBD', '∢FCD'], ask: 'אילו שתי זוויות במשולש ABC כבר שוות?',
        claimChips: [ISO('ABC', 'A'), ISO('BED', 'D'), eq('AB', 'BC')] },
    ] },
  ],
};

// master: KL = KM, P on KL, R on KM with LP = MR; LR and MP cross at O
const MK = [0, 8], ML = [-4.5, 0], MM = [4.5, 0], MP = lerp(ML, MK, 0.35), MR = lerp(MM, MK, 0.35);
const MASTER_FIG = turned(figure({ points: { K: MK, L: ML, M: MM, P: MP, R: MR, O: meet(ML, MR, MM, MP) }, draw: ['KPL', 'KRM', 'LM', 'LOR', 'MOP'], tris: ['PLM', 'RML'], long: ['KL', 'KM'] }), 180);
const MASTER = {
  id: 'master', fig: MASTER_FIG, given: 'KL = KM. P על KL ו־R על KM, כך ש־LP = MR. הקטעים LR ו־MP נחתכים בנקודה O.',
  facts: [eq('KL', 'KM'), on('P', 'KL'), on('R', 'KM'), eq('LP', 'MR'), on('O', 'LR'), on('O', 'MP')],
  goal: ISO('OLM', 'O'),
  stages: [
    { title: 'סעיף א', goal: cong('PLM', 'RML'), rows: [
      { claim: eq('LP', 'MR'), reason: 'given' },
      { claim: eq(ang('PLM'), ang('RML')), reason: 'iso-base-angles', why: 'KL = KM, ולכן זוויות הבסיס ∢L ו־∢M שוות.' },
      { claim: eq('LM', 'ML'), reason: 'common-side' },
      { claim: cong('PLM', 'RML'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', goal: ISO('OLM', 'O'), rows: [
      { claim: eq(ang('LMP'), ang('MLR')), reason: 'cp-angles' },
      { claim: ISO('OLM', 'O'), reason: 'iso-conv-angles', why: '∢OML = ∢OLM: משולש שבו שתי זוויות שוות הוא שווה שוקיים.', look: ['∢LMP', '∢MLR'], ask: 'אילו שתי זוויות במשולש OLM כבר שוות?',
        claimChips: [ISO('OLM', 'O'), ISO('PLM', 'L'), eq('OL', 'LM')] },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MFIG = TRI([[0, 6], [-3.5, 0], [3.5, 0]]);
const MFIG_K = turned(TRI([[0, 6.5], [-3, 0], [3, 0]], 'KLM'), 90);
const MAPEX = turned(APEX(6, 4), 180);
const CHOOSE_CONV = ['משולש שבו חוצה זווית מתלכד עם גובה', 'משולש שבו תיכון מתלכד עם גובה', 'משולש שבו שתי זוויות שוות'];
const MEMORY = [
  // הגדרה
  { id: 'm-def-1', theorem: 'iso-def', kind: 'follows', q: 'ב־△ABC: AB = AC. מה אפשר לכתוב, ולמה?', choices: ['△ABC שווה שוקיים — לפי ההגדרה', '△ABC שווה שוקיים — לפי משפט הפוך', '△ABC שווה צלעות'], answer: 0, why: 'שתי צלעות שוות — זו בדיוק ההגדרה של משולש שווה שוקיים.' },
  { id: 'm-def-2', theorem: 'iso-def', kind: 'complete', q: 'השלימו: משולש שווה שוקיים הוא משולש שבו ___.', choices: ['שתי צלעות שוות באורכן', 'שתי זוויות שוות', 'כל הזוויות שוות'], answer: 0, why: 'ההגדרה מדברת על צלעות. שתי זוויות שוות — זה משפט (הפוך), לא ההגדרה.' },
  { id: 'm-def-3', theorem: 'iso-def', kind: 'which', q: 'מסומן KL = KM. איזו זווית היא זווית הראש?', fig: MFIG_K, marks: [eq('KL', 'KM')], choices: ['∢K', '∢L', '∢M'], answer: 0, why: 'זווית הראש היא בין שתי השוקיים, מול הבסיס LM.' },
  { id: 'm-def-4', theorem: 'iso-def', kind: 'enough', q: '△ABC שווה שוקיים (לא כתוב מה הראש). האם בטוח ש־AB = BC?', choices: ['כן', 'אי אפשר לדעת'], answer: 1, why: 'צריך לדעת מה הראש. אם הראש הוא A, השוקיים הן AB ו־AC — ולא AB ו־BC.' },
  // זוויות הבסיס
  { id: 'm-base-1', theorem: 'iso-base-angles', kind: 'which', q: 'מסומן AB = AC. לפי מה ∢B = ∢C?', fig: MFIG, marks: [eq('AB', 'AC')], choices: ['במשולש שווה שוקיים זוויות הבסיס שוות', 'משולש שבו שתי זוויות שוות הוא שווה שוקיים', 'הגדרת משולש שווה שוקיים'], answer: 0, why: 'יודעים צלעות ומקבלים זוויות: זה המשפט. המשפט ההפוך הולך מהזוויות אל הצלעות.' },
  { id: 'm-base-2', theorem: 'iso-base-angles', kind: 'complete', q: 'השלימו: במשולש שווה שוקיים ___ שוות זו לזו.', choices: ['זוויות הבסיס', 'זווית הראש וזווית הבסיס', 'כל שלוש הזוויות'], answer: 0, why: 'שתי הזוויות שליד הבסיס שוות. זווית הראש יכולה להיות שונה מהן.' },
  { id: 'm-base-3', theorem: 'iso-base-angles', kind: 'follows', q: 'ב־△PRS: PR = PS. מה נובע?', choices: ['∢R = ∢S', '∢P = ∢R', 'RS = PR'], answer: 0, why: 'השוקיים PR ו־PS, הבסיס RS: זוויות הבסיס הן ∢R ו־∢S.' },
  { id: 'm-base-4', theorem: 'iso-base-angles', kind: 'enough', q: 'ב־△ABC: AB = BC. האם בטוח ש־∢B = ∢C?', choices: ['כן', 'לא בהכרח'], answer: 1, why: 'השוקיים הן AB ו־BC, אז הבסיס הוא AC: זוויות הבסיס הן ∢A ו־∢C.' },
  // חוצה, גובה ותיכון
  { id: 'm-apex-1', theorem: 'iso-apex', kind: 'which', q: 'מסומן AB = AC, ו־AD חוצה את ∢A. לפי מה AD גם גובה?', fig: MAPEX, marks: [eq('AB', 'AC'), bis('AD', 'BAC')], choices: ['במשולש שווה שוקיים חוצה, גובה ותיכון מתלכדים', 'משולש שבו חוצה זווית מתלכד עם גובה', 'הגדרת גובה'], answer: 0, why: 'יודעים שהמשולש שווה שוקיים, ומקבלים את הגובה: זה המשפט, לא ההפוך.' },
  { id: 'm-apex-2', theorem: 'iso-apex', kind: 'complete', q: 'השלימו: במשולש שווה שוקיים חוצה זווית הראש, הגובה לבסיס ו___ מתלכדים.', choices: ['התיכון לבסיס', 'התיכון לשוק', 'חוצה זווית הבסיס'], answer: 0, why: 'שלושת הקטעים מהראש אל הבסיס הם אותו קטע.' },
  { id: 'm-apex-3', theorem: 'iso-apex', kind: 'follows', q: 'AB = AC ו־AD גובה לצלע BC. מה נובע?', choices: ['AD גם תיכון וגם חוצה את ∢BAC', 'AB = BC', '∢BAD = ∢ABD'], answer: 0, why: 'במשולש שווה שוקיים הגובה לבסיס הוא גם התיכון וגם חוצה זווית הראש.' },
  { id: 'm-apex-4', theorem: 'iso-apex', kind: 'enough', q: 'ב־△ABC, AD תיכון לצלע BC (אין עוד נתונים). האם AD בטוח גם גובה?', choices: ['כן', 'לא בהכרח'], answer: 1, why: 'רק במשולש שווה שוקיים, ורק מהראש.',
    counter: { fig: ONE(SA, SB, SC, SM_D), marks: [median('AD', 'ABC')], note: 'AD תיכון (BD = DC), אבל הוא לא מאונך ל־BC.' } },
  // שתי זוויות שוות
  { id: 'm-ca-1', theorem: 'iso-conv-angles', kind: 'which', q: 'מסומן ∢B = ∢C. לפי מה △ABC שווה שוקיים?', fig: MFIG, marks: [eq(ang('ABC'), ang('ACB'))], choices: ['משולש שבו שתי זוויות שוות הוא שווה שוקיים', 'במשולש שווה שוקיים זוויות הבסיס שוות', 'הגדרת משולש שווה שוקיים'], answer: 0, why: 'יודעים זוויות ומקבלים משולש שווה שוקיים: זה המשפט ההפוך.' },
  { id: 'm-ca-2', theorem: 'iso-conv-angles', kind: 'complete', q: 'השלימו: משולש שבו ___ הוא משולש שווה שוקיים.', choices: ['שתי זוויות שוות', 'שתי זוויות חדות', 'זווית ישרה'], answer: 0, why: 'בכל משולש יש שתי זוויות חדות — זה לא מספיק. צריך שתי זוויות שוות.' },
  { id: 'm-ca-3', theorem: 'iso-conv-angles', kind: 'follows', q: 'ב־△KLM: ∢K = ∢M. אילו צלעות שוות?', choices: ['LK = LM', 'KL = KM', 'KM = LM'], answer: 0, why: 'הזוויות השוות ליד KM, ולכן KM הבסיס ו־L הראש: LK = LM.' },
  { id: 'm-ca-4', theorem: 'iso-conv-angles', kind: 'enough', q: 'ב־△ABC: ∢B = ∢C. האם בטוח ש־AB = BC?', choices: ['כן', 'לא בהכרח'], answer: 1, why: 'הזוויות השוות ליד BC, ולכן השוקיים הן AB ו־AC — לא AB ו־BC.' },
  // חוצה זווית שהוא גם גובה
  { id: 'm-cba-1', theorem: 'iso-conv-bis-alt', kind: 'which', q: 'מסומן: AD חוצה את ∢A, ו־AD מאונך ל־BC. לפי מה △ABC שווה שוקיים?', fig: MAPEX, marks: [bis('AD', 'BAC'), alt('AD', 'ABC')], choices: CHOOSE_CONV, answer: 0, why: 'AD חוצה זווית וגם גובה.' },
  { id: 'm-cba-2', theorem: 'iso-conv-bis-alt', kind: 'complete', q: 'השלימו: משולש שבו חוצה זווית מתלכד עם ___ הוא משולש שווה שוקיים.', choices: ['גובה', 'צלע', 'חוצה זווית אחר'], answer: 0, why: 'חוצה זווית שהוא גם גובה.' },
  { id: 'm-cba-3', theorem: 'iso-conv-bis-alt', kind: 'follows', q: 'AD חוצה את ∢BAC ו־AD גובה לצלע BC. מה אפשר לכתוב?', choices: ['AB = AC', 'AB = BC', 'AD = BC'], answer: 0, why: 'המשולש שווה שוקיים והראש A (שם יוצא AD): AB = AC.' },
  { id: 'm-cba-4', theorem: 'iso-conv-bis-alt', kind: 'enough', q: 'ב־△ABC, AD חוצה את ∢BAC (אין עוד נתונים). האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1, why: 'חוצה זווית לבד לא מספיק: צריך שיהיה גם גובה.',
    counter: { fig: ONE(SA, SB, SC, SB_D), marks: [bis('AD', 'BAC')], note: 'AD חוצה את ∢A, אבל AB ו־AC שונות: המשולש לא שווה שוקיים.' } },
  // תיכון שהוא גם גובה
  { id: 'm-cma-1', theorem: 'iso-conv-med-alt', kind: 'which', q: 'מסומן: BD = DC, ו־AD מאונך ל־BC. לפי מה △ABC שווה שוקיים?', fig: MAPEX, marks: [median('AD', 'ABC'), alt('AD', 'ABC')], choices: CHOOSE_CONV, answer: 1, why: 'AD תיכון (BD = DC) וגם גובה.' },
  { id: 'm-cma-2', theorem: 'iso-conv-med-alt', kind: 'complete', q: 'השלימו: משולש שבו ___ מתלכד עם גובה הוא משולש שווה שוקיים.', choices: ['תיכון', 'צלע', 'זווית ישרה'], answer: 0, why: 'תיכון שהוא גם גובה (או חוצה זווית שהוא גם גובה).' },
  { id: 'm-cma-3', theorem: 'iso-conv-med-alt', kind: 'follows', q: 'AD תיכון לצלע BC וגם גובה לצלע BC. מה נובע?', choices: ['∢B = ∢C', '∢A = ∢B', 'AB = BC'], answer: 0, why: 'המשולש שווה שוקיים (תיכון שהוא גם גובה), ולכן זוויות הבסיס ∢B ו־∢C שוות.' },
  { id: 'm-cma-4', theorem: 'iso-conv-med-alt', kind: 'enough', q: 'ב־△ABC, AD גובה לצלע BC (אין עוד נתונים). האם △ABC בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1, why: 'גובה לבד לא מספיק: צריך שיהיה גם תיכון (או חוצה זווית).',
    counter: { fig: ONE(SA, SB, SC, footOf(SA, SB, SC)), marks: [alt('AD', 'ABC')], note: 'AD גובה, אבל AB ו־AC שונות: המשולש לא שווה שוקיים.' } },
];

export default {
  id: 'g8-isosceles', grade: 8, n: 4, name: 'משולש שווה שוקיים', when: 'מרץ', months: [3],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles',
    'iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt'],
  cards: ['iso-def', 'iso-base-angles', 'iso-apex', 'iso-conv-angles', 'iso-conv-bis-alt', 'iso-conv-med-alt', 'midpoint', 'bisector', 'median', 'altitude'],
  theorems: CARDS,
  lessons: [L1, L2, L3],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
