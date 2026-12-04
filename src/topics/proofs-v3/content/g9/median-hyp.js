/* Grade 9 · chapter 10: התיכון ליתר במשולש ישר זווית (אפריל, פריסת משרד החינוך תשפ"ז כיתה ט: "משולש ישר זווית:
   התיכון ליתר, תרגול המשפט בשילוב מרובעים"). Data only; content/content.test.mjs proves every given and every line on
   its drawing, and checks every calculation's answer on the drawing's lengths (numbered drawings are in true lengths).
   Lessons (the brief's table: המשפט · בשילוב מרובעים · כמו במבחן):
     1 המשפט: התיכון ליתר (F4) and its converse (F5) — both [ת] for grade 9 April, so both are taught here
     2 בשילוב מרובעים: why it is true (complete the triangle to a rectangle), the rectangle's right triangles, and the
       converse proving a rectangle
   then "כמו במבחן" (use: three right angles → a rectangle, then its diagonal = the median = ½ the hypotenuse) and the
   later-day master question (prove: the converse → a rectangle, then a calculation with other numbers on later tries).
   Wording: docs/proofs/ministry-theorems.md F4 and F5, word for word. Card ids: med-hyp (F4) · med-hyp-conv (F5).
   Direction tag (dir): 'use' = the right angle is given and the theorem gives a length; 'prove' = the lengths are given
   and the converse proves the right angle (or a rectangle).
   Rectangle cards (rect, rect-def, rect-pgram, rect-diags, rect-by-3right, rect-by-right) come from chapter 7
   (content/g9/rectangle.js); its rules from model/rules/rectangle.js. Checking rules: model/rules/median-hyp.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, half, val, mid, on, par, perp, shape } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
/** A right triangle standing on its hypotenuse: A [0,0], B [c,0], M the middle of AB, the right angle C on the circle
    over AB, seen from M at `th` degrees from B: ∢A = th/2, ∢B = 90° − th/2. names = A B C M. */
function rtm(c, th, names = 'ABCM') {
  const [A, B, C, M] = [...names], r = c / 2;
  return { [A]: [0, 0], [B]: [c, 0], [M]: [r, 0], [C]: [r + r * Math.cos(th * RAD), r * Math.sin(th * RAD)] };
}
/** The triangle with the median to the hypotenuse (tappable: both small triangles, ∢ACB, the whole AB). */
function RTM(c, th, names = 'ABCM', deg = 0, flip = false) {
  const [A, B, C, M] = [...names];
  return turned(figure({ points: rtm(c, th, names), draw: [A + M + B, B + C, C + A, C + M], tris: [A + M + C, B + M + C], angles: [A + C + B], long: [A + B] }), deg, flip);
}
/** The point that makes M the middle of CD (the median continued as far again). */
const across = (P, C, M) => [2 * P[M][0] - P[C][0], 2 * P[M][1] - P[C][1]];
/** A rectangle a × b: A [0,0], B [a,0], C [a,b], D [0,b]. */
const rc = (a, b, names = 'ABCD') => { const [A, B, C, D] = [...names]; return { [A]: [0, 0], [B]: [a, 0], [C]: [a, b], [D]: [0, b] }; };

const R90 = (n) => val(ang(n), 90, '°');
const A = (n, d) => val(ang(n), d, '°');
const H = (x, y) => half(seg(x), seg(y));
const RECT = (p) => shape('rectangle', p);
const PG = (p) => shape('parallelogram', p);
const RCH = (p) => [RECT(p), shape('rhombus', p), shape('trapezoid', p)];
const PCH = (p) => [PG(p), shape('trapezoid', p), shape('kite', p)];
const PGF = (n) => { const [a, b, c, d] = [...n]; return [PG(n), par(a + b, d + c), par(a + d, b + c)]; };
const PGT = (n) => { const [a, b, c, d] = [...n]; return `${n} מקבילית (${a}${b} ∥ ${d}${c}, ${a}${d} ∥ ${b}${c})`; };

