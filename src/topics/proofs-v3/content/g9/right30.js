/* Grade 9 · chapter 4: משולש ישר זווית 30°-60°-90° (נובמבר, פריסת משרד החינוך תשפ"ז כיתה ט: "משולש ישר זווית
   30°,60°,90°"). Data only; content/content.test.mjs proves every given and every line on its drawing, and checks every
   calculation's answer on the drawing's lengths (the drawings of numbered questions are drawn in true lengths).
   Lessons (the brief's table): 1 הניצב מול 30° שווה לחצי היתר · 2 המשפט ההפוך, then "כמו במבחן" (a proof part and a
   calculation part) and the later-day master question (the converse, then a calculation).
   Wording: docs/proofs/ministry-theorems.md F2 (the theorem) and F3 (its converse). Both are NOT in the Ministry list [ת];
   their only official wording is the grade 9 plan [פ9], quoted word for word here (without its "משפט -" / "משפט הפוך -"
   prefix). [פ9]: "יש ללמד משפט זה במסגרת לימוד משולש שווה צלעות" — lesson 1's second explanation card shows why it is
   true with the equilateral triangle (mirror the triangle over the long leg), as an explanation only, not a reason.
   Direction tag (dir): 'use' = the 30° angle is in the given and the theorem gives a side; 'prove' = the sides are in the
   given and the converse proves the 30° angle (the triangle is shown to be 30°-60°-90°).
   The proof lines are values (∢A = 30°) and halves (BC = ½AB): the angle-sum / adjacent-angles cards come from grade 8
   ch.3 (content/g8/exterior.js), "ישרים מאונכים" from grade 9 ch.1. No "√" anywhere: every question asks for the
   hypotenuse, the leg opposite 30°, or an angle. Checking rules: model/rules/right30.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, seg, half, val, perp, alt, on } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const S3 = Math.sqrt(3);
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The points of a 30°-60°-90° triangle with hypotenuse h: names = O (30°) X (60°) R (90°). */
function rt(h, names = 'ABC') {
  const [O, X, R] = [...names];
  return { [O]: [0, 0], [R]: [(h * S3) / 2, 0], [X]: [(h * S3) / 2, h / 2] };
}
/** The triangle alone. */
const RT = (h, names = 'ABC', deg = 0, flip = false) => turned(figure({ points: rt(h, names), draw: [`${names}${names[0]}`], tris: [names] }), deg, flip);
/** The triangle with its hypotenuse O–X continued past X to E (the angle next to the 60° angle). names = O X R E. */
function ADJ(h, names = 'ABCE', deg = 0, flip = false, d = 0.3) {
  const [O, X, R, E] = [...names], P = rt(h, O + X + R);
  return turned(figure({ points: { ...P, [E]: lerp(P[O], P[X], 1 + d) }, draw: [O + X + E, X + R, R + O], tris: [O + X + R], angles: [R + X + E] }), deg, flip);
}
/** The triangle with the altitude from the right angle R to the hypotenuse (foot F). names = O X R F. */
function ALT(h, names = 'ABCD', deg = 0, flip = false) {
  const [O, X, R, F] = [...names], P = rt(h, O + X + R);
  return turned(figure({ points: { ...P, [F]: lerp(P[O], P[X], 0.75) }, draw: [O + F + X, X + R, R + O, R + F], tris: [X + R + F, O + R + F], angles: [O + R + X] }), deg, flip);
}

const R90 = (a) => val(ang(a), 90, '°');
const A = (a, v) => val(ang(a), v, '°');
const H = (x, y) => half(seg(x), seg(y));

/* ── the chapter's cards ───────────────────────────────────────────────── */
const CARD_FIG = RT(10, 'ABC', 0);
export const CARDS = [
  {
    id: 'r30', short: 'הניצב מול 30°', name: 'משפט · משולש ישר זווית', group: 'theorem', src: 'F2',
    plain: 'במשולש ישר זווית עם זווית של 30°: הניצב שמול הזווית של 30° הוא חצי מהיתר.',
    if: 'במשולש ישר זווית שאחת מזוויותיו בת 30°,', then: 'הניצב מול זווית זו שווה באורכו למחצית היתר.',
    when: 'יודעים שיש זווית ישרה וזווית של 30° (או 60° — אז השלישית 30°), וצריך צלע: הניצב שמול ה־30° = חצי היתר.',
    fig: CARD_FIG, marks: [R90('ACB'), A('BAC', 30)], example: { claim: H('BC', 'AB'), reason: 'r30' },
  },
  {
    id: 'r30-conv', short: 'הניצב שווה לחצי היתר', name: 'משפט הפוך · משולש ישר זווית', group: 'theorem', src: 'F3', converseOf: 'r30',
    plain: 'במשולש ישר זווית אחד הניצבים הוא חצי מהיתר? הזווית שמולו בת 30°.',
    if: 'משולש ישר זווית שבו הניצב שווה למחצית מהיתר,', then: 'הזווית שמול ניצב זה בת 30°.',
    when: 'יודעים שיש זווית ישרה ושניצב הוא חצי מהיתר (או מספרים: 7 ו־14), וצריך זווית: מול הניצב הזה — 30°.',
    fig: CARD_FIG, marks: [R90('ACB'), H('BC', 'AB')], example: { claim: A('BAC', 30), reason: 'r30-conv' },
  },
].map((c) => ({ ...c, full: `${c.if} ${c.then}` }));

