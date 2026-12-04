/* Grade 9 · chapter 5: ישרים מקבילים וטרפז (נובמבר–דצמבר, פריסת משרד החינוך תשפ"ז כיתה ט: "ישרים מקבילים משפט הפוך
   (התנאים שצריכים להתקיים על מנת ששני ישרים הנחתכים ע"י ישר שלישי יהיו מקבילים)", "זוויות חד צדדיות בין ישרים
   מקבילים (לא חובה)", "הכרת הטרפז, טרפז שווה שוקיים, הוכחה שמרובע הוא טרפז"). Midsegments are not taught this year
   ([פ9]) and co-interior angles are "לא חובה": neither appears here. Data only; content/content.test.mjs proves every
   given and every line on its drawing.
   Lessons (the grade 9 shape pattern):
     1 משפטים הפוכים: מתי שני ישרים מקבילים? (B7, B8)
     2 טרפז: איך מוכיחים שמרובע הוא טרפז (H1: one pair parallel — by B7/B8 — and the legs meet, so they are not parallel)
     3 טרפז שווה שוקיים: תכונות (אם זה טרפז שווה שוקיים, אז…: H2 legs, H3 base angles, H5 diagonals)
     4 איך מוכיחים שטרפז הוא שווה שוקיים (מה מספיק) + מספיק או לא? (H2, H4, H6)
   then "כמו במבחן" (a proof part + a calculation part) and the later-day master question.
   A shape in the given is written like a school test: "ABCD טרפז (AB ∥ DC)" — the brackets say which sides are the
   bases, and the checking rules need them (model/rules/trapezoid.js). "Not parallel" is shown the school way: the legs
   (or their extensions) meet at a point E ("D על EA ו־C על EB").
   Wording (docs/proofs/ministry-theorems.md): B7, B8, H1, H3–H6 [ת] · H2 has no official wording (unofficial).
   Every proof says its key theorem (`theorem`, the answer of "איזה משפט?"); a shape problem says its direction (dir). */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, cong, mid, on, par, perp, shape, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const at = (p, deg, r) => [p[0] + r * Math.cos(deg * RAD), p[1] + r * Math.sin(deg * RAD)];
/** Where the lines p1p2 and p3p4 meet. */
const meet = (p1, p2, p3, p4) => {
  const d1 = [p2[0] - p1[0], p2[1] - p1[1]], d2 = [p4[0] - p3[0], p4[1] - p3[1]], den = d1[0] * d2[1] - d1[1] * d2[0];
  const t = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / den;
  return [p1[0] + d1[0] * t, p1[1] + d1[1] * t];
};
const nm = (s) => [...s];
/** A trapezoid: bottom base A [0,0] – B [b,0], top base D [d1,h] – C [b−d2,h] (AB ∥ DC). `names` = A B C D in order. */
const tz = (b, d1, d2, h, names = 'ABCD') => { const [A, B, C, D] = nm(names); return { [A]: [0, 0], [B]: [b, 0], [C]: [b - d2, h], [D]: [d1, h] }; };
/** An isosceles trapezoid (both legs lean in by d). */
const itz = (b, d, h, names) => tz(b, d, d, h, names);
/** The point E where the legs AD and BC meet (above the top base). */
const apexOf = (P, names = 'ABCD') => { const [A, B, C, D] = nm(names); return meet(P[A], P[D], P[B], P[C]); };

const TRAP = (p) => shape('trapezoid', p);
const ISO = (p) => shape('iso-trapezoid', p);
const PG = (p) => shape('parallelogram', p);
/** Claim chips for "… טרפז": the trapezoid and two shapes it is not. */
const TCH = (p) => [TRAP(p), PG(p), shape('kite', p)];
const ICH = (p) => [ISO(p), TRAP(p), PG(p)];

/* ── the chapter's cards ───────────────────────────────────────────────── */
const LINES = figure({ points: { A: [0, 6], E: [6, 6], B: [12, 6], C: [0, 0], F: [3, 0], D: [12, 0], G: [7.5, 9], H: [1.5, -3] },
  draw: ['AEB', 'CFD', 'GEFH'], angles: ['AEF', 'EFD', 'GEB'] });
