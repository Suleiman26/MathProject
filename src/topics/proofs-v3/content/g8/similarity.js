/* Grade 8 · chapter 5: דמיון משולשים (מרץ–אפריל, פריסת משרד החינוך תשפ"ז). Data only; content/content.test.mjs proves
   every given and every line on its drawing, and checks every calculation's answer on the drawing's lengths.
   Lessons: 1 משולשים דומים וסדר הקודקודים · 2 משפט ז.ז · 3 יחס הדמיון: מוצאים צלע חסרה (questions + calculations) ·
   4 דמיון ואז חישוב, then "כמו במבחן" (part א a proof, part ב a calculation) and the later-day master question.
   Grade 8 learns ONE similarity theorem, ז.ז (docs/proofs/ministry-theorems.md N2: "There is no צ.ז.צ or צ.צ.צ
   similarity theorem in middle school"). Wording: N1 (definition) and N2 (ז.ז) word for word; the side-ratio card is
   built from N1 + N1a ("יחס זה נקרא יחס הדמיון") and marked unofficial. The angle pairs come only from: a common
   angle, vertical angles, angles between parallel lines (corresponding / alternate), two given angles — never from the
   angle sum (that card belongs to chapter 3). Checking rules: model/rules/similarity.js.
   Lengths: the drawings of the calculation questions are drawn in true lengths (1 unit = 1), so every number written
   is the real length on the drawing. No decimals in the texts (a "1.5" would be split by the RTL maths islands). */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, sim, cong, ratio, par, on, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const DEG = Math.PI / 180;
