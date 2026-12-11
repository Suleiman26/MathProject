/* Grade 8 · chapter 1: מה זו הוכחה (ינואר, פריסת משרד החינוך תשפ"ז). An introduction: no theorems of its own, no
   congruence, no exam. Data only (the model in ../../model/ reads it); content/content.test.mjs checks every given and
   every line on its drawing's coordinates, every reason, the chips and the memory questions.
   Lessons: 1 נתון וצ״ל (a question-only lesson: explanation + questions) · 2 טענה ונימוק (the line: claim + reason;
   tiny proofs) · 3 נימוקים שכבר מכירים (short proofs whose lines use exactly: אמצע קטע, חוצה זווית, תיכון, גובה,
   זוויות קדקודיות, צלע משותפת).
   Proof form here: in דוגמה and משלימים a proof is two lines — the given copied as a line (נימוק: נתון), then what
   follows from it (נימוק: the definition); in לבד the student writes the line that follows (one line).
   The shared cards (model/reasons.js) are introduced here, so their memory questions live here (≥ 4 each).
   No exam (`exam: null`): the course shows "הושלם" when the three lessons are done (Course.jsx). */
import { figure } from '../../model/figure.js';
import { eq, ang, mid, bis, median, alt, on } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const DEG = Math.PI / 180;
const pol = (r, deg, o = [0, 0]) => [o[0] + r * Math.cos(deg * DEG), o[1] + r * Math.sin(deg * DEG)];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
/** Triangle `names[0..2]` with the point names[3] on the side opposite names[0], and the segment from names[0] to it.
    where: 'bis' (the bisector's foot) · 'mid' (the midpoint) · 'alt' (the foot of the altitude). */
