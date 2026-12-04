/* Grade 8 · chapter 3: זווית חיצונית למשולש (מרץ, פריסת משרד החינוך תשפ"ז). Data only; content/content.test.mjs
   proves every given and every line on its drawing, and checks every calculation against the drawing.
   Lessons: 1 המשפט (a question-only lesson: what an exterior angle is, why the theorem is true, first calculations) ·
   2 בהוכחה ובחישוב (proof lines that use it + calculation questions), then "כמו במבחן" (a proof part and a
   calculation part) and the later-day master question (a proof part, then a congruence that needs it).
   Cards (this chapter owns these shared reason ids; checking rules in model/rules/exterior.js):
     adjacent   A2 [ת] "סכום זוויות צמודות הוא 180°."                      — grade 7, the group "זוויות"
     angle-sum  C4 [ת] "סכום זוויות במשולש הוא 180°."                       — grade 7, the group "זוויות"
     exterior   C5 [ת] "זווית חיצונית למשולש שווה לסכום הזוויות הפנימיות שאינן צמודות לה." — the theorem
   The definition of an exterior angle ([ח8] p.26: "זווית חיצונית למצולע קמור היא זווית הצמודה לזווית פנימית") is
   taught in lesson 1's explanation, not as a reason (no line in a proof says "is an exterior angle").
   A proof line cannot hold a sum ("∢ACD = ∢A + ∢B"): the engine's claims have no sum. So in a proof the theorem is used
   to show that two exterior angles are equal (their remote angles equal in pairs), and in a calculation the sum is
   written in the solution steps (text) and checked through the numbers. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, cong, bis, on, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const DEG = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
/** △ABC with B = [0,0], C = [L,0], ∢B = b°, ∢C = c°: the apex A. */
const apex = (b, c, L = 7) => { const ab = (L * Math.sin(c * DEG)) / Math.sin((b + c) * DEG); return [ab * Math.cos(b * DEG), ab * Math.sin(b * DEG)]; };
/** The point past Q on the line PQ, d further (away from P). */
const past = (P, Q, d) => { const l = len(P, Q); return [Q[0] + ((Q[0] - P[0]) * d) / l, Q[1] + ((Q[1] - P[1]) * d) / l]; };
/** The ray from V, turned `deg`° from V→from toward the side of `toward`, meets the line PQ there. */
function rayHit(V, from, toward, deg, P, Q) {
  const u = [from[0] - V[0], from[1] - V[1]], w = [toward[0] - V[0], toward[1] - V[1]];
  const a = Math.atan2(u[1], u[0]) + Math.sign(u[0] * w[1] - u[1] * w[0]) * deg * DEG;
  const d = [Math.cos(a), Math.sin(a)], s = [Q[0] - P[0], Q[1] - P[1]], den = d[0] * s[1] - d[1] * s[0];
  const t = ((P[0] - V[0]) * s[1] - (P[1] - V[1]) * s[0]) / den;
  return [V[0] + d[0] * t, V[1] + d[1] * t];
}
/** Where the lines ab and cd meet. */
const meet = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; return lerp(a, b, t); };
const nm = (names) => [...names];

/** △ABC (∢B = b°, ∢C = c°) with BC continued past C to D: the exterior angle ∢ACD. names = A B C D. */
function EXT(b, c, names = 'ABCD', { L = 7, d = 3.2 } = {}) {
  const [A, B, C, D] = nm(names), pA = apex(b, c, L), pC = [L, 0];
  return figure({ points: { [A]: pA, [B]: [0, 0], [C]: pC, [D]: past([0, 0], pC, d) }, draw: [B + C + D, A + B, A + C], tris: [A + B + C], angles: [A + C + D] });
}
/** △ABC with BC continued both ways: E past B, D past C (two exterior angles). names = A B C D E. */
function EXT2(b, c, names = 'ABCDE', { L = 7, d = 3 } = {}) {
  const [A, B, C, D, E] = nm(names), pA = apex(b, c, L), pC = [L, 0];
  return figure({ points: { [A]: pA, [B]: [0, 0], [C]: pC, [D]: past([0, 0], pC, d), [E]: past(pC, [0, 0], d) }, draw: [E + B + C + D, A + B, A + C], tris: [A + B + C], angles: [A + B + E, A + C + D] });
}
/** The crossing segments: △ABC (∢B = b°, ∢C = c°), D on AB and E on AC with ∢ABE = ∢ACD = t°; BE and CD drawn.
    names = A B C D E. The exterior angles ∢BEC (of △ABE) and ∢BDC (of △ACD) are equal. */
function CROSS(b, c, t, names = 'ABCDE', L = 8) {
  const [A, B, C, D, E] = nm(names), pA = apex(b, c, L), pB = [0, 0], pC = [L, 0];
  const pE = rayHit(pB, pA, pC, t, pA, pC), pD = rayHit(pC, pA, pB, t, pA, pB);
  return figure({ points: { [A]: pA, [B]: pB, [C]: pC, [D]: pD, [E]: pE }, draw: [A + D + B, A + E + C, B + C, B + E, C + D], tris: [A + B + E, A + C + D], angles: [B + E + C, B + D + C] });
}