const pol = (r, deg, o = [0, 0]) => [o[0] + r * Math.cos(deg * DEG), o[1] + r * Math.sin(deg * DEG)];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** A triangle [P0, P1, P2] from its three sides: |P0P1| = s01, |P1P2| = s12, |P2P0| = s20 (P1 at the origin, P2 on the x axis). */
function tri3(s01, s12, s20) {
  const x = (s01 * s01 + s12 * s12 - s20 * s20) / (2 * s12);
  return [[x, Math.sqrt(s01 * s01 - x * x)], [0, 0], [s12, 0]];
}
/** A copy of points: mirrored (flip), scaled by k, turned by deg about the origin, moved by d. */
const copy = (pts, k, deg, flip, d) => pts.map(([x, y]) => {
  const X = (flip ? -x : x) * k, Y = y * k, c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  return [X * c - Y * s + d[0], X * s + Y * c + d[1]];
});
/** Two separate triangles: n1 on `base`, n2 = a scaled (k), turned, maybe mirrored copy — so △n1 ∼ △n2 in this order. */
function pair(n1, n2, base, k, deg, flip, d) {
  const b2 = copy(base, k, deg, flip, d), points = {};
  [...n1].forEach((q, i) => { points[q] = base[i]; });
  [...n2].forEach((q, i) => { points[q] = b2[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** Two triangles with one pair of equal angles only (at the first corner): NOT similar. */
function onePair(n1, n2, a, b, deg, c, e, d) {
  const P = [pol(0, 0), [a, 0], pol(b, deg)].map(([x, y]) => [x, y]);
  const Q = [[0, 0], [c, 0], pol(e, deg)].map(([x, y]) => [x + d[0], y + d[1]]);
  const points = {};
  [...n1].forEach((q, i) => { points[q] = P[i]; });
  [...n2].forEach((q, i) => { points[q] = Q[i]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** A triangle n[0] n[1] n[2] with n[3] on n0n1 and n[4] on n0n2 at the same fraction t: n3n4 ∥ n1n2. */
function nest(A, B, C, t, names = 'ABCDE') {
  const [a, b, c, d, e] = [...names];
  return figure({ points: { [a]: A, [b]: B, [c]: C, [d]: lerp(A, B, t), [e]: lerp(A, C, t) }, draw: [a + d + b, a + e + c, b + c, d + e], tris: [a + d + e, a + b + c], long: [a + b, a + c] });
}
/** Segments n0n3 and n1n2 crossing at n4 = O, with n0n1 ∥ n2n3 ("bow tie"): OA = a, OB = b, the far side k times bigger. */
function bow(a, b, k, th1, th2, names = 'ABCDO') {
  const [A, B, C, Dn, O] = [...names];
  const points = { [O]: [0, 0], [A]: pol(a, th1), [B]: pol(b, th2), [Dn]: pol(k * a, th1 + 180), [C]: pol(k * b, th2 + 180) };
  return figure({ points, draw: [A + O + Dn, B + O + C, A + B, C + Dn], tris: [A + O + B, Dn + O + C] });
}
/** A right angle at n2 (= C) of △n0 n1 n2 (A top, B right), n4 on n0n2 and n3 on n0n1 with n4n3 ⊥ n0n2: △AED ∼ △ACB. */
function rightIn(h, w, e, names = 'ABCDE') {
  const [A, B, C, Dn, E] = [...names];
  const points = { [C]: [0, 0], [B]: [w, 0], [A]: [0, h], [E]: [0, e], [Dn]: [(w * (h - e)) / h, e] };
  return figure({ points, draw: [A + E + C, A + Dn + B, C + B, Dn + E], tris: [A + E + Dn, A + C + B], long: [A + C, A + B] });
}
/** D on AB with AD = d and E on AC with AE = e, where ∢AED = ∢ABC (AD·AB = AE·AC): △AED ∼ △ABC, the "crossed" case. */
function crossed(ab, ac, d, e, angA, turn, names = 'ABCDE') {
  const [A, B, C, Dn, E] = [...names];
  const u = turn - angA / 2, v = turn + angA / 2;
  const points = { [A]: [0, 0], [B]: pol(ab, u), [C]: pol(ac, v), [Dn]: pol(d, u), [E]: pol(e, v) };
  return figure({ points, draw: [A + Dn + B, A + E + C, B + C, Dn + E], tris: [A + E + Dn, A + B + C], long: [A + B, A + C] });
}
/** △ABC with the right angle at C and D on AB the foot of the altitude from C: AC = b, AB = c (AD = b²/c). */
function altFoot(b, c) {
  const ad = (b * b) / c;
  return figure({ points: { A: [0, 0], B: [c, 0], D: [ad, 0], C: [ad, Math.sqrt(b * b - ad * ad)] }, draw: ['ADB', 'AC', 'BC', 'CD'], tris: ['ADC', 'ACB'], long: ['AB'] });
}

// base triangles (no two sides or angles look equal)
const T60 = tri3(6, 8, Math.sqrt(52));        // AB = 6, BC = 8, ∢B = 60°
const T12 = tri3(12, 10, 9);                  // 12 · 10 · 9
const T58 = tri3(5, 7, 8);                    // 5 · 7 · 8
const T47 = tri3(4, 7, 5);                    // 4 · 7 · 5: ∢A ≈ 101° (5.6 gave 92°, which looked right)

/* ── the chapter's cards ───────────────────────────────────────────────── */
const DEF_FIG = pair('ABC', 'DEF', T60, 1.5, 0, false, [13, 0]);
const AA_FIG = pair('ABC', 'DEF', T12, 0.6, 0, false, [14, 0]);
const RATIO_FIG = nest(...tri3(10, 15, 13), 0.4);
export const CARDS = [
  {
    id: 'sim-def', short: 'הגדרת משולשים דומים', name: 'הגדרה', group: 'definition', src: 'N1',
    plain: 'דומים = אותה צורה בגודל אחר: כל הזוויות שוות בהתאמה, וכל הצלעות גדלות פי אותו מספר.',
    if: 'משולשים דומים הם משולשים', then: 'שבהם לכל זווית במשולש אחד יש זווית ששווה לה במשולש האחר, וקיים יחס שווה בין שלושת זוגות הצלעות המתאימות (צלעות מתאימות נמצאות מול זוויות שוות).',
    when: 'כתוב (או הוכחנו) △ABC ∼ △DEF, וצריך שתי זוויות שוות: לפי הסדר, A מתאים ל־D, B ל־E ו־C ל־F.',
    fig: DEF_FIG, marks: [sim('ABC', 'DEF')], example: { claim: eq(ang('ABC'), ang('DEF')), reason: 'sim-def' },
  },
  {
    id: 'aa', short: 'ז.ז', name: 'משפט דמיון', group: 'theorem', src: 'N2',
    plain: 'שתי זוויות במשולש אחד שוות לשתי זוויות במשולש האחר? המשולשים דומים. (אז גם הזווית השלישית שווה.)',
    if: 'אם לשני משולשים זוויות שוות,', then: 'אז הם דומים.',
    when: 'מוצאים שני זוגות של זוויות שוות: זווית משותפת, זוויות קדקודיות, זוויות בין ישרים מקבילים, זוויות ישרות, או נתון.',
    fig: AA_FIG, marks: [eq(ang('BAC'), ang('EDF')), eq(ang('ABC'), ang('DEF'))], example: { claim: sim('ABC', 'DEF'), reason: 'aa' },
  },
  {
    id: 'sim-ratio', short: 'יחס הדמיון', name: 'נובע מדמיון: צלעות מתאימות', group: 'follows', src: 'N1, N1a', unofficial: true,
    plain: 'המשולשים דומים? היחס בין כל צלע לצלע המתאימה לה שווה. המספר הזה הוא יחס הדמיון.',
    if: 'במשולשים דומים,', then: 'קיים יחס שווה בין שלושת זוגות הצלעות המתאימות. יחס זה נקרא יחס הדמיון.',
    when: 'אחרי שהוכחנו דמיון, וצריך יחס בין צלעות — או לחשב צלע חסרה.',
    fig: RATIO_FIG, marks: [sim('ADE', 'ABC')], example: { claim: ratio([['AD', 'AB'], ['DE', 'BC']]), reason: 'sim-ratio' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: similar triangles and the order of the vertices ────────── */
const L1 = {
  id: 'order', n: 1, name: 'משולשים דומים וסדר הקודקודים', theorem: 'sim-def', introduces: ['sim-def', 'sim-ratio'],
  intro: [
    { title: 'מה זה משולשים דומים?', fig: DEF_FIG, marks: [sim('ABC', 'DEF')],
      text: 'משולשים **דומים** הם משולשים באותה צורה: אחד הוא הגדלה (או הקטנה) של השני.\nכל הזוויות שוות בהתאמה, וכל הצלעות גדלות **פי אותו מספר**. כותבים: △ABC ∼ △DEF.' },
    { title: 'הסדר חשוב',
      text: 'כמו בחפיפה, הסדר של האותיות הוא ההתאמה: △ABC ∼ △DEF אומר ש־A מתאים ל־D, B ל־E ו־C ל־F.\nלכן ∢B = ∢E. הצלעות המתאימות: AB ו־DE, BC ו־EF, CA ו־FD.' },
    { title: 'יחס הדמיון',
      text: 'הצלעות לא שוות — אבל היחס ביניהן שווה: AB/DE = BC/EF = CA/FD.\nהמספר הזה נקרא **יחס הדמיון**.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['sim-ratio', 'given'],
    problem: {
      id: 'o-ex', fig: pair('ABC', 'DEF', T60, 1.5, 180, false, [19.5, 8]), given: '△ABC ∼ △DEF.', facts: [sim('ABC', 'DEF')],
      goal: ratio([['AB', 'DE'], ['BC', 'EF']]), theorem: 'sim-ratio', plan: 'דומים ← צלעות מתאימות ← יחס שווה',
      rows: [
        { claim: sim('ABC', 'DEF'), reason: 'given', why: 'כתוב בנתון. לפי הסדר: A מתאים ל־D, B ל־E, C ל־F.' },
        { claim: ratio([['AB', 'DE'], ['BC', 'EF']]), reason: 'sim-ratio',
          why: 'A מתאים ל־D ו־B ל־E, ולכן AB ו־DE הן צלעות מתאימות. כך גם BC ו־EF. במשולשים דומים היחס בין צלעות מתאימות שווה.',
          claimChips: [ratio([['AB', 'DE'], ['BC', 'EF']]), ratio([['AB', 'DE'], ['EF', 'BC']]), ratio([['AB', 'EF'], ['BC', 'DE']])] },
      ],
    },
  },
  pick: [
    { id: 'o-p1', wrongText: { 1: "∢K מתאימה ל־∢A: שתיהן ראשונות. B היא האות **השנייה** ב־△ABC — מה האות השנייה ב־△KLM?", 2: "∢M מתאימה ל־∢C: שתיהן שלישיות. B היא האות **השנייה** ב־△ABC — מה האות השנייה ב־△KLM?" }, kind: 'which', q: '△ABC ∼ △KLM. איזו זווית שווה ל־∢B?', choices: ['∢L', '∢K', '∢M'], answer: 0,
      why: 'B היא האות השנייה ב־△ABC, ו־L היא האות השנייה ב־△KLM.' },
    { id: 'o-p2', wrongText: { 1: "KL מתאימה ל־AB. לפי סדר האותיות A מתאים ל־K, ו־C מתאים ל־M — איזו צלע זו?", 2: "LM מתאימה ל־BC. לפי סדר האותיות A מתאים ל־K, ו־C מתאים ל־M — איזו צלע זו?" }, kind: 'which', q: '△ABC ∼ △KLM. איזו צלע מתאימה ל־AC?', choices: ['KM', 'KL', 'LM'], answer: 0,
      why: 'A מתאים ל־K ו־C מתאים ל־M, ולכן AC מתאימה ל־KM.' },
    { id: 'o-p3', wrongText: { 1: "הסדר חשוב: ∢A שווה ל־∢E, ולכן E צריכה לעמוד במקום של A. נסו שוב.", 2: "הסדר חשוב: ∢B שווה ל־∢F, ולכן F צריכה לעמוד במקום של B. נסו שוב." }, kind: 'order', q: 'בציור מסומנות הזוויות השוות. איך כותבים את הדמיון לפי הסדר?', fig: pair('ABC', 'EFD', T47, 1.6, 200, true, [16, 6]),
      marks: [eq(ang('BAC'), ang('FED')), eq(ang('ABC'), ang('EFD'))],
      choices: ['△ABC ∼ △EFD', '△ABC ∼ △DEF', '△ABC ∼ △FED'], answer: 0,
      why: '∢A שווה ל־∢E, ו־∢B שווה ל־∢F. לכן A מתאים ל־E, B ל־F, ו־C ל־D.' },
  ],
  complete: [
    { id: 'o-c1', fig: pair('KLM', 'PRS', T12, 0.55, 90, false, [19.5, 1]), given: '△KLM ∼ △PRS.', facts: [sim('KLM', 'PRS')], goal: eq(ang('KML'), ang('PSR')),
      theorem: 'sim-def', plan: 'דומים ← זוויות מתאימות שוות',
      rows: [
        { claim: sim('KLM', 'PRS'), reason: 'given' },
        { claim: eq(ang('KML'), ang('PSR')), reason: 'sim-def', reasonChips: ['sim-def', 'sim-ratio', 'given'],
          why: 'M מתאים ל־S (האות השלישית בשני המשולשים). במשולשים דומים זוויות מתאימות שוות.', ask: 'איזו אות ב־△PRS עומדת במקום של M?' },
      ] },
    { id: 'o-c2', fig: pair('ABC', 'DEF', T58, 1.6, -25, true, [17, 4]), given: '△ABC ∼ △DEF.', facts: [sim('ABC', 'DEF')], goal: ratio([['AB', 'DE'], ['AC', 'DF']]),
      theorem: 'sim-ratio', plan: 'דומים ← צלעות מתאימות ← יחס שווה',
      rows: [
        { claim: sim('ABC', 'DEF'), reason: 'given', claimChips: [sim('ABC', 'DEF'), sim('ABC', 'EDF'), ratio([['AB', 'DE'], ['AC', 'DF']])] },
        { claim: ratio([['AB', 'DE'], ['AC', 'DF']]), reason: 'sim-ratio', reasonChips: ['sim-ratio', 'cp-sides', 'given'],
          why: 'AB מתאימה ל־DE, ו־AC מתאימה ל־DF. במשולשים דומים היחס בין צלעות מתאימות שווה.', ask: 'איזו צלע ב־△DEF מתאימה ל־AC?',
          claimChips: [ratio([['AB', 'DE'], ['AC', 'DF']]), ratio([['AB', 'DE'], ['AC', 'EF']]), ratio([['AB', 'DF'], ['AC', 'DE']])] },
      ] },
  ],
  alone: [
    { id: 'o-a1', fig: pair('MNK', 'RST', T60, 0.6, 150, false, [15, 5]), given: '△MNK ∼ △RST.', facts: [sim('MNK', 'RST')], goal: eq(ang('MNK'), ang('RST')),
      theorem: 'sim-def', plan: 'דומים ← זוויות מתאימות שוות',
      rows: [{ claim: eq(ang('MNK'), ang('RST')), reason: 'sim-def', why: 'N מתאים ל־S (האות השנייה). במשולשים דומים זוויות מתאימות שוות.', ask: 'איזו אות ב־△RST עומדת במקום של N?' }] },
    { id: 'o-a2', fig: pair('ABC', 'EFD', T12, 0.6, -70, true, [18, 6]), given: '△ABC ∼ △EFD.', facts: [sim('ABC', 'EFD')], goal: ratio([['BC', 'FD'], ['AC', 'ED']]),
      theorem: 'sim-ratio', plan: 'דומים ← צלעות מתאימות ← יחס שווה',
      rows: [{ claim: ratio([['BC', 'FD'], ['AC', 'ED']]), reason: 'sim-ratio', why: 'B מתאים ל־F ו־C ל־D: BC מתאימה ל־FD. A מתאים ל־E: AC מתאימה ל־ED.', ask: 'מה מתאים ל־B, ל־C ול־A ב־△EFD?',
        claimChips: [ratio([['BC', 'FD'], ['AC', 'ED']]), ratio([['BC', 'EF'], ['AC', 'ED']]), ratio([['BC', 'FD'], ['AC', 'EF']])] }] },
    { id: 'o-a3', fig: pair('KLM', 'TRS', T58, 1.5, 120, false, [10, 12]), given: '△KLM ∼ △TRS.', facts: [sim('KLM', 'TRS')], goal: eq(ang('LKM'), ang('RTS')),
      theorem: 'sim-def', plan: 'דומים ← זוויות מתאימות שוות',
      rows: [{ claim: eq(ang('LKM'), ang('RTS')), reason: 'sim-def', why: 'K מתאים ל־T (האות הראשונה). במשולשים דומים זוויות מתאימות שוות.', ask: 'איזו אות ב־△TRS עומדת במקום של K?' }] },
  ],
};

/* ── lesson 2: the theorem ז.ז ─────────────────────────────────────────── */
const AA_INTRO = pair('ABC', 'DEF', T47, 1.5, 0, false, [10, 0]);
const L2 = {
  id: 'aa', n: 2, name: 'משפט ז.ז', theorem: 'aa', introduces: ['aa'],
  intro: [
    { title: 'מספיקות שתי זוויות', fig: AA_INTRO, marks: [eq(ang('BAC'), ang('EDF')), eq(ang('ABC'), ang('DEF'))],
      text: 'כדי להוכיח שמשולשים דומים לא צריך לבדוק את כל הזוויות ואת כל הצלעות.\nמשפט **ז.ז**: אם **שתי זוויות** במשולש אחד שוות לשתי זוויות במשולש האחר — המשולשים דומים. (אז גם הזווית השלישית שווה.)' },
    { title: 'איפה מוצאים זוויות שוות?',
      text: 'זווית **משותפת** לשני המשולשים · זוויות **קדקודיות** · זוויות **מתאימות** או **מתחלפות** בין ישרים מקבילים · שתי זוויות **ישרות** · ומה שכתוב בנתון.\nאת הדמיון כותבים לפי הסדר: קודקוד מול קודקוד של זווית שווה.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['aa', 'sim-def'],
    problem: {
      id: 'z-ex', fig: nest([3, 9], [0, 0], [11, 0], 0.45), given: 'D על AB ו־E על AC, כך ש־DE ∥ BC.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC')], goal: sim('ADE', 'ABC'), theorem: 'aa',
      plan: 'זווית משותפת + זוויות מתאימות ← ז.ז ← דומים',
      rows: [
        { claim: eq(ang('DAE'), ang('BAC')), reason: 'common-angle', why: '∢A היא זווית בשני המשולשים: ADE ו־ABC.' },
        { claim: eq(ang('ADE'), ang('ABC')), reason: 'corresponding', why: 'DE ∥ BC, ו־AB חותך את שניהם: ∢ADE ו־∢ABC מתאימות ביניהם.' },
        { claim: sim('ADE', 'ABC'), reason: 'aa', why: 'שתי זוויות שוות: ∢A משותפת, ו־∢ADE = ∢ABC. לפי ז.ז המשולשים דומים. D מתאים ל־B, ולכן E מתאים ל־C.',
          claimChips: [sim('ADE', 'ABC'), sim('ADE', 'ACB'), cong('ADE', 'ABC')] },
      ],
    },
  },
  pick: [
    { id: 'z-p1', wrongText: { 1: "זוג אחד לא מספיק: צריך עוד זוג של זוויות שוות.", 2: "בדמיון לא צריך אף צלע, ולא שלושה זוגות: כששני זוגות שווים, גם השלישי שווה." }, kind: 'complete', q: 'כמה זוגות של זוויות שוות צריך כדי להוכיח דמיון לפי ז.ז?', choices: ['2', '1', '3, וגם צלע אחת'], answer: 0,
      why: 'שני זוגות מספיקים: אז גם הזווית השלישית שווה. בדמיון לא צריך אף צלע.' },
    { id: 'z-p2', wrongText: { 0: "ז.ז צריך **שני** זוגות של זוויות שוות. כאן יש רק אחד." }, kind: 'enough', q: 'בשני משולשים יש רק זוג אחד של זוויות שוות. האם המשולשים בטוח דומים?', choices: ['כן, לפי ז.ז', 'לא בהכרח'], answer: 1,
      why: 'זווית אחת לא מספיקה — צריך שני זוגות.',
      counter: { fig: onePair('ABC', 'DEF', 6, 5.5, 50, 4, 8, [10, 0]), marks: [eq(ang('BAC'), ang('EDF'))], note: '∢A = ∢D, אבל הצורות שונות לגמרי: המשולשים לא דומים.' } },
  ],
  complete: [
    { id: 'z-c1', fig: bow(4.5, 3, 1.5, 150, 45), given: 'AB ∥ CD. הקטעים AD ו־BC נחתכים בנקודה O.',
      facts: [par('AB', 'CD'), on('O', 'AD'), on('O', 'BC')], goal: sim('AOB', 'DOC'), theorem: 'aa',
      plan: 'זוויות קדקודיות + זוויות מתחלפות ← ז.ז ← דומים',
      rows: [
        { claim: eq(ang('AOB'), ang('DOC')), reason: 'vertical' },
        { claim: eq(ang('BAO'), ang('CDO')), reason: 'alternate', why: 'AB ∥ CD, ו־AD חותך את שניהם: ∢BAD ו־∢CDA מתחלפות.' },
        { claim: sim('AOB', 'DOC'), reason: 'aa', reasonChips: ['aa', 'sim-def', 'given'], why: 'שני זוגות של זוויות שוות: הזוויות הקדקודיות ב־O, והזוויות המתחלפות ב־A וב־D — ז.ז.',
          claimChips: [sim('AOB', 'DOC'), sim('AOB', 'COD'), cong('AOB', 'DOC')] },
      ] },
    { id: 'z-c2', fig: rightIn(7, 9, 3), given: 'E על AC ו־D על AB, כך ש־∢AED = ∢ACB = 90°.',
      facts: [on('E', 'AC'), on('D', 'AB'), eq(ang('AED'), ang('ACB'), 90)], goal: sim('AED', 'ACB'), theorem: 'aa',
      plan: 'זוויות ישרות + זווית משותפת ← ז.ז ← דומים',
      rows: [
        { claim: eq(ang('AED'), ang('ACB'), 90), reason: 'given' },
        { claim: eq(ang('EAD'), ang('CAB')), reason: 'common-angle', reasonChips: ['common-angle', 'vertical', 'given'], ask: 'איזו זווית שייכת לשני המשולשים?' },
        { claim: sim('AED', 'ACB'), reason: 'aa', reasonChips: ['aa', 'sim-def', 'given'], why: 'זווית ישרה וזווית משותפת: שני זוגות של זוויות שוות — ז.ז.',
          claimChips: [sim('AED', 'ACB'), sim('AED', 'ABC'), cong('AED', 'ACB')] },
      ] },
  ],
  alone: [
    { id: 'z-a1', fig: pair('ABC', 'DEF', T58, 1.8, 30, false, [14, 1]), given: '∢BAC = ∢EDF ו־∢ABC = ∢DEF.',
      facts: [eq(ang('BAC'), ang('EDF')), eq(ang('ABC'), ang('DEF'))], goal: sim('ABC', 'DEF'), theorem: 'aa', plan: 'שני זוגות של זוויות ← ז.ז',
      rows: [
        { claim: eq(ang('BAC'), ang('EDF')), reason: 'given' },
        { claim: eq(ang('ABC'), ang('DEF')), reason: 'given' },
        { claim: sim('ABC', 'DEF'), reason: 'aa', why: 'שני זוגות של זוויות שוות: ז.ז. A מתאים ל־D ו־B ל־E.', ask: 'כמה זוגות של זוויות שוות כבר יש?',
          claimChips: [sim('ABC', 'DEF'), sim('ABC', 'EDF'), sim('ABC', 'DFE')] },
      ] },
    { id: 'z-a2', fig: bow(4, 3, 1.6, 200, 125, 'KLMNO'), given: 'KL ∥ MN. הקטעים KN ו־LM נחתכים בנקודה O.',
      facts: [par('KL', 'MN'), on('O', 'KN'), on('O', 'LM')], goal: sim('OKL', 'ONM'), theorem: 'aa', plan: 'שני זוגות של זוויות מתחלפות ← ז.ז',
      rows: [
        { claim: eq(ang('LKO'), ang('MNO')), reason: 'alternate', why: 'KL ∥ MN, ו־KN חותך את שניהם: ∢LKN ו־∢MNK מתחלפות.' },
        { claim: eq(ang('KLO'), ang('NMO')), reason: 'alternate', why: 'KL ∥ MN, ו־LM חותך את שניהם: ∢KLM ו־∢NML מתחלפות.' },
        { claim: sim('OKL', 'ONM'), reason: 'aa', why: 'שני זוגות של זוויות שוות: ז.ז. K מתאים ל־N ו־L ל־M.', ask: 'איזו זווית ב־△ONM שווה ל־∢K?',
          claimChips: [sim('OKL', 'ONM'), sim('OKL', 'OMN'), sim('OKL', 'NOM')] },
      ] },
    { id: 'z-a3', fig: turned(nest([3.5, 6], [0, 0], [10, 0], 0.4, 'PRSTU'), 100), given: 'T על PR ו־U על PS, כך ש־TU ∥ RS.',
      facts: [on('T', 'PR'), on('U', 'PS'), par('TU', 'RS')], goal: sim('PTU', 'PRS'), theorem: 'aa', plan: 'זווית משותפת + זוויות מתאימות ← ז.ז',
      rows: [
        { claim: eq(ang('TPU'), ang('RPS')), reason: 'common-angle' },
        { claim: eq(ang('PUT'), ang('PSR')), reason: 'corresponding', why: 'TU ∥ RS, ו־PS חותך את שניהם: ∢PUT ו־∢PSR מתאימות.' },
        { claim: sim('PTU', 'PRS'), reason: 'aa', why: 'זווית משותפת וזוויות מתאימות: ז.ז. T מתאים ל־R ו־U ל־S.', ask: 'אילו זוויות כבר שוות, ואיזה קודקוד מתאים לאיזה?',
          claimChips: [sim('PTU', 'PRS'), sim('PTU', 'PSR'), cong('PTU', 'PRS')] },
      ] },
  ],
};

/* ── lesson 3: the ratio — finding a missing side (questions + calculations) ── */
const R_INTRO = pair('ABC', 'DEF', T60, 1.5, 0, false, [13, 0]);
const R_C1 = pair('KLM', 'RST', T12, 2 / 3, 0, false, [16, 0]);
const R_C2 = pair('PQR', 'XYZ', T58, 2, 0, false, [12, 0]);
const R_C3 = pair('ABC', 'NKM', tri3(8, 9, 6), 2, 150, true, [24, 9]);   // AB = 8, BC = 9, CA = 6; turned and mirrored
const L3 = {
  id: 'ratio', n: 3, kind: 'pick', name: 'יחס הדמיון: מוצאים צלע חסרה', theorem: 'sim-ratio', introduces: [],
  intro: [
    { title: 'פי כמה?', fig: R_INTRO, marks: [sim('ABC', 'DEF'), val(seg('AB'), 6), val(seg('DE'), 9), val(seg('BC'), 8)],
      text: '△ABC ∼ △DEF. כל צלע ב־△DEF גדולה **פי אותו מספר** מהצלע המתאימה לה ב־△ABC.\nאת המספר מוצאים מזוג צלעות מתאימות ששתיהן ידועות: DE/AB = 9/6 = 3/2.' },
    { title: 'מוצאים צלע חסרה',
      text: '1. מתאימים צלעות לפי סדר האותיות: BC מתאימה ל־EF.\n2. מוצאים את יחס הדמיון מזוג שידוע: 3/2.\n3. כופלים: EF = 8 · 3/2 = 12. (אם עוברים מהגדול לקטן — מחלקים.)' },
  ],
  pick: [
    { id: 'r-p1', wrongText: { 1: "BC מתאימה ל־EF, לא ל־DF — ו־EF לא ידוע. איזה זוג ידוע הוא של צלעות מתאימות?", 2: "AB מתאימה ל־DE, לא ל־DF. יחס דמיון לוקחים רק בין צלעות **מתאימות**." }, kind: 'which', q: '△ABC ∼ △DEF. ידוע: AB = 4, DE = 10, BC = 6, DF = 12. מאיזה זוג מוצאים את יחס הדמיון?',
      choices: ['AB ו־DE', 'BC ו־DF', 'AB ו־DF'], answer: 0,
      why: 'A מתאים ל־D ו־B ל־E, ולכן AB ו־DE הן צלעות מתאימות — ושתיהן ידועות. BC מתאימה ל־EF, לא ל־DF.' },
    { kind: 'num', id: 'r-c1', fig: R_C1, given: '△KLM ∼ △RST. KL = 12, RS = 8, KM = 9.',
      facts: [sim('KLM', 'RST'), val(seg('KL'), 12), val(seg('RS'), 8), val(seg('KM'), 9)],
      ask: 'חשבו את RT.', of: seg('RT'), answer: 6, unit: '',
      steps: [
        { text: 'צלעות מתאימות: KL ו־RS, KM ו־RT.', claim: ratio([['RS', 'KL'], ['RT', 'KM']]), reason: 'sim-ratio' },
        { text: 'יחס הדמיון: RS/KL = 8/12 = 2/3' },
        { text: 'RT = 9 · 2/3 = 6', claim: val(seg('RT'), 6) },
      ],
      look: ['KL', 'RS', 'KM', 'RT'], lookAsk: 'איזו צלע מתאימה ל־KM? ומה היחס בין RS ל־KL?', tool: 'sim-ratio',
      wrong: { 13.5: 'כפלתם ביחס ההפוך. △RST הוא הקטן — הצלעות שלו קטנות יותר.', 5: 'במשולשים דומים לא מחסרים — כופלים ביחס הדמיון.' } },
    { kind: 'num', id: 'r-c2', fig: R_C2, given: '△PQR ∼ △XYZ. PQ = 5, XY = 10, PR = 8.',
      facts: [sim('PQR', 'XYZ'), val(seg('PQ'), 5), val(seg('XY'), 10), val(seg('PR'), 8)],
      ask: 'חשבו את XZ.', of: seg('XZ'), answer: 16, unit: '',
      steps: [
        { text: 'צלעות מתאימות: PQ ו־XY, PR ו־XZ.', claim: ratio([['XY', 'PQ'], ['XZ', 'PR']]), reason: 'sim-ratio' },
        { text: 'יחס הדמיון: XY/PQ = 10/5 = 2' },
        { text: 'XZ = 8 · 2 = 16', claim: val(seg('XZ'), 16) },
      ],
      look: ['PQ', 'XY', 'PR', 'XZ'], lookAsk: 'פי כמה XY גדולה מ־PQ? איזו צלע מתאימה ל־PR?', tool: 'sim-ratio',
      wrong: { 13: 'במשולשים דומים לא מוסיפים את ההפרש — כופלים ביחס הדמיון.', 14: 'בדקו את ההתאמה: XZ מתאימה ל־PR, לא ל־QR.' } },
    { kind: 'num', id: 'r-c3', fig: R_C3, given: '△ABC ∼ △NKM. AB = 8, NK = 16, CA = 6.',
      facts: [sim('ABC', 'NKM'), val(seg('AB'), 8), val(seg('NK'), 16), val(seg('CA'), 6)],
      ask: 'חשבו את MN.', of: seg('MN'), answer: 12, unit: '',
      steps: [
        { text: 'לפי הסדר: A מתאים ל־N, B ל־K, C ל־M. לכן AB ו־NK מתאימות, וגם CA ו־MN.', claim: ratio([['NK', 'AB'], ['MN', 'CA']]), reason: 'sim-ratio' },
        { text: 'יחס הדמיון: NK/AB = 16/8 = 2' },
        { text: 'MN = 6 · 2 = 12', claim: val(seg('MN'), 12) },
      ],
      look: ['AB', 'NK', 'CA', 'MN'], lookAsk: 'המשולש השני הפוך. לפי סדר האותיות: איזו צלע מתאימה ל־CA?', tool: 'sim-ratio',
      wrong: { 14: 'במשולשים דומים לא מוסיפים את ההפרש — כופלים ביחס הדמיון.', 18: 'בדקו את ההתאמה: MN מתאימה ל־CA, לא ל־BC.', 3: 'כפלתם ביחס ההפוך. △NKM הוא הגדול.' } },
  ],
};

/* ── lesson 4: similarity, then a calculation ─────────────────────────── */
const L4_CALC = nest(...tri3(9, 12, 10.5), 1 / 3);             // AB = 9, BC = 12: AD = 3, DB = 6, DE = 4
const L4_BOW = bow(6, 3.5, 1.5, 160, 160 - Math.acos(-0.375) / DEG);
const L4 = {
  id: 'then', n: 4, name: 'דמיון ואז חישוב', theorem: 'sim-ratio', introduces: [],
  intro: [
    { title: 'שני שלבים',
      text: 'בשאלות רבות קודם **מוכיחים** שהמשולשים דומים לפי ז.ז, ורק אחר כך **כותבים יחס** בין צלעות מתאימות — וממנו מחשבים.\nבלי הוכחת הדמיון — אסור לכתוב את היחס.' },
  ],
  example: {
    whyRow: 3, whyChoices: ['sim-ratio', 'aa'],
    problem: {
      id: 't-ex', fig: nest([2, 8], [0, 0], [12, 0], 0.55), given: 'D על AB ו־E על AC, כך ש־DE ∥ BC.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC')], goal: ratio([['AD', 'AB'], ['DE', 'BC']]), theorem: 'aa',
      plan: 'זווית משותפת + זוויות מתאימות ← ז.ז ← יחס הצלעות',
      rows: [
        { claim: eq(ang('DAE'), ang('BAC')), reason: 'common-angle' },
        { claim: eq(ang('ADE'), ang('ABC')), reason: 'corresponding', why: 'DE ∥ BC, ו־AB חותך את שניהם: ∢ADE ו־∢ABC מתאימות.' },
        { claim: sim('ADE', 'ABC'), reason: 'aa', why: 'שני זוגות של זוויות שוות — ז.ז.' },
        { claim: ratio([['AD', 'AB'], ['DE', 'BC']]), reason: 'sim-ratio', why: 'עכשיו המשולשים דומים: D מתאים ל־B, ולכן AD מתאימה ל־AB ו־DE ל־BC. היחס ביניהן שווה.',
          claimChips: [ratio([['AD', 'AB'], ['DE', 'BC']]), ratio([['AD', 'DB'], ['DE', 'BC']]), ratio([['AD', 'AB'], ['BC', 'DE']])] },
      ],
    },
  },
  calc: [
    { kind: 'num', id: 't-k1', fig: L4_CALC, given: 'D על AB ו־E על AC, כך ש־DE ∥ BC. AD = 3, DB = 6, BC = 12.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC'), val(seg('AD'), 3), val(seg('DB'), 6), val(seg('BC'), 12)],
      ask: 'חשבו את DE.', of: seg('DE'), answer: 4, unit: '',
      steps: [
        { text: '∢ADE = ∢ABC — זוויות מתאימות בין מקבילים, ו־∢A משותפת.', claim: eq(ang('ADE'), ang('ABC')), reason: 'corresponding' },
        { text: 'לכן △ADE ∼ △ABC', claim: sim('ADE', 'ABC'), reason: 'aa' },
        { text: 'AD/AB = DE/BC', claim: ratio([['AD', 'AB'], ['DE', 'BC']]), reason: 'sim-ratio' },
        { text: 'AB = 3 + 6 = 9', claim: val(seg('AB'), 9) },
        { text: 'DE = 12 · 3/9 = 4', claim: val(seg('DE'), 4) },
      ],
      look: ['AD', 'DB', 'DE', 'BC'], lookAsk: 'אילו משולשים דומים? איזו צלע מתאימה ל־DE, ואיזו ל־AD?', tool: 'sim-ratio',
      wrong: { 6: 'DB היא רק חלק מהצלע. הצלע של המשולש הגדול שמתאימה ל־AD היא AB = 9.', 36: 'כפלתם ביחס ההפוך. DE קצרה מ־BC.', 24: 'בדקו את היחס: AD/AB, ולא DB/AD.' } },
  ],
  complete: [
    { id: 't-c1', fig: bow(4.5, 2.5, 1.8, 145, 30), given: 'AB ∥ CD. הקטעים AD ו־BC נחתכים בנקודה O.',
      facts: [par('AB', 'CD'), on('O', 'AD'), on('O', 'BC')], goal: ratio([['AO', 'DO'], ['AB', 'DC']]), theorem: 'aa',
      plan: 'קדקודיות + מתחלפות ← ז.ז ← יחס הצלעות',
      rows: [
        { claim: eq(ang('AOB'), ang('DOC')), reason: 'vertical' },
        { claim: eq(ang('BAO'), ang('CDO')), reason: 'alternate', why: 'AB ∥ CD, ו־AD חותך את שניהם: ∢BAD ו־∢CDA מתחלפות.' },
        { claim: sim('AOB', 'DOC'), reason: 'aa', reasonChips: ['aa', 'sim-def', 'given'] },
        { claim: ratio([['AO', 'DO'], ['AB', 'DC']]), reason: 'sim-ratio', reasonChips: ['sim-ratio', 'aa', 'given'],
          why: 'A מתאים ל־D ו־B ל־C: AO מתאימה ל־DO, ו־AB מתאימה ל־DC.',
          claimChips: [ratio([['AO', 'DO'], ['AB', 'DC']]), ratio([['AO', 'OC'], ['AB', 'DC']]), ratio([['AO', 'DO'], ['DC', 'AB']])] },
      ] },
    { id: 't-c2', fig: turned(rightIn(6.5, 10, 3.5), 180, true), given: 'E על AC ו־D על AB, כך ש־∢AED = ∢ACB = 90°.',
      facts: [on('E', 'AC'), on('D', 'AB'), eq(ang('AED'), ang('ACB'), 90)], goal: ratio([['AE', 'AC'], ['ED', 'CB']]), theorem: 'aa',
      plan: 'זוויות ישרות + זווית משותפת ← ז.ז ← יחס הצלעות',
      rows: [
        { claim: eq(ang('AED'), ang('ACB'), 90), reason: 'given' },
        { claim: eq(ang('EAD'), ang('CAB')), reason: 'common-angle' },
        { claim: sim('AED', 'ACB'), reason: 'aa', reasonChips: ['aa', 'sim-ratio', 'given'], why: 'זווית ישרה וזווית משותפת — ז.ז.',
          claimChips: [sim('AED', 'ACB'), sim('AED', 'ABC'), ratio([['AE', 'AC'], ['ED', 'CB']])] },
        { claim: ratio([['AE', 'AC'], ['ED', 'CB']]), reason: 'sim-ratio', reasonChips: ['sim-ratio', 'aa', 'given'],
          why: 'E מתאים ל־C ו־D ל־B: AE מתאימה ל־AC, ו־ED מתאימה ל־CB.', ask: 'לפי הדמיון, מה מתאים ל־E ומה ל־D?',
          claimChips: [ratio([['AE', 'AC'], ['ED', 'CB']]), ratio([['AE', 'EC'], ['ED', 'CB']]), ratio([['AE', 'AB'], ['ED', 'CB']])] },
      ] },
  ],
  alone: [
    { id: 't-a1', fig: turned(nest([7, 7], [0, 0], [12.5, 0], 0.45, 'KLMNP'), -120), given: 'N על KL ו־P על KM, כך ש־NP ∥ LM.',
      facts: [on('N', 'KL'), on('P', 'KM'), par('NP', 'LM')], goal: ratio([['KP', 'KM'], ['NP', 'LM']]), theorem: 'aa',
      plan: 'זווית משותפת + זוויות מתאימות ← ז.ז ← יחס הצלעות',
      rows: [
        { claim: eq(ang('NKP'), ang('LKM')), reason: 'common-angle' },
        { claim: eq(ang('KPN'), ang('KML')), reason: 'corresponding', why: 'NP ∥ LM, ו־KM חותך את שניהם: ∢KPN ו־∢KML מתאימות.' },
        { claim: sim('KNP', 'KLM'), reason: 'aa', why: 'שני זוגות של זוויות שוות — ז.ז. N מתאים ל־L ו־P ל־M.',
          claimChips: [sim('KNP', 'KLM'), sim('KNP', 'KML'), cong('KNP', 'KLM')] },
        { claim: ratio([['KP', 'KM'], ['NP', 'LM']]), reason: 'sim-ratio', why: 'P מתאים ל־M: KP מתאימה ל־KM, ו־NP מתאימה ל־LM.', ask: 'לפי הדמיון, מה מתאים ל־P?',
          claimChips: [ratio([['KP', 'KM'], ['NP', 'LM']]), ratio([['KP', 'PM'], ['NP', 'LM']]), ratio([['KP', 'KL'], ['NP', 'LM']])] },
      ] },
    { kind: 'num', id: 't-a2', fig: L4_BOW, given: 'AB ∥ CD. הקטעים AD ו־BC נחתכים בנקודה O. AO = 6, OD = 9, AB = 8.',
      facts: [par('AB', 'CD'), on('O', 'AD'), on('O', 'BC'), val(seg('AO'), 6), val(seg('OD'), 9), val(seg('AB'), 8)],
      ask: 'חשבו את CD.', of: seg('CD'), answer: 12, unit: '',
      steps: [
        { text: '∢BAO = ∢CDO — זוויות מתחלפות בין מקבילים, ו־∢AOB = ∢DOC קדקודיות.', claim: eq(ang('BAO'), ang('CDO')), reason: 'alternate' },
        { text: 'לכן △AOB ∼ △DOC', claim: sim('AOB', 'DOC'), reason: 'aa' },
        { text: 'AO/DO = AB/DC', claim: ratio([['AO', 'DO'], ['AB', 'DC']]), reason: 'sim-ratio' },
        { text: '6/9 = 8/CD' },
        { text: 'CD = 8 · 9/6 = 12', claim: val(seg('CD'), 12) },
      ],
      look: ['AO', 'OD', 'AB', 'CD'], lookAsk: 'אילו משולשים דומים? איזו צלע מתאימה ל־AB, ואיזו ל־AO?', tool: 'sim-ratio',
      wrong: { 11: 'במשולשים דומים לא מוסיפים את ההפרש — כופלים ביחס הדמיון.', 5.333: 'כפלתם ביחס ההפוך: OD גדולה מ־AO, אז גם CD גדולה מ־AB.' } },
    { id: 't-a3', fig: turned(rightIn(8, 6, 3.5, 'PQRST'), 70), given: 'T על PR ו־S על PQ, כך ש־∢PTS = ∢PRQ = 90°.',
      facts: [on('T', 'PR'), on('S', 'PQ'), eq(ang('PTS'), ang('PRQ'), 90)], goal: ratio([['PT', 'PR'], ['TS', 'RQ']]), theorem: 'aa',
      plan: 'זוויות ישרות + זווית משותפת ← ז.ז ← יחס הצלעות',
      rows: [
        { claim: eq(ang('PTS'), ang('PRQ'), 90), reason: 'given' },
        { claim: eq(ang('TPS'), ang('RPQ')), reason: 'common-angle' },
        { claim: sim('PTS', 'PRQ'), reason: 'aa', why: 'זווית ישרה וזווית משותפת — ז.ז. T מתאים ל־R ו־S ל־Q.',
          claimChips: [sim('PTS', 'PRQ'), sim('PTS', 'PQR'), cong('PTS', 'PRQ')] },
        { claim: ratio([['PT', 'PR'], ['TS', 'RQ']]), reason: 'sim-ratio', why: 'T מתאים ל־R ו־S ל־Q: PT מתאימה ל־PR, ו־TS מתאימה ל־RQ.', ask: 'לפי הדמיון, מה מתאים ל־T ומה ל־S?',
          claimChips: [ratio([['PT', 'PR'], ['TS', 'RQ']]), ratio([['PT', 'TR'], ['TS', 'RQ']]), ratio([['PT', 'PQ'], ['TS', 'RQ']])] },
      ] },
  ],
};

/* ── "כמו במבחן" (proof, then a calculation) and the later-day master question ── */
// exam: ∢AED = ∢ABC ("crossed"): AD = 4, AE = 6, AC = 8, AB = 12 (AD·AB = AE·AC = 48); D and E far from the middles
// of AB and AC, so the numbers written on the drawing never sit next to them
const EXAM_FIG = crossed(12, 8, 4, 6, 60, 30);
/** Part ב with other numbers (a retry): AD = d, AE = e, EC = c → AC = e + c, AB = e · AC / d, DB = AB − d. */
const examCalc = (d, e, c) => {
  const ac = e + c, ab = (e * ac) / d;
  return {
    given: `AD = ${d}, AE = ${e}, EC = ${c}.`, facts: [val(seg('AD'), d), val(seg('AE'), e), val(seg('EC'), c)], answer: ab - d,
    wrong: { [ab]: 'זו כל הצלע AB. צריך רק את החלק DB.', [+((d * ac) / e - d).toFixed(3)]: 'בדקו את ההתאמה: E מתאים ל־B, ולכן AE מתאימה ל־AB — ולא ל־AC.' },
    steps: [
      { text: `AC = ${e} + ${c} = ${ac}`, claim: val(seg('AC'), ac) },
      { text: 'לפי סעיף א: △AED ∼ △ABC', claim: sim('AED', 'ABC'), reason: 'aa' },
      { text: 'AE/AB = AD/AC', claim: ratio([['AE', 'AB'], ['AD', 'AC']]), reason: 'sim-ratio' },
      { text: `${e}/AB = ${d}/${ac}, ולכן AB = ${e} · ${ac}/${d} = ${ab}`, claim: val(seg('AB'), ab) },
      { text: `DB = ${ab} − ${d} = ${ab - d}`, claim: val(seg('DB'), ab - d) },
    ],
  };
};
const EXAM = {
  id: 'exam', fig: EXAM_FIG, variants: [{ fig: crossed(15, 9, 3, 5, 60, 30), parts: { ב: examCalc(3, 5, 4) } }, { fig: crossed(10, 8, 4, 5, 60, 30), parts: { ב: examCalc(4, 5, 3) } }], given: 'D על AB ו־E על AC, כך ש־∢AED = ∢ABC.',
  facts: [on('D', 'AB'), on('E', 'AC'), eq(ang('AED'), ang('ABC'))], plan: 'זווית נתונה + זווית משותפת ← ז.ז ← יחס הצלעות', theorem: 'aa',
  parts: [
    { label: 'א', goal: sim('AED', 'ABC'), rows: [
      { claim: eq(ang('AED'), ang('ABC')), reason: 'given' },
      { claim: eq(ang('EAD'), ang('BAC')), reason: 'common-angle' },
      { claim: sim('AED', 'ABC'), reason: 'aa', why: 'שני זוגות של זוויות שוות — ז.ז. E מתאים ל־B, ולכן D מתאים ל־C.', ask: 'איזה קודקוד של △ABC מתאים ל־E?',
        claimChips: [sim('AED', 'ABC'), sim('AED', 'ACB'), cong('AED', 'ABC')] },
    ] },
    { label: 'ב', kind: 'num', given: 'AD = 4, AE = 6, EC = 2.', facts: [val(seg('AD'), 4), val(seg('AE'), 6), val(seg('EC'), 2)],
      ask: 'חשבו את DB.', of: seg('DB'), answer: 8, unit: '',
      steps: [
        { text: 'AC = 6 + 2 = 8', claim: val(seg('AC'), 8) },
        { text: 'לפי סעיף א: △AED ∼ △ABC', claim: sim('AED', 'ABC'), reason: 'aa' },
        { text: 'AE/AB = AD/AC', claim: ratio([['AE', 'AB'], ['AD', 'AC']]), reason: 'sim-ratio' },
        { text: '6/AB = 4/8, ולכן AB = 6 · 8/4 = 12', claim: val(seg('AB'), 12) },
        { text: 'DB = 12 − 4 = 8', claim: val(seg('DB'), 8) },
      ],
      look: ['AE', 'EC', 'AD', 'DB'], lookAsk: 'E מתאים ל־B ו־D ל־C. איזו צלע מתאימה ל־AE? ומה אורך AC כולה?', tool: 'sim-ratio',
      wrong: { 12: 'זו כל הצלע AB. צריך רק את החלק DB.', 1.333: 'בדקו את ההתאמה: E מתאים ל־B, ולכן AE מתאימה ל־AB — ולא ל־AC.', 5: 'AC היא כל הצלע: AE ועוד EC.' } },
  ],
};

// master: ∢C = 90° and CD ⊥ AB: AC = 10, AB = 25, AD = 4 (D far from the middle of AB)
const MASTER_FIG = turned(altFoot(10, 25), 200, true);
/** Part ב with other numbers: AC = b, AB = c → AD = b · b / c. */
const masterCalc = (b, c) => ({
  given: `AC = ${b}, AB = ${c}.`, facts: [val(seg('AC'), b), val(seg('AB'), c)], answer: (b * b) / c,
  wrong: { [c - b]: 'במשולשים דומים לא מחסרים — כותבים יחס בין צלעות מתאימות.', [+((c * c) / b).toFixed(3)]: 'כפלתם ביחס ההפוך: AD קצרה מ־AC.' },
  steps: [
    { text: 'לפי סעיף א: △ADC ∼ △ACB', claim: sim('ADC', 'ACB'), reason: 'aa' },
    { text: 'AD/AC = AC/AB', claim: ratio([['AD', 'AC'], ['AC', 'AB']]), reason: 'sim-ratio' },
    { text: `AD/${b} = ${b}/${c}` },
    { text: `AD = ${b} · ${b}/${c} = ${(b * b) / c}`, claim: val(seg('AD'), (b * b) / c) },
  ],
});
const MASTER = {
  id: 'master', fig: MASTER_FIG, variants: [{ fig: turned(altFoot(12, 16), 200, true), parts: { ב: masterCalc(12, 16) } }, { fig: turned(altFoot(15, 25), 200, true), parts: { ב: masterCalc(15, 25) } }], given: 'D על AB, כך ש־∢ADC = ∢ACB = 90°.',
  facts: [on('D', 'AB'), eq(ang('ADC'), ang('ACB'), 90)], plan: 'זוויות ישרות + זווית משותפת ← ז.ז ← יחס הצלעות', theorem: 'aa',
  parts: [
    { label: 'א', goal: sim('ADC', 'ACB'), rows: [
      { claim: eq(ang('ADC'), ang('ACB'), 90), reason: 'given' },
      { claim: eq(ang('DAC'), ang('CAB')), reason: 'common-angle' },
      { claim: sim('ADC', 'ACB'), reason: 'aa', why: 'זווית ישרה וזווית משותפת — ז.ז. D מתאים ל־C, ולכן C מתאים ל־B.', ask: 'איזה קודקוד של △ACB מתאים ל־D?',
        claimChips: [sim('ADC', 'ACB'), sim('ADC', 'ABC'), cong('ADC', 'ACB')] },
    ] },
    { label: 'ב', kind: 'num', given: 'AC = 10, AB = 25.', facts: [val(seg('AC'), 10), val(seg('AB'), 25)],
      ask: 'חשבו את AD.', of: seg('AD'), answer: 4, unit: '',
      steps: [
        { text: 'לפי סעיף א: △ADC ∼ △ACB', claim: sim('ADC', 'ACB'), reason: 'aa' },
        { text: 'AD/AC = AC/AB', claim: ratio([['AD', 'AC'], ['AC', 'AB']]), reason: 'sim-ratio' },
        { text: 'AD/10 = 10/25' },
        { text: 'AD = 10 · 10/25 = 4', claim: val(seg('AD'), 4) },
      ],
      look: ['AD', 'AC', 'AB'], lookAsk: 'D מתאים ל־C ו־C ל־B. איזו צלע מתאימה ל־AD, ואיזו ל־AC?', tool: 'sim-ratio',
      wrong: { 15: 'במשולשים דומים לא מחסרים — כותבים יחס בין צלעות מתאימות.', 62.5: 'כפלתם ביחס ההפוך: AD קצרה מ־AC.' } },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const M_AA = pair('ABC', 'DEF', T58, 1.4, 160, true, [15, 6]);
const MEMORY = [
  // הגדרת משולשים דומים
  { id: 'm-def-1', theorem: 'sim-def', kind: 'complete', q: 'השלימו: משולשים דומים הם משולשים שבהם לכל זווית במשולש אחד יש זווית ששווה לה במשולש האחר, ו___.',
    choices: ['קיים יחס שווה בין שלושת זוגות הצלעות המתאימות', 'כל הצלעות שוות', 'יש להם צלע משותפת'], answer: 0, why: 'בדמיון הצלעות לא שוות — היחס ביניהן שווה.' },
  { id: 'm-def-2', theorem: 'sim-def', kind: 'follows', q: '△ABC ∼ △PQR. מה אפשר לכתוב?', choices: ['∢C = ∢R', '∢C = ∢Q', 'AB = PQ'], answer: 0,
    why: 'C האות השלישית ב־△ABC, ו־R האות השלישית ב־△PQR. הצלעות לא שוות — רק היחס.' },
  { id: 'm-def-3', theorem: 'sim-def', kind: 'which', q: '△KLM ∼ △DEF. איזו זווית שווה ל־∢L?', choices: ['∢E', '∢D', '∢F'], answer: 0, why: 'L האות השנייה, ו־E האות השנייה.' },
  { id: 'm-def-4', theorem: 'sim-def', kind: 'enough', q: '△ABC ∼ △DEF. האם בטוח ש־AB = DE?', choices: ['כן — הן צלעות מתאימות', 'לא — רק היחס בין הצלעות המתאימות שווה'], answer: 1,
    why: 'במשולשים דומים צלעות מתאימות שוות רק כשיחס הדמיון הוא 1. בדרך כלל אחת גדולה מהשנייה.' },
  // ז.ז
  { id: 'm-aa-1', theorem: 'aa', kind: 'which', q: 'מסומנים שני זוגות של זוויות שוות. מה אפשר לומר על המשולשים?', fig: M_AA, marks: [eq(ang('BAC'), ang('EDF')), eq(ang('ABC'), ang('DEF'))],
    choices: ['△ABC ∼ △DEF, לפי ז.ז', '△ABC ≅ △DEF, לפי ז.צ.ז', 'אי אפשר לדעת'], answer: 0, why: 'שתי זוויות שוות — דומים. לחפיפה צריך גם צלע שווה.' },
  { id: 'm-aa-2', theorem: 'aa', kind: 'complete', q: 'השלימו: אם לשני משולשים זוויות שוות, ___.', choices: ['אז הם דומים', 'אז הם חופפים', 'אז הצלעות שלהם שוות'], answer: 0, why: 'זה משפט ז.ז.' },
  { id: 'm-aa-3', theorem: 'aa', kind: 'follows', q: 'D על AB ו־E על AC, כך ש־DE ∥ BC. מה נובע לפי ז.ז?', choices: ['△ADE ∼ △ABC', '△ADE ∼ △ACB', '△ADE ≅ △ABC'], answer: 0,
    why: '∢A משותפת, ו־∢ADE = ∢ABC (מתאימות). D מתאים ל־B, ו־E ל־C.' },
  { id: 'm-aa-4', theorem: 'aa', kind: 'enough', q: 'בשני משולשים יש זווית ישרה, ואין עוד נתונים. האם הם בטוח דומים?', choices: ['כן — כל המשולשים ישרי הזווית דומים', 'לא בהכרח — צריך עוד זוג של זוויות שוות'], answer: 1,
    why: 'זווית ישרה היא רק זוג אחד. לז.ז צריך שני זוגות.' },
  // צלעות מתאימות במשולשים דומים
  { id: 'm-rat-1', theorem: 'sim-ratio', kind: 'follows', q: '△ABC ∼ △DEF. איזה יחס נכון?', choices: ['AB/DE = BC/EF', 'AB/DE = EF/BC', 'AB/EF = BC/DE'], answer: 0,
    why: 'בכל שבר: צלע מ־△ABC מעל הצלע המתאימה לה מ־△DEF.' },
  { id: 'm-rat-2', theorem: 'sim-ratio', kind: 'which', q: '△KLM ∼ △RST, ו־KL = 4, RS = 8. פי כמה כל צלע ב־△RST גדולה מהצלע המתאימה ב־△KLM?', choices: ['פי 2', 'פי 4', 'פי 12'], answer: 0,
    why: 'KL ו־RS מתאימות: 8/4 = 2. זה יחס הדמיון.' },
  { id: 'm-rat-3', theorem: 'sim-ratio', kind: 'complete', q: 'השלימו: במשולשים דומים, קיים יחס שווה בין ___.', choices: ['שלושת זוגות הצלעות המתאימות', 'כל שתי צלעות באותו משולש', 'הזוויות המתאימות'], answer: 0,
    why: 'היחס הוא בין צלע לצלע המתאימה לה במשולש השני. הזוויות המתאימות פשוט שוות.' },
  { id: 'm-rat-4', theorem: 'sim-ratio', kind: 'enough', q: '△ABC ∼ △DEF, ו־AB = 3, DE = 6. האם אפשר לחשב את EF?', choices: ['לא — צריך לדעת גם את BC', 'כן — EF = 6'], answer: 0,
    why: 'יחס הדמיון הוא 2, אבל צריך את הצלע המתאימה ל־EF: EF = 2 · BC.' },
];

export default {
  id: 'g8-similarity', grade: 8, n: 5, name: 'דמיון משולשים', when: 'מרץ–אפריל', months: [3, 4],
  reasons: ['given', 'common-angle', 'vertical', 'alternate', 'corresponding', 'sim-def', 'aa', 'sim-ratio'],
  cards: ['sim-def', 'aa', 'sim-ratio', 'common-angle', 'vertical', 'alternate', 'corresponding'],
  theorems: CARDS,
  lessons: [L1, L2, L3, L4],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
