/* Grade 9 · chapter 11: דמיון: יחס שטחים (מאי, פריסת משרד החינוך תשפ"ז כיתה ט: "יחסי שטחים במשולשים דומים").
   Data only. By the Ministry ([ח8] p.75 on N3: "התכונה תתקבל מתוך התבוננות במקרים פרטיים, וההכללה תיעשה ללא הוכחה
   פורמאלית") this is a CALCULATION chapter: three question-only lessons (kind:'pick': explanation cards + questions and
   calculations), no proof of the area theorem.
     1 מיחס הדמיון ליחס השטחים · 2 מיחס השטחים ליחס הדמיון · 3 דמיון בתוך משולש: שטח הטרפז
   "כמו במבחן" is the usual school question: part א proves the similarity with ז.ז (grade 8 ch.5, a real proof the
   student can do), part ב calculates an area. The master question is a new setting (check 3 U2: not the bow tie of
   lesson 3 again): the altitude to the hypotenuse of a right triangle, △ACD ∼ △ABC, then the area of the other part.
   Cards: reuses grade 8 ch.5 (content/g8/similarity.js: sim-def, aa, sim-ratio) and adds ONE card, sim-area = N3 [ת]
   word for word ("היחס בין שטחם של שני משולשים דומים הוא ריבועו של יחס הדמיון ביניהם.") — official, not unofficial.

   Areas: the engine has no claim for an area, so a calculation whose answer is an area has no `of` (no "?" on the
   drawing) and the shared content test cannot measure it. Instead every such question carries `areas`:
     areas: { given: { ADE: 6 }, ratio: [['ABC', 'DEF', 9]], answer: ['ABC', '-ADE'] }
   given = the areas written in the question, ratio = "S△ABC is 9 times S△DEF", answer = the sum of these triangles'
   areas (a '-' subtracts). content/g9-area-ratio.test.mjs measures every one of them on the drawing (true lengths:
   1 unit = 1). Answers that are sides keep `of` (checked by the shared test too).
   No "²", no decimals, no parentheses inside maths in the texts (the RTL maths islands would split them): "3 · 3 = 9". */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, sim, ratio, par, perp, on, val, area } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const DEG = Math.PI / 180;
const pol = (r, deg, o = [0, 0]) => [o[0] + r * Math.cos(deg * DEG), o[1] + r * Math.sin(deg * DEG)];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** Two separate triangles: n1 on `base` ([P0, P1, P2]), n2 = a copy scaled by k and moved by d (△n1 ∼ △n2 in this order). */
function pair(n1, n2, base, k, d) {
  const points = {};
  [...n1].forEach((q, i) => { points[q] = base[i]; });
  [...n2].forEach((q, i) => { points[q] = [base[i][0] * k + d[0], base[i][1] * k + d[1]]; });
  return figure({ points, draw: [n1 + n1[0], n2 + n2[0]], tris: [n1, n2] });
}
/** △ABC with A at the origin, AB = ab along `turn`, AC = ac at the angle `angA` from it; D on AB and E on AC at the
    same fraction t (so DE ∥ BC). names = A B C D E. */
function nest(ab, ac, angA, t, turn = 0, names = 'ABCDE') {
  const [A, B, C, D, E] = [...names];
  const pA = [0, 0], pB = pol(ab, turn), pC = pol(ac, turn + angA);
  return figure({ points: { [A]: pA, [B]: pB, [C]: pC, [D]: lerp(pA, pB, t), [E]: lerp(pA, pC, t) },
    draw: [A + D + B, A + E + C, B + C, D + E], tris: [A + D + E, A + B + C], long: [A + B, A + C] });
}
/** The "bow tie": AD and BC cross at O, AB ∥ CD; OA = a, OB = b, the far side k times bigger. names = A B C D O. */
function bow(a, b, k, th1, th2, names = 'ABCDO') {
  const [A, B, C, D, O] = [...names];
  const points = { [O]: [0, 0], [A]: pol(a, th1), [B]: pol(b, th2), [D]: pol(k * a, th1 + 180), [C]: pol(k * b, th2 + 180) };
  return figure({ points, draw: [A + O + D, B + O + C, A + B, C + D], tris: [A + O + B, D + O + C] });
}