/* ── the chapter's cards ───────────────────────────────────────────────── */
const CARD_FIG = RTM(10, 70);
export const CARDS = [
  {
    id: 'med-hyp', short: 'התיכון ליתר', name: 'משפט · משולש ישר זווית', group: 'theorem', src: 'F4',
    plain: 'במשולש ישר זווית: הקטע מהזווית הישרה לאמצע היתר שווה לחצי היתר — ולכן הוא שווה גם לכל אחד מחצאי היתר.',
    if: 'במשולש ישר זווית', then: 'התיכון ליתר שווה למחצית היתר.',
    when: 'יודעים שיש זווית ישרה ושנקודה היא אמצע היתר, וצריך אורך: התיכון = ½ היתר. כך מקבלים CM = AM = MB — ומשם משולשים שווי שוקיים.',
    fig: CARD_FIG, marks: [R90('ACB'), eq('AM', 'MB')], example: { claim: H('CM', 'AB'), reason: 'med-hyp' },
  },
  {
    id: 'med-hyp-conv', short: 'תיכון שהוא חצי הצלע', name: 'משפט הפוך · משולש ישר זווית', group: 'theorem', src: 'F5', converseOf: 'med-hyp',
    plain: 'תיכון שווה בדיוק לחצי הצלע שהוא חוצה? המשולש ישר זווית, והזווית הישרה היא בקודקוד שממנו יוצא התיכון.',
    if: 'משולש שבו התיכון שווה למחצית הצלע אותה הוא מחלק,', then: 'הוא משולש ישר זווית.',
    when: 'יודעים שהתיכון שווה לחצי הצלע (או CM = AM = MB, או מספרים: 6 ו־12), וצריך זווית ישרה: היא בקודקוד שממנו יוצא התיכון.',
    fig: CARD_FIG, marks: [eq('AM', 'MB'), H('CM', 'AB')], example: { claim: R90('ACB'), reason: 'med-hyp-conv' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: the theorem and its converse ───────────────────────────── */
// counter-examples: a triangle that is not right (CM ≠ ½AB) · M on AB but not its middle (CM = ½AB, ∢C not right)
// NOT_RIGHT: ∢C ≈ 115° (clearly not right) and CM ≈ 3.4 (clearly not 5)
const NOT_RIGHT = figure({ points: { A: [0, 0], B: [10, 0], M: [5, 0], C: [6.5, 3] }, draw: ['AMB', 'BC', 'CA', 'CM'] });
const NOT_MID = figure({ points: { A: [0, 0], B: [10, 0], M: [2, 0], C: [2 + 5 * Math.cos(40 * RAD), 5 * Math.sin(40 * RAD)] }, draw: ['AMB', 'BC', 'CA', 'CM'] });
// two right triangles on one hypotenuse AB: C above it, D below it
const TWO = (() => {
  const P = { A: [0, 0], B: [10, 0], M: [5, 0], C: [5 + 5 * Math.cos(110 * RAD), 5 * Math.sin(110 * RAD)], D: [5 + 5 * Math.cos(-130 * RAD), 5 * Math.sin(-130 * RAD)] };
  return turned(figure({ points: P, draw: ['AMB', 'AC', 'CB', 'AD', 'DB', 'CM', 'MD', 'CD'], tris: ['CMD'], angles: ['ACB', 'ADB'] }), -10);
})();
// ∢A = 53.13…°: the legs 6 and 8, the hypotenuse 10 (true lengths)
const TH68 = 2 * Math.atan2(8, 6) / RAD;
const L1 = {
  id: 'theorem', n: 1, name: 'המשפט: התיכון ליתר', theorem: 'med-hyp', introduces: ['med-hyp', 'med-hyp-conv'],
  intro: [
    { title: 'המשפט', fig: RTM(10, 70), marks: [R90('ACB'), val(seg('AM'), 5), val(seg('MB'), 5), val(seg('CM'), 5)],
      text: 'במשולש ישר זווית **התיכון ליתר שווה למחצית היתר**.\nכאן ∢C = 90°, ו־M אמצע היתר AB: הקטע CM הוא התיכון ליתר.\nAB = 10, ולכן CM = 5. וגם AM = MB = 5: **שלושת הקטעים שיוצאים מ־M שווים**.' },
    { title: 'המשפט ההפוך', fig: RTM(10, 105, 'ABCM', 0, true), marks: [val(seg('AM'), 5), val(seg('MB'), 5), val(seg('CM'), 5)],
      text: 'משולש שבו התיכון שווה למחצית הצלע אותה הוא מחלק, **הוא משולש ישר זווית**.\nכאן M אמצע AB (AB = 10), ו־CM = 5 = ½AB. לכן ∢ACB = 90°.\nהזווית הישרה נמצאת **בקודקוד שממנו יוצא התיכון**, מול הצלע שהוא חוצה.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['med-hyp', 'med-hyp-conv'],
    problem: {
      id: 'mh-ex', dir: 'use', theorem: 'med-hyp', fig: RTM(10, 70, 'ABCM', 8), given: 'במשולש ABC: ∢ACB = 90°, M אמצע AB.',
      facts: [R90('ACB'), mid('M', 'AB')], goal: eq(ang('MCA'), ang('MAC')),
      plan: 'התיכון ליתר ← CM = AM ← משולש שווה שוקיים ← זוויות הבסיס שוות',
      rows: [
        { claim: R90('ACB'), reason: 'given', why: 'כתוב בנתון: המשולש ישר זווית ב־C, ולכן היתר הוא AB, ו־CM הוא התיכון ליתר.' },
        { claim: eq('CM', 'AM'), reason: 'med-hyp', why: 'במשולש ישר זווית התיכון ליתר שווה למחצית היתר: CM = ½AB. וגם AM = ½AB (M אמצע AB). לכן CM = AM.', work: 'CM = ½AB = AM',
          claimChips: [eq('CM', 'AM'), eq('CM', 'AC'), eq('AC', 'BC')] },
        { claim: eq(ang('MCA'), ang('MAC')), reason: 'iso-base-angles', why: 'במשולש AMC: MC = MA, ולכן הזוויות שמולן שוות: ∢MCA = ∢MAC.',
          claimChips: [eq(ang('MCA'), ang('MAC')), eq(ang('MCA'), ang('MBC')), eq(ang('MCB'), ang('MAC'))] },
      ],
    },
  },
  pick: [
    { id: 'mh-p1', kind: 'which', q: 'במשולש ABC: ∢C = 90°, ו־M אמצע AB. איזה קטע שווה ל־AM?', fig: RTM(10, 130, 'ABCM', 160, true), marks: [R90('ACB'), eq('AM', 'MB')],
      choices: ['CM', 'AC', 'BC'], answer: 0,
      why: 'CM הוא התיכון ליתר, ולכן הוא חצי מ־AB — בדיוק כמו AM ו־MB. הניצבים AC ו־BC לא שווים לחצי היתר (רק במקרים מיוחדים).' },
    { id: 'mh-p2', kind: 'which', title: 'איפה הזווית הישרה?', q: 'במשולש ABC: M אמצע AB, ו־CM = AM = MB. איזו זווית ישרה?', fig: RTM(10, 75, 'ABCM', 200), marks: [eq('AM', 'MB'), eq('CM', 'AM')],
      choices: ['∢ACB', '∢CMB', '∢CAB'], answer: 0,
      why: 'התיכון CM שווה לחצי הצלע AB שהוא חוצה. לפי המשפט ההפוך הזווית הישרה היא בקודקוד שממנו יוצא התיכון: ∢ACB, מול AB.' },
    { id: 'mh-p3', kind: 'enough', title: 'מספיק או לא?', q: 'במשולש ABC: M אמצע AB, ולא ידוע שיש במשולש זווית ישרה. האם בטוח CM = ½AB?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'המשפט מדבר רק על משולש ישר זווית. בלי זווית ישרה התיכון יכול להיות ארוך או קצר מחצי הצלע.',
      counter: { fig: NOT_RIGHT, marks: [val(seg('AM'), 5), val(seg('MB'), 5)], note: 'M אמצע AB ו־AB = 10, אבל ∢C אינה ישרה — ו־CM קצר מ־5.' } },
  ],
  calc: [
    { kind: 'num', id: 'mh-k1', fig: RTM(14, 110, 'ABCM', 15), given: 'במשולש ABC: ∢ACB = 90°, M אמצע AB, ו־AB = 14.',
      facts: [R90('ACB'), mid('M', 'AB'), val(seg('AB'), 14)], marks: [R90('ACB'), eq('AM', 'MB')],
      ask: 'חשבו את CM.', of: seg('CM'), answer: 7, unit: '',
      steps: [
        { text: 'CM הוא התיכון ליתר במשולש ישר זווית: CM = ½AB', claim: H('CM', 'AB'), reason: 'med-hyp' },
        { text: 'CM = ½ · 14 = 7', claim: val(seg('CM'), 7) },
      ],
      look: ['CM', 'AB'], lookAsk: 'מאיזו זווית יוצא CM, ולאן הוא מגיע?', tool: 'med-hyp',
      wrong: { 14: 'זה כל היתר AB. התיכון הוא חצי ממנו.', 28: 'הפוך: התיכון הוא חצי מהיתר, לא פי 2.' } },
    { kind: 'num', id: 'mh-k2', fig: RTM(12, 124, 'ABCM', 200, true), given: 'במשולש ABC: M אמצע AB, AB = 12, CM = 6 ו־∢ABC = 28°.',
      facts: [mid('M', 'AB'), val(seg('AB'), 12), val(seg('CM'), 6), A('ABC', 28)], marks: [eq('AM', 'MB'), val(seg('CM'), 6), A('ABC', 28)],
      ask: 'חשבו את ∢BAC.', of: ang('BAC'), answer: 62, unit: '°',
      steps: [
        { text: 'CM = 6 = ½ · 12: התיכון CM שווה לחצי הצלע AB', claim: H('CM', 'AB') },
        { text: 'לפי המשפט ההפוך: ∢ACB = 90°', claim: R90('ACB'), reason: 'med-hyp-conv' },
        { text: 'סכום הזוויות במשולש ABC: ∢BAC = 180° − 90° − 28°' },
        { text: 'ולכן ∢BAC = 62°', claim: A('BAC', 62), reason: 'angle-sum' },
      ],
      look: ['CM', 'AB', '∢ACB'], lookAsk: 'איזה חלק מ־AB הוא CM? ומה זה אומר על ∢ACB?', tool: 'med-hyp-conv',
      wrong: { 28: 'זו ∢ABC עצמה. שאלו על ∢BAC.', 90: 'זו ∢ACB — הזווית הישרה. שאלו על ∢BAC.', 152: 'חסרה זווית במשולש: ∢ACB = 90°.' } },
  ],
  complete: [
    { id: 'mh-c1', dir: 'use', theorem: 'med-hyp', fig: TWO, given: 'במשולשים ABC ו־ABD: ∢ACB = ∢ADB = 90°. M אמצע AB.',
      facts: [R90('ACB'), R90('ADB'), mid('M', 'AB')], goal: eq(ang('MCD'), ang('MDC')),
      plan: 'התיכון ליתר (בשני המשולשים) ← CM = DM ← משולש שווה שוקיים ← זוויות הבסיס',
      rows: [
        { claim: eq('CM', 'DM'), reason: 'med-hyp', reasonChips: ['med-hyp', 'med-hyp-conv', 'midpoint'],
          why: 'CM תיכון ליתר AB במשולש ABC, ו־DM תיכון ליתר AB במשולש ABD. כל אחד מהם שווה ל־½AB — ולכן CM = DM.', work: 'CM = ½AB = DM',
          ask: 'CM ו־DM יוצאים משתי זוויות ישרות אל אמצע AB. מה ידוע על כל אחד מהם?',
          claimChips: [eq('CM', 'DM'), eq('CM', 'CD'), eq('AC', 'AD')] },
        { claim: eq(ang('MCD'), ang('MDC')), reason: 'iso-base-angles', why: 'במשולש CMD: MC = MD, ולכן הזוויות שמולן שוות.',
          claimChips: [eq(ang('MCD'), ang('MDC')), eq(ang('MCD'), ang('CMD')), eq(ang('ACM'), ang('ADM'))] },
      ] },
    { id: 'mh-c2', dir: 'prove', theorem: 'med-hyp-conv', fig: RTM(10, 80, 'ABCM', -25, true), given: 'במשולש ABC: M אמצע AB, CM = ½AB ו־∢CAB = 40°.',
      facts: [mid('M', 'AB'), H('CM', 'AB'), A('CAB', 40)], goal: A('ABC', 50),
      plan: 'התיכון שווה לחצי הצלע ← ∢ACB = 90° (המשפט ההפוך) ← סכום זוויות ← ∢ABC',
      rows: [
        { claim: R90('ACB'), reason: 'med-hyp-conv', reasonChips: ['med-hyp-conv', 'med-hyp', 'midpoint'],
          why: 'CM תיכון (M אמצע AB) והוא שווה לחצי הצלע AB: המשולש ישר זווית, והזווית הישרה היא ∢ACB — בקודקוד שממנו יוצא התיכון.',
          ask: 'CM הוא תיכון, והוא חצי מ־AB. איזו זווית זה נותן?',
          claimChips: [R90('ACB'), R90('CMB'), R90('CAB')] },
        { claim: A('ABC', 50), reason: 'angle-sum', why: 'במשולש ABC: ∢ABC = 180° − 90° − 40° = 50°.', claimChips: [A('ABC', 50), A('ABC', 40), A('ACM', 50)] },
      ] },
  ],
  alone: [
    { id: 'mh-a1', dir: 'use', theorem: 'med-hyp', fig: RTM(12, 130, 'PQRK', 200, true), given: 'במשולש PQR: ∢PRQ = 90°, K אמצע PQ.',
      facts: [R90('PRQ'), mid('K', 'PQ')], goal: eq(ang('KRQ'), ang('KQR')), plan: 'התיכון ליתר ← RK = QK ← זוויות הבסיס',
      rows: [
        { claim: eq('RK', 'QK'), reason: 'med-hyp', why: 'RK הוא התיכון ליתר PQ (K אמצע PQ, ∢R = 90°): RK = ½PQ = QK.', work: 'RK = ½PQ = QK', ask: 'מאיזו זווית יוצא RK, ולאן הוא מגיע?',
          claimChips: [eq('RK', 'QK'), eq('RK', 'RQ'), eq('PR', 'QR')] },
        { claim: eq(ang('KRQ'), ang('KQR')), reason: 'iso-base-angles', why: 'במשולש QKR: KR = KQ, ולכן הזוויות שמולן שוות.',
          claimChips: [eq(ang('KRQ'), ang('KQR')), eq(ang('KRQ'), ang('RKQ')), eq(ang('KRP'), ang('KQR'))] },
      ] },
    { id: 'mh-a2', dir: 'prove', theorem: 'med-hyp-conv', fig: RTM(12, 50, 'EFDN', 120), given: 'במשולש DEF: N אמצע EF, DN = ½EF ו־∢DEF = 25°.',
      facts: [mid('N', 'EF'), H('DN', 'EF'), A('DEF', 25)], goal: A('DFE', 65), plan: 'המשפט ההפוך ← ∢EDF = 90° ← סכום זוויות',
      rows: [
        { claim: R90('EDF'), reason: 'med-hyp-conv', why: 'DN תיכון והוא שווה לחצי הצלע EF: הזווית שממנה הוא יוצא, ∢EDF, ישרה.', ask: 'DN הוא תיכון והוא חצי מ־EF. איזו זווית זה נותן?',
          claimChips: [R90('EDF'), R90('DNF'), R90('DEF')] },
        { claim: A('DFE', 65), reason: 'angle-sum', why: 'במשולש DEF: ∢DFE = 180° − 90° − 25° = 65°.', claimChips: [A('DFE', 65), A('DFE', 25), A('EDN', 65)] },
      ] },
    { kind: 'num', id: 'mh-a3', fig: RTM(10, TH68, 'KLMN', 70), given: 'במשולש KLM: ∢KML = 90°, N אמצע KL, MN = 5 ו־KM = 6.',
      facts: [R90('KML'), mid('N', 'KL'), val(seg('MN'), 5), val(seg('KM'), 6)], marks: [R90('KML'), eq('KN', 'NL'), val(seg('MN'), 5), val(seg('KM'), 6)],
      ask: 'חשבו את LM.', of: seg('LM'), answer: 8, unit: '',
      steps: [
        { text: 'MN הוא התיכון ליתר: MN = ½KL, ולכן KL = 2 · 5 = 10', claim: val(seg('KL'), 10), reason: 'med-hyp' },
        { text: 'משפט פיתגורס במשולש KLM: KM · KM + LM · LM = KL · KL' },
        { text: '36 + LM · LM = 100, כלומר LM · LM = 64' },
        { text: 'LM = 8', claim: val(seg('LM'), 8) },
      ],
      look: ['MN', 'KL', 'KM'], lookAsk: 'קודם היתר KL (מה ידוע על MN?), ואז פיתגורס.', tool: 'med-hyp',
      wrong: { 10: 'זה היתר KL. LM הוא ניצב: אחרי היתר — פיתגורס.', 5: 'זה MN, התיכון. שאלו על הניצב LM.', 4: 'MN = 5 הוא חצי מהיתר, לא מהניצב.' } },
  ],
};

/* ── lesson 2: with quadrilaterals ────────────────────────────────────── */
// why it is true: △ABC (∢C = 90°), the median CM continued to D (M the middle of CD) → ACBD is a rectangle
const WHY_P = (() => { const P = rtm(10, 70); return { ...P, D: across(P, 'C', 'M') }; })();
const WHY_FIG = figure({ points: WHY_P, draw: ['AMB', 'CMD', 'AC', 'CB', 'BD', 'DA'], tris: ['AMC', 'BMD'] });
const RECT_O = figure({ points: { ...rc(9, 5.5), O: [4.5, 2.75] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABC'] });
// "O אמצע AC ו־BO = ½AC" in a quadrilateral that is not a parallelogram (∢ABC = 90°, but OD ≠ OB)
const KITE_LIKE = (() => {
  const O = [5, 0], B = [5 + 5 * Math.cos(-110 * RAD), 5 * Math.sin(-110 * RAD)], u = [(O[0] - B[0]) / 5, (O[1] - B[1]) / 5];
  return figure({ points: { A: [0, 0], C: [10, 0], O, B, D: [O[0] + 3 * u[0], O[1] + 3 * u[1]] }, draw: ['AOC', 'BOD', 'AB', 'BC', 'CD', 'DA'] });
})();
// משלימים calc: a parallelogram with AC = 10, BO = 5, ∢BAC = 40° (true lengths: it is a rectangle)
const K2P = { ...rc(10 * Math.cos(40 * RAD), 10 * Math.sin(40 * RAD)) };
const K2_FIG = turned(figure({ points: { ...K2P, O: [K2P.C[0] / 2, K2P.C[1] / 2] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABC'] }), 0, true);
// Q1: a 10 × 4 rectangle, only the diagonal AC, its middle O, and DO
const C1_FIG = turned(figure({ points: { ...rc(10, 4), O: [5, 2] }, draw: ['ABCDA', 'AOC', 'DO'], tris: ['AOD', 'COD'], angles: ['ADC'] }), 180);
// Q2: O the middle of AC, OB = OD = OA, ∢DAB = 90° → a rectangle by three right angles
const C2_FIG = turned(figure({ points: { ...rc(10, 6), O: [5, 3] }, draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABC', 'ADC'] }), 90);
// לבד 1: the parallelogram KLMN (a 9 × 5 rectangle), the diagonals meet at P
const A1_FIG = turned(figure({ points: { ...rc(9, 5, 'KLMN'), P: [4.5, 2.5] }, draw: ['KLMNK', 'KPM', 'LPN'], tris: ['KLM'] }), -25);
// לבד 2: the rectangle PQRS 8 × 4, only the diagonal PR, its middle T, and ST
const A2_FIG = turned(figure({ points: { ...rc(8, 4, 'PQRS'), T: [4, 2] }, draw: ['PQRSP', 'PTR', 'ST'], tris: ['SRT', 'PSR'] }), 30, true);
// לבד 3 (calc): the rectangle ABCD 14 × 5, E on AB with ∢DEC = 90°, N the middle of DC (true lengths)
const A3_FIG = figure({ points: { ...rc(14, 5), N: [7, 5], E: [7 - Math.sqrt(24), 0] }, draw: ['AEB', 'BC', 'CND', 'DA', 'DE', 'EC', 'EN'] });
const L2 = {
  id: 'quads', n: 2, name: 'בשילוב מרובעים', theorem: 'med-hyp', introduces: [],
  intro: [
    { title: 'למה המשפט נכון?', fig: WHY_FIG, marks: [R90('ACB'), eq('AM', 'MB'), eq('CM', 'MD')],
      text: 'ממשיכים את התיכון CM עד D, כך ש־M אמצע CD.\nהאלכסונים של ACBD חוצים זה את זה — **מקבילית**. ויש בה זווית ישרה (∢C) — **מלבן**.\nבמלבן האלכסונים שווים: CD = AB. ולכן CM, חצי מ־CD, שווה לחצי מ־AB.' },
    { title: 'ובכל מלבן', fig: RECT_O, marks: [R90('ABC'), eq('AO', 'OC')],
      text: 'ABCD מלבן, והאלכסונים נחתכים ב־O. המשולש ABC ישר זווית (∢B), ו־O אמצע היתר AC.\nלכן **BO הוא התיכון ליתר**, ו־BO = ½AC.\nבשאלות של השיעור משתמשים בשני הכיוונים: **מלבן ← תיכון ליתר**, ו**תיכון שהוא חצי הצלע ← זווית ישרה ← מלבן**.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['rect-by-right', 'rect-by-diags'],
    problem: {
      id: 'q-ex', dir: 'prove', theorem: 'rect-by-right', fig: WHY_FIG,
      given: 'במשולש ABC: ∢ACB = 90°, M אמצע AB. ממשיכים את CM עד D, כך ש־M אמצע CD.',
      facts: [R90('ACB'), mid('M', 'AB'), mid('M', 'CD')], goal: eq('CM', 'AM'),
      plan: 'M אמצע שני האלכסונים ← מקבילית · זווית ישרה ← מלבן · האלכסונים שווים ← CM = AM (זה המשפט!)',
      stages: [
        { title: 'שלב א: מלבן', goal: RECT('ACBD'), rows: [
          { claim: PG('ACBD'), reason: 'pgram-by-diags', claimChips: PCH('ACBD'), why: 'M אמצע AB וגם אמצע CD: האלכסונים של ACBD חוצים זה את זה — מקבילית.' },
          { claim: RECT('ACBD'), reason: 'rect-by-right', claimChips: RCH('ACBD'), why: 'ACBD מקבילית, ויש בה זווית ישרה: ∢ACB = 90° — ולכן היא מלבן.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CM', 'AM'), rows: [
          { claim: eq('CM', 'AM'), reason: 'rect-diags', claimChips: [eq('CM', 'AM'), eq('CM', 'AC'), eq('AC', 'CB')],
            why: 'האלכסונים במלבן שווים: CD = AB. CM חצי מ־CD ו־AM חצי מ־AB — ולכן CM = AM. זה בדיוק המשפט: התיכון ליתר = ½ היתר.', work: 'CM = ½CD = ½AB = AM' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'q-p1', kind: 'which', q: 'ABCD מלבן, והאלכסונים נחתכים ב־O. מה הקטע BO במשולש ABC?', fig: RECT_O, marks: [R90('ABC')],
      choices: ['התיכון ליתר AC', 'הגובה ליתר AC', 'חוצה הזווית ∢B'], answer: 0,
      why: 'O אמצע AC (מלבן הוא מקבילית, והאלכסונים חוצים זה את זה), ו־∢ABC = 90°. לכן BO הוא התיכון ליתר — ו־BO = ½AC.' },
    { id: 'q-p2', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD מקבילית, האלכסונים נחתכים ב־O, ו־BO = ½AC. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'O אמצע AC, אז BO תיכון במשולש ABC, והוא חצי מ־AC: לפי המשפט ההפוך ∢ABC = 90°. מקבילית שבה יש זווית ישרה — מלבן.' },
    { id: 'q-p3', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים נחתכים ב־O. O אמצע AC ו־BO = ½AC, ולא ידוע שזו מקבילית. האם ABCD בטוח מלבן?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'נובע ש־∢ABC = 90° (המשפט ההפוך). אבל בלי מקבילית, זווית ישרה אחת לא מספיקה למלבן.',
      counter: { fig: KITE_LIKE, marks: [eq('AO', 'OC'), H('BO', 'AC')], note: '∢ABC = 90°, אבל OD קצר מ־OB: ABCD לא מקבילית — ולא מלבן.' } },
  ],
  calc: [
    { kind: 'num', id: 'q-k1', fig: K2_FIG, given: `${PGT('ABCD')}. האלכסונים נחתכים ב־O, AC = 10, BO = 5 ו־∢BAC = 40°.`,
      facts: [...PGF('ABCD'), on('O', 'AC'), on('O', 'BD'), val(seg('AC'), 10), val(seg('BO'), 5), A('BAC', 40)],
      marks: [par('AB', 'DC'), par('AD', 'BC'), val(seg('AC'), 10), val(seg('BO'), 5), A('BAC', 40)],
      ask: 'חשבו את ∢ACB.', of: ang('ACB'), answer: 50, unit: '°',
      steps: [
        { text: 'במקבילית האלכסונים חוצים זה את זה: O אמצע AC', claim: mid('O', 'AC'), reason: 'pgram-diags' },
        { text: 'BO = 5 = ½ · 10: BO תיכון במשולש ABC, והוא חצי מ־AC', claim: H('BO', 'AC') },
        { text: 'לפי המשפט ההפוך: ∢ABC = 90°', claim: R90('ABC'), reason: 'med-hyp-conv' },
        { text: 'סכום הזוויות במשולש ABC: ∢ACB = 180° − 90° − 40°' },
        { text: 'ולכן ∢ACB = 50°', claim: A('ACB', 50), reason: 'angle-sum' },
      ],
      look: ['AO', 'OC', 'BO', '∢ABC'], lookAsk: 'מה O עושה ל־AC במקבילית? ואיזה חלק מ־AC הוא BO?', tool: 'med-hyp-conv',
      wrong: { 40: 'זו ∢BAC עצמה. שאלו על ∢ACB.', 90: 'זו ∢ABC — הזווית הישרה. שאלו על ∢ACB.', 140: 'חסרה זווית במשולש ABC: ∢ABC = 90°.' } },
  ],
  complete: [
    { id: 'q-c1', dir: 'use', theorem: 'med-hyp', fig: C1_FIG, given: 'ABCD מלבן. O אמצע האלכסון AC.',
      facts: [RECT('ABCD'), mid('O', 'AC')], goal: eq(ang('ODA'), ang('OAD')),
      plan: 'זווית ישרה במלבן ← DO תיכון ליתר ← DO = AO ← זוויות הבסיס',
      rows: [
        { claim: R90('ADC'), reason: 'rect-def', why: '∢ADC היא ∢D של המלבן: כל הזוויות במלבן ישרות. לכן המשולש ADC ישר זווית, והיתר שלו הוא AC.',
          claimChips: [R90('ADC'), R90('AOD'), R90('DAC')] },
        { claim: eq('DO', 'AO'), reason: 'med-hyp', reasonChips: ['med-hyp', 'midpoint', 'rect-def'],
          why: 'במשולש ADC (ישר זווית ב־D) O אמצע היתר AC: DO הוא התיכון ליתר, ולכן DO = ½AC = AO.', work: 'DO = ½AC = AO',
          claimChips: [eq('DO', 'AO'), eq('DO', 'AD'), eq('AD', 'DC')] },
        { claim: eq(ang('ODA'), ang('OAD')), reason: 'iso-base-angles', why: 'במשולש AOD: OD = OA, ולכן הזוויות שמולן שוות.',
          claimChips: [eq(ang('ODA'), ang('OAD')), eq(ang('ODA'), ang('AOD')), eq(ang('ODC'), ang('OAD'))] },
      ] },
    { id: 'q-c2', dir: 'prove', theorem: 'med-hyp-conv', fig: C2_FIG, given: 'במרובע ABCD: O אמצע האלכסון AC, OB = OA, OD = OA ו־∢DAB = 90°.',
      facts: [mid('O', 'AC'), eq('OB', 'OA'), eq('OD', 'OA'), R90('DAB')], goal: RECT('ABCD'),
      plan: 'BO תיכון שהוא חצי AC ← ∢B = 90° · גם DO ← ∢D = 90° · עם ∢A: שלוש זוויות ישרות ← מלבן',
      rows: [
        { claim: R90('ABC'), reason: 'med-hyp-conv', why: 'במשולש ABC: O אמצע AC, ו־BO = AO = ½AC. התיכון שווה לחצי הצלע שהוא חוצה — ∢ABC = 90°.',
          claimChips: [R90('ABC'), R90('AOB'), R90('BAC')] },
        { claim: R90('ADC'), reason: 'med-hyp-conv', why: 'כך גם במשולש ADC: DO תיכון, ו־DO = AO = ½AC — ∢ADC = 90°.',
          claimChips: [R90('ADC'), R90('AOD'), R90('DCA')] },
        { claim: RECT('ABCD'), reason: 'rect-by-3right', reasonChips: ['rect-by-3right', 'rect-by-right', 'med-hyp-conv'], claimChips: RCH('ABCD'),
          why: 'שלוש זוויות ישרות: ∢A (נתון), ∢B ו־∢D — ולכן ABCD מלבן.' },
      ] },
  ],
  alone: [
    { id: 'q-a1', dir: 'prove', theorem: 'med-hyp-conv', fig: A1_FIG, given: `${PGT('KLMN')}. האלכסונים נחתכים ב־P, ו־LP = ½KM.`,
      facts: [...PGF('KLMN'), on('P', 'KM'), on('P', 'LN'), H('LP', 'KM')], goal: RECT('KLMN'),
      plan: 'P אמצע KM ← LP תיכון שהוא חצי KM ← ∢KLM = 90° ← מקבילית עם זווית ישרה',
      rows: [
        { claim: eq('KP', 'PM'), reason: 'pgram-diags', why: 'KLMN מקבילית: האלכסונים חוצים זה את זה, ולכן KP = PM.', ask: 'P מפגש האלכסונים של המקבילית. מה הם עושים זה לזה?',
          claimChips: [eq('KP', 'PM'), eq('KP', 'LP'), eq('KL', 'LM')] },
        { claim: R90('KLM'), reason: 'med-hyp-conv', why: 'במשולש KLM: LP תיכון (P אמצע KM), ו־LP = ½KM — ולכן ∢KLM = 90°.', ask: 'LP הוא תיכון במשולש KLM, והוא חצי מ־KM. איזו זווית זה נותן?',
          claimChips: [R90('KLM'), R90('KPL'), R90('LKM')] },
        { claim: RECT('KLMN'), reason: 'rect-by-right', claimChips: RCH('KLMN'), why: 'KLMN מקבילית, ויש בה זווית ישרה (∢L) — מלבן.' },
      ] },
    { id: 'q-a2', dir: 'use', theorem: 'med-hyp', fig: A2_FIG, given: 'PQRS מלבן. T אמצע האלכסון PR.',
      facts: [RECT('PQRS'), mid('T', 'PR')], goal: eq(ang('TSR'), ang('TRS')),
      plan: 'זווית ישרה במלבן ← ST תיכון ליתר ← ST = RT ← זוויות הבסיס',
      rows: [
        { claim: R90('PSR'), reason: 'rect-def', why: '∢PSR היא ∢S של המלבן: ישרה. המשולש PSR ישר זווית, והיתר שלו PR.', ask: 'איזו זווית של המלבן נמצאת במשולש PSR?',
          claimChips: [R90('PSR'), R90('STR'), R90('SPR')] },
        { claim: eq('ST', 'RT'), reason: 'med-hyp', why: 'במשולש PSR (ישר זווית ב־S) T אמצע היתר PR: ST = ½PR = RT.', work: 'ST = ½PR = RT', ask: 'ST יוצא מהזווית הישרה אל אמצע PR. מה ידוע עליו?',
          claimChips: [eq('ST', 'RT'), eq('ST', 'SR'), eq('PS', 'SR')] },
        { claim: eq(ang('TSR'), ang('TRS')), reason: 'iso-base-angles', why: 'במשולש SRT: TS = TR, ולכן הזוויות שמולן שוות.',
          claimChips: [eq(ang('TSR'), ang('TRS')), eq(ang('TSR'), ang('STR')), eq(ang('PSR'), ang('TRS'))] },
      ] },
    { kind: 'num', id: 'q-a3', fig: A3_FIG, given: 'ABCD מלבן, AB = 14. E על AB כך ש־∢DEC = 90°, ו־N אמצע DC.',
      facts: [RECT('ABCD'), val(seg('AB'), 14), on('E', 'AB'), R90('DEC'), mid('N', 'DC')], marks: [R90('DEC'), eq('DN', 'NC'), val(seg('AB'), 14)],
      ask: 'חשבו את EN.', of: seg('EN'), answer: 7, unit: '',
      steps: [
        { text: 'מלבן הוא מקבילית, וצלעות נגדיות שוות: DC = AB = 14', claim: val(seg('DC'), 14), reason: 'pgram-sides' },
        { text: 'EN הוא התיכון ליתר DC במשולש DEC (∢E = 90°): EN = ½DC = 7', claim: val(seg('EN'), 7), reason: 'med-hyp' },
      ],
      look: ['DC', 'AB', 'EN'], lookAsk: 'במשולש DEC: מהו היתר? ומה ידוע על EN?', tool: 'med-hyp',
      wrong: { 14: 'זה DC — כל היתר. EN הוא חצי ממנו.', 28: 'הפוך: התיכון הוא חצי מהיתר, לא פי 2.', 5: 'זה AD. EN יוצא מהזווית הישרה ∢DEC.' } },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
// exam: △ABC with ∢C = 90°, M the middle of AB, MK ⊥ AC, ML ⊥ BC → CKML is a rectangle, KL = CM = ½AB
function examFig(a, b, deg = 0, flip = false) {
  const P = { C: [0, 0], A: [a, 0], B: [0, b], M: [a / 2, b / 2], K: [a / 2, 0], L: [0, b / 2] };
  return turned(figure({ points: P, draw: ['CKA', 'AMB', 'BLC', 'MK', 'ML', 'CM', 'KL'], angles: ['ACB', 'MKC', 'MLC'], long: ['AB'] }), deg, flip);
}
const EXAM = {
  id: 'exam', dir: 'use', theorem: 'med-hyp', fig: examFig(8, 6, 0, true),
  given: 'במשולש ABC: ∢ACB = 90°, M אמצע AB. K על AC ו־L על BC, כך ש־MK ⊥ AC ו־ML ⊥ BC.',
  facts: [R90('ACB'), mid('M', 'AB'), on('K', 'AC'), on('L', 'BC'), perp('MK', 'AC'), perp('ML', 'BC')],
  plan: 'שלוש זוויות ישרות ← CKML מלבן · האלכסונים במלבן שווים ← KL = CM · התיכון ליתר ← KL = ½AB',
  parts: [
    { label: 'א', goal: RECT('CKML'), rows: [
      { claim: R90('MKC'), reason: 'perp-def', why: 'MK ⊥ AC, ולכן ∢MKC = 90°.', claimChips: [R90('MKC'), R90('KMC'), A('MKC', 45)] },
      { claim: R90('MLC'), reason: 'perp-def', why: 'ML ⊥ BC, ולכן ∢MLC = 90°.', claimChips: [R90('MLC'), R90('LMC'), R90('MKL')] },
      { claim: RECT('CKML'), reason: 'rect-by-3right', claimChips: RCH('CKML'), ask: 'כמה זוויות ישרות כבר ידועות במרובע CKML?',
        why: 'במרובע CKML שלוש זוויות ישרות: ∢C (נתון), ∢K ו־∢L — ולכן הוא מלבן.' },
    ] },
    { label: 'ב', goal: H('KL', 'AB'), rows: [
      { claim: eq('KL', 'CM'), reason: 'rect-diags', claimChips: [eq('KL', 'CM'), eq('KL', 'KM'), eq('CK', 'CL')], ask: 'KL ו־CM הם האלכסונים של המלבן CKML. מה ידוע עליהם?',
        why: 'KL ו־CM הם האלכסונים של המלבן CKML, והאלכסונים במלבן שווים.' },
      { claim: H('KL', 'AB'), reason: 'med-hyp', claimChips: [H('KL', 'AB'), H('KL', 'AC'), H('CK', 'AB')], ask: 'CM יוצא מהזווית הישרה ∢C אל אמצע AB. מה ידוע עליו?',
        why: 'CM הוא התיכון ליתר במשולש ABC, ולכן CM = ½AB. ו־KL = CM — לכן KL = ½AB.', work: 'KL = CM = ½AB' },
    ] },
  ],
};
// master: △KLM with N the middle of KL and MN = ½KL; P on the continuation of MN with N the middle of MP → KMLP is a
// rectangle (the converse + a parallelogram); part ב: ∢NML = x → ∢MKL = 90° − x (on later tries: other angles)
function masterFig(x) {
  const P = rtm(10, 180 - 2 * x, 'KLMN');                 // ∢L = 90° − th/2 = x
  // turned by x + 10°: the side ML almost level (it lies at −x), so the rectangle fills a wide box (check 3 g9d #23)
  return turned(figure({ points: { ...P, P: across(P, 'M', 'N') }, draw: ['KNL', 'MNP', 'KM', 'ML', 'LP', 'PK'], tris: ['KNM', 'LNM'], angles: ['KML'] }), x + 10);
}
const masterCalc = (x) => ({
  given: `∢NML = ${x}°.`, facts: [A('NML', x)], answer: 90 - x,
  wrong: { [x]: `זו ∢NML (או ∢NLM). שאלו על ∢MKL.`, 90: 'זו ∢KML — הזווית הישרה מסעיף א.', [2 * x]: `זו ∢MNK. שאלו על ∢MKL.` },
  steps: [
    { text: `MN = ½KL = NL, ולכן במשולש MNL: ∢NLM = ∢NML = ${x}°`, claim: A('NLM', x), reason: 'iso-base-angles' },
    { text: 'לפי סעיף א ∢KML = 90°', claim: R90('KML'), reason: 'med-hyp-conv' },
    { text: `סכום הזוויות במשולש KML: ∢MKL = 180° − 90° − ${x}°` },
    { text: `ולכן ∢MKL = ${90 - x}°`, claim: A('MKL', 90 - x), reason: 'angle-sum' },
  ],
});
const MASTER = {
  id: 'master', dir: 'prove', theorem: 'med-hyp-conv', fig: masterFig(34),
  variants: [{ fig: masterFig(28), parts: { ב: masterCalc(28) } }, { fig: masterFig(40), parts: { ב: masterCalc(40) } }],
  given: 'במשולש KLM: N אמצע KL, ו־MN = ½KL. ממשיכים את MN עד P, כך ש־N אמצע MP.',
  facts: [mid('N', 'KL'), H('MN', 'KL'), mid('N', 'MP')],
  plan: 'N אמצע שני האלכסונים ← מקבילית · המשפט ההפוך ← ∢KML = 90° · מקבילית עם זווית ישרה ← מלבן',
  parts: [
    { label: 'א', goal: RECT('KMLP'), rows: [
      { claim: PG('KMLP'), reason: 'pgram-by-diags', claimChips: PCH('KMLP'), ask: 'N אמצע KL וגם אמצע MP. מה זה אומר על האלכסונים של KMLP?',
        why: 'N אמצע KL וגם אמצע MP: האלכסונים של KMLP חוצים זה את זה — מקבילית.' },
      { claim: R90('KML'), reason: 'med-hyp-conv', claimChips: [R90('KML'), R90('MNL'), R90('MKL')], ask: 'MN הוא תיכון במשולש KLM, והוא חצי מ־KL. איזו זווית זה נותן?',
        why: 'במשולש KLM: MN תיכון, והוא שווה לחצי הצלע KL שהוא חוצה — ולכן ∢KML = 90°.' },
      { claim: RECT('KMLP'), reason: 'rect-by-right', claimChips: RCH('KMLP'), why: 'KMLP מקבילית, ויש בה זווית ישרה (∢M) — מלבן.' },
    ] },
    { label: 'ב', kind: 'num', given: '∢NML = 34°.', facts: [A('NML', 34)],
      ask: 'חשבו את ∢MKL.', of: ang('MKL'), answer: 56, unit: '°',
      steps: [
        { text: 'MN = ½KL = NL, ולכן במשולש MNL: ∢NLM = ∢NML = 34°', claim: A('NLM', 34), reason: 'iso-base-angles' },
        { text: 'לפי סעיף א ∢KML = 90°', claim: R90('KML'), reason: 'med-hyp-conv' },
        { text: 'סכום הזוויות במשולש KML: ∢MKL = 180° − 90° − 34°' },
        { text: 'ולכן ∢MKL = 56°', claim: A('MKL', 56), reason: 'angle-sum' },
      ],
      look: ['MN', 'NL', '∢NLM', '∢KML'], lookAsk: 'מה ידוע על MN ו־NL? ומה ידוע על ∢KML מסעיף א?', tool: 'med-hyp-conv',
      wrong: { 34: 'זו ∢NML (או ∢NLM). שאלו על ∢MKL.', 90: 'זו ∢KML — הזווית הישרה מסעיף א.', 68: 'זו ∢MNK. שאלו על ∢MKL.' } },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = RTM(10, 100, 'ABCM', 180);
const MEMORY = [
  // התיכון ליתר
  { id: 'm-mh-1', theorem: 'med-hyp', kind: 'which', q: 'במשולש ABC: ∢C = 90° ו־M אמצע AB. לפי מה CM = ½AB?', fig: MF, marks: [R90('ACB'), eq('AM', 'MB')],
    choices: ['במשולש ישר זווית התיכון ליתר שווה למחצית היתר', 'משולש שבו התיכון שווה למחצית הצלע אותה הוא מחלק, הוא משולש ישר זווית', 'הגדרת תיכון'], answer: 0,
    why: 'יודעים שיש זווית ישרה, ומקבלים אורך — זה המשפט. בהפוך יודעים את האורך, ומקבלים זווית ישרה.' },
  { id: 'm-mh-2', theorem: 'med-hyp', kind: 'complete', q: 'השלימו: במשולש ישר זווית ___ שווה למחצית היתר.', choices: ['התיכון ליתר', 'הגובה ליתר', 'כל ניצב'], answer: 0,
    why: 'התיכון — הקטע מהזווית הישרה לאמצע היתר. הגובה ליתר קצר ממנו (חוץ ממשולש ישר זווית ושווה שוקיים).' },
  { id: 'm-mh-3', theorem: 'med-hyp', kind: 'follows', q: 'במשולש ישר זווית היתר 22. מה אורך התיכון ליתר?', choices: ['11', '22', '44'], answer: 0,
    why: 'חצי מהיתר: 22 / 2 = 11.' },
  { id: 'm-mh-4', theorem: 'med-hyp', kind: 'enough', q: 'במשולש ABC אין זווית ישרה. M אמצע AB ו־AB = 10. האם בטוח CM = 5?', choices: ['לא בהכרח', 'כן'], answer: 0,
    why: 'המשפט מדבר רק על משולש ישר זווית.',
    counter: { fig: NOT_RIGHT, marks: [val(seg('AM'), 5), val(seg('MB'), 5)], note: 'M אמצע AB (AB = 10), אבל ∢C אינה ישרה — ו־CM קצר מ־5.' } },
  { id: 'm-mh-5', theorem: 'med-hyp', kind: 'follows', q: 'במשולש ABC: ∢C = 90°, ו־M אמצע AB. מה נכון?', choices: ['CM = AM = BM', 'CM = AC', 'CM ⊥ AB'], answer: 0,
    why: 'CM = ½AB, וגם AM ו־BM הם חצאים של AB: שלושת הקטעים מ־M שווים.' },
  // המשפט ההפוך
  { id: 'm-mhc-1', theorem: 'med-hyp-conv', kind: 'which', q: 'במשולש ABC: M אמצע AB ו־CM = ½AB. לפי מה ∢ACB = 90°?', fig: MF, marks: [eq('AM', 'MB'), H('CM', 'AB')],
    choices: ['משולש שבו התיכון שווה למחצית הצלע אותה הוא מחלק, הוא משולש ישר זווית', 'במשולש ישר זווית התיכון ליתר שווה למחצית היתר', 'סכום הזוויות במשולש'], answer: 0,
    why: 'יודעים את האורך של התיכון ומקבלים זווית ישרה — זה המשפט ההפוך.' },
  { id: 'm-mhc-2', theorem: 'med-hyp-conv', kind: 'complete', q: 'השלימו: משולש שבו התיכון שווה למחצית הצלע אותה הוא מחלק, הוא משולש ___.', choices: ['ישר זווית', 'שווה שוקיים', 'שווה צלעות'], answer: 0,
    why: 'ישר זווית — והזווית הישרה בקודקוד שממנו יוצא התיכון.' },
  { id: 'm-mhc-3', theorem: 'med-hyp-conv', kind: 'follows', q: 'במשולש KLM: N אמצע KL, ו־MN = KN = NL. איזו זווית ישרה?', choices: ['∢KML', '∢MNL', '∢MKL'], answer: 0,
    why: 'MN תיכון לצלע KL והוא חצי ממנה. הזווית הישרה בקודקוד שממנו יוצא התיכון: M.' },
  { id: 'm-mhc-4', theorem: 'med-hyp-conv', kind: 'enough', q: 'במשולש ABC: M נקודה על AB (לא ידוע שהיא האמצע), ו־CM = ½AB. האם בטוח ∢C = 90°?', choices: ['לא בהכרח', 'כן'], answer: 0,
    why: 'המשפט ההפוך מדבר על תיכון: M חייבת להיות אמצע AB.',
    counter: { fig: NOT_MID, marks: [val(seg('CM'), 5), val(seg('AB'), 10)], note: 'CM = 5 = ½AB, אבל M אינה אמצע AB — ו־∢C אינה ישרה.' } },
];

/* hint 1's question for the reasons problem.js does not know */
const ASKS = {
  'med-hyp': 'יש כאן זווית ישרה ואמצע של היתר. מה ידוע על הקטע ביניהם?',
  'med-hyp-conv': 'יש כאן תיכון שאורכו חצי מהצלע שהוא חוצה. מה זה אומר על הזווית שממנה הוא יוצא?',
  'rect-def': 'אילו זוויות של המלבן יש כאן? מה ידוע על כל זווית במלבן?',
  'rect-diags': 'אלה קטעים על האלכסונים של המלבן. מה ידוע על האלכסונים במלבן?',
  'rect-by-3right': 'כמה זוויות ישרות כבר ידועות?',
  'rect-by-right': 'כבר הוכחנו שזו מקבילית? יש בה זווית ישרה?',
  'pgram-diags': 'O מפגש האלכסונים של המקבילית. מה האלכסונים עושים זה לזה?',
  'pgram-by-diags': 'אילו קטעים הם האלכסונים של המרובע? מה ידוע על נקודת החיתוך שלהם?',
  'iso-base-angles': 'במשולש יש שתי צלעות שוות. מה ידוע על הזוויות שמולן?',
  'perp-def': 'מה אומר "מאונך" על הזוויות בנקודת החיתוך?',
  'angle-sum': 'כמה מעלות חסרות במשולש?',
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
  id: 'g9-median-hyp', grade: 9, n: 10, name: 'התיכון ליתר במשולש ישר זווית', when: 'אפריל', months: [4],
  reasons: ['given', 'midpoint', 'median', 'altitude', 'perp-def', 'common-side', 'vertical', 'adjacent', 'angle-sum',
    'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles', 'r30', 'r30-conv',
    'pgram-sides', 'pgram-diags', 'pgram-by-sides', 'pgram-by-pair', 'pgram-by-diags',
    'rect-def', 'rect-pgram', 'rect-diags', 'rect-by-3right', 'rect-by-right', 'rect-by-diags', 'med-hyp', 'med-hyp-conv'],
  cards: ['med-hyp', 'med-hyp-conv', 'rect', 'rect-def', 'rect-diags', 'rect-by-3right', 'rect-by-right', 'pgram-diags', 'pgram-by-diags', 'iso-base-angles'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