const T_CARD = figure({ points: tz(11, 3, 2.2, 4.4), draw: ['ABCDA'] });
const I_CARD = figure({ points: { ...itz(11, 2.6, 4.4), O: meet([0, 0], [11 - 2.6, 4.4], [11, 0], [2.6, 4.4]) }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABD', 'BAC'] });
const I_SIDE = figure({ points: itz(11, 2.6, 4.4), draw: ['ABCDA'], tris: ['DAB', 'CBA'] });
export const CARDS = [
  {
    id: 'trap', kind: 'shape', short: 'טרפז', gender: 'm', group: 'shape', src: 'H1, B7, B8',
    props: ['הבסיסים מקבילים: יש ביניהם זוויות מתחלפות שוות וזוויות מתאימות שוות', 'רק זוג אחד מקביל: השוקיים לא מקבילות'],
    // U1: one condition (not alternatives), and the how-to lines as notes under it (sufficesHead / notes: engine fields)
    sufficesHead: 'כדי להוכיח טרפז צריך:',
    suffices: ['זוג מקביל + זוג לא מקביל (ההגדרה)'],
    notes: ['את "מקבילות" מוכיחים בזוויות מתחלפות שוות או בזוויות מתאימות שוות.', 'את "לא מקבילות" רואים כשהשוקיים (או ההמשכים שלהן) נפגשות בנקודה.'],
    fig: T_CARD, marks: [par('AB', 'DC')],
  },
  {
    id: 'iso-trap', kind: 'shape', short: 'טרפז שווה שוקיים', gender: 'm', group: 'shape', src: 'H2–H6',
    props: ['השוקיים שוות זו לזו', 'זוויות הבסיס שוות זו לזו (ליד כל אחד משני הבסיסים)', 'האלכסונים שווים זה לזה'],
    sufficesHead: 'כדי להוכיח טרפז שווה שוקיים: קודם שזה טרפז, ואז אחד מאלה:',
    suffices: ['השוקיים שוות (ההגדרה)', 'זוויות הבסיס שוות זו לזו', 'האלכסונים שווים זה לזה'],
    fig: I_CARD, marks: [par('AB', 'DC'), eq('AD', 'BC')],
  },
  {
    id: 'par-by-alternate', short: 'מתחלפות שוות ← מקבילים', name: 'משפט הפוך · ישרים מקבילים', group: 'theorem', src: 'B7', converseOf: 'alternate',
    plain: 'מצאנו שתי זוויות מתחלפות ("בצורת Z") שוות? אז הישרים מקבילים.',
    if: 'אם שתי זוויות מתחלפות בין שני ישרים שוות זו לזו,', then: 'אזי שני הישרים מקבילים זה לזה.',
    when: 'צריך להוכיח ש־AB ∥ CD, ויש קטע שחותך את שניהם — עם זוויות "בצורת Z" שידוע שהן שוות.',
    fig: LINES, marks: [eq(ang('AEF'), ang('EFD'))], example: { claim: par('AB', 'CD'), reason: 'par-by-alternate' },
  },
  {
    id: 'par-by-corresponding', short: 'מתאימות שוות ← מקבילים', name: 'משפט הפוך · ישרים מקבילים', group: 'theorem', src: 'B8', converseOf: 'corresponding',
    plain: 'מצאנו שתי זוויות מתאימות ("בצורת F") שוות? אז הישרים מקבילים.',
    if: 'אם שתי זוויות מתאימות בין שני ישרים שוות זו לזו,', then: 'אזי שני הישרים מקבילים זה לזה.',
    when: 'צריך להוכיח ש־AB ∥ CD, ויש קטע שחותך את שניהם — עם זוויות באותו מקום ליד כל ישר ("בצורת F") שידוע שהן שוות.',
    fig: LINES, marks: [eq(ang('GEB'), ang('EFD'))], example: { claim: par('AB', 'CD'), reason: 'par-by-corresponding' },
  },
  {
    id: 'trap-def', short: 'הגדרת טרפז', name: 'הגדרה', group: 'definition', src: 'H1',
    plain: 'טרפז הוא מרובע עם זוג אחד בלבד של צלעות מקבילות. הצלעות המקבילות הן הבסיסים, והשתיים האחרות הן השוקיים.',
    if: 'טרפז הוא מרובע', then: 'שבו יש זוג יחיד של צלעות המקבילות זו לזו.',
    when: 'בשני הכיוונים: ABCD טרפז (AB ∥ DC) ← הבסיסים מקבילים; הוכחנו ש־AB ∥ DC, והשוקיים נפגשות ← ABCD טרפז.',
    fig: T_CARD, marks: [par('AB', 'DC')], example: { claim: TRAP('ABCD'), reason: 'trap-def' },
  },
  {
    id: 'iso-trap-def', short: 'הגדרת טרפז שווה שוקיים', name: 'הגדרה', group: 'definition', unofficial: true, src: 'H2',
    plain: 'טרפז שבו שתי השוקיים שוות.',
    if: 'טרפז שווה שוקיים הוא טרפז', then: 'שבו השוקיים שוות זו לזו.',
    when: 'בשני הכיוונים: ABCD טרפז שווה שוקיים ← AD = BC; טרפז, והוכחנו AD = BC ← טרפז שווה שוקיים.',
    fig: I_SIDE, marks: [par('AB', 'DC'), eq('AD', 'BC')], example: { claim: eq('AD', 'BC'), reason: 'iso-trap-def' },
  },
  {
    id: 'iso-trap-angles', short: 'זוויות הבסיס בטרפז שווה שוקיים', name: 'משפט · טרפז שווה שוקיים', group: 'theorem', src: 'H3',
    plain: 'בטרפז שווה שוקיים, שתי הזוויות שליד אותו בסיס שוות (ליד הבסיס הגדול, וגם ליד הקטן).',
    if: 'בטרפז שווה שוקיים', then: 'זוויות הבסיס שוות זו לזו.',
    when: 'יודעים שהטרפז שווה שוקיים, וצריך זוויות שוות ליד בסיס: ∢A = ∢B, או ∢D = ∢C.',
    fig: I_SIDE, marks: [eq('AD', 'BC'), eq(ang('DAB'), ang('CBA'))], example: { claim: eq(ang('DAB'), ang('CBA')), reason: 'iso-trap-angles' },
  },
  {
    id: 'iso-trap-by-angles', short: 'טרפז שבו זוויות הבסיס שוות', name: 'משפט הפוך · טרפז שווה שוקיים', group: 'theorem', src: 'H4', converseOf: 'iso-trap-angles',
    plain: 'טרפז, ושתי הזוויות שליד בסיס אחד שוות? אז הוא טרפז שווה שוקיים.',
    if: 'טרפז שבו זוויות הבסיס שוות זו לזו', then: 'הוא טרפז שווה שוקיים.',
    when: 'צריך להוכיח טרפז שווה שוקיים: כבר ידוע שזה טרפז, והוכחנו זוויות בסיס שוות.',
    fig: I_SIDE, marks: [par('AB', 'DC'), eq(ang('DAB'), ang('CBA'))], example: { claim: ISO('ABCD'), reason: 'iso-trap-by-angles' },
  },
  {
    id: 'iso-trap-diags', short: 'האלכסונים בטרפז שווה שוקיים', name: 'משפט · טרפז שווה שוקיים', group: 'theorem', src: 'H5',
    plain: 'בטרפז שווה שוקיים שני האלכסונים שווים.',
    if: 'בטרפז שווה שוקיים', then: 'האלכסונים שווים זה לזה.',
    when: 'יודעים שהטרפז שווה שוקיים, ובשאלה יש את האלכסונים AC ו־BD.',
    fig: I_CARD, marks: [eq('AD', 'BC'), eq('AC', 'BD')], example: { claim: eq('AC', 'BD'), reason: 'iso-trap-diags' },
  },
  {
    id: 'iso-trap-by-diags', short: 'טרפז שבו האלכסונים שווים', name: 'משפט הפוך · טרפז שווה שוקיים', group: 'theorem', src: 'H6', converseOf: 'iso-trap-diags',
    plain: 'טרפז, והאלכסונים שלו שווים? אז הוא טרפז שווה שוקיים.',
    if: 'טרפז שבו האלכסונים שווים זה לזה', then: 'הוא טרפז שווה שוקיים.',
    when: 'צריך להוכיח טרפז שווה שוקיים: כבר ידוע שזה טרפז, והוכחנו AC = BD.',
    fig: I_CARD, marks: [par('AB', 'DC'), eq('AC', 'BD')], example: { claim: ISO('ABCD'), reason: 'iso-trap-by-diags' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the converse theorems — when are two lines parallel? ───── */
// the example: AB and CD cut each other in half at O → △AOC ≅ △BOD → AC ∥ BD
const X1 = figure({ points: { A: [0, 6], B: [10, 0], C: [1.2, 1.4], D: [8.8, 4.6], O: [5, 3] }, draw: ['AOB', 'COD', 'AC', 'BD'], tris: ['AOC', 'BOD'] });
// two lines, two cutting lines (calc): ∢AEF = ∢EFD = 62°, ∢BGH = 110°
const C1F = [3, 0], C1E = at(C1F, 62, 6 / Math.sin(62 * RAD)), C1G = [12, 6], C1H = at(C1G, -110, 6 / Math.sin(110 * RAD));
const CALC1 = figure({ points: { A: [0, 6], E: C1E, G: C1G, B: [15, 6], C: [0, 0], F: C1F, H: C1H, D: [15, 0] }, draw: ['AEGB', 'CFHD', 'EF', 'GH'], angles: ['AEF', 'EFD', 'BGH', 'GHC'] });
// two triangles in a row on one line (Q1): B the middle of AC, △ABD ≅ △BCE
const ROW = figure({ points: { A: [0, 0], B: [5, 0], C: [10, 0], D: [1.2, 4.2], E: [6.2, 4.2] }, draw: ['ABC', 'AD', 'DB', 'BE', 'EC'], tris: ['ABD', 'BCE'] });
// a quadrilateral with two pairs of equal opposite sides and its diagonal (Q2)
const Q2F = figure({ points: { A: [0, 0], B: [7, 0], C: [9.5, 4], D: [2.5, 4] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'CDA'] });
// לבד 1: values — ∢AEG = 117°, ∢EFD = 63° (the transversal leans at 63°)
const A1F = [4, 0], A1E = at(A1F, 63, 6 / Math.sin(63 * RAD));
// AEF is tappable too: the alternate route ∢AEF = 180° − 117° = 63° = ∢EFD ("Z"); AB and CD tappable whole (for "AB ∥ CD")
const A1 = figure({ points: { A: [0, 6], E: A1E, B: [12, 6], C: [0, 0], F: A1F, D: [12, 0], G: at(A1E, 63, 2.6), H: at(A1F, 243, 2.4) }, draw: ['AEB', 'CFD', 'GEFH'], angles: ['AEG', 'GEB', 'EFD', 'BEF', 'AEF'], long: ['AB', 'CD'] });
// לבד 2: a quadrilateral, the diagonal BD: AB = CD and ∢ABD = ∢CDB → △ABD ≅ △CDB → AD ∥ BC
const A2 = turned(figure({ points: { A: [0, 0], B: [7.5, 0], C: [10.5, 4.6], D: [3, 4.6] }, draw: ['ABCDA', 'BD'], tris: ['ABD', 'CDB'] }), 180);
// לבד 3: P Q R on one line (Q the middle), △PQS ≅ △QRT by צ.ז.צ → QS ∥ RT
const A3 = turned(figure({ points: { P: [0, 0], Q: [5, 0], R: [10, 0], S: [1.5, 3], T: [6.5, 3] }, draw: ['PQR', 'PS', 'SQ', 'QT', 'TR'], tris: ['PQS', 'QRT'] }), 20, true);

const L1 = {
  id: 'parallel', n: 1, name: 'משפטים הפוכים: מתי שני ישרים מקבילים?', theorem: 'par-by-alternate', introduces: ['par-by-alternate', 'par-by-corresponding'],
  intro: [
    { title: 'משפט, ומשפט הפוך', fig: LINES, marks: [eq(ang('AEF'), ang('EFD'))],
      text: 'בכיתה ח׳ למדנו: **אם** AB ∥ CD, **אז** הזוויות המתחלפות שוות.\nעכשיו הכיוון ההפוך: **אם** הזוויות המתחלפות שוות, **אז** AB ∥ CD.\nכך מוכיחים ששני ישרים מקבילים: מוצאים זוג זוויות מתחלפות (Z) או מתאימות (F) שוות.' },
  ],
  example: {
    whyRow: 5, whyChoices: ['par-by-alternate', 'alternate'],
    problem: {
      id: 'p-ex', theorem: 'par-by-alternate', fig: X1, given: 'הקטעים AB ו־CD נחתכים בנקודה O. O אמצע AB ו־O אמצע CD.',
      facts: [mid('O', 'AB'), mid('O', 'CD')], goal: par('AC', 'BD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← שלב ב: זוויות מתחלפות שוות ← AC ∥ BD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOC', 'BOD'), rows: [
          { claim: eq('AO', 'OB'), reason: 'midpoint' },
          { claim: eq('CO', 'OD'), reason: 'midpoint' },
          { claim: eq(ang('AOC'), ang('BOD')), reason: 'vertical' },
          { claim: cong('AOC', 'BOD'), reason: 'sas', why: 'שתי צלעות (AO, OC) והזווית שביניהן (∢AOC) — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מקבילים', goal: par('AC', 'BD'), rows: [
          { claim: eq(ang('OAC'), ang('OBD')), reason: 'cp-angles', why: '∢OAC ו־∢OBD נמצאות מול הצלעות השוות OC ו־OD: זוויות מתאימות במשולשים החופפים.' },
          { claim: par('AC', 'BD'), reason: 'par-by-alternate', claimChips: [par('AC', 'BD'), par('AB', 'CD'), eq('AC', 'AB')],
            why: 'AB חותך את AC ואת BD. ∢OAC ו־∢OBD הן זוויות מתחלפות ("בצורת Z"), והן שוות — ולכן AC ∥ BD. (זה המשפט ההפוך: מהזוויות אל המקבילים.)' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'p-p1', kind: 'which', title: 'משפט או משפט הפוך?', q: 'בנתון: AB ∥ CD. צריך להוכיח: ∢AEF = ∢EFD. באיזה משפט משתמשים?', fig: LINES,
      choices: ['זוויות מתחלפות בין ישרים מקבילים שוות זו לזו', 'אם שתי זוויות מתחלפות שוות, הישרים מקבילים'], answer: 0,
      why: 'המקבילים כתובים בנתון, והזוויות הן מה שצריך להוכיח: מהמקבילים אל הזוויות — המשפט מכיתה ח׳.' },
    { id: 'p-p2', kind: 'which', title: 'משפט או משפט הפוך?', q: 'בנתון: ∢AEF = ∢EFD. צריך להוכיח: AB ∥ CD. באיזה משפט משתמשים?', fig: LINES,
      choices: ['זוויות מתחלפות בין ישרים מקבילים שוות זו לזו', 'אם שתי זוויות מתחלפות שוות, הישרים מקבילים'], answer: 1,
      why: 'הזוויות ידועות, והמקבילים הם מה שצריך להוכיח: מהזוויות אל המקבילים — המשפט ההפוך.' },
    { id: 'p-p3', kind: 'which', title: 'איזה זוג מוכיח?', q: 'איזה שוויון מוכיח ש־AB ∥ CD?', fig: LINES,
      choices: ['∢GEB = ∢EFD', '∢BEF = ∢EFD', '∢GEB = ∢AEF'], answer: 0,
      why: '∢GEB ו־∢EFD מתאימות ("F"): באותו מקום ליד כל ישר. ∢BEF ו־∢EFD לא מתחלפות ולא מתאימות — שתיהן בין הישרים, באותו צד של החותך.' },
  ],
  calc: [
    { kind: 'num', id: 'p-k1', fig: CALC1, given: 'הישרים AB ו־CD נחתכים על ידי EF ועל ידי GH. ∢AEF = 62°, ∢EFD = 62° ו־∢BGH = 110°.',
      facts: [val(ang('AEF'), 62, '°'), val(ang('EFD'), 62, '°'), val(ang('BGH'), 110, '°')],
      ask: 'חשבו את ∢GHC.', of: ang('GHC'), answer: 110, unit: '°',
      look: ['∢AEF', '∢EFD', '∢BGH', '∢GHC'], lookAsk: 'קודם: מה אומרות שתי הזוויות של 62° על AB ו־CD? ואחר כך: מה הקשר בין ∢BGH ל־∢GHC?',
      wrong: { 70: 'זו הזווית הצמודה ל־∢GHC. ∢GHC ו־∢BGH הן "Z" — ולכן שוות.', 62: 'זו הזווית ליד EF. ∢GHC נמצאת ליד GH.' },
      steps: [
        { text: '∢AEF = ∢EFD = 62°: זוויות מתחלפות שוות, ולכן AB ∥ CD', claim: par('AB', 'CD'), reason: 'par-by-alternate' },
        { text: 'AB ∥ CD, ולכן ∢GHC = ∢BGH (זוויות מתחלפות בין ישרים מקבילים)', claim: eq(ang('GHC'), ang('BGH')), reason: 'alternate' },
        { text: '∢GHC = 110°', claim: val(ang('GHC'), 110, '°') },
      ] },
  ],
  complete: [
    { id: 'p-c1', theorem: 'par-by-corresponding', fig: ROW, given: 'A, B, C על ישר אחד, ו־B אמצע AC. AD = BE ו־DB = EC.',
      facts: [mid('B', 'AC'), eq('AD', 'BE'), eq('DB', 'EC')], goal: par('AD', 'BE'),
      plan: 'שלב א: חפיפה (צ.צ.צ) ← שלב ב: זוויות מתאימות שוות ← AD ∥ BE',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABD', 'BCE'), rows: [
          { claim: eq('AB', 'BC'), reason: 'midpoint' },
          { claim: eq('AD', 'BE'), reason: 'given' },
          { claim: eq('DB', 'EC'), reason: 'given' },
          { claim: cong('ABD', 'BCE'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מקבילים', goal: par('AD', 'BE'), rows: [
          { claim: eq(ang('DAB'), ang('EBC')), reason: 'cp-angles' },
          { claim: par('AD', 'BE'), reason: 'par-by-corresponding', claimChips: [par('AD', 'BE'), par('AD', 'EC'), eq('AD', 'EC')],
            reasonChips: ['par-by-corresponding', 'par-by-alternate', 'corresponding'],
            why: 'AC חותך את AD ואת BE. ∢DAB ו־∢EBC באותו מקום ליד כל אחד מהם ("F"): זוויות מתאימות שוות ← AD ∥ BE.' },
        ] },
      ] },
    { id: 'p-c2', theorem: 'par-by-alternate', fig: Q2F, given: 'ABCD מרובע. AB = CD ו־BC = DA.',
      facts: [eq('AB', 'CD'), eq('BC', 'DA')], goal: par('AB', 'CD'),
      plan: 'שלב א: חפיפה (צ.צ.צ) ← שלב ב: ∢BAC = ∢DCA (מתחלפות) ← AB ∥ CD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'CDA'), rows: [
          { claim: eq('AB', 'CD'), reason: 'given' },
          { claim: eq('BC', 'DA'), reason: 'given' },
          { claim: eq('AC', 'CA'), reason: 'common-side' },
          { claim: cong('ABC', 'CDA'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מקבילים', goal: par('AB', 'CD'), rows: [
          { claim: eq(ang('BAC'), ang('DCA')), reason: 'cp-angles' },
          { claim: par('AB', 'CD'), reason: 'par-by-alternate', claimChips: [par('AB', 'CD'), par('AC', 'BD'), eq('AB', 'BC')],
            reasonChips: ['par-by-alternate', 'alternate', 'par-by-corresponding'],
            why: 'האלכסון AC חותך את AB ואת CD. ∢BAC ו־∢DCA מתחלפות ("Z") ושוות — ולכן AB ∥ CD.' },
        ] },
      ] },
  ],
  alone: [
    { id: 'p-a1', theorem: 'par-by-corresponding', alsoPlans: ['par-by-alternate'], fig: A1, given: 'הישר GH חותך את AB ב־E ואת CD ב־F. ∢AEG = 117° ו־∢EFD = 63°.',
      facts: [val(ang('AEG'), 117, '°'), val(ang('EFD'), 63, '°')], goal: par('AB', 'CD'),
      rows: [
        { claim: val(ang('GEB'), 63, '°'), reason: 'adjacent', claimChips: [val(ang('GEB'), 63, '°'), val(ang('GEB'), 117, '°'), val(ang('BEF'), 63, '°')],
          why: '∢GEB צמודה ל־∢AEG: 180° − 117° = 63°.', ask: 'איזו זווית צמודה ל־∢AEG, וכמה היא?' },
        { claim: par('AB', 'CD'), reason: 'par-by-corresponding', claimChips: [par('AB', 'CD'), par('GH', 'CD'), eq(ang('GEB'), ang('AEG'))],
          why: '∢GEB = ∢EFD = 63°, והן מתאימות ("F") — ולכן AB ∥ CD.' },
      ] },
    { id: 'p-a2', theorem: 'par-by-alternate', fig: A2, given: 'ABCD מרובע. AB = CD ו־∢ABD = ∢CDB.',
      facts: [eq('AB', 'CD'), eq(ang('ABD'), ang('CDB'))], goal: par('AD', 'BC'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABD', 'CDB'), rows: [
          { claim: eq('AB', 'CD'), reason: 'given' },
          { claim: eq(ang('ABD'), ang('CDB')), reason: 'given' },
          { claim: eq('BD', 'DB'), reason: 'common-side' },
          { claim: cong('ABD', 'CDB'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מקבילים', goal: par('AD', 'BC'), rows: [
          { claim: eq(ang('ADB'), ang('CBD')), reason: 'cp-angles' },
          { claim: par('AD', 'BC'), reason: 'par-by-alternate', claimChips: [par('AD', 'BC'), par('AB', 'BD'), eq('AD', 'CD')],
            why: 'BD חותך את AD ואת BC. ∢ADB ו־∢CBD מתחלפות ("Z") ושוות — ולכן AD ∥ BC.' },
        ] },
      ] },
    { id: 'p-a3', theorem: 'par-by-corresponding', fig: A3, given: 'P, Q, R על ישר אחד, ו־Q אמצע PR. PS = QT ו־∢SPQ = ∢TQR.',
      facts: [mid('Q', 'PR'), eq('PS', 'QT'), eq(ang('SPQ'), ang('TQR'))], goal: par('QS', 'RT'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('PQS', 'QRT'), rows: [
          { claim: eq('PS', 'QT'), reason: 'given' },
          { claim: eq(ang('SPQ'), ang('TQR')), reason: 'given' },
          { claim: eq('PQ', 'QR'), reason: 'midpoint' },
          { claim: cong('PQS', 'QRT'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מקבילים', goal: par('QS', 'RT'), rows: [
          { claim: eq(ang('PQS'), ang('QRT')), reason: 'cp-angles' },
          { claim: par('QS', 'RT'), reason: 'par-by-corresponding', claimChips: [par('QS', 'RT'), par('PS', 'QT'), eq('QS', 'RT')],
            why: 'PR חותך את QS ואת RT. ∢PQS ו־∢QRT מתאימות ("F") ושוות — ולכן QS ∥ RT.' },
        ] },
      ] },
  ],
};

/* ── lesson 2: the trapezoid — how to prove that a quadrilateral is a trapezoid ── */
// triangle EAB cut by DC: D on EA, C on EB
const tri = (E, A, B, t) => ({ E, A, B, D: lerp(E, A, t), C: lerp(E, B, t) });
const T2 = tri([4, 7.5], [0, 0], [12, 0], 0.38);
const T2_FIG = figure({ points: T2, draw: ['EDA', 'ECB', 'AB', 'DC'], tris: ['EDC', 'EAB'] });
const PG_C = figure({ points: { A: [0, 0], B: [7, 0], C: [9, 4], D: [2, 4] }, draw: ['ABCDA'] });
// Q1: the legs AD, BC meet at E; the diagonal AC
const Q1T = turned(figure({ points: { ...tz(11, 1.5, 3, 4), E: apexOf(tz(11, 1.5, 3, 4)) }, draw: ['EDA', 'ECB', 'AB', 'DC', 'AC'], tris: ['ACD', 'CAB'] }), 0);
// Q2: ∢ADC = 110°, ∢EAB = 70°
const Q2T = (() => {
  const A = [0, 0], B = [11, 0], E = at(A, 70, 9.5), D = at(A, 70, 5), C = meet(D, [D[0] + 1, D[1]], E, B);
  return figure({ points: { E, A, B, D, C }, draw: ['EDA', 'ECB', 'AB', 'DC'], angles: ['ADC', 'EDC', 'EAB'] });
})();
// לבד 1: KLMN, the legs meet at P, the diagonal KM: ∢NMK = ∢MKL
const TA1 = turned(figure({ points: { ...tz(10, 1.2, 3.8, 4.2, 'KLMN'), P: apexOf(tz(10, 1.2, 3.8, 4.2, 'KLMN'), 'KLMN') }, draw: ['PNK', 'PML', 'KL', 'NM', 'KM'], tris: ['KMN', 'MKL'] }), 180);
// לבד 2: DC extended beyond C to F: ∢ACF = 145°, ∢CAB = 35°
const TA2 = (() => {
  const A = [0, 0], B = [12, 0], D = [2.5, 5], C = [2.5 + 5 / Math.tan(35 * RAD) - 2.5, 5], E = meet(A, D, B, C), F = [C[0] + 2.6, 5];
  return figure({ points: { A, B, C, D, E, F }, draw: ['EDA', 'ECB', 'AB', 'DCF', 'AC'], angles: ['ACF', 'CAB', 'ACD'] });
})();
// לבד 3: R on QP, S on QT: ∢QRS = ∢QPT
const T3 = tri([6, 8.5], [0, 0], [9.5, 0], 0.4);
const TA3 = turned(figure({ points: { Q: T3.E, P: T3.A, T: T3.B, R: T3.D, S: T3.C }, draw: ['QRP', 'QST', 'PT', 'RS'], angles: ['QRS', 'QPT'] }), 30, true);
const L2 = {
  id: 'trap', n: 2, name: 'טרפז: איך מוכיחים שמרובע הוא טרפז', theorem: 'trap-def', introduces: ['trap-def', 'trap'],
  example: {
    whyRow: 2, whyChoices: ['trap-def', 'par-by-corresponding'],
    problem: {
      id: 't-ex', dir: 'prove', theorem: 'trap-def', fig: T2_FIG, given: 'במשולש EAB: D על EA ו־C על EB, כך ש־∢EDC = ∢EAB.',
      facts: [on('D', 'EA'), on('C', 'EB'), eq(ang('EDC'), ang('EAB'))], goal: TRAP('ABCD'),
      plan: 'זוויות מתאימות שוות ← DC ∥ AB ← השוקיים נפגשות ב־E ← טרפז',
      rows: [
        { claim: eq(ang('EDC'), ang('EAB')), reason: 'given', why: 'כתוב בנתון.' },
        { claim: par('DC', 'AB'), reason: 'par-by-corresponding', claimChips: [par('DC', 'AB'), par('DA', 'CB'), eq('DC', 'AB')],
          why: 'EA חותך את DC ואת AB. ∢EDC ו־∢EAB מתאימות ("F"), והן שוות — ולכן DC ∥ AB.' },
        { claim: TRAP('ABCD'), reason: 'trap-def', claimChips: TCH('ABCD'),
          why: 'ב־ABCD יש זוג מקביל: AB ∥ DC. השוקיים AD ו־BC לא מקבילות — ההמשכים שלהן נפגשים ב־E. זוג יחיד של צלעות מקבילות — טרפז.' },
      ],
    },
  },
  pick: [
    { id: 't-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB ∥ DC. האם ABCD בטוח טרפז?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'בטרפז יש זוג **יחיד** של צלעות מקבילות. אם גם AD ∥ BC — זו מקבילית, לא טרפז. צריך להראות שהזוג השני לא מקביל.',
      counter: { fig: PG_C, marks: [par('AB', 'DC'), par('AD', 'BC')], note: 'AB ∥ DC, אבל גם AD ∥ BC: זו מקבילית.' } },
    { id: 't-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במשולש EAB: D על EA ו־C על EB, ו־DC ∥ AB. האם ABCD טרפז?', fig: T2_FIG, marks: [par('DC', 'AB')],
      choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'AB ∥ DC, והשוקיים AD ו־BC נפגשות (בהמשכן) ב־E — הן לא מקבילות. זוג יחיד מקביל: טרפז.' },
    { id: 't-p3', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD טרפז (AB ∥ DC) … הוכיחו ש־∢ABD = ∢BDC". מה עושים?',
      choices: ['משתמשים בטרפז: AB ∥ DC, ולכן הזוויות המתחלפות שוות', 'מוכיחים שזה טרפז'], answer: 0,
      why: 'הטרפז כתוב בנתון: משתמשים בבסיסים המקבילים.' },
  ],
  complete: [
    { id: 't-c1', dir: 'prove', theorem: 'trap-def', fig: Q1T, given: 'ABCD מרובע. הצלעות AD ו־BC נפגשות בהמשכן בנקודה E (D על EA, C על EB). ∢DCA = ∢CAB.',
      facts: [on('D', 'EA'), on('C', 'EB'), eq(ang('DCA'), ang('CAB'))], goal: TRAP('ABCD'),
      plan: 'זוויות מתחלפות שוות ← DC ∥ AB ← השוקיים נפגשות ב־E ← טרפז',
      rows: [
        { claim: eq(ang('DCA'), ang('CAB')), reason: 'given' },
        { claim: par('DC', 'AB'), reason: 'par-by-alternate', claimChips: [par('DC', 'AB'), par('AD', 'BC'), eq('DC', 'AB')],
          why: 'האלכסון AC חותך את DC ואת AB. ∢DCA ו־∢CAB מתחלפות ("Z") ושוות — ולכן DC ∥ AB.' },
        { claim: TRAP('ABCD'), reason: 'trap-def', claimChips: TCH('ABCD'), reasonChips: ['trap-def', 'par-by-alternate', 'given'],
          why: 'AB ∥ DC, והשוקיים נפגשות ב־E (לא מקבילות): זוג יחיד מקביל — טרפז.' },
      ] },
    { id: 't-c2', dir: 'prove', theorem: 'trap-def', fig: Q2T, given: 'במשולש EAB: D על EA ו־C על EB. ∢ADC = 110° ו־∢EAB = 70°.',
      facts: [on('D', 'EA'), on('C', 'EB'), val(ang('ADC'), 110, '°'), val(ang('EAB'), 70, '°')], goal: TRAP('ABCD'),
      plan: '∢EDC (צמודה) ← זוויות מתאימות שוות ← DC ∥ AB ← טרפז',
      rows: [
        { claim: val(ang('EDC'), 70, '°'), reason: 'adjacent', why: '∢EDC צמודה ל־∢ADC: 180° − 110° = 70°.', claimChips: [val(ang('EDC'), 70, '°'), val(ang('EDC'), 110, '°'), val(ang('DCE'), 70, '°')] },
        { claim: par('DC', 'AB'), reason: 'par-by-corresponding', claimChips: [par('DC', 'AB'), par('DA', 'CB'), eq('DC', 'AB')],
          why: '∢EDC = ∢EAB = 70°, והן מתאימות ("F") — ולכן DC ∥ AB.' },
        { claim: TRAP('ABCD'), reason: 'trap-def', claimChips: TCH('ABCD') },
      ] },
  ],
  alone: [
    { id: 't-a1', dir: 'prove', theorem: 'trap-def', fig: TA1, given: 'KLMN מרובע. הצלעות NK ו־ML נפגשות בהמשכן בנקודה P (N על PK, M על PL). ∢NMK = ∢MKL.',
      facts: [on('N', 'PK'), on('M', 'PL'), eq(ang('NMK'), ang('MKL'))], goal: TRAP('KLMN'),
      rows: [
        { claim: eq(ang('NMK'), ang('MKL')), reason: 'given' },
        { claim: par('NM', 'KL'), reason: 'par-by-alternate', claimChips: [par('NM', 'KL'), par('NK', 'ML'), eq('NM', 'KL')],
          why: 'KM חותך את NM ואת KL. ∢NMK ו־∢MKL מתחלפות ("Z") ושוות — ולכן NM ∥ KL.' },
        { claim: TRAP('KLMN'), reason: 'trap-def', claimChips: TCH('KLMN'), why: 'KL ∥ NM, והשוקיים נפגשות ב־P: זוג יחיד מקביל — טרפז.' },
      ] },
    { id: 't-a2', dir: 'prove', theorem: 'trap-def', fig: TA2, given: 'ABCD מרובע. הצלעות AD ו־BC נפגשות בהמשכן ב־E (D על EA, C על EB). ממשיכים את DC מעבר ל־C עד F. ∢ACF = 145° ו־∢CAB = 35°.',
      facts: [on('D', 'EA'), on('C', 'EB'), on('C', 'DF'), val(ang('ACF'), 145, '°'), val(ang('CAB'), 35, '°')], goal: TRAP('ABCD'),
      rows: [
        { claim: val(ang('ACD'), 35, '°'), reason: 'adjacent', why: '∢ACD צמודה ל־∢ACF: 180° − 145° = 35°.', ask: 'איזו זווית צמודה ל־∢ACF, וכמה היא?',
          claimChips: [val(ang('ACD'), 35, '°'), val(ang('ACD'), 145, '°'), val(ang('CAB'), 145, '°')] },
        { claim: par('DC', 'AB'), reason: 'par-by-alternate', claimChips: [par('DC', 'AB'), par('AD', 'BC'), eq('DC', 'AB')],
          why: '∢ACD = ∢CAB = 35°, והן מתחלפות ("Z") — ולכן DC ∥ AB.' },
        { claim: TRAP('ABCD'), reason: 'trap-def', claimChips: TCH('ABCD') },
      ] },
    { id: 't-a3', dir: 'prove', theorem: 'trap-def', fig: TA3, given: 'במשולש QPT: R על QP ו־S על QT, כך ש־∢QRS = ∢QPT.',
      facts: [on('R', 'QP'), on('S', 'QT'), eq(ang('QRS'), ang('QPT'))], goal: TRAP('PTSR'),
      rows: [
        { claim: eq(ang('QRS'), ang('QPT')), reason: 'given' },
        { claim: par('RS', 'PT'), reason: 'par-by-corresponding', claimChips: [par('RS', 'PT'), par('RP', 'ST'), eq('RS', 'PT')] },
        { claim: TRAP('PTSR'), reason: 'trap-def', claimChips: TCH('PTSR'), why: 'PT ∥ RS, והשוקיים PR ו־TS נפגשות ב־Q: זוג יחיד מקביל — טרפז.' },
      ] },
  ],
};

/* ── lesson 3: the isosceles trapezoid — its properties ───────────────── */
const I3 = { ...itz(10, 3, 3.2), E: [5, 0] };
const I3_FIG = figure({ points: I3, draw: ['AEB', 'BC', 'CD', 'DA', 'ED', 'EC'], tris: ['AED', 'BEC'] });
const IQ1 = turned(figure({ points: itz(11, 2.8, 4.2), draw: ['ABCDA', 'AC', 'BD'], tris: ['DAB', 'CBA'] }), 0);
const IQ2 = turned(figure({ points: itz(10, 3.4, 4.6), draw: ['ABCDA', 'AC', 'BD'], tris: ['ADC', 'BCD'] }), 180);
const IK = itz(10, 3.6 / Math.tan(58 * RAD), 3.6);                  // ∢A = ∢B = 58°
const IK_FIG = figure({ points: IK, draw: ['ABCDA'], tris: ['DAB', 'CBA'] });
const IA1 = (() => { const P = itz(11, 3.2, 3.8); return turned(figure({ points: { ...P, K: [5.5, 3.8] }, draw: ['AB', 'BC', 'CKD', 'DA', 'KA', 'KB'], tris: ['ADK', 'BCK'] }), 180); })();
// wide, not turned (check 3 B3a): ∢KLN (30°) and ∢MLK (67°) at L are far enough apart to tap
const IA2 = (() => { const P = itz(13, 2.5, 6, 'KLMN'), O = meet(P.K, P.M, P.L, P.N); return figure({ points: { ...P, O }, draw: ['KLMNK', 'KOM', 'LON'], tris: ['NKL', 'MLK'] }); })();
const IA3 = (() => { const P = itz(10, 2.5, 3.4, 'PQRS'), E = apexOf(P, 'PQRS'); return turned(figure({ points: { ...P, E }, draw: ['ESP', 'ERQ', 'PQ', 'SR'], tris: ['EPQ'] }), -25); })();
const L3 = {
  id: 'iso', n: 3, name: 'טרפז שווה שוקיים: תכונות', theorem: 'iso-trap-angles', introduces: ['iso-trap-def', 'iso-trap', 'iso-trap-angles', 'iso-trap-diags'],
  example: {
    whyRow: 1, whyChoices: ['iso-trap-angles', 'iso-base-angles'],
    problem: {
      id: 'i-ex', dir: 'use', theorem: 'iso-trap-angles', fig: I3_FIG, given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). E אמצע AB.',
      facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC'), mid('E', 'AB')], goal: eq('ED', 'EC'),
      plan: 'משתמשים בטרפז: זוויות הבסיס שוות ← צ.ז.צ ← ED = EC',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AED', 'BEC'), rows: [
          { claim: eq('AE', 'EB'), reason: 'midpoint' },
          { claim: eq(ang('DAE'), ang('CBE')), reason: 'iso-trap-angles', look: ['∢DAE', '∢CBE'],
            why: 'ABCD טרפז שווה שוקיים, ו־AB בסיס: שתי הזוויות שליד הבסיס AB שוות (E על AB).' },
          { claim: eq('AD', 'BC'), reason: 'given', why: 'כתוב בנתון: השוקיים שוות.' },
          { claim: cong('AED', 'BEC'), reason: 'sas', why: 'שתי צלעות (AE, AD) והזווית שביניהן (∢A) — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('ED', 'EC'), rows: [
          { claim: eq('ED', 'EC'), reason: 'cp-sides', why: 'ED ו־EC נמצאות מול הזוויות השוות ∢A ו־∢B: צלעות מתאימות.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'i-p1', kind: 'which', q: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). אילו זוויות בטוח שוות?', fig: IK_FIG, marks: [par('AB', 'DC'), eq('AD', 'BC')],
      choices: ['∢DAB = ∢CBA', '∢DAB = ∢BCD', '∢DAB = ∢ADC'], answer: 0,
      why: 'זוויות הבסיס: שתי הזוויות שליד אותו בסיס. ∢A ו־∢B ליד AB (וגם ∢D ו־∢C ליד DC).' },
    { id: 'i-p2', kind: 'which', title: 'משתמשים או מוכיחים?', q: 'בשאלה כתוב: "ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC) … הוכיחו AC = BD". מה עושים?',
      choices: ['משתמשים בצורה: היא כתובה בנתון', 'מוכיחים את הצורה'], answer: 0,
      why: 'הטרפז שווה השוקיים כתוב בנתון. משתמשים בתכונה שלו: האלכסונים שווים.' },
  ],
  calc: [
    { kind: 'num', id: 'i-k1', fig: IK_FIG, given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). ∢DAB = 58°.',
      facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC'), val(ang('DAB'), 58, '°')], marks: [par('AB', 'DC'), eq('AD', 'BC'), val(ang('DAB'), 58, '°')],
      ask: 'חשבו את ∢CBA.', of: ang('CBA'), answer: 58, unit: '°',
      look: ['∢DAB', '∢CBA'], lookAsk: '∢DAB ו־∢CBA נמצאות ליד אותו בסיס. מה ידוע עליהן בטרפז שווה שוקיים?',
      wrong: { 122: 'זו זווית ליד הבסיס השני (∢C או ∢D). ∢CBA נמצאת ליד AB, כמו ∢DAB.', 32: 'כאן לא משלימים ל־90°. ∢A ו־∢B הן זוויות בסיס.' },
      steps: [
        { text: 'ABCD טרפז שווה שוקיים: זוויות הבסיס ליד AB שוות, ∢CBA = ∢DAB', claim: eq(ang('CBA'), ang('DAB')), reason: 'iso-trap-angles' },
        { text: '∢CBA = 58°', claim: val(ang('CBA'), 58, '°') },
      ] },
  ],
  complete: [
    { id: 'i-c1', dir: 'use', theorem: 'iso-trap-angles', fig: IQ1, given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC).',
      facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC')], goal: eq('DB', 'CA'),
      plan: 'כך מוכיחים את המשפט על האלכסונים: זוויות הבסיס ← צ.ז.צ ← DB = CA',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('DAB', 'CBA'), rows: [
          { claim: eq('AD', 'BC'), reason: 'given' },
          { claim: eq(ang('DAB'), ang('CBA')), reason: 'iso-trap-angles' },
          { claim: eq('AB', 'BA'), reason: 'common-side' },
          { claim: cong('DAB', 'CBA'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('DB', 'CA'), rows: [
          { claim: eq('DB', 'CA'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'i-c2', dir: 'use', theorem: 'iso-trap-diags', fig: IQ2, given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC).',
      facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC')], goal: eq(ang('DAC'), ang('CBD')),
      plan: 'האלכסונים שווים ← צ.צ.צ ← ∢DAC = ∢CBD',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADC', 'BCD'), rows: [
          { claim: eq('AD', 'BC'), reason: 'given' },
          { claim: eq('AC', 'BD'), reason: 'iso-trap-diags', why: 'ABCD טרפז שווה שוקיים: האלכסונים שווים.' },
          { claim: eq('DC', 'CD'), reason: 'common-side' },
          { claim: cong('ADC', 'BCD'), reason: 'sss' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq(ang('DAC'), ang('CBD')), rows: [
          { claim: eq(ang('DAC'), ang('CBD')), reason: 'cp-angles' },
        ] },
      ] },
  ],
  alone: [
    { id: 'i-a1', dir: 'use', theorem: 'iso-trap-angles', fig: IA1, given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). K אמצע DC.',
      facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC'), mid('K', 'DC')], goal: eq('KA', 'KB'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADK', 'BCK'), rows: [
          { claim: eq('AD', 'BC'), reason: 'given' },
          { claim: eq(ang('ADK'), ang('BCK')), reason: 'iso-trap-angles', ask: 'ליד איזה בסיס נמצאות ∢D ו־∢C? מה ידוע עליהן?',
            why: 'ABCD טרפז שווה שוקיים: גם שתי הזוויות שליד הבסיס הקטן DC שוות.' },
          { claim: eq('DK', 'KC'), reason: 'midpoint' },
          { claim: cong('ADK', 'BCK'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('KA', 'KB'), rows: [
          { claim: eq('KA', 'KB'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'i-a2', dir: 'use', theorem: 'iso-trap-angles', fig: IA2, given: 'KLMN טרפז שווה שוקיים (KL ∥ NM, KN = LM). האלכסונים נחתכים בנקודה O.',
      facts: [ISO('KLMN'), par('KL', 'NM'), eq('KN', 'LM'), on('O', 'KM'), on('O', 'LN')], goal: shape('isosceles', 'OKL', 'O'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('NKL', 'MLK'), rows: [
          { claim: eq('KN', 'LM'), reason: 'given' },
          { claim: eq(ang('NKL'), ang('MLK')), reason: 'iso-trap-angles' },
          { claim: eq('KL', 'LK'), reason: 'common-side' },
          { claim: cong('NKL', 'MLK'), reason: 'sas' },
        ] },
        { title: 'שלב ב: △OKL', goal: shape('isosceles', 'OKL', 'O'), rows: [
          { claim: eq(ang('KLN'), ang('LKM')), reason: 'cp-angles', why: '∢KLN ו־∢LKM נמצאות מול הצלעות השוות KN ו־LM: זוויות מתאימות.' },
          { claim: shape('isosceles', 'OKL', 'O'), reason: 'iso-conv-angles', claimChips: [shape('isosceles', 'OKL', 'O'), shape('isosceles', 'OKL', 'K'), shape('isosceles', 'OMN', 'M')],
            why: 'ב־△OKL שתי הזוויות ליד KL שוות — ולכן הוא שווה שוקיים (OK = OL).' },
        ] },
      ] },
    { id: 'i-a3', dir: 'use', theorem: 'iso-trap-angles', fig: IA3, given: 'PQRS טרפז שווה שוקיים (PQ ∥ SR, PS = QR). השוקיים נפגשות בהמשכן בנקודה E (S על EP, R על EQ).',
      facts: [ISO('PQRS'), par('PQ', 'SR'), eq('PS', 'QR'), on('S', 'EP'), on('R', 'EQ')], goal: shape('isosceles', 'EPQ', 'E'),
      rows: [
        { claim: eq(ang('EPQ'), ang('EQP')), reason: 'iso-trap-angles', why: 'PQRS טרפז שווה שוקיים: זוויות הבסיס ליד PQ שוות (∢EPQ היא ∢SPQ, כי S על EP).',
          ask: 'אילו זוויות של הטרפז נמצאות גם במשולש EPQ?' },
        { claim: shape('isosceles', 'EPQ', 'E'), reason: 'iso-conv-angles', claimChips: [shape('isosceles', 'EPQ', 'E'), shape('isosceles', 'EPQ', 'P'), ISO('PQRS')],
          why: 'ב־△EPQ שתי זוויות שוות — ולכן הוא שווה שוקיים (EP = EQ).' },
      ] },
  ],
};
/* ── lesson 4: how to prove that a trapezoid is isosceles (what is enough) ── */
const I4 = (() => { const P = itz(11, 3, 3.6), O = meet(P.A, P.C, P.B, P.D); return figure({ points: { ...P, O }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOD', 'BOC'] }); })();
const RIGHT_T = figure({ points: { A: [0, 0], B: [9, 0], C: [5, 4], D: [0, 4] }, draw: ['ABCDA'], tris: ['DAB', 'ADC'] });
const PG_I = figure({ points: { A: [0, 0], B: [7, 0], C: [9.5, 4], D: [2.5, 4] }, draw: ['ABCDA'] });
const H4 = (P, e = 'E', f = 'F', n = 'ABCD') => { const [A, B, C, D] = nm(n); return { ...P, [e]: [P[D][0], 0], [f]: [P[C][0], 0] }; };
const IH = H4(itz(11, 2.6, 4));
const IH_FIG = figure({ points: IH, draw: ['AEFB', 'BC', 'CD', 'DA', 'DE', 'CF'], tris: ['ADE', 'BCF'] });
const IM = { ...itz(12, 3, 3.4), E: [6, 0] };
const IM_FIG = turned(figure({ points: IM, draw: ['AEB', 'BC', 'CD', 'DA', 'ED', 'EC'], tris: ['AED', 'BEC'], angles: ['AED', 'BEC'] }), 180);
const IA4 = (() => { const P = itz(10, 2.4, 3.8), E = apexOf(P); return turned(figure({ points: { ...P, E }, draw: ['EDA', 'ECB', 'AB', 'DC'], tris: ['EAB'] }), 15); })();
// wide (check 3 P5): upside down, not turned by 90°, so P and R sit clear of the right-angle marks
const IA5 = (() => { const P = H4(itz(12, 3.4, 4.6, 'KLMN'), 'P', 'R', 'KLMN'); return turned(figure({ points: P, draw: ['KPRL', 'LM', 'MN', 'NK', 'NP', 'MR'], tris: ['KNP', 'LMR'] }), 180); })();
const IA6 = (() => { const P = itz(11, 3.6, 4.6, 'PQRS'), O = meet(P.P, P.R, P.Q, P.S); return turned(figure({ points: { ...P, O }, draw: ['PQRSP', 'POR', 'QOS'], tris: ['POS', 'QOR'] }), 200, true); })();
const L4 = {
  id: 'iso-prove', n: 4, name: 'איך מוכיחים שטרפז הוא שווה שוקיים', theorem: 'iso-trap-by-angles', introduces: ['iso-trap-by-angles', 'iso-trap-by-diags'],
  example: {
    whyRow: 5, whyChoices: ['iso-trap-def', 'iso-trap-by-diags'],
    problem: {
      id: 'v-ex', dir: 'prove', theorem: 'iso-trap-def', fig: I4, given: 'ABCD טרפז (AB ∥ DC). האלכסונים נחתכים בנקודה O, ו־OA = OB, OD = OC.',
      facts: [TRAP('ABCD'), par('AB', 'DC'), on('O', 'AC'), on('O', 'BD'), eq('OA', 'OB'), eq('OD', 'OC')], goal: ISO('ABCD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← שלב ב: AD = BC ← טרפז שווה שוקיים (ההגדרה)',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOD', 'BOC'), rows: [
          { claim: eq('OA', 'OB'), reason: 'given' },
          { claim: eq(ang('AOD'), ang('BOC')), reason: 'vertical' },
          { claim: eq('OD', 'OC'), reason: 'given' },
          { claim: cong('AOD', 'BOC'), reason: 'sas', why: 'שתי צלעות (OA, OD) והזווית שביניהן (∢AOD) — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('ABCD'), rows: [
          { claim: eq('AD', 'BC'), reason: 'cp-sides', why: 'AD ו־BC נמצאות מול הזוויות הקדקודיות השוות: צלעות מתאימות.' },
          { claim: ISO('ABCD'), reason: 'iso-trap-def', claimChips: ICH('ABCD'),
            why: 'ABCD טרפז (נתון), והשוקיים שלו שוות: AD = BC. לפי ההגדרה — טרפז שווה שוקיים.' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'v-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD: AB ∥ DC ו־AD = BC. האם ABCD בטוח טרפז שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'זוג מקביל וזוג שווה יכולים להיות גם מקבילית! קודם צריך לדעת שזה טרפז (שהשוקיים לא מקבילות).',
      counter: { fig: PG_I, marks: [par('AB', 'DC'), eq('AD', 'BC')], note: 'AB ∥ DC ו־AD = BC, אבל זו מקבילית — לא טרפז.' } },
    { id: 'v-p2', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD טרפז (AB ∥ DC), ו־∢DAB = ∢ADC. האם הוא בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: '∢A ו־∢D לא נמצאות ליד אותו בסיס — הן ליד השוק AD. זוויות הבסיס הן ∢A ו־∢B (או ∢D ו־∢C).',
      counter: { fig: RIGHT_T, marks: [par('AB', 'DC'), eq(ang('DAB'), ang('ADC'), 90)], note: 'טרפז ישר זווית: ∢A = ∢D = 90°, אבל AD ≠ BC.' } },
    { id: 'v-p3', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD טרפז (AB ∥ DC), והאלכסונים שווים: AC = BD. האם הוא בטוח שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'טרפז שבו האלכסונים שווים זה לזה הוא טרפז שווה שוקיים (משפט הפוך).' },
  ],
  complete: [
    { id: 'v-c1', dir: 'prove', theorem: 'iso-trap-by-angles', fig: IH_FIG, given: 'ABCD טרפז (AB ∥ DC). DE ⊥ AB ו־CF ⊥ AB (E, F על AB). DE = CF ו־AE = FB.',
      facts: [TRAP('ABCD'), par('AB', 'DC'), on('E', 'AB'), on('F', 'AB'), perp('DE', 'AB'), perp('CF', 'AB'), eq('DE', 'CF'), eq('AE', 'FB')], goal: ISO('ABCD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← שלב ב: זוויות הבסיס שוות ← טרפז שווה שוקיים',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ADE', 'BCF'), rows: [
          { claim: eq(ang('DEA'), ang('CFB'), 90), reason: 'perp-def', why: 'DE ⊥ AB ו־CF ⊥ AB: הזוויות ב־E וב־F ישרות.' },
          { claim: eq('DE', 'CF'), reason: 'given' },
          { claim: eq('AE', 'FB'), reason: 'given' },
          { claim: cong('ADE', 'BCF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('ABCD'), rows: [
          { claim: eq(ang('DAE'), ang('CBF')), reason: 'cp-angles' },
          { claim: ISO('ABCD'), reason: 'iso-trap-by-angles', claimChips: ICH('ABCD'), reasonChips: ['iso-trap-by-angles', 'iso-trap-angles', 'iso-trap-def'],
            why: 'ABCD טרפז, ו־∢DAB = ∢CBA (∢DAE היא ∢DAB): זוויות הבסיס שוות — טרפז שווה שוקיים.' },
        ] },
      ] },
    { id: 'v-c2', dir: 'prove', theorem: 'iso-trap-def', fig: IM_FIG, given: 'ABCD טרפז (AB ∥ DC). E אמצע AB, ED = EC ו־∢AED = ∢BEC.',
      facts: [TRAP('ABCD'), par('AB', 'DC'), mid('E', 'AB'), eq('ED', 'EC'), eq(ang('AED'), ang('BEC'))], goal: ISO('ABCD'),
      plan: 'צ.ז.צ ← AD = BC ← טרפז שווה שוקיים',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AED', 'BEC'), rows: [
          { claim: eq('AE', 'EB'), reason: 'midpoint' },
          { claim: eq(ang('AED'), ang('BEC')), reason: 'given' },
          { claim: eq('ED', 'EC'), reason: 'given' },
          { claim: cong('AED', 'BEC'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('ABCD'), rows: [
          { claim: eq('AD', 'BC'), reason: 'cp-sides' },
          { claim: ISO('ABCD'), reason: 'iso-trap-def', claimChips: ICH('ABCD') },
        ] },
      ] },
  ],
  alone: [
    { id: 'v-a1', dir: 'prove', theorem: 'iso-trap-by-angles', fig: IA4, given: 'ABCD טרפז (AB ∥ DC). השוקיים נפגשות בהמשכן בנקודה E (D על EA, C על EB), ו־EA = EB.',
      facts: [TRAP('ABCD'), par('AB', 'DC'), on('D', 'EA'), on('C', 'EB'), eq('EA', 'EB')], goal: ISO('ABCD'),
      rows: [
        { claim: eq(ang('EAB'), ang('EBA')), reason: 'iso-base-angles', why: 'EA = EB: במשולש EAB זוויות הבסיס שוות.', ask: 'EA = EB. מה זה אומר על הזוויות של △EAB?' },
        { claim: ISO('ABCD'), reason: 'iso-trap-by-angles', claimChips: ICH('ABCD'),
          why: '∢EAB היא ∢DAB ו־∢EBA היא ∢CBA: זוויות הבסיס של הטרפז שוות — טרפז שווה שוקיים.' },
      ] },
    { id: 'v-a2', dir: 'prove', theorem: 'iso-trap-by-angles', fig: IA5, given: 'KLMN טרפז (KL ∥ NM). NP ⊥ KL ו־MR ⊥ KL (P, R על KL). NP = MR ו־KP = RL.',
      facts: [TRAP('KLMN'), par('KL', 'NM'), on('P', 'KL'), on('R', 'KL'), perp('NP', 'KL'), perp('MR', 'KL'), eq('NP', 'MR'), eq('KP', 'RL')], goal: ISO('KLMN'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('KNP', 'LMR'), rows: [
          { claim: eq(ang('NPK'), ang('MRL'), 90), reason: 'perp-def', why: 'NP ⊥ KL ו־MR ⊥ KL: הזוויות ב־P וב־R ישרות.' },
          { claim: eq('NP', 'MR'), reason: 'given' },
          { claim: eq('KP', 'RL'), reason: 'given' },
          { claim: cong('KNP', 'LMR'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('KLMN'), rows: [
          { claim: eq(ang('NKP'), ang('MLR')), reason: 'cp-angles' },
          { claim: ISO('KLMN'), reason: 'iso-trap-by-angles', claimChips: ICH('KLMN'),
            why: 'KLMN טרפז, ו־∢NKL = ∢MLK (∢NKP היא ∢NKL, ∢MLR היא ∢MLK): זוויות הבסיס שוות — טרפז שווה שוקיים.' },
        ] },
      ] },
    { id: 'v-a3', dir: 'prove', theorem: 'iso-trap-def', fig: IA6, given: 'PQRS טרפז (PQ ∥ SR). האלכסונים נחתכים בנקודה O, ו־OP = OQ, OS = OR.',
      facts: [TRAP('PQRS'), par('PQ', 'SR'), on('O', 'PR'), on('O', 'QS'), eq('OP', 'OQ'), eq('OS', 'OR')], goal: ISO('PQRS'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('POS', 'QOR'), rows: [
          { claim: eq('OP', 'OQ'), reason: 'given' },
          { claim: eq(ang('POS'), ang('QOR')), reason: 'vertical' },
          { claim: eq('OS', 'OR'), reason: 'given' },
          { claim: cong('POS', 'QOR'), reason: 'sas' },
        ] },
        { title: 'שלב ב: שווה שוקיים', goal: ISO('PQRS'), rows: [
          { claim: eq('PS', 'QR'), reason: 'cp-sides' },
          { claim: ISO('PQRS'), reason: 'iso-trap-def', claimChips: ICH('PQRS') },
        ] },
      ] },
  ],
};

/* ── "כמו במבחן" (a proof part + a calculation part) and the later-day master question ──
   Both are new questions (check 3 U2: not a lesson item again). Exam: the heights from the short base → AE = FB, then
   a length. Master: the legs meet at E → ED = EC (the small base's angles), then △EDB ≅ △ECA. */
/** The exam drawing: AB = ab on the bottom, the heights DE and CF of length h, EF = ef (lengths true: 1 unit = 1). */
const exFig = (ab, ef, h) => {
  const e = (ab - ef) / 2;
  return figure({ points: { A: [0, 0], E: [e, 0], F: [e + ef, 0], B: [ab, 0], C: [e + ef, h], D: [e, h] },
    draw: ['AEFB', 'BC', 'CD', 'DA', 'DE', 'CF'], tris: ['ADE', 'BCF'] });
};
/** Part ב with these numbers: AB = ab, EF = ef → AE = (ab − ef) / 2. */
const exCalc = (ab, ef) => {
  const two = ab - ef, ae = two / 2;
  return {
    given: `AB = ${ab} ו־EF = ${ef}.`, facts: [val(seg('AB'), ab), val(seg('EF'), ef)], answer: ae,
    wrong: { [two]: `זה AE ו־FB ביחד. הם שווים, ולכן כל אחד מהם חצי: ${two} : 2.`, [ab / 2]: `זה חצי מ־AB. קודם מורידים את EF: ${ab} − ${ef}.` },
    steps: [
      { text: 'מסעיף א: AE = FB', claim: eq('AE', 'FB'), reason: 'cp-sides' },
      { text: `AE + FB = AB − EF = ${ab} − ${ef} = ${two}` },
      { text: `AE ו־FB שוות, ולכן כל אחת מהן חצי: AE = ${ae}`, claim: val(seg('AE'), ae) },
    ],
  };
};
const EXAM = {
  id: 'exam', dir: 'use', theorem: 'iso-trap-angles',
  fig: exFig(20, 12, 5),
  variants: [{ fig: exFig(22, 10, 5.4), parts: { ב: exCalc(22, 10) } }, { fig: exFig(21, 11, 6), parts: { ב: exCalc(21, 11) } }],
  given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). DE ⊥ AB ו־CF ⊥ AB (E, F על AB).',
  facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC'), on('E', 'AB'), on('F', 'AB'), perp('DE', 'AB'), perp('CF', 'AB')],
  plan: 'סעיף א: זווית ישרה + זוויות הבסיס ← הזווית השלישית ← ז.צ.ז ← AE = FB · סעיף ב: AB פחות EF, לחלק לשניים',
  parts: [
    { label: 'א', dir: 'use', goal: eq('AE', 'FB'), rows: [
      { claim: eq(ang('DEA'), ang('CFB'), 90), reason: 'perp-def', why: 'DE ⊥ AB ו־CF ⊥ AB: הזוויות ב־E וב־F ישרות.' },
      { claim: eq(ang('DAE'), ang('CBF')), reason: 'iso-trap-angles', why: 'ABCD טרפז שווה שוקיים: זוויות הבסיס ליד AB שוות (∢DAE היא ∢DAB, ו־∢CBF היא ∢CBA).' },
      { claim: eq(ang('ADE'), ang('BCF')), reason: 'angle-sum', why: 'בשני המשולשים יש כבר שתי זוויות שוות, ולכן גם הזווית השלישית שווה (סכום הזוויות 180°).',
        ask: 'בשני המשולשים כבר יש שתי זוויות שוות. מה עם הזווית השלישית?' },
      { claim: eq('AD', 'BC'), reason: 'given', why: 'כתוב בנתון: השוקיים שוות.' },
      { claim: cong('ADE', 'BCF'), reason: 'asa', why: 'שתי זוויות (ב־A וב־D) והצלע AD שביניהן — ז.צ.ז.' },
      { claim: eq('AE', 'FB'), reason: 'cp-sides', why: 'AE ו־FB נמצאות מול הזוויות השוות ∢ADE ו־∢BCF: צלעות מתאימות.' },
    ] },
    { label: 'ב', kind: 'num', ...exCalc(20, 12),
      ask: 'חשבו את AE.', of: seg('AE'), unit: '',
      look: ['AE', 'FB', 'EF', 'AB'], lookAsk: 'מה הוכחתם בסעיף א על AE ו־FB? ואיזה חלק של AB נשאר להם אחרי EF?', tool: 'cp-sides' },
  ],
};
// the master: A [0,0], B [12,0], the short base DC at height 3.2, the legs meet at E above it (∢E = 82°, not right)
const MS = (() => { const P = itz(12, 2.8, 3.2); return { ...P, E: apexOf(P) }; })();
const MASTER = {
  id: 'master', dir: 'use', theorem: 'iso-trap-angles',
  fig: figure({ points: MS, draw: ['EDA', 'ECB', 'AB', 'DC', 'DB', 'CA'], tris: ['EDB', 'ECA'], angles: ['ADC', 'BCD', 'EDC', 'ECD', 'EAB', 'EBA'], long: ['EA', 'EB'] }),
  given: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). ממשיכים את השוקיים AD ו־BC, והן נפגשות בנקודה E (D על EA, C על EB).',
  facts: [ISO('ABCD'), par('AB', 'DC'), eq('AD', 'BC'), on('D', 'EA'), on('C', 'EB')],
  goal: cong('EDB', 'ECA'),
  plan: 'סעיף א: זוויות הבסיס ליד DC ← הצמודות להן שוות ← ED = EC · סעיף ב: EA = EB + ∢E משותפת ← צ.ז.צ',
  stages: [
    { title: 'סעיף א', goal: eq('ED', 'EC'), rows: [
      { claim: eq(ang('ADC'), ang('BCD')), reason: 'iso-trap-angles', why: 'ABCD טרפז שווה שוקיים: גם שתי הזוויות שליד הבסיס הקטן DC שוות.',
        ask: 'ליד איזה בסיס נמצאות ∢ADC ו־∢BCD? מה ידוע עליהן?' },
      { claim: eq(ang('EDC'), ang('ECD')), reason: 'adjacent', why: '∢EDC צמודה ל־∢ADC, ו־∢ECD צמודה ל־∢BCD. זוויות שצמודות לזוויות שוות — שוות.',
        ask: '∢EDC צמודה לאיזו זווית של הטרפז? ו־∢ECD?' },
      { claim: eq('ED', 'EC'), reason: 'iso-conv-angles', why: 'ב־△EDC שתי הזוויות ליד DC שוות — ולכן הצלעות שמולן שוות: ED = EC.' },
    ] },
    { title: 'סעיף ב', goal: cong('EDB', 'ECA'), rows: [
      { claim: eq(ang('EAB'), ang('EBA')), reason: 'iso-trap-angles', why: 'זוויות הבסיס ליד AB שוות (∢EAB היא ∢DAB, ו־∢EBA היא ∢CBA).' },
      { claim: eq('EA', 'EB'), reason: 'iso-conv-angles', why: 'ב־△EAB שתי הזוויות ליד AB שוות — ולכן EA = EB.' },
      { claim: eq(ang('DEB'), ang('CEA')), reason: 'common-angle' },
      { claim: cong('EDB', 'ECA'), reason: 'sas', why: 'שתי צלעות (ED, EB) והזווית שביניהן (∢E) — צ.ז.צ.' },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MT = figure({ points: itz(10, 2.6, 4), draw: ['ABCDA', 'AC', 'BD'] });
const MEMORY = [
  // מתחלפות שוות ← מקבילים
  { id: 'm-pa-1', theorem: 'par-by-alternate', kind: 'which', q: 'כתוב בנתון ∢AEF = ∢EFD. לפי מה AB ∥ CD?', fig: LINES, marks: [eq(ang('AEF'), ang('EFD'))],
    choices: ['אם זוויות מתחלפות שוות, הישרים מקבילים', 'זוויות מתחלפות בין ישרים מקבילים שוות', 'זוויות קדקודיות שוות'], answer: 0,
    why: 'מהזוויות אל המקבילים — המשפט ההפוך.' },
  { id: 'm-pa-2', theorem: 'par-by-alternate', kind: 'complete', q: 'השלימו: אם שתי זוויות ___ בין שני ישרים שוות זו לזו, אזי שני הישרים מקבילים.', choices: ['מתחלפות', 'צמודות', 'קדקודיות'], answer: 0,
    why: 'זוויות "בצורת Z". (זוויות "בצורת F" — מתאימות — זה המשפט השני.)' },
  { id: 'm-pa-3', theorem: 'par-by-alternate', kind: 'follows', q: 'AB ו־CD נחתכים על ידי EF, ו־∢BEF = ∢EFC (מתחלפות). מה נובע?', choices: ['AB ∥ CD', 'AB = CD', 'EF ⊥ AB'], answer: 0,
    why: 'זוויות מתחלפות שוות ← הישרים מקבילים.' },
  { id: 'm-pa-4', theorem: 'par-by-alternate', kind: 'enough', q: 'AB ו־CD נחתכים על ידי EF, ו־∢BEF = ∢EFD (שתיהן בין הישרים, באותו צד של EF). האם בטוח AB ∥ CD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'אלה לא זוויות מתחלפות ולא מתאימות, ולכן השוויון שלהן לא מוכיח שהישרים מקבילים.' },
  // מתאימות שוות ← מקבילים
  { id: 'm-pc-1', theorem: 'par-by-corresponding', kind: 'which', q: 'כתוב בנתון ∢GEB = ∢EFD. לפי מה AB ∥ CD?', fig: LINES, marks: [eq(ang('GEB'), ang('EFD'))],
    choices: ['אם זוויות מתאימות שוות, הישרים מקבילים', 'זוויות מתאימות בין ישרים מקבילים שוות', 'זוויות צמודות'], answer: 0,
    why: '∢GEB ו־∢EFD מתאימות ("F"), והן שוות — המשפט ההפוך.' },
  { id: 'm-pc-2', theorem: 'par-by-corresponding', kind: 'complete', q: 'השלימו: אם שתי זוויות מתאימות בין שני ישרים שוות זו לזו, אזי שני הישרים ___.', choices: ['מקבילים זה לזה', 'מאונכים זה לזה', 'שווים זה לזה'], answer: 0,
    why: 'זוויות מתאימות שוות ← מקבילים.' },
  { id: 'm-pc-3', theorem: 'par-by-corresponding', kind: 'follows', q: 'במשולש ABC: D על AB ו־E על AC, ו־∢ADE = ∢ABC. מה נובע?', choices: ['DE ∥ BC', 'DE = BC', 'AD = AE'], answer: 0,
    why: '∢ADE ו־∢ABC מתאימות (AB חותך את DE ואת BC), והן שוות ← DE ∥ BC.' },
  { id: 'm-pc-4', theorem: 'par-by-corresponding', kind: 'enough', q: 'מה צריך כדי להוכיח שני ישרים מקבילים בעזרת ישר שלישי שחותך אותם?', choices: ['זוג זוויות מתאימות (או מתחלפות) שוות', 'זוג זוויות קדקודיות שוות', 'שהחותך מאונך לאחד מהם'], answer: 0,
    why: 'זוויות קדקודיות תמיד שוות — הן לא אומרות כלום על המקבילים.' },
  // הגדרת טרפז
  { id: 'm-td-1', theorem: 'trap-def', kind: 'complete', q: 'השלימו: טרפז הוא מרובע שבו יש ___ של צלעות המקבילות זו לזו.', choices: ['זוג יחיד', 'שני זוגות', 'שלושה זוגות'], answer: 0,
    why: 'בשני זוגות מקבילים זו כבר מקבילית, לא טרפז.' },
  { id: 'm-td-2', theorem: 'trap-def', kind: 'which', q: 'ABCD טרפז (AB ∥ DC). אילו צלעות הן השוקיים?', fig: MT, choices: ['AD ו־BC', 'AB ו־DC', 'AC ו־BD'], answer: 0,
    why: 'הצלעות המקבילות (AB, DC) הן הבסיסים; האחרות הן השוקיים. AC ו־BD הם אלכסונים.' },
  { id: 'm-td-3', theorem: 'trap-def', kind: 'enough', q: 'במרובע ABCD: AB ∥ DC וגם AD ∥ BC. האם ABCD טרפז?', choices: ['כן', 'לא'], answer: 1,
    why: 'שני זוגות מקבילים — זו מקבילית. בטרפז יש זוג מקביל אחד בלבד.' },
  { id: 'm-td-4', theorem: 'trap-def', kind: 'follows', q: 'הוכחנו DC ∥ AB, והשוקיים AD ו־BC נפגשות בהמשכן ב־E. מה אפשר לכתוב?', choices: ['ABCD טרפז', 'ABCD מקבילית', 'ABCD טרפז שווה שוקיים'], answer: 0,
    why: 'זוג מקביל, והזוג השני לא מקביל (הן נפגשות) — טרפז. שווה שוקיים צריך עוד משהו.' },
  // זוויות הבסיס
  { id: 'm-ita-1', theorem: 'iso-trap-angles', kind: 'which', q: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). לפי מה ∢ADC = ∢BCD?', fig: MT, marks: [par('AB', 'DC'), eq('AD', 'BC')],
    choices: ['בטרפז שווה שוקיים זוויות הבסיס שוות', 'זוויות מתחלפות בין ישרים מקבילים', 'במשולש שווה שוקיים זוויות הבסיס שוות'], answer: 0,
    why: '∢D ו־∢C הן זוויות הבסיס ליד הבסיס DC.' },
  { id: 'm-ita-2', theorem: 'iso-trap-angles', kind: 'complete', q: 'השלימו: בטרפז שווה שוקיים ___ שוות זו לזו.', choices: ['זוויות הבסיס', 'הזוויות הנגדיות', 'כל הזוויות'], answer: 0,
    why: 'שתי הזוויות שליד אותו בסיס שוות: ∢A = ∢B ו־∢D = ∢C.' },
  { id: 'm-ita-3', theorem: 'iso-trap-angles', kind: 'follows', q: 'KLMN טרפז שווה שוקיים (KL ∥ NM, KN = LM). מה נובע?', choices: ['∢NKL = ∢MLK', '∢NKL = ∢LMN', 'KL = NM'], answer: 0,
    why: '∢K ו־∢L ליד הבסיס KL. ∢K ו־∢M הן זוויות נגדיות — לא שוות.' },
  { id: 'm-ita-4', theorem: 'iso-trap-angles', kind: 'enough', q: 'ABCD טרפז (AB ∥ DC) — לא ידוע שהוא שווה שוקיים. האם בטוח ש־∢A = ∢B?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'רק בטרפז שווה שוקיים זוויות הבסיס שוות.',
    counter: { fig: RIGHT_T, marks: [par('AB', 'DC')], note: 'טרפז שבו ∢A = 90°, אבל ∢B חדה.' } },
  // טרפז שבו זוויות הבסיס שוות
  { id: 'm-iba-1', theorem: 'iso-trap-by-angles', kind: 'which', q: 'ABCD טרפז (AB ∥ DC), והוכחנו ∢DAB = ∢CBA. לפי מה הוא שווה שוקיים?',
    choices: ['טרפז שבו זוויות הבסיס שוות הוא טרפז שווה שוקיים', 'בטרפז שווה שוקיים זוויות הבסיס שוות', 'הגדרת טרפז'], answer: 0,
    why: 'מהזוויות אל "שווה שוקיים" — המשפט ההפוך.' },
  { id: 'm-iba-2', theorem: 'iso-trap-by-angles', kind: 'complete', q: 'השלימו: ___ שבו זוויות הבסיס שוות זו לזו הוא טרפז שווה שוקיים.', choices: ['טרפז', 'מרובע', 'משולש'], answer: 0,
    why: 'קודם צריך לדעת שזה טרפז.' },
  { id: 'm-iba-3', theorem: 'iso-trap-by-angles', kind: 'follows', q: 'PQRS טרפז (PQ ∥ SR), ו־∢PSR = ∢QRS. מה נובע?', choices: ['PQRS טרפז שווה שוקיים', 'PQRS מקבילית', 'PS ∥ QR'], answer: 0,
    why: '∢S ו־∢R הן זוויות הבסיס ליד SR, והן שוות.' },
  { id: 'm-iba-4', theorem: 'iso-trap-by-angles', kind: 'enough', q: 'במרובע ABCD: ∢DAB = ∢CBA. האם ABCD בטוח טרפז שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'לא ידוע שזה טרפז (ש־AB ∥ DC). המשפט מתחיל ב"טרפז ש…".',
    counter: { fig: figure({ points: { A: [0, 0], B: [10, 0], C: [7.5, 2.5 * Math.sqrt(3)], D: [1.6, 1.6 * Math.sqrt(3)] }, draw: ['ABCDA'], tris: ['DAB', 'CBA'] }), marks: [eq(ang('DAB'), ang('CBA'))], note: '∢A = ∢B = 60°, אבל DC לא מקביל ל־AB: זה לא טרפז.' } },
  // האלכסונים
  { id: 'm-itd-1', theorem: 'iso-trap-diags', kind: 'which', q: 'ABCD טרפז שווה שוקיים (AB ∥ DC, AD = BC). לפי מה AC = BD?', fig: MT, marks: [par('AB', 'DC'), eq('AD', 'BC')],
    choices: ['בטרפז שווה שוקיים האלכסונים שווים', 'טרפז שבו האלכסונים שווים הוא שווה שוקיים', 'צלע משותפת'], answer: 0,
    why: 'הטרפז שווה השוקיים ידוע, והאלכסונים הם המסקנה — המשפט (לא ההפוך).' },
  { id: 'm-itd-2', theorem: 'iso-trap-diags', kind: 'complete', q: 'השלימו: בטרפז שווה שוקיים ___ שווים זה לזה.', choices: ['האלכסונים', 'הבסיסים', 'כל הצלעות'], answer: 0,
    why: 'בטרפז ABCD כזה AC = BD. הבסיסים AB ו־DC בדרך כלל באורכים שונים.' },
  { id: 'm-itd-3', theorem: 'iso-trap-diags', kind: 'follows', q: 'KLMN טרפז שווה שוקיים (KL ∥ NM, KN = LM). מה נובע?', choices: ['KM = LN', 'KL = NM', 'KM ⊥ LN'], answer: 0,
    why: 'KM ו־LN הם האלכסונים.' },
  { id: 'm-itd-4', theorem: 'iso-trap-diags', kind: 'enough', q: 'ABCD טרפז (AB ∥ DC) — לא שווה שוקיים. האם בטוח AC = BD?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'בטרפז רגיל האלכסונים בדרך כלל שונים.',
    counter: { fig: figure({ points: { A: [0, 0], B: [10, 0], C: [5, 4], D: [0, 4] }, draw: ['ABCDA', 'AC', 'BD'] }), marks: [par('AB', 'DC')], note: 'BD ארוך בהרבה מ־AC.' } },
  // טרפז שבו האלכסונים שווים
  { id: 'm-ibd-1', theorem: 'iso-trap-by-diags', kind: 'which', q: 'ABCD טרפז (AB ∥ DC), והוכחנו AC = BD. לפי מה הוא שווה שוקיים?',
    choices: ['טרפז שבו האלכסונים שווים הוא טרפז שווה שוקיים', 'בטרפז שווה שוקיים האלכסונים שווים', 'צ.צ.צ'], answer: 0,
    why: 'מהאלכסונים אל "שווה שוקיים" — המשפט ההפוך.' },
  { id: 'm-ibd-2', theorem: 'iso-trap-by-diags', kind: 'complete', q: 'השלימו: טרפז שבו ___ שווים זה לזה הוא טרפז שווה שוקיים.', choices: ['האלכסונים', 'הבסיסים', 'הגבהים'], answer: 0,
    why: 'בטרפז ABCD (AB ∥ DC): אם AC = BD, הוא שווה שוקיים.' },
  { id: 'm-ibd-3', theorem: 'iso-trap-by-diags', kind: 'follows', q: 'PQRS טרפז (PQ ∥ SR), ו־PR = QS. מה נובע?', choices: ['PQRS טרפז שווה שוקיים', 'PQ = SR', 'PR ⊥ QS'], answer: 0,
    why: 'PR ו־QS הם האלכסונים, והם שווים.' },
  { id: 'm-ibd-4', theorem: 'iso-trap-by-diags', kind: 'enough', q: 'במרובע ABCD האלכסונים שווים: AC = BD. האם ABCD בטוח טרפז שווה שוקיים?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'צריך לדעת קודם שזה טרפז. גם במלבן, למשל, האלכסונים שווים.' },
];

/* hint 1's question for this chapter's own reasons (problem.js only knows the shared ones) */
const ASKS = {
  'par-by-alternate': 'איזה ישר חותך את שני הקטעים? אילו זוויות "בצורת Z" כבר ידוע שהן שוות?',
  'par-by-corresponding': 'איזה ישר חותך את שני הקטעים? אילו זוויות "בצורת F" כבר ידוע שהן שוות?',
  'trap-def': 'איזה זוג של צלעות נגדיות כבר מקביל? ומה ידוע על שתי הצלעות האחרות — הן נפגשות?',
  'iso-trap-def': 'ידוע שזה טרפז. מה כבר ידוע על השוקיים?',
  'iso-trap-angles': 'הטרפז שווה שוקיים. אילו זוויות נמצאות ליד אותו בסיס?',
  'iso-trap-diags': 'הטרפז שווה שוקיים. מה ידוע על האלכסונים שלו?',
  'iso-trap-by-angles': 'ידוע שזה טרפז. מה כבר הוכחנו על הזוויות שליד בסיס אחד?',
  'iso-trap-by-diags': 'ידוע שזה טרפז. מה כבר הוכחנו על האלכסונים?',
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
  id: 'g9-trapezoid', grade: 9, n: 5, name: 'ישרים מקבילים וטרפז', when: 'נובמבר–דצמבר', months: [11, 12],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'alternate', 'corresponding',
    'par-by-alternate', 'par-by-corresponding', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles',
    'trap-def', 'iso-trap-def', 'iso-trap-angles', 'iso-trap-diags', 'iso-trap-by-angles', 'iso-trap-by-diags'],
  cards: ['trap', 'iso-trap', 'par-by-alternate', 'par-by-corresponding', 'alternate', 'corresponding', 'trap-def', 'iso-trap-def', 'iso-trap-angles', 'iso-trap-diags', 'iso-trap-by-angles', 'iso-trap-by-diags'],
  theorems: CARDS,
  lessons: [L1, L2, L3, L4],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