/* ── the chapter's cards ───────────────────────────────────────────────── */
const ADJ_FIG = figure({ points: { B: [0, 0], C: [5, 0], D: [10, 0], A: [5 + 4.5 * Math.cos(110 * DEG), 4.5 * Math.sin(110 * DEG)] }, draw: ['BCD', 'CA'], angles: ['ACB', 'ACD'] });
const SUM_FIG = (() => { const pA = apex(60, 70, 8); return figure({ points: { A: pA, B: [0, 0], C: [8, 0] }, draw: ['ABCA'], tris: ['ABC'] }); })();
const EXT_FIG = EXT(70, 60);                                     // ∢A = 50°, ∢B = 70°, ∢ACB = 60°, ∢ACD = 120°
export const CARDS = [
  {
    id: 'adjacent', short: 'זוויות צמודות', name: 'משפט · מכיתה ז׳', group: 'angles', src: 'A2',
    plain: 'שתי זוויות זו ליד זו, והשוקיים האחרות שלהן על ישר אחד: יחד הן 180°. יודעים אחת? השנייה היא 180° פחות.',
    if: 'סכום זוויות צמודות', then: 'הוא 180°.',
    when: 'יש ישר, ומנקודה עליו יוצא עוד קטע: שתי הזוויות משני צדי הקטע צמודות. כאן ∢ACB = 70°, ולכן ∢ACD = 110°.',
    fig: ADJ_FIG, marks: [val(ang('ACB'), 70, '°'), val(ang('ACD'), 110, '°')], example: { claim: val(ang('ACD'), 110, '°'), reason: 'adjacent' },
  },
  {
    id: 'angle-sum', short: 'סכום זוויות במשולש', name: 'משפט · מכיתה ז׳', group: 'angles', src: 'C4',
    plain: 'שלוש הזוויות של משולש יחד: 180°. יודעים שתיים? השלישית היא 180° פחות שתיהן.',
    if: 'סכום זוויות במשולש', then: 'הוא 180°.',
    when: 'יודעים שתי זוויות במשולש וצריך את השלישית. כאן ∢A = 50° ו־∢B = 60°, ולכן ∢C = 70°.',
    fig: SUM_FIG, marks: [val(ang('A'), 50, '°'), val(ang('B'), 60, '°'), val(ang('C'), 70, '°')], example: { claim: val(ang('C'), 70, '°'), reason: 'angle-sum' },
  },
  {
    id: 'exterior', short: 'זווית חיצונית למשולש', name: 'משפט', group: 'theorem', src: 'C5',
    plain: 'זווית חיצונית (מחוץ למשולש, צמודה לאחת הזוויות שלו) שווה לסכום שתי הזוויות של המשולש שלא נוגעות בה.',
    if: 'זווית חיצונית למשולש', then: 'שווה לסכום הזוויות הפנימיות שאינן צמודות לה.',
    when: 'ממשיכים צלע של משולש ונוצרת זווית בחוץ. בחישוב: ∢ACD = ∢A + ∢B (כאן 50° + 70° = 120°). בהוכחה: שתי זוויות חיצוניות שהזוויות הרחוקות שלהן שוות בזוגות — שוות.',
    fig: EXT_FIG, marks: [val(ang('A'), 50, '°'), val(ang('B'), 70, '°'), val(ang('ACD'), 120, '°')], example: { claim: val(ang('ACD'), 120, '°'), reason: 'exterior' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: the theorem (explanation + questions) ──────────────────── */
const P1_FIG = EXT(58, 52, 'ABCD', { L: 7, d: 3 });              // a plain triangle with BC continued to D
const C1_FIG = EXT(65, 70);                                      // ∢A = 45°, ∢B = 65°
const C2_FIG = EXT(75, 55);                                      // ∢A = 50°, ∢B = 75°, ∢ACD = 125°
// △KLM: ∢L = 40°, ∢M = 35°, ∢K = 105°; ML continued past L to N (∢KLN = 140°), the drawing turned
const C3_FIG = (() => {
  const pK = apex(40, 35, 8), pL = [0, 0], pM = [8, 0];
  return turned(figure({ points: { K: pK, L: pL, M: pM, N: past(pM, pL, 3) }, draw: ['NLM', 'KL', 'KM'], tris: ['KLM'], angles: ['KLN'] }), 200);
})();
const L1 = {
  id: 'theorem', n: 1, kind: 'pick', name: 'המשפט: זווית חיצונית שווה לסכום שתי הזוויות הרחוקות', theorem: 'exterior',
  introduces: ['adjacent', 'angle-sum', 'exterior'],
  intro: [
    { title: 'מהי זווית חיצונית?', fig: EXT_FIG,
      text: 'ממשיכים את הצלע BC מעבר ל־C, עד הנקודה D. נוצרת זווית מחוץ למשולש: ∢ACD.\nזו **זווית חיצונית** למשולש — זווית ה**צמודה** לזווית פנימית שלו (כאן ל־∢ACB).\nשתי הזוויות הפנימיות האחרות, ∢A ו־∢B, **אינן צמודות** לה: הן לא נוגעות בה.' },
    { title: 'שני דברים שכבר יודעים מכיתה ז׳', fig: EXT_FIG, marks: [val(ang('A'), 50, '°'), val(ang('B'), 70, '°'), val(ang('ACB'), 60, '°')],
      text: '**סכום זוויות במשולש** הוא 180°. כאן: ∢ACB = 180° − 50° − 70° = 60°.\n**סכום זוויות צמודות** הוא 180°. ולכן: ∢ACD = 180° − 60° = 120°.\nושימו לב: 50° + 70° = 120°. בדיוק ∢ACD!' },
    { title: 'המשפט', fig: EXT_FIG, marks: [val(ang('A'), 50, '°'), val(ang('B'), 70, '°'), val(ang('ACD'), 120, '°')],
      text: '**זווית חיצונית למשולש שווה לסכום הזוויות הפנימיות שאינן צמודות לה.**\nבציור: ∢ACD = ∢A + ∢B. זה נכון בכל משולש: ∢ACB משלימה ל־180° גם את ∢A + ∢B וגם את ∢ACD.\nבהוכחה ובחישוב כותבים את הנימוק: **זווית חיצונית למשולש**.' },
  ],
  pick: [
    { id: 'e1-p1', kind: 'which', title: 'איפה הזווית החיצונית?', q: 'ממשיכים את BC מעבר ל־C עד D. איזו זווית היא זווית חיצונית למשולש ABC?', fig: P1_FIG,
      choices: ['∢ACB', '∢ACD', '∢BAC'], answer: 1, wrongText: 'זו זווית בתוך המשולש. זווית חיצונית נמצאת מחוץ לו, ליד ההמשך של צלע.',
      why: '∢ACD נמצאת מחוץ למשולש, והיא צמודה לזווית הפנימית ∢ACB. ∢ACB ו־∢BAC נמצאות בתוך המשולש.' },
    { id: 'e1-p2', kind: 'which', title: 'אילו זוויות אינן צמודות לה?', q: '∢ACD זווית חיצונית למשולש ABC. אילו שתי זוויות פנימיות **אינן צמודות** לה?', fig: P1_FIG,
      choices: ['∢ACB ו־∢A', '∢A ו־∢B', '∢ACB ו־∢B'], answer: 1, wrongText: '∢ACB נוגעת ב־∢ACD: יש להן קודקוד ושוק משותפים. חפשו את שתי הזוויות שלא נוגעות בה.',
      why: '∢ACB צמודה ל־∢ACD: יש להן קודקוד ושוק משותפים. ∢A ו־∢B לא נוגעות בה — ולכן ∢ACD = ∢A + ∢B.' },
    { kind: 'num', id: 'e1-c1', fig: C1_FIG, given: 'ב־△ABC: ∢A = 45° ו־∢B = 65°. ממשיכים את BC מעבר ל־C עד D.',
      facts: [val(ang('A'), 45, '°'), val(ang('B'), 65, '°'), on('C', 'BD')], marks: [val(ang('A'), 45, '°'), val(ang('B'), 65, '°')],
      ask: 'חשבו את ∢ACD.', of: ang('ACD'), answer: 110, unit: '°',
      look: ['∢A', '∢B', '∢ACD'], lookAsk: '∢ACD מחוץ למשולש. אילו שתי זוויות פנימיות לא נוגעות בה?',
      wrong: { 70: 'זו ∢ACB — הזווית הפנימית שצמודה ל־∢ACD. מחפשים את הזווית שבחוץ.', 20: 'חיסרתם. זווית חיצונית שווה ל**סכום** שתי הזוויות שאינן צמודות לה.' },
      steps: [
        { text: '∢ACD זווית חיצונית, ו־∢A, ∢B אינן צמודות לה: ∢ACD = ∢A + ∢B', reason: 'exterior' },
        { text: '∢ACD = 45° + 65° = 110°', claim: val(ang('ACD'), 110, '°') },
      ] },
    { kind: 'num', id: 'e1-c2', fig: C2_FIG, given: 'ב־△ABC: ∢A = 50°. ממשיכים את BC מעבר ל־C עד D, ו־∢ACD = 125°.',
      facts: [val(ang('A'), 50, '°'), val(ang('ACD'), 125, '°'), on('C', 'BD')],
      ask: 'חשבו את ∢B.', of: ang('B'), answer: 75, unit: '°',
      look: ['∢A', '∢B', '∢ACD'], lookAsk: 'הזווית החיצונית כבר ידועה: ∢ACD = ∢A + ∢B. מה חסר בסכום?',
      wrong: { 55: 'זו ∢ACB (180° − 125°), הזווית הצמודה ל־∢ACD. מחפשים את ∢B.', 175: 'חיברתם. כאן הזווית החיצונית כבר ידועה: 125° = 50° + ∢B.' },
      steps: [
        { text: '∢ACD = ∢A + ∢B', reason: 'exterior' },
        { text: '125° = 50° + ∢B', claim: val(ang('ACD'), 125, '°') },
        { text: '∢B = 125° − 50° = 75°', claim: val(ang('B'), 75, '°') },
      ] },
    { id: 'e1-p3', kind: 'enough', title: 'נכון או לא?', q: 'מישהו כתב: ∢ACD = ∢A + ∢ACB. זה נכון?', fig: P1_FIG,
      choices: ['כן', 'לא — ∢ACB צמודה ל־∢ACD, ולכן היא לא בסכום'], answer: 1, wrongText: 'בדקו: האם ∢ACB נוגעת ב־∢ACD?',
      why: 'בסכום יש רק את שתי הזוויות שאינן צמודות: ∢ACD = ∢A + ∢B. ∢ACB ו־∢ACD יחד הן 180° (זוויות צמודות).' },
    { kind: 'num', id: 'e1-c3', fig: C3_FIG, given: 'ב־△KLM ממשיכים את ML מעבר ל־L עד N. ∢KLN = 140° ו־∢M = 35°.',
      facts: [val(ang('KLN'), 140, '°'), val(ang('M'), 35, '°'), on('L', 'MN')],
      ask: 'חשבו את ∢K.', of: ang('K'), answer: 105, unit: '°',
      look: ['∢KLN', '∢M', '∢K'], lookAsk: 'הזווית החיצונית כאן היא ∢KLN. אילו שתי זוויות פנימיות לא נוגעות בה?',
      wrong: { 40: 'זו ∢KLM (180° − 140°), הזווית הצמודה ל־∢KLN. מחפשים את ∢K.', 175: 'חיברתם. כאן הזווית החיצונית כבר ידועה: 140° = ∢K + 35°.' },
      steps: [
        { text: '∢KLN זווית חיצונית ל־△KLM: ∢KLN = ∢K + ∢M', reason: 'exterior' },
        { text: '140° = ∢K + 35°', claim: val(ang('KLN'), 140, '°') },
        { text: '∢K = 140° − 35° = 105°', claim: val(ang('K'), 105, '°') },
      ] },
  ],
};

/* ── lesson 2: in a proof and in a calculation ────────────────────────── */
const X_FIG = CROSS(76, 48, 22);                                  // the example: ∢ABE = ∢ACD = 22°
const PLAN_X = 'זווית משותפת + עוד זוג זוויות שוות ← שתי הזוויות החיצוניות שוות';
// Q1: D on AB, E on AC with ∢AED = ∢ABC; BC continued past C to F
const T_FIG = (() => {
  const b = 70, c = 50, pA = apex(b, c, 8), pB = [0, 0], pC = [8, 0];
  const pE = lerp(pA, pC, 0.4), ad = (len(pA, pE) * Math.sin(b * DEG)) / Math.sin(c * DEG), pD = lerp(pA, pB, ad / len(pA, pB));
  return figure({ points: { A: pA, B: pB, C: pC, D: pD, E: pE, F: past(pB, pC, 3) }, draw: ['ADB', 'AEC', 'BCF', 'DE'], tris: ['ADE', 'ABC'], angles: ['BDE', 'ACF'] });
})();
// Q2: ∢B = ∢C and AD bisects the apex angle
const I_FIG = figure({ points: { A: [0, 6.5], B: [-4.2, 0], C: [4.2, 0], D: [0, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] });
// calculations
const K1_FIG = EXT(48, 65);                                       // ∢ACD = 115°, ∢B = 48° → ∢A = 67°
const K2_FIG = EXT(70, 70, 'ABCD', { L: 6, d: 3 });              // ∢B = ∢ACB = 70°, ∢A = 40° → ∢ACD = 110°
// לבד
const A1_FIG = turned(CROSS(62, 74, 26, 'KLMPR', 8), -24);        // the crossing segments again, new letters, turned
const A2_FIG = (() => {                                            // AD bisects ∢BAC: ∢B = 38°, ∢BAC = 72° → ∢ADC = 74°
  const pA = apex(38, 70, 9), pB = [0, 0], pC = [9, 0], pD = rayHit(pA, pB, pC, 36, pB, pC);
  return figure({ points: { A: pA, B: pB, C: pC, D: pD }, draw: ['BDC', 'AB', 'AC', 'AD'], tris: ['ABD', 'ADC'], angles: ['ADC'] });
})();
const A3_FIG = turned(EXT2(64, 64, 'PQRTS', { L: 6, d: 2.8 }), 160);  // ∢Q = ∢R; QR continued both ways
const A4_FIG = EXT2(40, 65, 'ABCDE', { L: 7, d: 3 });             // ∢ABE = 140°, ∢ACD = 115° → ∢A = 75°

const L2 = {
  id: 'use', n: 2, name: 'בהוכחה ובחישוב', theorem: 'exterior', introduces: [],
  intro: [
    { title: 'המשפט בהוכחה', fig: X_FIG, marks: [eq(ang('ABE'), ang('ACD'))],
      text: 'בהוכחה המשפט עוזר להראות ש**שתי זוויות חיצוניות שוות**.\n∢BEC זווית חיצונית ל־△ABE: היא ∢A + ∢ABE. ∢BDC זווית חיצונית ל־△ACD: היא ∢A + ∢ACD.\nאם ∢ABE = ∢ACD — הסכומים שווים. בשורה כותבים ∢BEC = ∢BDC, ובנימוק: **זווית חיצונית למשולש**.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['exterior', 'vertical'],
    problem: {
      id: 'u-ex', fig: X_FIG, theorem: 'exterior', given: 'D על AB ו־E על AC, כך ש־∢ABE = ∢ACD. הקטעים BE ו־CD נחתכים.',
      facts: [on('D', 'AB'), on('E', 'AC'), eq(ang('ABE'), ang('ACD'))], goal: eq(ang('BEC'), ang('BDC')), plan: PLAN_X,
      rows: [
        { claim: eq(ang('ABE'), ang('ACD')), reason: 'given', why: 'כתוב בנתון.' },
        { claim: eq(ang('BAE'), ang('CAD')), reason: 'common-angle', why: '∢A היא זווית בשני המשולשים, ABE ו־ACD.' },
        { claim: eq(ang('BEC'), ang('BDC')), reason: 'exterior', look: ['∢BEC', '∢BDC'], ask: 'מאיזה משולש ∢BEC היא זווית חיצונית? ו־∢BDC?', work: '∢BEC = ∢A + ∢ABE, ∢BDC = ∢A + ∢ACD — הסכומים שווים.',
          why: '∢BEC זווית חיצונית ל־△ABE, ולכן היא ∢A + ∢ABE. ∢BDC זווית חיצונית ל־△ACD, ולכן היא ∢A + ∢ACD. שני הסכומים שווים.' },
      ],
    },
  },
  calc: [
    { kind: 'num', id: 'u-k1', fig: K1_FIG, given: 'ממשיכים את BC מעבר ל־C עד D. ∢ACD = 115° ו־∢B = 48°.',
      facts: [val(ang('ACD'), 115, '°'), val(ang('B'), 48, '°'), on('C', 'BD')],
      ask: 'חשבו את ∢A.', of: ang('A'), answer: 67, unit: '°',
      look: ['∢ACD', '∢B', '∢A'], lookAsk: '∢ACD זווית חיצונית. אילו שתי זוויות יחד שוות לה?',
      wrong: { 65: 'זו ∢ACB (180° − 115°), הזווית הצמודה ל־∢ACD. מחפשים את ∢A.', 163: 'חיברתם. כאן הזווית החיצונית ידועה: 115° = ∢A + 48°.' },
      steps: [
        { text: '∢ACD = ∢A + ∢B', reason: 'exterior' },
        { text: '115° = ∢A + 48°', claim: val(ang('ACD'), 115, '°') },
        { text: '∢A = 115° − 48° = 67°', claim: val(ang('A'), 67, '°') },
      ] },
    { kind: 'num', id: 'u-k2', fig: K2_FIG, given: 'ב־△ABC: ∢B = ∢ACB ו־∢A = 40°. ממשיכים את BC מעבר ל־C עד D.',
      facts: [eq(ang('B'), ang('ACB')), val(ang('A'), 40, '°'), on('C', 'BD')],
      ask: 'חשבו את ∢ACD.', of: ang('ACD'), answer: 110, unit: '°',
      look: ['∢A', '∢B', '∢ACB'], lookAsk: 'קודם: כמה ∢B? (∢B ו־∢ACB שוות, וסכום שלוש הזוויות 180°.)',
      wrong: { 70: 'זו ∢B (או ∢ACB). ∢ACD היא הזווית שבחוץ: ∢A + ∢B.', 140: '140° = ∢B + ∢ACB יחד. ∢ACD שווה ל־∢A + ∢B.' },
      steps: [
        { text: '∢B + ∢ACB = 180° − 40° = 140°, והן שוות: ∢B = 70°', claim: val(ang('B'), 70, '°'), reason: 'angle-sum' },
        { text: '∢ACD = ∢A + ∢B', reason: 'exterior' },
        { text: '∢ACD = 40° + 70° = 110°', claim: val(ang('ACD'), 110, '°') },
      ] },
  ],
  complete: [
    { id: 'u-c1', fig: T_FIG, theorem: 'exterior', given: 'D על AB ו־E על AC, כך ש־∢AED = ∢ABC. ממשיכים את BC מעבר ל־C עד F.',
      facts: [on('D', 'AB'), on('E', 'AC'), eq(ang('AED'), ang('ABC')), on('C', 'BF')], goal: eq(ang('BDE'), ang('ACF')),
      plan: '∢A משותפת + ∢AED = ∢ABC ← הזוויות החיצוניות ∢BDE ו־∢ACF שוות',
      rows: [
        { claim: eq(ang('AED'), ang('ABC')), reason: 'given', reasonChips: ['given', 'exterior', 'vertical'] },
        { claim: eq(ang('DAE'), ang('BAC')), reason: 'common-angle', reasonChips: ['common-angle', 'given', 'vertical'], why: '∢A היא זווית בשני המשולשים, ADE ו־ABC.' },
        { claim: eq(ang('BDE'), ang('ACF')), reason: 'exterior', reasonChips: ['exterior', 'vertical', 'given'], ask: '∢BDE חיצונית לאיזה משולש? ו־∢ACF?', work: '∢BDE = ∢A + ∢AED, ∢ACF = ∢A + ∢ABC — הסכומים שווים.',
          why: '∢BDE חיצונית ל־△ADE: היא ∢A + ∢AED. ∢ACF חיצונית ל־△ABC: היא ∢A + ∢ABC. הסכומים שווים.' },
      ] },
    { id: 'u-c2', fig: I_FIG, theorem: 'exterior', given: '∢ABC = ∢ACB. D על BC, ו־AD חוצה את ∢BAC.',
      facts: [eq(ang('ABC'), ang('ACB')), on('D', 'BC'), bis('AD', 'BAC')], goal: eq(ang('ADB'), ang('ADC'), 90),
      plan: 'שתי זוויות חיצוניות שוות ← שתי זוויות צמודות שוות ← כל אחת 90°',
      rows: [
        { claim: eq(ang('ABD'), ang('ACD')), reason: 'given' },
        { claim: eq(ang('BAD'), ang('CAD')), reason: 'bisector' },
        { claim: eq(ang('ADC'), ang('ADB')), reason: 'exterior', reasonChips: ['exterior', 'vertical', 'bisector'], look: ['∢ADC', '∢ADB'], work: '∢ADC = ∢B + ∢BAD, ∢ADB = ∢C + ∢CAD — הסכומים שווים.',
          claimChips: [eq(ang('ADC'), ang('ADB')), eq('BD', 'DC'), eq(ang('ADC'), ang('BAC'))], wrong: { 'BD = DC': 'unknown' },
          ask: '∢ADC חיצונית ל־△ABD, ו־∢ADB חיצונית ל־△ACD. מה שווה בזוויות הרחוקות שלהן?',
          why: '∢ADC = ∢B + ∢BAD (חיצונית ל־△ABD), ∢ADB = ∢C + ∢CAD (חיצונית ל־△ACD). ∢B = ∢C ו־∢BAD = ∢CAD — הסכומים שווים.' },
        { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'adjacent', reasonChips: ['adjacent', 'altitude', 'vertical'], look: ['∢ADB', '∢ADC'],
          claimChips: [eq(ang('ADB'), ang('ADC'), 90), eq(ang('ABD'), ang('BAD')), eq('AB', 'BC')],
          ask: '∢ADB ו־∢ADC צמודות, ועכשיו גם שוות. כמה כל אחת?',
          why: '∢ADB ו־∢ADC צמודות: יחד 180°. הן שוות, ולכן כל אחת 90°.' },
      ] },
  ],
  alone: [
    { id: 'u-a1', fig: A1_FIG, theorem: 'exterior', given: 'P על KL ו־R על KM, כך ש־∢KLR = ∢KMP. הקטעים LR ו־MP נחתכים.',
      facts: [on('P', 'KL'), on('R', 'KM'), eq(ang('KLR'), ang('KMP'))], goal: eq(ang('LRM'), ang('LPM')), plan: PLAN_X,
      rows: [
        { claim: eq(ang('KLR'), ang('KMP')), reason: 'given' },
        { claim: eq(ang('LKR'), ang('MKP')), reason: 'common-angle', why: '∢K היא זווית בשני המשולשים, KLR ו־KMP.' },
        { claim: eq(ang('LRM'), ang('LPM')), reason: 'exterior', ask: '∢LRM חיצונית לאיזה משולש? ו־∢LPM?', work: '∢LRM = ∢K + ∢KLR, ∢LPM = ∢K + ∢KMP — הסכומים שווים.',
          why: '∢LRM חיצונית ל־△KLR: היא ∢K + ∢KLR. ∢LPM חיצונית ל־△KMP: היא ∢K + ∢KMP. הסכומים שווים.' },
      ] },
    { kind: 'num', id: 'u-a2', fig: A2_FIG, given: 'ב־△ABC, D על BC ו־AD חוצה את ∢BAC. ∢B = 38° ו־∢BAC = 72°.',
      facts: [on('D', 'BC'), bis('AD', 'BAC'), val(ang('ABC'), 38, '°'), val(ang('BAC'), 72, '°')],
      marks: [bis('AD', 'BAC'), val(ang('ABC'), 38, '°')],
      ask: 'חשבו את ∢ADC.', of: ang('ADC'), answer: 74, unit: '°',
      look: ['∢ABD', '∢BAD', '∢ADC'], lookAsk: '∢ADC חיצונית ל־△ABD. אילו שתי זוויות של △ABD לא נוגעות בה?',
      wrong: { 110: 'חיברתם את כל ∢BAC. ∢ADC חיצונית ל־△ABD, ושם יש רק חצי מ־∢BAC: ∢BAD.', 106: 'זו ∢ADB, הזווית הצמודה ל־∢ADC.', 36: 'זו ∢BAD. עכשיו: ∢ADC = ∢B + ∢BAD.' },
      steps: [
        { text: 'AD חוצה את ∢BAC: ∢BAD = 72° / 2 = 36°', claim: val(ang('BAD'), 36, '°'), reason: 'bisector' },
        { text: '∢ADC חיצונית ל־△ABD: ∢ADC = ∢B + ∢BAD', reason: 'exterior' },
        { text: '∢ADC = 38° + 36° = 74°', claim: val(ang('ADC'), 74, '°') },
      ] },
    { id: 'u-a3', fig: A3_FIG, theorem: 'exterior', given: '∢PQR = ∢PRQ. ממשיכים את QR לשני הצדדים: S מעבר ל־Q, ו־T מעבר ל־R.',
      facts: [eq(ang('PQR'), ang('PRQ')), on('Q', 'SR'), on('R', 'QT')], goal: eq(ang('PQS'), ang('PRT')),
      rows: [
        { claim: eq(ang('PQR'), ang('PRQ')), reason: 'given' },
        { claim: eq(ang('PQS'), ang('PRT')), reason: 'exterior', ask: '∢PQS ו־∢PRT חיצוניות ל־△PQR. אילו זוויות רחוקות יש לכל אחת?', work: '∢PQS = ∢P + ∢PRQ, ∢PRT = ∢P + ∢PQR — הסכומים שווים.',
          // the other honest way (grade 7): adjacent angles of equal angles
          by: { adjacent: { why: '∢PQS = 180° − ∢PQR ו־∢PRT = 180° − ∢PRQ (זוויות צמודות). ∢PQR = ∢PRQ — ולכן גם ∢PQS = ∢PRT.', work: '∢PQS = 180° − ∢PQR, ∢PRT = 180° − ∢PRQ — ההפרשים שווים.' } },
          why: '∢PQS = ∢P + ∢PRQ ו־∢PRT = ∢P + ∢PQR (זוויות חיצוניות). ∢PQR = ∢PRQ — הסכומים שווים.' },
      ] },
    { kind: 'num', id: 'u-a4', fig: A4_FIG, given: 'ממשיכים את BC לשני הצדדים: E מעבר ל־B ו־D מעבר ל־C. ∢ABE = 140° ו־∢ACD = 115°.',
      facts: [on('B', 'EC'), on('C', 'BD'), val(ang('ABE'), 140, '°'), val(ang('ACD'), 115, '°')],
      ask: 'חשבו את ∢A.', of: ang('A'), answer: 75, unit: '°',
      look: ['∢ABE', '∢ABC', '∢ACD'], lookAsk: 'קודם: כמה ∢ABC? היא צמודה ל־∢ABE.',
      wrong: { 65: 'זו ∢ACB (180° − 115°). מחפשים את ∢A.', 40: 'זו ∢ABC. עכשיו: ∢ACD = ∢A + ∢ABC.', 255: 'חיברתם את שתי הזוויות החיצוניות. נסו דרך ∢ABC.' },
      steps: [
        { text: '∢ABC = 180° − 140° = 40°', claim: val(ang('ABC'), 40, '°'), reason: 'adjacent' },
        { text: '∢ACD = ∢A + ∢ABC', reason: 'exterior' },
        { text: '115° = ∢A + 40°, ולכן ∢A = 75°', claim: val(ang('A'), 75, '°') },
      ] },
  ],
};

/* ── "כמו במבחן": a proof part, then a calculation on the same drawing ─── */
// △ABC with ∢B = 40°, ∢ACB = 35°; D on BC with ∢BAD = 35°; BA continued past A to G
const examFig = (b, c) => {
  const pA = apex(b, c, 9), pB = [0, 0], pC = [9, 0];
  return figure({ points: { A: pA, B: pB, C: pC, D: rayHit(pA, pB, pC, c, pB, pC), G: past(pB, pA, 2.6) }, draw: ['BDC', 'BAG', 'AC', 'AD'], tris: ['ABD', 'ABC'], angles: ['ADC', 'GAC'] });
};
const EXAM_FIG = examFig(40, 35);
/** Part ב with other numbers (a retry: a new drawing AND new numbers): ∢B = b, ∢ACB = c → ∢ADC = b + c, ∢DAC = 180 − b − 2c. */
const examCalc = (b, c) => ({
  given: `∢B = ${b}° ו־∢ACB = ${c}°.`, facts: [val(ang('ABC'), b, '°'), val(ang('ACB'), c, '°')], answer: 180 - b - 2 * c,
  wrong: { [180 - b - c]: 'זו כל ∢BAC. מחפשים רק את החלק ∢DAC.', [b + c]: 'זו ∢ADC. עכשיו: במשולש ADC יש עוד שתי זוויות.' },
  steps: [
    { text: `∢BAD = ∢ACB = ${c}°`, claim: val(ang('BAD'), c, '°'), reason: 'given' },
    { text: '∢ADC חיצונית ל־△ABD: ∢ADC = ∢B + ∢BAD', reason: 'exterior' },
    { text: `∢ADC = ${b}° + ${c}° = ${b + c}°`, claim: val(ang('ADC'), b + c, '°') },
    { text: `ב־△ADC: ∢DAC = 180° − ${b + c}° − ${c}° = ${180 - b - 2 * c}°`, claim: val(ang('DAC'), 180 - b - 2 * c, '°'), reason: 'angle-sum' },
  ],
});
const EXAM = {
  id: 'exam', fig: EXAM_FIG, theorem: 'exterior', given: 'D על BC, כך ש־∢BAD = ∢ACB. ממשיכים את BA מעבר ל־A עד G.',
  facts: [on('D', 'BC'), on('A', 'BG'), eq(ang('BAD'), ang('ACB'))],
  plan: '∢B משותפת + ∢BAD = ∢ACB ← הזוויות החיצוניות ∢ADC ו־∢GAC שוות',
  variants: [{ fig: examFig(45, 35), parts: { ב: examCalc(45, 35) } }, { fig: examFig(50, 25), parts: { ב: examCalc(50, 25) } }],
  parts: [
    { label: 'א', goal: eq(ang('ADC'), ang('GAC')), rows: [
      { claim: eq(ang('BAD'), ang('ACB')), reason: 'given' },
      { claim: eq(ang('ABD'), ang('ABC')), reason: 'common-angle', why: '∢B היא זווית בשני המשולשים, ABD ו־ABC.' },
      { claim: eq(ang('ADC'), ang('GAC')), reason: 'exterior', ask: '∢ADC חיצונית לאיזה משולש? ו־∢GAC?', work: '∢ADC = ∢B + ∢BAD, ∢GAC = ∢B + ∢ACB — הסכומים שווים.',
        why: '∢ADC חיצונית ל־△ABD: היא ∢B + ∢BAD. ∢GAC חיצונית ל־△ABC: היא ∢B + ∢ACB. הסכומים שווים, כי ∢BAD = ∢ACB.' },
    ] },
    { label: 'ב', kind: 'num', given: '∢B = 40° ו־∢ACB = 35°.', facts: [val(ang('ABC'), 40, '°'), val(ang('ACB'), 35, '°')],
      ask: 'חשבו את ∢DAC.', of: ang('DAC'), answer: 70, unit: '°',
      look: ['∢BAD', '∢ADC', '∢DAC'], lookAsk: 'כמה ∢BAD? ואחר כך: מה ידוע על ∢ADC (סעיף א)?',
      wrong: { 105: 'זו כל ∢BAC. מחפשים רק את החלק ∢DAC.', 75: 'זו ∢ADC. עכשיו: במשולש ADC יש עוד שתי זוויות.' },
      steps: [
        { text: '∢BAD = ∢ACB = 35°', claim: val(ang('BAD'), 35, '°'), reason: 'given' },
        { text: '∢ADC חיצונית ל־△ABD: ∢ADC = ∢B + ∢BAD', reason: 'exterior' },
        { text: '∢ADC = 40° + 35° = 75°', claim: val(ang('ADC'), 75, '°') },
        { text: 'ב־△ADC: ∢DAC = 180° − 75° − 35° = 70°', claim: val(ang('DAC'), 70, '°'), reason: 'angle-sum' },
      ] },
  ],
};

/* ── the later-day master question: a new drawing, the exterior angles, then a congruence ─────────── */
// AB = AC (so the drawing is symmetric), D on AB and E on AC with BD = CE; BE and CD cross at O
const MASTER_FIG = (() => {
  const pA = [0, 8.5], pB = [-5.2, 0], pC = [5.2, 0], pD = lerp(pB, pA, 0.42), pE = lerp(pC, pA, 0.42);
  return turned(figure({ points: { A: pA, B: pB, C: pC, D: pD, E: pE, O: meet(pB, pE, pC, pD) }, draw: ['ADB', 'AEC', 'BC', 'BOE', 'COD'], tris: ['DBO', 'ECO'] }), 180);
})();
const MASTER = {
  id: 'master', fig: MASTER_FIG, theorem: 'exterior', given: 'D על AB ו־E על AC, כך ש־∢ABE = ∢ACD ו־BD = CE. הקטעים BE ו־CD נחתכים בנקודה O.',
  facts: [on('D', 'AB'), on('E', 'AC'), eq(ang('ABE'), ang('ACD')), eq('BD', 'CE'), on('O', 'BE'), on('O', 'CD')],
  goal: cong('DBO', 'ECO'),
  stages: [
    { title: 'סעיף א', goal: eq(ang('BDO'), ang('CEO')), rows: [
      { claim: eq(ang('ABE'), ang('ACD')), reason: 'given' },
      { claim: eq(ang('BDO'), ang('CEO')), reason: 'exterior', ask: '∢BDO חיצונית לאיזה משולש? ו־∢CEO?', work: '∢BDO = ∢A + ∢ACD, ∢CEO = ∢A + ∢ABE — הסכומים שווים.',
        why: '∢BDO חיצונית ל־△ADC: היא ∢A + ∢ACD. ∢CEO חיצונית ל־△AEB: היא ∢A + ∢ABE. הסכומים שווים.' },
    ] },
    // the three conditions of ז.צ.ז next to the congruence: two of them come from before (shown, not written again)
    { title: 'סעיף ב', goal: cong('DBO', 'ECO'), carry: [{ claim: eq(ang('BDO'), ang('CEO')), from: 'סעיף א' }, { claim: eq(ang('DBO'), ang('ECO')), from: 'נתון: ∢ABE = ∢ACD' }], rows: [
      { claim: eq('BD', 'CE'), reason: 'given' },
      { claim: cong('DBO', 'ECO'), reason: 'asa', why: '∢BDO = ∢CEO (סעיף א), BD = CE, ו־∢DBO = ∢ECO (זו ∢ABE = ∢ACD מהנתון): שתי זוויות והצלע שביניהן — ז.צ.ז.' },
    ] },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const M_ADJ = figure({ points: { B: [0, 0], C: [5, 0], D: [10, 0], A: [5 + 4.5 * Math.cos(115 * DEG), 4.5 * Math.sin(115 * DEG)] }, draw: ['BCD', 'CA'], angles: ['ACB', 'ACD'] });
const M_SUM = (() => { const pA = apex(55, 75, 8); return figure({ points: { K: pA, L: [0, 0], M: [8, 0] }, draw: ['KLMK'], tris: ['KLM'] }); })();
const M_EXT = EXT(75, 65);                                       // ∢A = 40°, ∢B = 75°, ∢ACD = 115°
const MEMORY = [
  // זוויות צמודות
  { id: 'm-adj-1', theorem: 'adjacent', kind: 'which', q: 'B, C ו־D על ישר אחד, ו־∢ACB = 65°. לפי מה ∢ACD = 115°?', fig: M_ADJ, marks: [val(ang('ACB'), 65, '°')],
    choices: ['זוויות קדקודיות', 'זוויות צמודות', 'סכום זוויות במשולש'], answer: 1, why: '∢ACB ו־∢ACD זו ליד זו על הישר BD: זוויות צמודות, יחד 180°.' },
  { id: 'm-adj-2', theorem: 'adjacent', kind: 'complete', q: 'השלימו: סכום זוויות צמודות הוא ___.', choices: ['90°', '180°', '360°'], answer: 1, why: 'שתי זוויות צמודות יחד יוצרות זווית שטוחה: 180°.' },
  { id: 'm-adj-3', theorem: 'adjacent', kind: 'follows', q: 'B, C ו־D על ישר אחד. ∢ACD = 115°. כמה ∢ACB?', fig: M_ADJ, marks: [val(ang('ACD'), 115, '°')],
    choices: ['65°', '115°', '245°'], answer: 0, why: '∢ACB = 180° − 115° = 65°.' },
  { id: 'm-adj-4', theorem: 'adjacent', kind: 'enough', q: 'לשתי זוויות יש קודקוד משותף ושוק משותפת. האם בטוח שסכומן 180°?',
    choices: ['כן', 'לא בהכרח — השוקיים האחרות צריכות להיות על ישר אחד'], answer: 1, why: 'זוויות צמודות = קודקוד ושוק משותפים, והשוקיים האחרות ממשיכות זו את זו לישר אחד.' },
  // סכום זוויות במשולש
  { id: 'm-sum-1', theorem: 'angle-sum', kind: 'which', q: 'ב־△KLM: ∢L = 55° ו־∢M = 75°. לפי מה ∢K = 50°?', fig: M_SUM, marks: [val(ang('L'), 55, '°'), val(ang('M'), 75, '°')],
    choices: ['סכום זוויות במשולש', 'זווית חיצונית למשולש', 'זוויות צמודות'], answer: 0, why: '∢K = 180° − 55° − 75° = 50°: סכום זוויות במשולש.' },
  { id: 'm-sum-2', theorem: 'angle-sum', kind: 'complete', q: 'השלימו: סכום זוויות במשולש הוא ___.', choices: ['90°', '360°', '180°'], answer: 2, why: 'שלוש הזוויות של כל משולש יחד: 180°.' },
  { id: 'm-sum-3', theorem: 'angle-sum', kind: 'follows', q: 'ב־△ABC: ∢A = 35° ו־∢B = 85°. כמה ∢C?', choices: ['60°', '50°', '120°'], answer: 0, why: '∢C = 180° − 35° − 85° = 60°.' },
  { id: 'm-sum-4', theorem: 'angle-sum', kind: 'enough', q: 'במשולש ידועה רק זווית אחת: 80°. אפשר לחשב כל אחת משתי האחרות?',
    choices: ['כן', 'לא — יודעים רק שסכומן 100°'], answer: 1, why: 'יודעים רק את הסכום שלהן: 180° − 80° = 100°. זה יכול להיות 50° ו־50°, או 30° ו־70°.' },
  // זווית חיצונית למשולש
  { id: 'm-ext-1', theorem: 'exterior', kind: 'which', q: '∢A = 40° ו־∢B = 75°. לפי מה ∢ACD = 115°?', fig: M_EXT, marks: [val(ang('A'), 40, '°'), val(ang('B'), 75, '°')],
    choices: ['זוויות צמודות', 'זווית חיצונית למשולש', 'זוויות קדקודיות'], answer: 1, why: '∢ACD חיצונית ל־△ABC, ולכן היא ∢A + ∢B = 40° + 75°.' },
  { id: 'm-ext-2', theorem: 'exterior', kind: 'complete', q: 'השלימו: זווית חיצונית למשולש שווה ___.',
    choices: ['לסכום הזוויות הפנימיות שאינן צמודות לה', 'לזווית הפנימית הצמודה לה', 'ל־180°'], answer: 0, why: 'זווית חיצונית = סכום שתי הזוויות הפנימיות שלא נוגעות בה.' },
  { id: 'm-ext-3', theorem: 'exterior', kind: 'follows', q: '∢ACD זווית חיצונית למשולש ABC. מה נכון?', fig: M_EXT,
    choices: ['∢ACD = ∢A + ∢ACB', '∢ACD = ∢A + ∢B', '∢ACD = ∢ACB'], answer: 1, why: '∢ACB צמודה ל־∢ACD, ולכן היא לא בסכום. ∢ACD = ∢A + ∢B.' },
  { id: 'm-ext-4', theorem: 'exterior', kind: 'enough', q: 'ממשיכים את BC מעבר ל־C עד D, ו־∢ACD = 115°. אפשר לדעת את ∢A?', fig: M_EXT, marks: [val(ang('ACD'), 115, '°')],
    choices: ['כן: ∢A = 115°', 'לא — יודעים רק ש־∢A + ∢B = 115°'], answer: 1, why: 'הזווית החיצונית נותנת רק את הסכום ∢A + ∢B. צריך לדעת גם את ∢B.' },
  { id: 'm-ext-5', theorem: 'exterior', kind: 'follows', q: '∢ACD זווית חיצונית למשולש ABC. ∢ACD = 130° ו־∢A = 55°. כמה ∢B?', choices: ['75°', '50°', '185°'], answer: 0, why: '130° = 55° + ∢B, ולכן ∢B = 75°.' },
];

export default {
  id: 'g8-exterior', grade: 8, n: 3, name: 'זווית חיצונית למשולש', when: 'מרץ', months: [3],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'common-side', 'common-angle', 'vertical', 'alternate', 'corresponding',
    'adjacent', 'angle-sum', 'exterior', 'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles'],
  cards: ['exterior', 'adjacent', 'angle-sum', 'vertical', 'common-angle', 'bisector'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