/* ── the chapter's card ────────────────────────────────────────────────── */
const CARD_FIG = pair('ABC', 'DEF', [[0, 0], [2, 0], [0.4, 1]], 3, [5, 0]);    // S△ABC = 1, S△DEF = 9
export const CARDS = [
  {
    id: 'sim-area', short: 'יחס השטחים', name: 'משפט · משולשים דומים', group: 'theorem', src: 'N3',
    plain: 'במשולשים דומים השטח גדל פי יחס הדמיון בריבוע: צלעות פי 3 — שטח פי 3 · 3 = 9.',
    if: 'היחס בין שטחם של שני משולשים דומים', then: 'הוא ריבועו של יחס הדמיון ביניהם.',
    when: 'המשולשים דומים, ושואלים על שטח: מוצאים את יחס הדמיון מזוג צלעות מתאימות, וכופלים אותו בעצמו. ובכיוון ההפוך: יחס השטחים 9 ← יחס הדמיון 3.',
    fig: CARD_FIG, marks: [sim('ABC', 'DEF'), val(seg('AB'), 2), val(seg('DE'), 6), val(area('ABC'), 1)],
    example: { claim: val(area('DEF'), 9), reason: 'sim-area' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: from the similarity ratio to the area ratio ────────────── */
// the picture: the midpoints cut △ABC into 4 triangles like △ADE
const MID = (() => {
  const A = [3, 6], B = [0, 0], C = [8, 0];
  return figure({ points: { A, B, C, D: lerp(A, B, 0.5), E: lerp(A, C, 0.5), F: lerp(B, C, 0.5) }, draw: ['ADB', 'AEC', 'BFC', 'DE', 'EF', 'FD'], tris: ['ADE', 'ABC'], long: ['AB', 'AC'] });
})();
const K1 = pair('ABC', 'DEF', [[0, 0], [4, 0], [1.2, 2.5]], 3, [9, 0]);                 // AB = 4, S = 5; DE = 12, S = 45
const K2 = pair('KLM', 'PQR', [[0, 0], [10, 0], [6.5, 10]], 0.4, [15, 2]);               // KL = 10, S = 50; PQ = 4, S = 8
const K3 = pair('XYZ', 'RST', [[0, 0], [9, 0], [2, 6]], 2 / 3, [14, 1]);                 // XY = 9, S = 27; RS = 6, S = 12
const L1 = {
  id: 'square', n: 1, kind: 'pick', name: 'מיחס הדמיון ליחס השטחים', theorem: 'sim-area', introduces: ['sim-area'],
  intro: [
    { title: 'צלעות פי 2 — שטח פי 4', fig: MID, marks: [sim('ADE', 'ABC'), eq('AD', 'DB'), eq('AE', 'EC')],
      text: 'D אמצע AB ו־E אמצע AC. △ADE ∼ △ABC, ויחס הדמיון 2: כל צלע של △ABC ארוכה פי 2.\nאבל בתוך △ABC נכנסים **4** משולשים כמו △ADE. השטח גדל פי 4 — לא פי 2.' },
    { title: 'המשפט', fig: CARD_FIG, marks: [sim('ABC', 'DEF'), val(seg('AB'), 2), val(seg('DE'), 6)],
      text: '**היחס בין שטחם של שני משולשים דומים הוא ריבועו של יחס הדמיון ביניהם.**\nכאן DE/AB = 6/2 = 3, ולכן השטח של △DEF גדול פי 3 · 3 = 9.\nיחס דמיון 2/3? יחס השטחים 4/9.' },
  ],
  pick: [
    { id: 's-p1', kind: 'which', q: '△ABC ∼ △DEF, ויחס הדמיון הוא 3. פי כמה השטח של △DEF גדול מהשטח של △ABC?', choices: ['פי 9', 'פי 3', 'פי 6'], answer: 0,
      why: 'יחס השטחים הוא יחס הדמיון בריבוע: 3 · 3 = 9.' },
    { kind: 'num', id: 's-k1', fig: K1, given: '△ABC ∼ △DEF. AB = 4, DE = 12, והשטח של △ABC הוא 5.',
      facts: [sim('ABC', 'DEF'), val(seg('AB'), 4), val(seg('DE'), 12), val(area('ABC'), 5)], areas: { given: { ABC: 5 }, answer: ['DEF'] },
      ask: 'חשבו את השטח של △DEF.', of: area('DEF'), answer: 45, unit: '',
      steps: [
        { text: 'AB ו־DE צלעות מתאימות. יחס הדמיון: DE/AB = 12/4 = 3', claim: ratio([['DE', 'AB'], ['EF', 'BC']]), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 3 · 3 = 9', reason: 'sim-area' },
        { text: 'S△DEF = 9 · 5 = 45' },
      ],
      look: ['AB', 'DE'], lookAsk: 'פי כמה DE ארוכה מ־AB? ומה זה אומר על השטח?', tool: 'sim-area',
      wrong: { 15: 'כפלתם רק ביחס הדמיון. את השטח כופלים ביחס הדמיון בריבוע: 3 · 3 = 9.', 30: 'יחס השטחים הוא 3 · 3, לא 3 + 3.' } },
    { kind: 'num', id: 's-k2', fig: K2, given: '△KLM ∼ △PQR. KL = 10, PQ = 4, והשטח של △KLM הוא 50.',
      facts: [sim('KLM', 'PQR'), val(seg('KL'), 10), val(seg('PQ'), 4), val(area('KLM'), 50)], areas: { given: { KLM: 50 }, answer: ['PQR'] },
      ask: 'חשבו את השטח של △PQR.', of: area('PQR'), answer: 8, unit: '',
      steps: [
        { text: 'יחס הדמיון: PQ/KL = 4/10 = 2/5', claim: ratio([['PQ', 'KL'], ['QR', 'LM']]), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 2/5 · 2/5 = 4/25', reason: 'sim-area' },
        { text: 'S△PQR = 50 · 4/25 = 8' },
      ],
      look: ['KL', 'PQ'], lookAsk: 'המשולש השני קטן יותר. מה יחס הדמיון, ומה יחס השטחים?', tool: 'sim-area',
      wrong: { 20: 'כפלתם ביחס הדמיון בלי ריבוע: 50 · 2/5. צריך 50 · 4/25.', 312.5: 'הפוך: △PQR הוא הקטן — השטח שלו קטן מ־50.' } },
    { id: 's-p2', kind: 'enough', title: 'מספיק או לא?', q: 'ב־△ABC וב־△DEF: DE = 2 · AB, ולא ידוע שהמשולשים דומים. האם בטוח שהשטח של △DEF גדול פי 4?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'המשפט רק על משולשים דומים. צלע אחת ארוכה פי 2 לא אומרת כלום על השטח.',
      counter: { fig: figure({ points: { A: [0, 0], B: [3, 0], C: [1, 2], D: [6, 0], E: [12, 0], F: [8, 1] }, draw: ['ABCA', 'DEFD'] }), marks: [],
        note: 'AB = 3 ו־DE = 6, אבל המשולשים לא דומים — ולשניהם אותו שטח: 3.' } },
    { kind: 'num', id: 's-k3', fig: K3, given: '△XYZ ∼ △RST. XY = 9, RS = 6, והשטח של △XYZ הוא 27.',
      facts: [sim('XYZ', 'RST'), val(seg('XY'), 9), val(seg('RS'), 6), val(area('XYZ'), 27)], areas: { given: { XYZ: 27 }, answer: ['RST'] },
      ask: 'חשבו את השטח של △RST.', of: area('RST'), answer: 12, unit: '',
      steps: [
        { text: 'יחס הדמיון: RS/XY = 6/9 = 2/3', claim: ratio([['RS', 'XY'], ['ST', 'YZ']]), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 2/3 · 2/3 = 4/9', reason: 'sim-area' },
        { text: 'S△RST = 27 · 4/9 = 12' },
      ],
      look: ['XY', 'RS'], lookAsk: 'מה יחס הדמיון? ואיך עוברים ממנו ליחס השטחים?', tool: 'sim-area',
      wrong: { 18: 'כפלתם ביחס הדמיון בלי ריבוע: 27 · 2/3. צריך 27 · 4/9.', 24: 'בשטח לא מחסרים — כופלים ביחס השטחים 4/9.' } },
  ],
};

/* ── lesson 2: from the area ratio back to the similarity ratio ───────── */
const V0 = pair('ABC', 'DEF', [[0, 0], [3, 0], [1, 2]], 5 / 3, [6, 0]);                 // AB = 3, DE = 5: areas 3 and 25/3
const V1 = pair('ABC', 'DEF', [[1.5, 6], [0, 0], [4, 0]], 2.5, [10, 0]);                 // BC = 4, S = 12; EF = 10, S = 75
const V2 = pair('KLM', 'PQR', [[0, 0], [9, 0], [7.5, 4]], 2 / 3, [13, 1]);                 // KL = 9, S = 18; PQ = 6, S = 8
const V3 = pair('DEF', 'ABC', [[0, 0], [5, 0], [1.5, 3]], 3, [11, 0]);                  // DE = 5, AB = 15; S△ABC = 9 · S△DEF
const L2 = {
  id: 'root', n: 2, kind: 'pick', name: 'מיחס השטחים ליחס הדמיון', theorem: 'sim-area', introduces: [],
  intro: [
    { title: 'בכיוון ההפוך', fig: V0, marks: [sim('ABC', 'DEF'), val(seg('AB'), 3), val(seg('DE'), 5)],
      text: 'יודעים את יחס השטחים, וצריך צלע? מוצאים את יחס הדמיון: **המספר שכפול עצמו נותן את יחס השטחים**.\nלמשל: יחס השטחים 25/9. כי 5 · 5 = 25 ו־3 · 3 = 9, יחס הדמיון הוא 5/3.\nכאן AB = 3, ולכן DE = 3 · 5/3 = 5.' },
  ],
  pick: [
    { id: 'o-p1', kind: 'which', q: 'השטח של משולש אחד גדול פי 16 מהשטח של משולש הדומה לו. מה יחס הדמיון?', choices: ['4', '8', '16'], answer: 0,
      why: '4 · 4 = 16. יחס הדמיון הוא המספר שכפול עצמו נותן את יחס השטחים.' },
    { kind: 'num', id: 'o-k1', fig: V1, given: '△ABC ∼ △DEF. השטח של △ABC הוא 12, השטח של △DEF הוא 75, ו־BC = 4.',
      facts: [sim('ABC', 'DEF'), val(seg('BC'), 4), val(area('ABC'), 12), val(area('DEF'), 75)], areas: { given: { ABC: 12, DEF: 75 } },
      ask: 'חשבו את EF.', of: seg('EF'), answer: 10, unit: '',
      steps: [
        { text: 'יחס השטחים: 75/12 = 25/4', reason: 'sim-area' },
        { text: '5 · 5 = 25 ו־2 · 2 = 4, ולכן יחס הדמיון 5/2', claim: ratio([['EF', 'BC'], ['DE', 'AB']]), reason: 'sim-ratio' },
        { text: 'EF = 4 · 5/2 = 10', claim: val(seg('EF'), 10) },
      ],
      look: ['BC', 'EF'], lookAsk: 'קודם מקצרים את 75/12. איזה מספר כפול עצמו נותן את המונה, ואיזה את המכנה?', tool: 'sim-area',
      wrong: { 25: 'כפלתם ביחס השטחים. לצלעות צריך את יחס הדמיון: 5/2.', 6.25: 'זה יחס השטחים עצמו. לצלעות צריך את יחס הדמיון 5/2: EF = 4 · 5/2.' } },
    { kind: 'num', id: 'o-k2', fig: V2, given: '△KLM ∼ △PQR. השטח של △KLM הוא 18, השטח של △PQR הוא 8, ו־KL = 9.',
      facts: [sim('KLM', 'PQR'), val(seg('KL'), 9), val(area('KLM'), 18), val(area('PQR'), 8)], areas: { given: { KLM: 18, PQR: 8 } },
      ask: 'חשבו את PQ.', of: seg('PQ'), answer: 6, unit: '',
      steps: [
        { text: 'יחס השטחים: 8/18 = 4/9', reason: 'sim-area' },
        { text: '2 · 2 = 4 ו־3 · 3 = 9, ולכן יחס הדמיון 2/3', claim: ratio([['PQ', 'KL'], ['QR', 'LM']]), reason: 'sim-ratio' },
        { text: 'PQ = 9 · 2/3 = 6', claim: val(seg('PQ'), 6) },
      ],
      look: ['KL', 'PQ'], lookAsk: '△PQR קטן יותר. מה יחס השטחים אחרי קיצור, ומה יחס הדמיון?', tool: 'sim-area',
      wrong: { 4: 'כפלתם ביחס השטחים 4/9. לצלעות צריך את יחס הדמיון: 2/3.', 13.5: 'הפוך: △PQR הוא הקטן, אז PQ קצרה מ־9.' } },
    { kind: 'num', id: 'o-k3', fig: V3, given: '△DEF ∼ △ABC. השטח של △ABC גדול פי 9 מהשטח של △DEF, ו־DE = 5.',
      facts: [sim('DEF', 'ABC'), val(seg('DE'), 5)], areas: { ratio: [['ABC', 'DEF', 9]] },
      ask: 'חשבו את AB.', of: seg('AB'), answer: 15, unit: '',
      steps: [
        { text: 'יחס השטחים 9, ו־3 · 3 = 9: יחס הדמיון 3', reason: 'sim-area' },
        { text: 'DE ו־AB צלעות מתאימות: AB = 3 · 5 = 15', claim: val(seg('AB'), 15), reason: 'sim-ratio' },
      ],
      look: ['DE', 'AB'], lookAsk: 'איזה מספר כפול עצמו נותן 9?', tool: 'sim-area',
      wrong: { 45: 'כפלתם ביחס השטחים. לצלעות צריך את יחס הדמיון: 3.' } },
  ],
};

/* ── lesson 3: similarity inside a triangle — the trapezoid's area ────── */
const N0 = nest(9, 8, 64, 0.4, 0);
const N1 = turned(nest(9, 15, Math.asin(0.8) / DEG, 1 / 3, 0), 15);                     // AD = 3, AE = 5, ∢A with sin 0.8: S△ADE = 6, S△ABC = 54
const N2 = turned(nest(6, 10, Math.asin(0.8) / DEG, 0.5, 0), -10);                      // AD = 3, AE = 5, sin ∢A = 0.8: S△ADE = 6, S△ABC = 24
const N3 = (() => {                                                                        // DE = 3, S△ADE = 4; k = 3: BC = 9, S△ABC = 36
  const A = [1.2, 8 / 3], D = [0, 0], E = [3, 0];
  const B = lerp(A, D, 3), C = lerp(A, E, 3);
  return turned(figure({ points: { A, B, C, D, E }, draw: ['ADB', 'AEC', 'BC', 'DE'], tris: ['ADE', 'ABC'], long: ['AB', 'AC'] }), 180, true);
})();
const N4 = bow(3, 4.5, 2, 200, 200 - Math.asin(4 / 4.5) / DEG);                         // OA = 3, OB = 4.5, sin ∢AOB = 8/9: S△AOB = 6; OD = 6, S△DOC = 24
const L3 = {
  id: 'inside', n: 3, kind: 'pick', name: 'דמיון ואז שטחים: שטח הטרפז', theorem: 'sim-area', introduces: [],
  intro: [
    { title: 'דמיון בתוך משולש', fig: N0, marks: [par('DE', 'BC')],
      text: 'D על AB ו־E על AC, ו־DE ∥ BC. אז △ADE ∼ △ABC: ∢A משותפת, ו־∢ADE = ∢ABC — ז.ז.\nיחס הדמיון הוא AB/AD — **כל הצלע** AB, לא רק החלק DB.\nושטח הטרפז DBCE = השטח של △ABC פחות השטח של △ADE.' },
  ],
  pick: [
    { id: 'i-p1', kind: 'which', q: 'D על AB ו־E על AC, ו־DE ∥ BC. AD = 2 ו־DB = 4. מה יחס הדמיון בין △ABC ל־△ADE?', choices: ['3', '2', '6'], answer: 0,
      why: 'AB = 2 + 4 = 6, ויחס הדמיון הוא AB/AD = 6/2 = 3. DB/AD = 2 הוא לא יחס בין צלעות מתאימות.' },
    { kind: 'num', id: 'i-k1', fig: N1, given: 'D על AB ו־E על AC, כך ש־DE ∥ BC. AD = 3, DB = 6, והשטח של △ADE הוא 6.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC'), val(seg('AD'), 3), val(seg('DB'), 6), val(area('ADE'), 6)], areas: { given: { ADE: 6 }, answer: ['ABC'] },
      ask: 'חשבו את השטח של △ABC.', of: area('ABC'), answer: 54, unit: '',
      steps: [
        { text: '△ADE ∼ △ABC — ז.ז: ∢A משותפת, ∢ADE = ∢ABC מתאימות', claim: sim('ADE', 'ABC'), reason: 'aa' },
        { text: 'AB = 3 + 6 = 9, ויחס הדמיון: AB/AD = 9/3 = 3', claim: val(seg('AB'), 9), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 3 · 3 = 9', reason: 'sim-area' },
        { text: 'S△ABC = 9 · 6 = 54' },
      ],
      look: ['AD', 'DB'], lookAsk: 'מה אורך כל הצלע AB? ומה יחס הדמיון?', tool: 'sim-area',
      wrong: { 24: 'יחס הדמיון הוא AB/AD = 9/3 = 3 — לא DB/AD.', 18: 'כפלתם רק ביחס הדמיון. בשטח: 3 · 3 = 9.', 48: 'זה שטח הטרפז. שאלו על כל △ABC.' } },
    { kind: 'num', id: 'i-k2', fig: N2, given: 'D על AB ו־E על AC, כך ש־DE ∥ BC. AD = 3, DB = 3, והשטח של △ADE הוא 6.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC'), val(seg('AD'), 3), val(seg('DB'), 3), val(area('ADE'), 6)], areas: { given: { ADE: 6 }, answer: ['ABC', '-ADE'] },
      ask: 'חשבו את השטח של הטרפז DBCE.', of: area('DBCE', 'שטח הטרפז'), answer: 18, unit: '',
      steps: [
        { text: '△ADE ∼ △ABC — ז.ז', claim: sim('ADE', 'ABC'), reason: 'aa' },
        { text: 'יחס הדמיון: AB/AD = 6/3 = 2, ויחס השטחים: 2 · 2 = 4', reason: 'sim-area' },
        { text: 'S△ABC = 4 · 6 = 24' },
        { text: 'שטח הטרפז: 24 − 6 = 18' },
      ],
      look: ['AD', 'DB'], lookAsk: 'קודם השטח של כל △ABC. ואז: מה צריך להוריד ממנו?', tool: 'sim-area',
      wrong: { 24: 'זה השטח של כל △ABC. הטרפז הוא בלי △ADE.', 6: 'שטח הטרפז שונה משטח △ADE — חשבו קודם את △ABC.', 12: 'יחס השטחים הוא 2 · 2 = 4, לא 2.' } },
    { kind: 'num', id: 'i-k3', fig: N3, given: 'D על AB ו־E על AC, כך ש־DE ∥ BC. השטח של △ADE הוא 4, השטח של △ABC הוא 36, ו־DE = 3.',
      facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC'), val(seg('DE'), 3), val(area('ADE'), 4), val(area('ABC'), 36)], areas: { given: { ADE: 4, ABC: 36 } },
      ask: 'חשבו את BC.', of: seg('BC'), answer: 9, unit: '',
      steps: [
        { text: '△ADE ∼ △ABC — ז.ז', claim: sim('ADE', 'ABC'), reason: 'aa' },
        { text: 'יחס השטחים: 36/4 = 9, ו־3 · 3 = 9: יחס הדמיון 3', reason: 'sim-area' },
        { text: 'BC = 3 · 3 = 9', claim: val(seg('BC'), 9), reason: 'sim-ratio' },
      ],
      look: ['DE', 'BC'], lookAsk: 'פי כמה גדול השטח? ואיזה מספר כפול עצמו נותן אותו?', tool: 'sim-area',
      wrong: { 27: 'כפלתם ביחס השטחים. לצלעות צריך את יחס הדמיון: 3.' } },
    { kind: 'num', id: 'i-k4', fig: N4, given: 'AB ∥ CD. הקטעים AD ו־BC נחתכים בנקודה O. AO = 3, OD = 6, והשטח של △AOB הוא 6.',
      facts: [par('AB', 'CD'), on('O', 'AD'), on('O', 'BC'), val(seg('AO'), 3), val(seg('OD'), 6), val(area('AOB'), 6)], areas: { given: { AOB: 6 }, answer: ['DOC'] },
      ask: 'חשבו את השטח של △DOC.', of: area('DOC'), answer: 24, unit: '',
      steps: [
        { text: '△AOB ∼ △DOC — ז.ז: זוויות קדקודיות ב־O, ו־∢BAO = ∢CDO מתחלפות', claim: sim('AOB', 'DOC'), reason: 'aa' },
        { text: 'AO ו־DO צלעות מתאימות: יחס הדמיון 6/3 = 2', claim: ratio([['DO', 'AO'], ['CO', 'BO']]), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 2 · 2 = 4, ולכן S△DOC = 4 · 6 = 24', reason: 'sim-area' },
      ],
      look: ['AO', 'OD'], lookAsk: 'אילו משולשים דומים? מה יחס הדמיון ביניהם?', tool: 'sim-area',
      wrong: { 12: 'כפלתם רק ביחס הדמיון. בשטח: 2 · 2 = 4.' } },
  ],
};

/* ── "כמו במבחן" (proof, then an area) and the later-day master question ── */
// exam: AD = 4, AE = 8, ∢A with sin 0.75 (S△ADE = 12); AB = 10, AC = 20 (S△ABC = 75, the trapezoid 63). No two parts
// look equal that are not (content test: lookalikes).
/** Part ב with other numbers (a retry): AD = ad, DB = db (AB/AD a whole number k), S△ADE = s → the trapezoid s·k² − s. */
const examCalc = (ad, db, s) => {
  const ab = ad + db, k = ab / ad, big = s * k * k;
  return {
    given: `AD = ${ad}, DB = ${db}, והשטח של △ADE הוא ${s}.`, facts: [val(seg('AD'), ad), val(seg('DB'), db), val(area('ADE'), s)],
    areas: { given: { ADE: s }, answer: ['ABC', '-ADE'] }, answer: big - s,
    wrong: { [big]: 'זה השטח של כל △ABC. הטרפז הוא בלי △ADE.', [s * k]: `כפלתם רק ביחס הדמיון. בשטח: ${k} · ${k}.` },
    steps: [
      { text: 'לפי סעיף א: △ADE ∼ △ABC', claim: sim('ADE', 'ABC'), reason: 'aa' },
      { text: `AB = ${ad} + ${db} = ${ab}, ויחס הדמיון: AB/AD = ${ab}/${ad} = ${k}`, claim: val(seg('AB'), ab), reason: 'sim-ratio' },
      { text: `יחס השטחים: ${k} · ${k} = ${k * k}`, reason: 'sim-area' },
      { text: `S△ABC = ${s} · ${k * k} = ${big}`, claim: val(area('ABC'), big) },
      { text: `שטח הטרפז: ${big} − ${s} = ${big - s}` },
    ],
  };
};
const EXAM = {
  id: 'exam', theorem: 'aa', fig: turned(nest(10, 20, Math.asin(0.75) / DEG, 0.4, 0), -24),
  variants: [{ fig: turned(nest(9, 16, Math.asin(0.75) / DEG, 1 / 3, 0), -24), parts: { ב: examCalc(3, 6, 6) } }, { fig: turned(nest(8, 16, Math.asin(0.75) / DEG, 0.5, 0), -24), parts: { ב: examCalc(4, 4, 12) } }],
  given: 'D על AB ו־E על AC, כך ש־DE ∥ BC.',
  facts: [on('D', 'AB'), on('E', 'AC'), par('DE', 'BC')], plan: 'זווית משותפת + זוויות מתאימות ← ז.ז ← יחס השטחים',
  parts: [
    { label: 'א', goal: sim('ADE', 'ABC'), rows: [
      { claim: eq(ang('DAE'), ang('BAC')), reason: 'common-angle', why: '∢A היא זווית בשני המשולשים: ADE ו־ABC.' },
      { claim: eq(ang('ADE'), ang('ABC')), reason: 'corresponding', why: 'DE ∥ BC, ו־AB חותך את שניהם: ∢ADE ו־∢ABC מתאימות.' },
      { claim: sim('ADE', 'ABC'), reason: 'aa', reasonChips: ['aa', 'sim-def', 'given'], why: 'שני זוגות של זוויות שוות — ז.ז. D מתאים ל־B, ו־E ל־C.',
        claimChips: [sim('ADE', 'ABC'), sim('ADE', 'ACB'), sim('ADE', 'BAC')] },
    ] },
    { label: 'ב', kind: 'num', given: 'AD = 4, DB = 6, והשטח של △ADE הוא 12.', facts: [val(seg('AD'), 4), val(seg('DB'), 6), val(area('ADE'), 12)],
      areas: { given: { ADE: 12 }, answer: ['ABC', '-ADE'] },
      ask: 'חשבו את השטח של הטרפז DBCE.', of: area('DBCE', 'שטח הטרפז'), answer: 63, unit: '',
      steps: [
        { text: 'לפי סעיף א: △ADE ∼ △ABC', claim: sim('ADE', 'ABC'), reason: 'aa' },
        { text: 'AB = 4 + 6 = 10, ויחס הדמיון: AB/AD = 10/4 = 5/2', claim: val(seg('AB'), 10), reason: 'sim-ratio' },
        { text: 'יחס השטחים: 5/2 · 5/2 = 25/4', reason: 'sim-area' },
        { text: 'S△ABC = 12 · 25/4 = 75' },
        { text: 'שטח הטרפז: 75 − 12 = 63' },
      ],
      look: ['AD', 'DB'], lookAsk: 'מה יחס הדמיון (כל הצלע AB מול AD)? ומה יחס השטחים?', tool: 'sim-area',
      wrong: { 75: 'זה השטח של כל △ABC. הטרפז הוא בלי △ADE.', 18: 'יחס הדמיון הוא AB/AD = 10/4, לא DB/AD.', 30: 'כפלתם רק ביחס הדמיון. בשטח: 5/2 · 5/2.' } },
  ],
};
// master: a right triangle (∢ACB = 90°) and the altitude CD to the hypotenuse. Lengths true (1 unit = 1): legs ac, bc,
// AB = ab, so AD = ac · ac / ab and CD = ac · bc / ab. △ACD ∼ △ABC (∢A common, two right angles); part ב: S△BCD.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** The drawing for legs AC = ac, BC = bc (hypotenuse ab). */
const rightFig = (ac, bc, ab) => {
  const ad = (ac * ac) / ab, cd = (ac * bc) / ab;
  return figure({ points: { A: [0, 0], D: [ad, 0], B: [ab, 0], C: [ad, cd] }, draw: ['ADB', 'AC', 'CB', 'CD'], tris: ['ACD', 'ABC'], long: ['AB'] });
};
/** Part ב with these numbers: S△ABC = ac · bc / 2, the ratio AC/AB = p/q → S△ACD = S · p·p / q·q, S△BCD = the rest. */
const masterCalc = (ac, bc, ab) => {
  const S = (ac * bc) / 2, g = gcd(ac, ab), p = ac / g, q = ab / g, small = (S * p * p) / (q * q), ans = S - small, once = (S * p) / q;
  return {
    given: `AC = ${ac}, AB = ${ab}, והשטח של △ABC הוא ${S}.`, facts: [val(seg('AC'), ac), val(seg('AB'), ab), val(area('ABC'), S)],
    areas: { given: { ABC: S }, answer: ['ABC', '-ACD'] }, answer: ans,
    wrong: { [small]: 'זה השטח של △ACD. △BCD הוא מה שנשאר מ־△ABC.', [once]: `כפלתם רק ביחס הדמיון. בשטח: ${p}/${q} · ${p}/${q}.`, [S - once]: `יחס השטחים הוא ${p}/${q} · ${p}/${q}, לא ${p}/${q}.` },
    steps: [
      { text: 'לפי סעיף א: △ACD ∼ △ABC', claim: sim('ACD', 'ABC'), reason: 'aa' },
      { text: `AC ו־AB צלעות מתאימות: יחס הדמיון AC/AB = ${ac}/${ab} = ${p}/${q}`, claim: ratio([['AC', 'AB'], ['CD', 'BC']]), reason: 'sim-ratio' },
      { text: `יחס השטחים: ${p}/${q} · ${p}/${q} = ${p * p}/${q * q}`, reason: 'sim-area' },
      { text: `S△ACD = ${S} · ${p * p}/${q * q} = ${small}`, claim: val(area('ACD'), small) },
      { text: `S△BCD = ${S} − ${small} = ${ans}` },
    ],
  };
};
const MASTER = {
  id: 'master', theorem: 'aa', fig: rightFig(15, 20, 25),
  variants: [{ fig: rightFig(20, 15, 25), parts: { ב: masterCalc(20, 15, 25) } }, { fig: rightFig(30, 40, 50), parts: { ב: masterCalc(30, 40, 50) } }],
  given: 'במשולש ABC: ∢ACB = 90°. CD ⊥ AB (D על AB).',
  facts: [perp('AC', 'BC'), perp('CD', 'AB'), on('D', 'AB')], plan: 'זווית משותפת + שתי זוויות ישרות ← ז.ז ← יחס השטחים ← מה שנשאר',
  parts: [
    { label: 'א', goal: sim('ACD', 'ABC'), rows: [
      { claim: eq(ang('CAD'), ang('BAC')), reason: 'common-angle', why: '∢A היא זווית בשני המשולשים: ACD ו־ABC (D על AB).' },
      { claim: eq(ang('ADC'), ang('ACB'), 90), reason: 'perp-def', why: 'CD ⊥ AB ו־AC ⊥ BC: שתי הזוויות ישרות.' },
      { claim: sim('ACD', 'ABC'), reason: 'aa', reasonChips: ['aa', 'sim-def', 'given'], why: 'שני זוגות של זוויות שוות — ז.ז. C מתאים ל־B, ו־D ל־C.',
        claimChips: [sim('ACD', 'ABC'), sim('ACD', 'ACB'), sim('ACD', 'BAC')] },
    ] },
    { label: 'ב', kind: 'num', ...masterCalc(15, 20, 25),
      ask: 'חשבו את השטח של △BCD.', of: area('BCD'), unit: '',
      look: ['AC', 'AB'], lookAsk: 'קודם: מה יחס הדמיון בין △ACD ל־△ABC, ומה השטח של △ACD? ואז: איזה חלק של △ABC נשאר?', tool: 'sim-area' },
  ],
};

/* ── memory questions (≥ 4: which · complete · follows · enough) ── */
const MEMORY = [
  { id: 'm-area-1', theorem: 'sim-area', kind: 'which', q: '△ABC ∼ △DEF, ויחס הדמיון 3. לפי מה השטח של △DEF גדול פי 9?',
    choices: ['היחס בין שטחי משולשים דומים הוא ריבוע יחס הדמיון', 'יחס הדמיון בין צלעות מתאימות', 'סכום זוויות במשולש'], answer: 0,
    why: 'זה המשפט על יחס השטחים: 3 · 3 = 9.' },
  { id: 'm-area-2', theorem: 'sim-area', kind: 'complete', q: 'השלימו: היחס בין שטחם של שני משולשים דומים הוא ___ של יחס הדמיון ביניהם.', choices: ['ריבועו', 'חציו', 'כפליים'], answer: 0,
    why: 'ריבוע = המספר כפול עצמו. יחס דמיון 2 ← יחס שטחים 4.' },
  { id: 'm-area-3', theorem: 'sim-area', kind: 'follows', q: 'יחס השטחים של שני משולשים דומים הוא 25. מה יחס הדמיון?', choices: ['5', '25', '50'], answer: 0,
    why: '5 · 5 = 25.' },
  { id: 'm-area-4', theorem: 'sim-area', kind: 'enough', q: 'צלע אחת במשולש ארוכה פי 3 מצלע במשולש אחר, ולא ידוע שהמשולשים דומים. האם השטח בטוח גדול פי 9?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'המשפט רק על משולשים דומים. בלי דמיון — אי אפשר לדעת.' },
];

export default {
  id: 'g9-area-ratio', grade: 9, n: 11, name: 'דמיון: יחס שטחים', when: 'מאי', months: [5],
  reasons: ['given', 'common-angle', 'vertical', 'alternate', 'corresponding', 'perp-def', 'aa', 'sim-def', 'sim-ratio', 'sim-area'],
  cards: ['sim-area', 'sim-ratio', 'aa', 'sim-def'],
  theorems: CARDS,
  lessons: [L1, L2, L3],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