/* ── lesson 1: the leg opposite 30° is half the hypotenuse ─────────────── */
// the "why" card: △ABC (∢C = 90°, ∢A = 30°) and its mirror image △ADC over AC: △ABD is equilateral
const WHY_FIG = figure({ points: { C: [0, 0], B: [0, 6], D: [0, -6], A: [-6 * S3, 0] }, draw: ['BCD', 'AB', 'AD', 'AC'], tris: ['ABC', 'ADC'] });
const L1 = {
  id: 'r30', n: 1, name: 'הניצב מול 30° שווה לחצי היתר', theorem: 'r30', introduces: ['r30'],
  intro: [
    { title: 'המשפט', fig: RT(12, 'ABC', 0), marks: [R90('ACB'), A('BAC', 30), val(seg('AB'), 12), val(seg('BC'), 6)],
      text: 'במשולש ישר זווית שאחת מזוויותיו בת 30°, **הניצב מול זווית זו שווה באורכו למחצית היתר**.\nכאן ∢C = 90° ו־∢A = 30°. הניצב שמול ∢A הוא BC, והיתר הוא AB.\nAB = 12, ולכן BC = 6.' },
    { title: 'למה זה נכון?', fig: WHY_FIG, marks: [R90('ACB'), A('BAC', 30), A('CAD', 30), eq('BC', 'CD')],
      text: 'משקפים את △ABC דרך הניצב AC, ומקבלים את △ADC.\nב־△ABD כל הזוויות 60°: זה **משולש שווה צלעות**, ולכן BD = AB.\nו־BC הוא חצי מ־BD. לכן BC = ½AB.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['r30', 'r30-conv'],
    problem: {
      id: 'r-ex', dir: 'use', theorem: 'r30', fig: RT(10, 'ABC', 10), given: 'במשולש ABC: ∢ACB = 90°, ∢ABC = 60°.',
      facts: [R90('ACB'), A('ABC', 60)], goal: H('BC', 'AB'),
      plan: 'סכום זוויות ← ∢A = 30° ← הניצב מול 30° = חצי היתר',
      rows: [
        { claim: R90('ACB'), reason: 'given', why: 'כתוב בנתון: המשולש ישר זווית ב־C, ולכן היתר הוא AB (מול הזווית הישרה).' },
        { claim: A('BAC', 30), reason: 'angle-sum', why: 'במשולש ABC: ∢BAC = 180° − 90° − 60° = 30°.',
          claimChips: [A('BAC', 30), A('BAC', 60), A('ABC', 30)] },
        { claim: H('BC', 'AB'), reason: 'r30', why: 'משולש ישר זווית עם זווית של 30° (∢A): הניצב שמולה, BC, שווה לחצי היתר AB.',
          claimChips: [H('BC', 'AB'), H('AC', 'AB'), H('AB', 'BC')] },
      ],
    },
  },
  pick: [
    { id: 'r-p1', kind: 'which', q: 'במשולש ABC: ∢C = 90° ו־∢A = 30°. איזו צלע שווה לחצי היתר?', fig: RT(10, 'ABC', 160, true), marks: [R90('ACB'), A('BAC', 30)],
      choices: ['BC', 'AC', 'AB'], answer: 0,
      why: 'הניצב שמול הזווית של 30°: מול ∢A נמצאת BC. הניצב AC יוצא מ־A, הוא לא מולה. AB הוא היתר עצמו.' },
    { id: 'r-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במשולש ABC: ∢A = 30°, ולא ידוע שיש בו זווית ישרה. האם בטוח ש־BC = ½AB?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'המשפט מדבר רק על משולש ישר זווית. בלי זווית ישרה אין ניצב ויתר — ו־BC יכול להיות כל אורך.',
      wrongText: 'המשפט מתחיל במילים "במשולש ישר זווית". מה ידוע כאן על זווית ישרה?',
      // C on the 30° ray from A with BC = 5 (AC = 4√3 − 3): ∢C ≈ 127°, no right angle
      counter: { fig: figure({ points: { A: [0, 0], B: [8, 0], C: [6 - 1.5 * S3, 2 * S3 - 1.5] }, draw: ['ABCA'] }),
        marks: [A('BAC', 30), val(seg('AB'), 8), val(seg('BC'), 5)], note: '∢A = 30° ו־AB = 8, אבל אין במשולש זווית ישרה — ו־BC = 5, לא 4.' } },
  ],
  calc: [
    { kind: 'num', id: 'r-k1', fig: RT(12, 'ABC', 15), given: 'במשולש ABC: ∢ACB = 90°, ∢BAC = 30°, AB = 12.',
      facts: [R90('ACB'), A('BAC', 30), val(seg('AB'), 12)],
      ask: 'חשבו את BC.', of: seg('BC'), answer: 6, unit: '',
      steps: [
        { text: '∢C = 90° ו־∢A = 30°: BC הוא הניצב מול 30°, ו־AB הוא היתר.', claim: A('BAC', 30), reason: 'given' },
        { text: 'BC = ½AB', claim: H('BC', 'AB'), reason: 'r30' },
        { text: 'BC = ½ · 12 = 6', claim: val(seg('BC'), 6) },
      ],
      look: ['∢BAC', 'BC', 'AB'], lookAsk: 'איזה ניצב נמצא מול הזווית של 30°? ומהו היתר?', tool: 'r30',
      wrong: { 24: 'הפוך: הניצב הוא החצי, והיתר הוא הכפול.' } },
    { kind: 'num', id: 'r-k2', fig: RT(14, 'KLM', 200, true), given: 'במשולש KLM: ∢KML = 90°, ∢KLM = 60°, LM = 7.',
      facts: [R90('KML'), A('KLM', 60), val(seg('LM'), 7)],
      ask: 'חשבו את KL.', of: seg('KL'), answer: 14, unit: '',
      steps: [
        { text: 'סכום הזוויות: ∢K + 90° + 60° = 180°' },
        { text: 'ולכן ∢K = 30°', claim: A('LKM', 30), reason: 'angle-sum' },
        { text: 'LM הוא הניצב מול 30°, ולכן LM = ½KL', claim: H('LM', 'KL'), reason: 'r30' },
        { text: 'KL = 2 · 7 = 14', claim: val(seg('KL'), 14) },
      ],
      look: ['∢KLM', '∢KML', 'LM', 'KL'], lookAsk: 'כמה מעלות ∢K? ואיזה ניצב נמצא מולה?', tool: 'r30',
      wrong: { 3.5: 'LM הוא החצי — היתר KL גדול ממנו פי 2.', 21: 'היתר הוא פי 2 מהניצב שמול 30°, לא פי 3.' } },
  ],
  complete: [
    { id: 'r-c1', dir: 'use', theorem: 'r30', fig: ADJ(10, 'ABCE', -15), given: 'במשולש ABC: ∢ACB = 90°. E על המשך AB מעבר ל־B, ו־∢CBE = 120°.',
      facts: [R90('ACB'), on('B', 'AE'), A('CBE', 120)], goal: H('BC', 'AB'),
      plan: 'זוויות צמודות ← ∢ABC = 60° ← סכום זוויות ← ∢A = 30° ← הניצב מול 30°',
      rows: [
        { claim: A('ABC', 60), reason: 'adjacent', why: '∢ABC צמודה ל־∢CBE: ∢ABC = 180° − 120° = 60°.', claimChips: [A('ABC', 60), A('ABC', 120), A('BAC', 60)] },
        { claim: A('BAC', 30), reason: 'angle-sum', why: 'במשולש ABC: ∢BAC = 180° − 90° − 60° = 30°.', claimChips: [A('BAC', 30), A('BAC', 60), A('ACB', 30)] },
        { claim: H('BC', 'AB'), reason: 'r30', reasonChips: ['r30', 'r30-conv', 'angle-sum'], why: 'משולש ישר זווית עם ∢A = 30°: הניצב שמולה, BC, שווה לחצי היתר AB.',
          claimChips: [H('BC', 'AB'), H('AC', 'AB'), H('BC', 'AC')] },
      ] },
    { id: 'r-c2', dir: 'use', theorem: 'r30', fig: RT(11, 'CAB', 100), given: 'במשולש ABC: AB ⊥ BC, ∢BAC = 60°.',
      facts: [perp('AB', 'BC'), A('BAC', 60)], goal: H('AB', 'AC'),
      plan: 'ישרים מאונכים ← ∢B = 90° ← סכום זוויות ← ∢C = 30° ← הניצב מול 30°',
      rows: [
        { claim: R90('ABC'), reason: 'perp-def', why: 'AB ⊥ BC, ולכן ∢ABC = 90°: המשולש ישר זווית ב־B, והיתר הוא AC.', claimChips: [R90('ABC'), R90('BAC'), A('ABC', 60)] },
        { claim: A('ACB', 30), reason: 'angle-sum', why: 'במשולש ABC: ∢ACB = 180° − 90° − 60° = 30°.', claimChips: [A('ACB', 30), A('ACB', 60), A('BAC', 30)] },
        { claim: H('AB', 'AC'), reason: 'r30', reasonChips: ['r30', 'r30-conv', 'perp-def'], why: '∢C = 30°, והניצב שמולה הוא AB: AB שווה לחצי היתר AC.', ask: 'איזה ניצב נמצא מול ∢C? ומהו היתר?',
          claimChips: [H('AB', 'AC'), H('BC', 'AC'), H('AB', 'BC')] },
      ] },
  ],
  alone: [
    { id: 'r-a1', dir: 'use', theorem: 'r30', fig: RT(10, 'KLM', 200, true), given: 'במשולש KLM: ∢KML = 90°, ∢KLM = 60°.',
      facts: [R90('KML'), A('KLM', 60)], goal: H('LM', 'KL'), plan: 'סכום זוויות ← ∢K = 30° ← הניצב מול 30°',
      rows: [
        { claim: A('LKM', 30), reason: 'angle-sum', why: 'במשולש KLM: ∢LKM = 180° − 90° − 60° = 30°.', ask: 'כמה מעלות חסרות במשולש KLM?',
          claimChips: [A('LKM', 30), A('LKM', 60), A('KLM', 30)] },
        { claim: H('LM', 'KL'), reason: 'r30', why: '∢K = 30°, והניצב שמולה הוא LM: LM שווה לחצי היתר KL.', ask: 'איזה ניצב נמצא מול ∢K? ומהו היתר?',
          claimChips: [H('LM', 'KL'), H('KM', 'KL'), H('KL', 'LM')] },
      ] },
    { id: 'r-a2', dir: 'use', theorem: 'r30', fig: ADJ(12, 'PQRS', 150, true, 0.25), given: 'במשולש PQR: ∢PRQ = 90°. S על המשך PQ מעבר ל־Q, ו־∢RQS = 120°.',
      facts: [R90('PRQ'), on('Q', 'PS'), A('RQS', 120)], goal: H('QR', 'PQ'), plan: 'זוויות צמודות ← סכום זוויות ← הניצב מול 30°',
      rows: [
        { claim: A('PQR', 60), reason: 'adjacent', why: '∢PQR צמודה ל־∢RQS: ∢PQR = 180° − 120° = 60°.', ask: 'איזו זווית צמודה ל־∢RQS?',
          claimChips: [A('PQR', 60), A('PQR', 120), A('QPR', 60)] },
        { claim: A('QPR', 30), reason: 'angle-sum', why: 'במשולש PQR: ∢QPR = 180° − 90° − 60° = 30°.', claimChips: [A('QPR', 30), A('QPR', 60), A('PRQ', 30)] },
        { claim: H('QR', 'PQ'), reason: 'r30', why: '∢P = 30°, והניצב שמולה הוא QR: QR שווה לחצי היתר PQ.', claimChips: [H('QR', 'PQ'), H('PR', 'PQ'), H('PQ', 'QR')] },
      ] },
    { id: 'r-a3', dir: 'use', theorem: 'r30', fig: RT(9, 'GEF', -60), given: 'במשולש EFG: EF ⊥ FG, ∢FEG = 60°.',
      facts: [perp('EF', 'FG'), A('FEG', 60)], goal: H('EF', 'EG'), plan: 'ישרים מאונכים ← סכום זוויות ← הניצב מול 30°',
      rows: [
        { claim: R90('EFG'), reason: 'perp-def', why: 'EF ⊥ FG, ולכן ∢EFG = 90°: היתר הוא EG.', claimChips: [R90('EFG'), R90('FEG'), A('EFG', 60)] },
        { claim: A('EGF', 30), reason: 'angle-sum', why: 'במשולש EFG: ∢EGF = 180° − 90° − 60° = 30°.', claimChips: [A('EGF', 30), A('EGF', 60), A('FEG', 30)] },
        { claim: H('EF', 'EG'), reason: 'r30', why: '∢G = 30°, והניצב שמולה הוא EF: EF שווה לחצי היתר EG.', claimChips: [H('EF', 'EG'), H('FG', 'EG'), H('EG', 'EF')] },
      ] },
  ],
};

/* ── lesson 2: the converse ───────────────────────────────────────────── */
const L2 = {
  id: 'r30-conv', n: 2, name: 'המשפט ההפוך: הניצב שווה לחצי היתר', theorem: 'r30-conv', introduces: ['r30-conv'],
  intro: [
    { title: 'המשפט ההפוך', fig: RT(10, 'ABC', 0), marks: [R90('ACB'), val(seg('AB'), 10), val(seg('BC'), 5)],
      text: 'משולש ישר זווית שבו הניצב שווה למחצית מהיתר — **הזווית שמול ניצב זה בת 30°**.\nכאן ∢C = 90°, BC = 5 ו־AB = 10. לכן ∢A = 30° (ואז ∢B = 60°).\nשימו לב לכיוון: במשפט יודעים את **הזווית** ומקבלים צלע. בהפוך יודעים את **הצלעות** ומקבלים זווית.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['r30-conv', 'r30'],
    problem: {
      id: 'v-ex', dir: 'prove', theorem: 'r30-conv', fig: RT(10, 'ABC', -20, true), given: 'במשולש ABC: ∢ACB = 90°, BC = ½AB.',
      facts: [R90('ACB'), H('BC', 'AB')], goal: A('ABC', 60),
      plan: 'הניצב = חצי היתר ← ∢A = 30° (המשפט ההפוך) ← סכום זוויות ← ∢B = 60°',
      rows: [
        { claim: H('BC', 'AB'), reason: 'given', why: 'כתוב בנתון: הניצב BC הוא חצי מהיתר AB (AB מול הזווית הישרה).' },
        { claim: A('BAC', 30), reason: 'r30-conv', why: 'משולש ישר זווית שבו הניצב BC שווה לחצי היתר: הזווית שמול BC — ∢A — בת 30°.',
          claimChips: [A('BAC', 30), A('ABC', 30), A('BAC', 60)] },
        { claim: A('ABC', 60), reason: 'angle-sum', why: 'במשולש ABC: ∢ABC = 180° − 90° − 30° = 60°.', claimChips: [A('ABC', 60), A('ABC', 30), A('BAC', 60)] },
      ],
    },
  },
  pick: [
    { id: 'v-p1', kind: 'which', q: 'במשולש ABC: ∢C = 90°, AB = 8 ו־AC = 4. איזו זווית בת 30°?', fig: RT(8, 'BAC', 120), marks: [R90('ACB'), val(seg('AB'), 8), val(seg('AC'), 4)],
      choices: ['∢B', '∢A', 'אף זווית'], answer: 0,
      why: 'AC = 4 הוא חצי מהיתר AB = 8. הזווית של 30° נמצאת מול הניצב הזה: מול AC נמצאת ∢B.' },
    { id: 'v-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במשולש ABC: BC = ½AB, ולא ידוע שיש בו זווית ישרה. האם בטוח ש־∢A = 30°?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'המשפט ההפוך מדבר רק על משולש ישר זווית. בלי זווית ישרה ∢A יכולה להיות קטנה (או גדולה) מ־30°.',
      wrongText: 'גם המשפט ההפוך מתחיל במילים "משולש ישר זווית". האם ידוע כאן שיש זווית ישרה?',
      counter: { fig: figure({ points: { A: [0, 0], B: [8, 0], C: [10, 2 * S3] }, draw: ['ABCA'] }),
        marks: [val(seg('AB'), 8), val(seg('BC'), 4), A('ABC', 120)], note: 'AB = 8 ו־BC = 4, אבל ∢B = 120° ואין במשולש זווית ישרה — ו־∢A קטנה בהרבה מ־30°.' } },
  ],
  calc: [
    { kind: 'num', id: 'v-k1', fig: RT(14, 'ABC', 40, true), given: 'במשולש ABC: ∢ACB = 90°, AB = 14, BC = 7.',
      facts: [R90('ACB'), val(seg('AB'), 14), val(seg('BC'), 7)],
      ask: 'חשבו את ∢BAC.', of: ang('BAC'), answer: 30, unit: '°',
      steps: [
        { text: 'BC = 7 = ½ · 14, כלומר BC = ½AB', claim: H('BC', 'AB') },
        { text: 'הזווית שמול BC בת 30°: ∢BAC = 30°', claim: A('BAC', 30), reason: 'r30-conv' },
      ],
      look: ['BC', 'AB', '∢BAC'], lookAsk: 'איזה חלק מהיתר הוא BC? ואיזו זווית נמצאת מולו?', tool: 'r30-conv',
      wrong: { 60: 'זו ∢B. מחפשים את הזווית שמול BC — ∢A.', 45: 'הניצבים לא שווים, אז זו לא 45°. BC הוא חצי מהיתר.' } },
    { kind: 'num', id: 'v-k2', fig: RT(10, 'QPR', 250), given: 'במשולש PQR: ∢PRQ = 90°, PQ = 10, PR = 5.',
      facts: [R90('PRQ'), val(seg('PQ'), 10), val(seg('PR'), 5)],
      ask: 'חשבו את ∢QPR.', of: ang('QPR'), answer: 60, unit: '°',
      steps: [
        { text: 'PR = 5 = ½ · 10, כלומר PR = ½PQ', claim: H('PR', 'PQ') },
        { text: 'הזווית שמול PR בת 30°: ∢PQR = 30°', claim: A('PQR', 30), reason: 'r30-conv' },
        { text: 'סכום הזוויות: ∢P + 90° + 30° = 180°' },
        { text: 'ולכן ∢QPR = 60°', claim: A('QPR', 60), reason: 'angle-sum' },
      ],
      look: ['PR', 'PQ', '∢PQR', '∢QPR'], lookAsk: 'מול PR נמצאת ∢Q. מה ידוע עליה — ואיך מגיעים ממנה ל־∢P?', tool: 'r30-conv',
      wrong: { 30: '30° היא הזווית שמול PR — כלומר ∢Q. השאלה היא על ∢P.' } },
  ],
  complete: [
    { id: 'v-c1', dir: 'prove', theorem: 'r30-conv', fig: RT(11, 'CAB', 190, true), given: 'במשולש ABC: AB ⊥ BC, AB = ½AC.',
      facts: [perp('AB', 'BC'), H('AB', 'AC')], goal: A('BAC', 60),
      plan: 'ישרים מאונכים ← ∢B = 90° ← המשפט ההפוך ← ∢C = 30° ← סכום זוויות',
      rows: [
        { claim: R90('ABC'), reason: 'perp-def', why: 'AB ⊥ BC, ולכן ∢ABC = 90°: היתר הוא AC.', claimChips: [R90('ABC'), R90('BAC'), A('ACB', 30)] },
        { claim: A('ACB', 30), reason: 'r30-conv', reasonChips: ['r30-conv', 'r30', 'perp-def'], why: 'הניצב AB שווה לחצי היתר AC, ולכן הזווית שמולו — ∢C — בת 30°.',
          claimChips: [A('ACB', 30), A('BAC', 30), A('ACB', 60)] },
        { claim: A('BAC', 60), reason: 'angle-sum', why: 'במשולש ABC: ∢BAC = 180° − 90° − 30° = 60°.', claimChips: [A('BAC', 60), A('BAC', 30), A('ACB', 60)] },
      ] },
    { id: 'v-c2', dir: 'prove', theorem: 'r30-conv', fig: ADJ(10, 'ABCE', 160, false, 0.35), given: 'במשולש ABC: ∢ACB = 90°, BC = ½AB. E על המשך AB מעבר ל־B.',
      facts: [R90('ACB'), H('BC', 'AB'), on('B', 'AE')], goal: A('CBE', 120),
      plan: 'המשפט ההפוך ← ∢A = 30° ← סכום זוויות ← ∢ABC = 60° ← זוויות צמודות',
      rows: [
        { claim: A('BAC', 30), reason: 'r30-conv', why: 'הניצב BC שווה לחצי היתר AB, ולכן ∢A (מול BC) בת 30°.', claimChips: [A('BAC', 30), A('ABC', 30), A('BAC', 60)] },
        { claim: A('ABC', 60), reason: 'angle-sum', why: 'במשולש ABC: ∢ABC = 180° − 90° − 30° = 60°.', claimChips: [A('ABC', 60), A('ABC', 30), A('CBE', 60)] },
        { claim: A('CBE', 120), reason: 'adjacent', reasonChips: ['adjacent', 'angle-sum', 'r30-conv'], why: '∢CBE צמודה ל־∢ABC: ∢CBE = 180° − 60° = 120°.',
          claimChips: [A('CBE', 120), A('CBE', 60), A('CBE', 150)] },
      ] },
  ],
  alone: [
    { id: 'v-a1', dir: 'prove', theorem: 'r30-conv', fig: RT(12, 'KLM', 70), given: 'במשולש KLM: ∢KML = 90°, LM = ½KL.',
      facts: [R90('KML'), H('LM', 'KL')], goal: A('KLM', 60), plan: 'המשפט ההפוך ← ∢K = 30° ← סכום זוויות',
      rows: [
        { claim: A('LKM', 30), reason: 'r30-conv', why: 'הניצב LM שווה לחצי היתר KL, ולכן הזווית שמולו — ∢K — בת 30°.', ask: 'איזו זווית נמצאת מול LM?',
          claimChips: [A('LKM', 30), A('KLM', 30), A('LKM', 60)] },
        { claim: A('KLM', 60), reason: 'angle-sum', why: 'במשולש KLM: ∢KLM = 180° − 90° − 30° = 60°.', claimChips: [A('KLM', 60), A('KLM', 30), A('LKM', 60)] },
      ] },
    { id: 'v-a2', dir: 'prove', theorem: 'r30-conv', fig: RT(10, 'GEF', 30, true), given: 'במשולש EFG: EF ⊥ FG, EF = ½EG.',
      facts: [perp('EF', 'FG'), H('EF', 'EG')], goal: A('FEG', 60), plan: 'ישרים מאונכים ← המשפט ההפוך ← סכום זוויות',
      rows: [
        { claim: R90('EFG'), reason: 'perp-def', why: 'EF ⊥ FG, ולכן ∢EFG = 90°: היתר הוא EG.', claimChips: [R90('EFG'), R90('FEG'), A('EGF', 30)] },
        { claim: A('EGF', 30), reason: 'r30-conv', why: 'הניצב EF שווה לחצי היתר EG, ולכן ∢G (מול EF) בת 30°.', claimChips: [A('EGF', 30), A('FEG', 30), A('EGF', 60)] },
        { claim: A('FEG', 60), reason: 'angle-sum', why: 'במשולש EFG: ∢FEG = 180° − 90° − 30° = 60°.', claimChips: [A('FEG', 60), A('FEG', 30), A('EGF', 60)] },
      ] },
    { id: 'v-a3', dir: 'prove', theorem: 'r30-conv', fig: ADJ(12, 'PQRS', -40, true, 0.3), given: 'במשולש PQR: ∢PRQ = 90°, QR = ½PQ. S על המשך PQ מעבר ל־Q.',
      facts: [R90('PRQ'), H('QR', 'PQ'), on('Q', 'PS')], goal: A('RQS', 120), plan: 'המשפט ההפוך ← סכום זוויות ← זוויות צמודות',
      rows: [
        { claim: A('QPR', 30), reason: 'r30-conv', why: 'הניצב QR שווה לחצי היתר PQ, ולכן ∢P (מול QR) בת 30°.', claimChips: [A('QPR', 30), A('PQR', 30), A('QPR', 60)] },
        { claim: A('PQR', 60), reason: 'angle-sum', why: 'במשולש PQR: ∢PQR = 180° − 90° − 30° = 60°.', claimChips: [A('PQR', 60), A('PQR', 30), A('RQS', 60)] },
        { claim: A('RQS', 120), reason: 'adjacent', why: '∢RQS צמודה ל־∢PQR: ∢RQS = 180° − 60° = 120°.', claimChips: [A('RQS', 120), A('RQS', 60), A('RQS', 150)] },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
// exam: ∢C = 90°, ∢A = 30°, CD the altitude to AB; AB = 16 (true lengths): BC = 8, BD = 4
/** Part ב with other numbers (a retry): AB = h → BC = h/2, BD = h/4. */
const examCalc = (h) => ({
  given: `AB = ${h}.`, facts: [val(seg('AB'), h)], answer: h / 4,
  wrong: { [h / 2]: 'זה BC. לפי סעיף א, BD הוא חצי מ־BC.', [(3 * h) / 4]: 'זה AD. שאלו על BD — החלק הקטן של היתר.' },
  steps: [
    { text: `במשולש ABC: ∢A = 30°, ולכן BC = ½AB = ½ · ${h} = ${h / 2}`, claim: val(seg('BC'), h / 2), reason: 'r30' },
    { text: `לפי סעיף א: BD = ½BC = ½ · ${h / 2} = ${h / 4}`, claim: val(seg('BD'), h / 4), reason: 'r30' },
  ],
});
const EXAM = {
  id: 'exam', dir: 'use', theorem: 'r30', fig: ALT(16, 'ABCD', 0), variants: [{ fig: ALT(24, 'ABCD', 25), parts: { ב: examCalc(24) } }, { fig: ALT(12, 'ABCD', 5), parts: { ב: examCalc(12) } }],
  given: 'במשולש ABC: ∢ACB = 90°, ∢BAC = 30°. CD גובה ליתר AB.',
  facts: [R90('ACB'), A('BAC', 30), alt('CD', 'ABC')],
  plan: 'גובה ← זוויות ישרות ב־D ← סכום זוויות (פעמיים) ← ∢BCD = 30° ← הניצב מול 30°',
  parts: [
    { label: 'א', goal: H('BD', 'BC'), rows: [
      { claim: eq(ang('CDB'), ang('CDA'), 90), reason: 'altitude' },
      { claim: A('ABC', 60), reason: 'angle-sum', why: 'במשולש ABC: ∢ABC = 180° − 90° − 30° = 60°.', work: 'ב־△ABC: ∢ABC = 180° − 90° − 30° = 60°', claimChips: [A('ABC', 60), A('ABC', 30), A('BCD', 60)] },
      { claim: A('BCD', 30), reason: 'angle-sum', why: 'במשולש BCD: ∢BCD = 180° − 90° − 60° = 30°.', work: 'ב־△BCD: ∢BCD = 180° − 90° − 60° = 30°', claimChips: [A('BCD', 30), A('BCD', 60), A('ACD', 30)] },
      { claim: H('BD', 'BC'), reason: 'r30', why: 'במשולש BCD (ישר זווית ב־D) ∢BCD = 30°, והניצב שמולה הוא BD: BD = ½BC.',
        claimChips: [H('BD', 'BC'), H('CD', 'BC'), H('BD', 'AB')] },
    ] },
    { label: 'ב', kind: 'num', given: 'AB = 16.', facts: [val(seg('AB'), 16)],
      ask: 'חשבו את BD.', of: seg('BD'), answer: 4, unit: '',
      steps: [
        { text: 'במשולש ABC: ∢A = 30°, ולכן BC = ½AB = ½ · 16 = 8', claim: val(seg('BC'), 8), reason: 'r30' },
        { text: 'לפי סעיף א: BD = ½BC = ½ · 8 = 4', claim: val(seg('BD'), 4), reason: 'r30' },
      ],
      look: ['AB', 'BC', 'BD'], lookAsk: 'קודם BC (במשולש הגדול), ואז BD (לפי סעיף א).', tool: 'r30',
      wrong: { 8: 'זה BC. לפי סעיף א, BD הוא חצי מ־BC.', 12: 'זה AD. שאלו על BD — החלק הקטן של היתר.' } },
  ],
};
// master: the converse. △KLM: ∢M = 90°, KM = ½KL, MN the altitude to KL; KL = 20 (true lengths): KM = 10, KN = 5
/** Part ב with other numbers: KL = h → KM = h/2, KN = h/4. */
const masterCalc = (h) => ({
  given: `KL = ${h}.`, facts: [val(seg('KL'), h)], answer: h / 4,
  wrong: { [h / 2]: 'זה KM. KN הוא חצי מ־KM (מול ∢KMN = 30°).', [(3 * h) / 4]: 'זה LN. שאלו על KN — החלק הקטן של היתר.' },
  steps: [
    { text: `KM = ½KL = ½ · ${h} = ${h / 2}`, claim: val(seg('KM'), h / 2), reason: 'given' },
    { text: `במשולש KMN (ישר זווית ב־N): ∢KMN = 30° לפי סעיף א, ולכן KN = ½KM = ${h / 4}`, claim: val(seg('KN'), h / 4), reason: 'r30' },
  ],
});
const MASTER = {
  id: 'master', dir: 'prove', theorem: 'r30-conv', fig: ALT(20, 'LKMN', 200, true), variants: [{ fig: ALT(28, 'LKMN', 250, true), parts: { ב: masterCalc(28) } }, { fig: ALT(12, 'LKMN', 230, true), parts: { ב: masterCalc(12) } }],
  given: 'במשולש KLM: ∢KML = 90°, KM = ½KL. MN גובה ליתר KL.',
  facts: [R90('KML'), H('KM', 'KL'), alt('MN', 'KLM')],
  plan: 'המשפט ההפוך ← ∢L = 30° ← סכום זוויות (פעמיים) ← ∢KMN = 30°',
  parts: [
    { label: 'א', goal: A('KMN', 30), rows: [
      { claim: A('KLM', 30), reason: 'r30-conv', why: 'הניצב KM שווה לחצי היתר KL, ולכן הזווית שמולו — ∢L — בת 30°.', work: 'ב־△KLM: ∢M = 90°, KM = ½KL, ומול KM נמצאת ∢L', claimChips: [A('KLM', 30), A('LKM', 30), A('KLM', 60)] },
      { claim: A('LKM', 60), reason: 'angle-sum', why: 'במשולש KLM: ∢LKM = 180° − 90° − 30° = 60°.', work: 'ב־△KLM: ∢LKM = 180° − 90° − 30° = 60°', claimChips: [A('LKM', 60), A('LKM', 30), A('KMN', 60)] },
      { claim: eq(ang('MNK'), ang('MNL'), 90), reason: 'altitude' },
      { claim: A('KMN', 30), reason: 'angle-sum', why: 'במשולש KMN: ∢KMN = 180° − 90° − 60° = 30°.', work: 'ב־△KMN: ∢KMN = 180° − 90° − 60° = 30°', claimChips: [A('KMN', 30), A('KMN', 60), A('LMN', 30)] },
    ] },
    { label: 'ב', kind: 'num', given: 'KL = 20.', facts: [val(seg('KL'), 20)],
      ask: 'חשבו את KN.', of: seg('KN'), answer: 5, unit: '',
      steps: [
        { text: 'KM = ½KL = ½ · 20 = 10', claim: val(seg('KM'), 10), reason: 'given' },
        { text: 'במשולש KMN (ישר זווית ב־N): ∢KMN = 30° לפי סעיף א, ולכן KN = ½KM = 5', claim: val(seg('KN'), 5), reason: 'r30' },
      ],
      look: ['KL', 'KM', 'KN'], lookAsk: 'קודם KM מהנתון, ואז KN במשולש KMN.', tool: 'r30',
      wrong: { 10: 'זה KM. KN הוא חצי מ־KM (מול ∢KMN = 30°).', 15: 'זה LN. שאלו על KN — החלק הקטן של היתר.' } },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = RT(10, 'ABC', 90);
const MEMORY = [
  // הניצב מול 30°
  { id: 'm-r30-1', theorem: 'r30', kind: 'which', q: 'במשולש ABC: ∢C = 90° ו־∢A = 30°. לפי מה BC = ½AB?', fig: MF, marks: [R90('ACB'), A('BAC', 30)],
    choices: ['במשולש ישר זווית, הניצב מול 30° שווה לחצי היתר', 'משולש ישר זווית שבו הניצב שווה לחצי היתר — הזווית שמולו 30°', 'סכום זוויות במשולש'], answer: 0,
    why: 'יודעים את הזווית (30°) ומקבלים צלע — זה המשפט. בהפוך יודעים את הצלעות ומקבלים זווית.' },
  { id: 'm-r30-2', theorem: 'r30', kind: 'complete', q: 'השלימו: במשולש ישר זווית שאחת מזוויותיו בת 30°, ___ שווה באורכו למחצית היתר.',
    choices: ['הניצב מול זווית זו', 'הניצב שליד זווית זו', 'כל אחד מהניצבים'], answer: 0,
    why: 'רק הניצב שמול ה־30°. הניצב השני ארוך יותר.' },
  { id: 'm-r30-3', theorem: 'r30', kind: 'follows', q: 'במשולש ישר זווית היתר 18, ואחת הזוויות 30°. מה אורך הניצב שמול הזווית של 30°?', choices: ['9', '36', '6'], answer: 0,
    why: 'חצי מהיתר: 18 / 2 = 9.' },
  { id: 'm-r30-4', theorem: 'r30', kind: 'enough', q: 'במשולש ABC: ∢A = 30° ו־AB = 10, ואין בו זווית ישרה. האם בטוח ש־BC = 5?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'המשפט מדבר רק על משולש ישר זווית.' },
  // המשפט ההפוך
  { id: 'm-r30c-1', theorem: 'r30-conv', kind: 'which', q: 'במשולש ABC: ∢C = 90° ו־BC = ½AB. לפי מה ∢A = 30°?', fig: MF, marks: [R90('ACB')],
    choices: ['משולש ישר זווית שבו הניצב שווה לחצי היתר — הזווית שמולו 30°', 'במשולש ישר זווית, הניצב מול 30° שווה לחצי היתר', 'סכום זוויות במשולש'], answer: 0,
    why: 'יודעים את הצלעות ומקבלים זווית — זה המשפט ההפוך.' },
  { id: 'm-r30c-2', theorem: 'r30-conv', kind: 'complete', q: 'השלימו: משולש ישר זווית שבו הניצב שווה למחצית מהיתר, הזווית ___ בת 30°.', choices: ['שמול ניצב זה', 'שליד ניצב זה', 'הישרה'], answer: 0,
    why: 'הזווית של 30° תמיד מול הניצב הקצר — זה שהוא חצי מהיתר.' },
  { id: 'm-r30c-3', theorem: 'r30-conv', kind: 'follows', q: 'במשולש ישר זווית ניצב אחד 6 והיתר 12. מה גודל הזווית שמול הניצב הזה?', choices: ['30°', '60°', '90°'], answer: 0,
    why: '6 הוא חצי מ־12, ולכן הזווית שמול הניצב הזה בת 30°.' },
  { id: 'm-r30c-4', theorem: 'r30-conv', kind: 'enough', q: 'במשולש KLM: ∢M = 90°, KM = 4 ו־KL = 9. האם ∢L = 30°?', choices: ['לא — 4 אינו חצי מ־9', 'כן — יש זווית ישרה'], answer: 0,
    why: 'צריך גם זווית ישרה וגם ניצב שהוא בדיוק חצי מהיתר. כאן חצי מהיתר אינו 4.' },
];

export default {
  id: 'g9-right30', grade: 9, n: 4, name: 'משולש ישר זווית 30°, 60°, 90°', when: 'נובמבר', months: [11],
  reasons: ['given', 'altitude', 'perp-def', 'angle-sum', 'adjacent', 'exterior', 'r30', 'r30-conv', 'midpoint', 'bisector', 'median', 'vertical', 'common-side',
    'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles'],
  cards: ['r30', 'r30-conv', 'angle-sum', 'adjacent', 'perp-def', 'altitude'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