function cevian(A, B, C, where, names = 'ABCD') {
  const [a, b, c, d] = [...names];
  let Dp;
  if (where === 'mid') Dp = lerp(B, C, 0.5);
  else if (where === 'bis') Dp = lerp(B, C, len(A, B) / (len(A, B) + len(A, C)));
  else { const u = [C[0] - B[0], C[1] - B[1]], t = ((A[0] - B[0]) * u[0] + (A[1] - B[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); Dp = lerp(B, C, t); }
  return figure({ points: { [a]: A, [b]: B, [c]: C, [d]: Dp }, draw: [a + b, a + c, b + d + c, a + d], tris: [a + b + d, a + c + d] });
}
/** Two segments that cross at O: AOB and COD (O lies inside both). */
const cross = (pts, names = 'ABCDO') => { const [a, b, c, d, o] = [...names]; return figure({ points: pts, draw: [a + o + b, c + o + d] }); };

// the drawings (each honest: what is equal is equal; nothing else looks equal; no near-right angles)
const BIS1 = cevian([3, 6.5], [0, 0], [10, 0], 'bis');                         // AD bisects ∢BAC (BD ≠ DC)
const BIS2 = cevian([6.5, 6.5], [0, 0], [10, 0], 'bis', 'PQRS');                   // PS bisects ∢QPR
const BIS3 = cevian([3.5, 6.5], [0, 0], [9.5, 0], 'bis');                        // another bisector, for Q1
const BIS4 = cevian([8, 4.5], [0, 0], [10.5, 0], 'bis', 'BCAE');             // BE bisects ∢ABC (B at the top)
const MED1 = cevian([1, 5.5], [0, 0], [10, 0], 'mid');                         // AD a median (not a bisector)
const MED2 = cevian([8.5, 6], [0, 0], [10, 0], 'mid', 'CABM');                 // CM a median to AB
const MED3 = cevian([1.5, 6], [0, 0], [11, 0], 'mid', 'BCAE');                 // BE a median to AC
const ALT1 = cevian([3, 6], [0, 0], [10, 0], 'alt');                           // AD an altitude (D not the midpoint)
const ALT2 = cevian([7, 5.5], [0, 0], [10, 0], 'alt', 'ABCH');                 // AH an altitude
const ALT3 = cevian([2.5, 6], [0, 0], [10, 0], 'alt', 'KLMN');                 // KN an altitude
const ISO = cevian([4, 6], [0, 0], [8, 0], 'mid');                             // AB = AC, AD bisects ∢A (and BD = DC)
const MKL = cevian([3.5, 6], [0, 0], [9, 0], 'mid', 'PKLM');                     // M the midpoint of KL, the segment PM
const SEG = figure({ points: { A: [0, 0], O: [5, 1.5], B: [10, 3] }, draw: ['AOB'] });   // O the midpoint of AB
const XO = cross({ A: [0, 4], B: [10, 0], O: [5, 2], C: [2.5, -1], D: [9, 6.8] });       // O the midpoint of AB only
// question 6: CO = OD is drawn (and true on the drawing) but NOT given — only AO = OB is
const XO6 = cross({ A: [0, 4], B: [10, 0], O: [5, 2], C: [2.8, -1.4], D: [7.2, 5.4] });
const XE = cross({ C: [0, 3.5], D: [10, 0], E: [5, 1.75], F: [3, 6], G: [6.2, -0.8] }, 'CDFGE');   // E the midpoint of CD only
const XV = figure({ points: { E: [0, 0], A: pol(5, 160), B: pol(5.5, -20), C: pol(4.5, 220), D: pol(5, 40) }, draw: ['AEB', 'CED'], angles: ['AEC', 'CEB', 'BED', 'DEA'] });
const XV2 = figure({ points: { O: [0, 0], A: pol(5, 150), B: pol(5, -30), C: pol(4.5, 205), D: pol(5, 25) }, draw: ['AOB', 'COD'], angles: ['AOC', 'BOD'] });
const SHARE = figure({ points: { A: [0, 0], C: [10, 0], B: [4.5, 4], D: [6.5, -3.5] }, draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });

/* ── lesson 1: נתון וצ״ל (question-only) ─────────────────────────────── */
const L1 = {
  id: 'given-goal', n: 1, kind: 'pick', name: 'נתון וצ״ל: מה יודעים ומה צריך להראות', theorem: null, introduces: [],
  intro: [
    { title: 'מה זו הוכחה?', text: 'בהוכחה מראים שמשהו **בטוח** נכון — לא כי "רואים בציור", אלא בעזרת מה שכבר יודעים.\nכל שאלת הוכחה בנויה משני חלקים: **נתון** ו**צריך להוכיח** (בקיצור: **צ״ל**).' },
    { title: 'נתון וצ״ל', text: '**נתון** — מה שכתוב בשאלה. מותר להשתמש בו בלי להוכיח. מחפשים מילים כמו "נתון", "ידוע ש", "כך ש".\n**צ״ל** — מה שצריך להראות. הוא בא אחרי "הוכיחו" או "הראו ש". אותו עוד לא יודעים!' },
    { title: 'את הנתון מסמנים בציור', text: 'קטעים שווים — בקווים קטנים. זוויות שוות — בקשתות. זווית ישרה — בריבוע קטן.\nכאן נתון ש־O אמצע AB, לכן AO ו־OB מסומנים בקו קטן. את הצ״ל **לא** מסמנים: עוד לא הוכחנו אותו.', fig: XO, marks: [mid('O', 'AB')] },
  ],
  pick: [
    { id: 'gg-p1', kind: 'given', title: 'מה נתון?', q: 'השאלה: "הקטעים AB ו־CD נחתכים בנקודה O, כך ש־AO = OB. הוכיחו: ∢AOC = ∢BOD." מה **נתון** כאן?', fig: XO,
      choices: ['∢AOC = ∢BOD', 'AO = OB', 'CO = OD'], answer: 1, marksAfter: [eq('AO', 'OB')],
      wrongText: { 0: 'את זה עוד לא יודעים — זה בא אחרי "הוכיחו": זה מה שצריך להוכיח.', 2: 'זה לא כתוב בשאלה. מה כתוב לפני "הוכיחו"?' },
      why: 'זה כתוב אחרי "כך ש" — ולכן מסמנים אותו בציור. ∢AOC = ∢BOD בא אחרי "הוכיחו": זה הצ״ל.' },
    { id: 'gg-p2', wrongText: { 1: "AO = OB כתוב **לפני** \"הוכיחו\" — זה נתון. מה בא אחרי \"הוכיחו\"?", 2: "זה לא כתוב בשאלה בכלל. מה בא אחרי \"הוכיחו\"?" }, kind: 'goal', title: 'מה צריך להוכיח?', q: 'ובאותה שאלה — מה **צריך להוכיח**?', fig: XO, marks: [eq('AO', 'OB')],
      choices: ['∢AOC = ∢BOD', 'AO = OB', 'O אמצע CD'], answer: 0,
      why: 'מה שבא אחרי "הוכיחו" הוא הצ״ל. אותו עוד לא יודעים — ולכן לא מסמנים אותו בציור.' },
    { id: 'gg-p3', wrongText: { 0: "קווים קטנים על שני קטעים מסמנים אמצע קטע. חוצה **זווית** מחלק את הזווית — איך מסמנים זוויות שוות?", 2: "ריבוע קטן מסמנים לזווית ישרה (גובה). חוצה זווית מחלק את ∢BAC לשתי זוויות שוות." }, kind: 'mark', title: 'מסמנים את הנתון', q: 'נתון: AD חוצה את ∢BAC. מה מסמנים בציור?', fig: BIS1,
      choices: ['BD = DC — קווים קטנים', '∢BAD = ∢CAD — שתי קשתות', '∢ADB = 90° — ריבוע קטן'], answer: 1, marksAfter: [bis('AD', 'BAC')],
      why: 'חוצה זווית מחלק את הזווית לשתי זוויות שוות — מסמנים קשת בכל אחת מהן.' },
    { id: 'gg-p4', wrongText: { 0: "שתי קשתות מסמנים לחוצה זווית. גובה פוגש את הצלע בזווית ישרה — איך מסמנים זווית ישרה?", 1: "קווים קטנים מסמנים אמצע קטע או תיכון. גובה פוגש את הצלע בזווית ישרה — איך מסמנים אותה?" }, kind: 'mark', title: 'מסמנים את הנתון', q: 'נתון: AD גובה לצלע BC. מה מסמנים בציור?', fig: ALT1,
      choices: ['∢BAD = ∢CAD — שתי קשתות', 'BD = DC — קווים קטנים', '∢ADB = 90° — ריבוע קטן'], answer: 2, marksAfter: [alt('AD', 'ABC')],
      why: 'גובה פוגש את הצלע בזווית ישרה — מסמנים ריבוע קטן ב־D.' },
    { id: 'gg-p5', kind: 'given', title: 'שני דברים נתונים', q: 'השאלה: "במשולש ABC, AB = AC ו־AD חוצה את ∢BAC. הוכיחו: BD = DC." מה נתון?', fig: ISO,
      choices: ['רק BD = DC', 'AB = AC, וגם AD חוצה את ∢BAC', 'רק AB = AC'], answer: 1, marksAfter: [eq('AB', 'AC'), bis('AD', 'BAC')],
      wrongText: { 0: 'BD = DC בא אחרי "הוכיחו" — זה מה שצריך להוכיח, לא נתון.', 2: 'יש עוד משהו לפני "הוכיחו". קראו שוב את השאלה.' },
      why: 'שני דברים כתובים לפני "הוכיחו", ושניהם מסומנים. BD = DC הוא הצ״ל — אותו לא מסמנים.' },
    { id: 'gg-p6', wrongText: { 0: "ציור יכול להטעות: \"רואים בציור\" הוא לא נימוק. בהוכחה משתמשים רק במה שכתוב בנתון ובמה שכבר הוכחנו." }, kind: 'trap', title: 'רואים בציור?', q: 'נתון: O אמצע AB. בציור הזה גם CO ו־OD נראים באותו אורך, אבל זה לא כתוב בנתון. מותר לכתוב CO = OD?', fig: XO6, marks: [mid('O', 'AB')],
      choices: ['כן — רואים את זה בציור', 'לא — מה שלא כתוב בנתון צריך להוכיח'], answer: 1,
      why: 'ציור יכול להטעות. בהוכחה משתמשים רק במה שכתוב בנתון ובמה שכבר הוכחנו.' },
  ],
};

/* ── lesson 2: טענה ונימוק ───────────────────────────────────────────── */
const PLAN2 = 'מעתיקים מהנתון ← מה שנובע ממנו (הגדרה)';
const L2 = {
  id: 'line', n: 2, name: 'טענה ונימוק: שורה אחת בהוכחה', theorem: null, introduces: ['midpoint', 'bisector'],
  intro: [
    { title: 'שורה בהוכחה = טענה + נימוק', text: 'הוכחה כותבים בטבלה. בכל שורה יש **טענה** — משהו שנכון, ולידה **נימוק** — למה מותר לכתוב אותה.\nלמשל: AO = OB, והנימוק: אמצע קטע (כי נתון ש־O אמצע AB).', fig: SEG, marks: [mid('O', 'AB')] },
    { title: 'מה יכול להיות נימוק?', text: '**נתון** — הטענה כתובה בשאלה.\n**הגדרה** — מה שהמילה אומרת. למשל "אמצע קטע": שני חלקים שווים.\n**משפט** שכבר למדנו — למשל "זוויות קדקודיות שוות".\n"רואים בציור" או "נראה שווה" — **לא** נימוק.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['midpoint', 'given'],
    problem: {
      id: 'l-ex', fig: SEG, given: 'O אמצע AB.', facts: [mid('O', 'AB')], goal: eq('AO', 'OB'), plan: PLAN2,
      rows: [
        { claim: mid('O', 'AB'), reason: 'given', why: 'שורה ראשונה: מעתיקים מהנתון את מה שצריך. הנימוק: נתון.' },
        { claim: eq('AO', 'OB'), reason: 'midpoint', claimChips: [eq('AO', 'OB'), eq('AO', 'AB')], why: 'בנתון כתוב "אמצע", לא "AO = OB". השוויון בא מההגדרה: אמצע קטע מחלק אותו לשני קטעים שווים.' },
      ],
    },
  },
  pick: [
    { id: 'l-p1', wrongText: { 0: "\"רואים בציור\" הוא לא נימוק — ציור יכול להטעות. איזה נימוק אומר למה AO = OB?", 2: "הסדר הפוך: קודם הטענה, ולידה הנימוק." }, kind: 'line', q: 'איזו שורה כתובה נכון?', choices: ['AO = OB · רואים בציור', 'AO = OB · אמצע קטע', 'אמצע קטע · AO = OB'], answer: 1,
      why: 'קודם הטענה, ולידה הנימוק. "רואים בציור" הוא לא נימוק.' },
    { id: 'l-p2', wrongText: { 0: "בנתון כתוב \"AD חוצה את ∢BAC\", ולא \"∢BAD = ∢CAD\". השוויון בא מהגדרה — איזו?", 2: "זוויות קדקודיות יש כששני קטעים נחתכים — כאן אין כאלה. מה אומרת המילה \"חוצה\"?" }, kind: 'line', q: 'נתון: AD חוצה את ∢BAC. מישהו כתב: "∢BAD = ∢CAD · נתון". מה הנימוק הנכון לשורה הזו?', fig: BIS1, marks: [bis('AD', 'BAC')],
      choices: ['נתון — זה בסדר', 'חוצה זווית', 'זוויות קדקודיות'], answer: 1,
      why: 'בנתון כתוב ש־AD חוצה את הזווית. השוויון ∢BAD = ∢CAD בא מההגדרה של חוצה זווית.' },
  ],
  complete: [
    { id: 'l-c1', fig: BIS3, given: 'AD חוצה את ∢BAC.', facts: [bis('AD', 'BAC')], goal: eq(ang('BAD'), ang('CAD')), plan: PLAN2,
      rows: [
        { claim: bis('AD', 'BAC'), reason: 'given', reasonChips: ['given', 'bisector', 'midpoint'] },
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector', reasonChips: ['bisector', 'given', 'vertical'] },
      ] },
    { id: 'l-c2', fig: MKL, given: 'M אמצע KL.', facts: [mid('M', 'KL')], goal: eq('KM', 'ML'), plan: PLAN2,
      rows: [
        { claim: mid('M', 'KL'), reason: 'given', claimChips: [mid('M', 'KL'), eq('KM', 'ML'), eq('PK', 'PL')], reasonChips: ['given', 'midpoint', 'bisector'] },
        { claim: eq('KM', 'ML'), reason: 'midpoint', claimChips: [eq('KM', 'ML'), eq('KM', 'KL'), eq(ang('PMK'), ang('PML'))], reasonChips: ['midpoint', 'given', 'bisector'] },
      ] },
  ],
  alone: [
    { id: 'l-a1', fig: BIS2, given: 'PS חוצה את ∢QPR.', facts: [bis('PS', 'QPR')], goal: eq(ang('QPS'), ang('SPR')), plan: 'מה שנובע מהנתון (הגדרה)',
      rows: [{ claim: eq(ang('QPS'), ang('SPR')), reason: 'bisector' }] },
    { id: 'l-a2', fig: XE, given: 'הקטעים CD ו־FG נחתכים בנקודה E, ו־E אמצע CD.', facts: [on('E', 'CD'), on('E', 'FG'), mid('E', 'CD')], goal: eq('CE', 'ED'), plan: 'מה שנובע מהנתון (הגדרה)',
      rows: [{ claim: eq('CE', 'ED'), reason: 'midpoint', wrong: { 'FE = EG': 'false' } }] },
    { id: 'l-a3', fig: BIS4, given: 'BE חוצה את ∢CBA.', facts: [bis('BE', 'CBA')], goal: eq(ang('CBE'), ang('EBA')), plan: 'מה שנובע מהנתון (הגדרה)',
      rows: [{ claim: eq(ang('CBE'), ang('EBA')), reason: 'bisector' }] },
  ],
};

/* ── lesson 3: נימוקים שכבר מכירים ───────────────────────────────────── */
const PLAN3 = 'מעתיקים מהנתון ← מה שנובע ממנו';
const L3 = {
  id: 'reasons', n: 3, name: 'נימוקים שכבר מכירים', theorem: null,
  introduces: ['median', 'altitude', 'vertical', 'common-side'],
  intro: [
    { title: 'שישה נימוקים שכבר מכירים', text: '**אמצע קטע** ← שני קטעים שווים.\n**חוצה זווית** ← שתי זוויות שוות.\n**תיכון** ← הצלע שמולו נחצית: שני קטעים שווים.\n**גובה** ← זווית ישרה (90°).\n**זוויות קדקודיות** ← שוות.\n**צלע משותפת** ← שווה לעצמה.' },
    { title: 'זוויות קדקודיות', text: 'כששני קטעים נחתכים, הזוויות שנמצאות זו **מול** זו נקראות קדקודיות — והן שוות.\nאת זה לא כותבים בנתון: רואים שהקטעים נחתכים, ומשתמשים במשפט.', fig: XV2, marks: [eq(ang('AOC'), ang('BOD'))] },
    { title: 'צלע משותפת', text: 'כשצלע אחת שייכת לשני משולשים, כותבים: AC = AC, והנימוק: צלע משותפת.\nזה נשמע מובן מאליו — אבל בפרק הבא (חפיפה) זה יהיה חלק חשוב בהוכחה.', fig: SHARE },
  ],
  example: {
    whyRow: 1, whyChoices: ['median', 'bisector'],
    problem: {
      id: 'r-ex', fig: MED1, given: 'AD תיכון לצלע BC.', facts: [median('AD', 'ABC')], goal: eq('BD', 'DC'), plan: PLAN3,
      rows: [
        { claim: median('AD', 'ABC'), reason: 'given', why: 'מעתיקים מהנתון.' },
        { claim: eq('BD', 'DC'), reason: 'median', why: 'תיכון מגיע לאמצע הצלע שמולו, ולכן BD = DC. (חוצה זווית היה נותן זוויות שוות, לא קטעים.)' },
      ],
    },
  },
  pick: [
    { id: 'r-p1', wrongText: { 0: "AC = AC לא כתוב בנתון. היא שווה לעצמה כי היא צלע של שני המשולשים — איזה נימוק זה?", 1: "AB ו־AD הן שתי צלעות שונות, לא צלע משותפת. איזו צלע שייכת לשני המשולשים?" }, kind: 'reason', q: 'AC היא צלע של △ABC וגם של △ADC. איזו שורה כותבים?', fig: SHARE,
      choices: ['AC = AC · נתון', 'AB = AD · צלע משותפת', 'AC = AC · צלע משותפת'], answer: 2,
      why: 'אותה צלע בשני המשולשים — שווה לעצמה. הנימוק: צלע משותפת. (זה לא כתוב בנתון, ו־AB, AD הן שתי צלעות שונות.)' },
    { id: 'r-p2', wrongText: { 1: "BD = DC נובע מתיכון או מאמצע קטע. גובה נותן **זווית ישרה** ב־D.", 2: "∢BAD = ∢CAD נובע מחוצה זווית. גובה נותן **זווית ישרה** ב־D." }, kind: 'reason', q: 'AD גובה לצלע BC. מה נובע מזה?', fig: ALT1,
      choices: ['∢ADB = ∢ADC = 90°', 'BD = DC', '∢BAD = ∢CAD'], answer: 0, marksAfter: [alt('AD', 'ABC')],
      why: 'גובה מאונך לצלע: שתי הזוויות ב־D ישרות. גובה לא חייב להגיע לאמצע הצלע.' },
    { id: 'r-p3', wrongText: { 0: "תיכון חוצה את **הצלע** שמולו (BD = DC), לא את הזווית. בשביל ∢BAD = ∢CAD צריך חוצה זווית." }, kind: 'reason', q: 'AD תיכון לצלע BC. האם מזה נובע ש־∢BAD = ∢CAD?', fig: MED1, marks: [median('AD', 'ABC')],
      choices: ['כן', 'לא — תיכון חוצה את הצלע, לא את הזווית'], answer: 1,
      why: 'תיכון נותן BD = DC. בציור רואים: ∢BAD ו־∢CAD שונות.' },
  ],
  complete: [
    { id: 'r-c1', fig: ALT2, given: 'AH גובה לצלע BC.', facts: [alt('AH', 'ABC')], goal: eq(ang('AHB'), ang('AHC'), 90), plan: PLAN3,
      rows: [
        { claim: alt('AH', 'ABC'), reason: 'given', reasonChips: ['given', 'altitude', 'median'] },
        { claim: eq(ang('AHB'), ang('AHC'), 90), reason: 'altitude', reasonChips: ['altitude', 'median', 'bisector'] },
      ] },
    { id: 'r-c2', fig: MED2, given: 'CM תיכון לצלע AB.', facts: [median('CM', 'CAB')], goal: eq('AM', 'MB'), plan: PLAN3,
      rows: [
        { claim: median('CM', 'CAB'), reason: 'given', claimChips: [median('CM', 'CAB'), bis('CM', 'ACB'), alt('CM', 'CAB')], reasonChips: ['given', 'median', 'altitude'] },
        { claim: eq('AM', 'MB'), reason: 'median', claimChips: [eq(ang('ACM'), ang('BCM')), eq('AM', 'MB'), eq(ang('CMA'), ang('CMB'))], reasonChips: ['median', 'bisector', 'given'] },
      ] },
  ],
  alone: [
    { id: 'r-a1', fig: XV, given: 'הקטעים AB ו־CD נחתכים בנקודה E.', facts: [on('E', 'AB'), on('E', 'CD')], goal: eq(ang('AEC'), ang('BED')), plan: 'מה רואים בציור (משפט)',
      rows: [{ claim: eq(ang('AEC'), ang('BED')), reason: 'vertical', ask: 'אילו זוויות נמצאות זו מול זו, כשהקטעים נחתכים ב־E?' }] },
    { id: 'r-a2', fig: ALT3, given: 'KN גובה לצלע LM.', facts: [alt('KN', 'KLM')], goal: eq(ang('KNL'), ang('KNM'), 90), plan: 'מה שנובע מהנתון (הגדרה)',
      rows: [{ claim: eq(ang('KNL'), ang('KNM'), 90), reason: 'altitude' }] },
    { id: 'r-a3', fig: MED3, given: 'BE תיכון לצלע AC.', facts: [median('BE', 'BCA')], goal: eq('CE', 'EA'), plan: 'מה שנובע מהנתון (הגדרה)',
      rows: [{ claim: eq('CE', 'EA'), reason: 'median' }] },
  ],
};

/* ── memory questions: the shared cards this chapter introduces (≥ 4 each: which · complete · follows · enough) ── */
const MEMORY = [
  // אמצע קטע
  { id: 'm-mid-1', theorem: 'midpoint', kind: 'which', q: 'נתון: O אמצע AB. מה הנימוק לשורה AO = OB?', fig: SEG, marks: [mid('O', 'AB')], choices: ['נתון', 'אמצע קטע', 'רואים בציור'], answer: 1, why: 'בנתון כתוב "אמצע". השוויון בא מההגדרה של אמצע קטע.' },
  { id: 'm-mid-2', theorem: 'midpoint', kind: 'complete', q: 'השלימו: אמצע קטע הוא נקודה על הקטע ___.', choices: ['המחלקת אותו לשני קטעים שווים', 'שנמצאת באחד הקצוות שלו', 'שממנה יוצא קטע מאונך'], answer: 0, why: 'אמצע = שני חלקים שווים.' },
  { id: 'm-mid-3', theorem: 'midpoint', kind: 'follows', q: 'E אמצע CD. מה אפשר לכתוב?', fig: XE, marks: [mid('E', 'CD')], choices: ['FE = EG', 'CE = ED', 'CE = CD'], answer: 1, why: 'E מחלק את CD לשני קטעים שווים. על FG לא נתון כלום.' },
  { id: 'm-mid-4', theorem: 'midpoint', kind: 'enough', q: 'D נקודה על BC (לא כתוב שהיא אמצע). האם בטוח BD = DC?', fig: ALT1, choices: ['כן', 'לא בהכרח'], answer: 1, why: 'נקודה על קטע לא חייבת להיות באמצע. בציור: BD ו־DC שונים.' },
  // חוצה זווית
  { id: 'm-bis-1', theorem: 'bisector', kind: 'which', q: 'נתון: AD חוצה את ∢BAC. מה הנימוק לשורה ∢BAD = ∢CAD?', fig: BIS3, marks: [bis('AD', 'BAC')], choices: ['תיכון', 'נתון', 'חוצה זווית'], answer: 2, why: 'השוויון בא מההגדרה של חוצה זווית.' },
  { id: 'm-bis-2', theorem: 'bisector', kind: 'complete', q: 'השלימו: חוצה זווית הוא קרן העוברת בקודקוד הזווית ___.', choices: ['ומאונכת לצלע שמולה', 'ומחלקת אותה לשתי זוויות השוות זו לזו', 'ומגיעה לאמצע הצלע שמולה'], answer: 1, why: 'חוצה זווית = שתי זוויות שוות.' },
  { id: 'm-bis-3', theorem: 'bisector', kind: 'follows', q: 'BE חוצה את ∢CBA. מה אפשר לכתוב?', fig: BIS4, marks: [bis('BE', 'CBA')], choices: ['∢CBE = ∢EBA', 'CE = EA', '∢BEC = 90°'], answer: 0, why: 'חוצה זווית מחלק את הזווית ב־B לשתי זוויות שוות.' },
  { id: 'm-bis-4', theorem: 'bisector', kind: 'enough', q: 'AD חוצה את ∢BAC במשולש ABC. האם בטוח BD = DC?', fig: BIS1, marks: [bis('AD', 'BAC')], choices: ['כן', 'לא בהכרח'], answer: 1, why: 'חוצה זווית חוצה את הזווית, לא את הצלע. בציור: BD ו־DC שונים.' },
  // תיכון
  { id: 'm-med-1', theorem: 'median', kind: 'which', q: 'נתון: AD תיכון לצלע BC. מה הנימוק לשורה BD = DC?', fig: MED1, marks: [median('AD', 'ABC')], choices: ['תיכון', 'חוצה זווית', 'גובה'], answer: 0, why: 'תיכון מגיע לאמצע הצלע שמולו.' },
  { id: 'm-med-2', theorem: 'median', kind: 'complete', q: 'השלימו: תיכון במשולש הוא קטע ___.', choices: ['היוצא מקודקוד ומאונך לצלע שמולו', 'שחוצה את זווית הקודקוד', 'המחבר קודקוד לאמצע הצלע שמולו'], answer: 2, why: 'תיכון = מקודקוד לאמצע הצלע שמולו.' },
  { id: 'm-med-3', theorem: 'median', kind: 'follows', q: 'CM תיכון לצלע AB. מה אפשר לכתוב?', fig: MED2, marks: [median('CM', 'CAB')], choices: ['∢ACM = ∢BCM', 'AM = MB', '∢CMA = 90°'], answer: 1, why: 'M אמצע AB, ולכן AM = MB.' },
  { id: 'm-med-4', theorem: 'median', kind: 'enough', q: 'AD תיכון במשולש ABC. האם בטוח ∢BAD = ∢CAD?', fig: MED1, marks: [median('AD', 'ABC')], choices: ['לא בהכרח', 'כן'], answer: 0, why: 'תיכון חוצה את הצלע, לא את הזווית. בציור: הזוויות שונות.' },
  // גובה
  { id: 'm-alt-1', theorem: 'altitude', kind: 'which', q: 'נתון: AD גובה לצלע BC. מה הנימוק לשורה ∢ADB = ∢ADC = 90°?', fig: ALT1, marks: [alt('AD', 'ABC')], choices: ['זוויות קדקודיות', 'גובה', 'תיכון'], answer: 1, why: 'גובה מאונך לצלע שמולו.' },
  { id: 'm-alt-2', theorem: 'altitude', kind: 'complete', q: 'השלימו: גובה במשולש הוא קטע היוצא מקודקוד ___.', choices: ['ומאונך לצלע שמולו (או להמשכה)', 'ומגיע לאמצע הצלע שמולו', 'ומחלק את הזווית לשתי זוויות שוות'], answer: 0, why: 'גובה = מאונך לצלע שמולו.' },
  { id: 'm-alt-3', theorem: 'altitude', kind: 'follows', q: 'KN גובה לצלע LM. מה אפשר לכתוב?', fig: ALT3, marks: [alt('KN', 'KLM')], choices: ['LN = NM', '∢LKN = ∢MKN', '∢KNL = ∢KNM = 90°'], answer: 2, why: 'גובה פוגש את הצלע בזווית ישרה.' },
  { id: 'm-alt-4', theorem: 'altitude', kind: 'enough', q: 'AD גובה במשולש ABC. האם בטוח D אמצע BC?', fig: ALT1, marks: [alt('AD', 'ABC')], choices: ['כן', 'לא בהכרח'], answer: 1, why: 'גובה נותן זווית ישרה, לא שני קטעים שווים. בציור: BD ו־DC שונים.' },
  // זוויות קדקודיות
  { id: 'm-ver-1', theorem: 'vertical', kind: 'which', q: 'AB ו־CD נחתכים ב־O. מה הנימוק לשורה ∢AOC = ∢BOD?', fig: XV2, choices: ['נתון', 'חוצה זווית', 'זוויות קדקודיות'], answer: 2, why: '∢AOC ו־∢BOD נמצאות זו מול זו: זוויות קדקודיות.' },
  { id: 'm-ver-2', theorem: 'vertical', kind: 'complete', q: 'השלימו: זוויות קדקודיות ___.', choices: ['שוות זו לזו', 'משלימות זו את זו ל־180°', 'ישרות תמיד'], answer: 0, why: 'זוויות קדקודיות שוות זו לזו.' },
  { id: 'm-ver-3', theorem: 'vertical', kind: 'follows', q: 'AB ו־CD נחתכים ב־E. איזו זווית קדקודית ל־∢AEC?', fig: XV, choices: ['∢CEB', '∢BED', '∢DEA'], answer: 1, why: 'הזווית שמול ∢AEC היא ∢BED. ∢CEB ו־∢DEA נמצאות לידה: הן צמודות לה.' },
  { id: 'm-ver-4', theorem: 'vertical', kind: 'enough', q: 'לשתי זוויות יש אותו קודקוד. האם בטוח הן קדקודיות?', choices: ['לא בהכרח', 'כן'], answer: 0, why: 'קדקודיות נוצרות כששני ישרים נחתכים, והזוויות נמצאות זו מול זו. זוויות זו ליד זו הן לא קדקודיות.' },
  // צלע משותפת
  { id: 'm-com-1', theorem: 'common-side', kind: 'which', q: 'מה הנימוק לשורה AC = AC, כש־AC צלע של △ABC וגם של △ADC?', fig: SHARE, choices: ['נתון', 'צלע משותפת', 'אמצע קטע'], answer: 1, why: 'אותה צלע בשני המשולשים — צלע משותפת.' },
  { id: 'm-com-2', theorem: 'common-side', kind: 'complete', q: 'השלימו: צלע משותפת לשני משולשים ___.', choices: ['שווה לעצמה', 'חוצה את שניהם', 'מקבילה לעצמה'], answer: 0, why: 'צלע משותפת שווה לעצמה.' },
  { id: 'm-com-3', theorem: 'common-side', kind: 'follows', q: '△ABD ו־△ACD נוגעים זה בזה לאורך AD. מה אפשר לכתוב?', fig: ISO, choices: ['AB = AC', 'AD = AD', 'BD = DC'], answer: 1, why: 'AD היא צלע בשני המשולשים. על AB, AC ו־BD, DC לא נתון כלום.' },
  { id: 'm-com-4', theorem: 'common-side', kind: 'enough', q: 'לשני משולשים יש צלעות באותו אורך, אבל המשולשים רחוקים זה מזה. אפשר לכתוב "צלע משותפת"?', choices: ['כן', 'לא — צלע משותפת היא אותה צלע בשני המשולשים'], answer: 1, why: 'צלע משותפת = צלע אחת ששייכת לשני המשולשים.' },
];

export default {
  id: 'g8-intro', grade: 8, n: 1, name: 'מה זו הוכחה', when: 'ינואר', months: [1],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'vertical'],
  cards: ['midpoint', 'bisector', 'median', 'altitude', 'vertical', 'common-side'],
  theorems: [],
  lessons: [L1, L2, L3],
  exam: null, master: null, memory: MEMORY,
};
