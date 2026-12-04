/* Grade 9 · chapter 9: ריבוע (מרץ–אפריל, פריסת משרד החינוך תשפ"ז כיתה ט: "הגדרה, תכונות הצלעות, תכונות הזוויות,
   תכונות האלכסונים משפטים הפוכים"). Data only; content/content.test.mjs proves every given and every line on its drawing.
   Lessons (the grade 9 shape pattern):
     1 תכונות הריבוע (אם זה ריבוע, אז…: L1 + "ריבוע הוא מלבן וגם מעוין")
     2 איך מוכיחים שמרובע הוא ריבוע (L3, L2 + the definition) + מספיק או לא?
   then "כמו במבחן" (prove that a rectangle is a square) and the later-day master question (use the square, then a
   calculation).
   A square in the given is written "ABCD ריבוע". To use a property of the rectangle / the rhombus the proof first writes
   "ABCD מלבן" or "ABCD מעוין" · ריבוע הוא מלבן וגם מעוין (sq-rect-rhom).
   Card ids: sq (shape card) · sq-def (L1) · sq-rect-rhom (ריבוע הוא מלבן וגם מעוין, no official wording) · ways to
   prove: sq-by-rect-adjacent (L3), sq-by-rhom-diags (L2).
   Wording: docs/proofs/ministry-theorems.md (L1–L3 [ת]). Rules: model/rules/square.js. */
import { figure, turned } from '../../model/figure.js';
import { eq, ang, cong, on, perp, bis, shape, val } from '../../model/claims.js';

/* ── drawing helpers (maths coordinates, y up) ────────────────────────── */
const RAD = Math.PI / 180;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** A square with side s: A [0,0], B [s,0], C [s,s], D [0,s]. */
const sq = (s, names = 'ABCD') => { const [A, B, C, D] = [...names]; return { [A]: [0, 0], [B]: [s, 0], [C]: [s, s], [D]: [0, s] }; };
/** … with the meeting point O of the diagonals. */
const sqO = (s, names = 'ABCDO') => ({ ...sq(s, names.slice(0, 4)), [names[4]]: [s / 2, s / 2] });
/** A rhombus with side s and the angle `deg` at A (counter-examples). */
const rh = (s, deg) => { const d = [s * Math.cos(deg * RAD), s * Math.sin(deg * RAD)]; return { A: [0, 0], B: [s, 0], C: [s + d[0], d[1]], D: d }; };

const SQ = (p) => shape('square', p);
const RECT = (p) => shape('rectangle', p);
const RHOM = (p) => shape('rhombus', p);
const PG = (p) => shape('parallelogram', p);
/** Claim chips for a shape line: the shape and two shapes it is not (here). */
const SCH = (p) => [SQ(p), shape('trapezoid', p), shape('kite', p)];
const RCH = (p) => [RECT(p), shape('trapezoid', p), shape('kite', p)];
const HCH = (p) => [RHOM(p), shape('trapezoid', p), shape('kite', p)];
const PCH = (p) => [PG(p), shape('trapezoid', p), shape('kite', p)];
const R90 = (n) => val(ang(n), 90, '°');
const A = (n, d) => val(ang(n), d, '°');
/** The four sides equal, as one chain (one tick group on the drawing). */
const SIDES = (n) => { const [P, Q, R, S] = [...n]; return [eq(P + Q, Q + R), eq(Q + R, R + S), eq(R + S, S + P)]; };
/** The four halves of the diagonals equal, as one tick group (AC = BD drawn on the halves, not as two crossing offset lines). */
const HALVES = [eq('AO', 'BO'), eq('BO', 'CO'), eq('CO', 'DO')];
const RIGHTS = (n) => { const [P, Q, R, S] = [...n]; return [R90(S + P + Q), R90(P + Q + R), R90(Q + R + S), R90(R + S + P)]; };

/* ── the chapter's cards ───────────────────────────────────────────────── */
const CARD = figure({ points: sq(6.5), draw: ['ABCDA'], tris: ['ABC', 'CDA'] });
const CARD_O = figure({ points: sqO(6.5), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COD'] });
export const CARDS = [
  {
    id: 'sq', kind: 'shape', short: 'ריבוע', gender: 'm', group: 'shape', src: 'L1–L3',
    props: ['כל הצלעות שוות וכל הזוויות ישרות', 'ריבוע הוא מלבן וגם מעוין: יש לו את כל התכונות של שניהם', 'האלכסונים שווים, מאונכים וחוצים זה את זה', 'האלכסונים חוצים את הזוויות (45° מכל צד)'],
    suffices: ['מרובע שכל הצלעות שלו שוות וכל הזוויות ישרות (ההגדרה)', 'מלבן שבו שתי צלעות סמוכות שוות', 'מעוין שבו האלכסונים שווים'],
    fig: CARD_O, marks: [...SIDES('ABCD'), R90('DAB'), perp('AC', 'BD')],
  },
  {
    id: 'sq-def', short: 'הגדרת ריבוע', name: 'הגדרה', group: 'definition', src: 'L1',
    plain: 'ריבוע הוא מרובע שכל ארבע הצלעות שלו שוות וכל ארבע הזוויות שלו ישרות.',
    if: 'ריבוע הוא מרובע', then: 'שבו כל הצלעות שוות וכל הזוויות ישרות.',
    when: 'בשני הכיוונים: ABCD ריבוע ← כל שתי צלעות שוות וכל זווית 90°; הוכחנו את שניהם ← ABCD ריבוע.',
    fig: CARD, marks: [...SIDES('ABCD'), ...RIGHTS('ABCD')], example: { claim: eq('AB', 'BC'), reason: 'sq-def' },
  },
  {
    id: 'sq-rect-rhom', short: 'ריבוע הוא מלבן וגם מעוין', name: 'נובע מההגדרה', group: 'definition', unofficial: true, src: '—',
    plain: 'לריבוע יש זוויות ישרות (כמו למלבן) וצלעות שוות (כמו למעוין). לכן יש לו את כל התכונות של שניהם.',
    if: 'ריבוע', then: 'הוא מלבן וגם מעוין.',
    when: 'יודעים שהמרובע ריבוע, וצריך תכונה של מלבן (אלכסונים שווים) או של מעוין (אלכסונים מאונכים, חוצים זוויות): כותבים קודם "ABCD מלבן" או "ABCD מעוין".',
    fig: CARD_O, marks: [...HALVES, perp('AC', 'BD')], example: { claim: RHOM('ABCD'), reason: 'sq-rect-rhom' },
  },
  {
    id: 'sq-by-rect-adjacent', short: 'מלבן שבו צלעות סמוכות שוות', name: 'משפט הפוך · ריבוע', group: 'theorem', src: 'L3',
    plain: 'מלבן ששתי צלעות סמוכות שלו שוות? זה ריבוע.',
    if: 'מלבן בו הצלעות הסמוכות שוות', then: 'הוא ריבוע.',
    when: 'צריך להוכיח ריבוע, וכבר ידוע (או הוכחנו) שהמרובע מלבן: מראים שתי צלעות שנפגשות בקודקוד אחד שוות.',
    fig: CARD, marks: [...RIGHTS('ABCD'), eq('AB', 'BC')], example: { claim: SQ('ABCD'), reason: 'sq-by-rect-adjacent' },
  },
  {
    id: 'sq-by-rhom-diags', short: 'מעוין שבו האלכסונים שווים', name: 'משפט הפוך · ריבוע', group: 'theorem', src: 'L2',
    plain: 'מעוין שהאלכסונים שלו שווים? זה ריבוע.',
    if: 'מעוין שבו האלכסונים שווים', then: 'הוא ריבוע.',
    when: 'צריך להוכיח ריבוע, וכבר ידוע (או הוכחנו) שהמרובע מעוין: מראים AC = BD (או חצי של אלכסון אחד שווה לחצי של השני).',
    fig: CARD_O, marks: [...SIDES('ABCD'), ...HALVES], example: { claim: SQ('ABCD'), reason: 'sq-by-rhom-diags' },
  },
].map((c) => (c.if ? { ...c, full: `${c.if} ${c.then}` } : c));

/* ── lesson 1: the properties ─────────────────────────────────────────── */
const E1_FIG = figure({ points: { ...sq(8), E: [8, 3.5], F: [4.5, 8] }, draw: ['AB', 'BEC', 'CFD', 'DA', 'AE', 'BF'], tris: ['ABE', 'BCF'] });
const K1 = figure({ points: sq(7), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] });
const K1C = figure({ points: sqO(7), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'BOC'] });
const Q1F = turned(figure({ points: sqO(8), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB'] }), 90);
const Q2F = (() => { const P = sqO(8), E = lerp(P.O, P.A, 0.45), F = lerp(P.O, P.B, 0.45); return figure({ points: { ...P, E, F }, draw: ['ABCDA', 'AEOC', 'BFOD', 'AF', 'BE'], tris: ['AOF', 'BOE'] }); })();
const A1F = turned(figure({ points: { ...sq(7), E: [3, 0], F: [7, 3] }, draw: ['AEB', 'BFC', 'CD', 'DA', 'DE', 'AF'], long: ['AB'], tris: ['DAE', 'ABF'] }), 180);
const A2F = turned(figure({ points: { ...sq(8), E: [5, 0], F: [0, 5] }, draw: ['AEB', 'BC', 'CD', 'DFA', 'AC', 'CE', 'CF'], tris: ['AEC', 'AFC'] }), -45);
const A3P = { ...sq(8), E: [8, 8 * Math.tan(25 * RAD)] };
const A3F = figure({ points: A3P, draw: ['AB', 'BEC', 'CD', 'DA', 'AE'], tris: ['ABE'], angles: ['AEC'] });
const L1 = {
  id: 'props', n: 1, name: 'תכונות הריבוע', theorem: 'sq-rect-rhom', introduces: ['sq', 'sq-def', 'sq-rect-rhom'],
  intro: [
    { title: 'ריבוע הוא מלבן וגם מעוין', fig: CARD_O, marks: [...SIDES('ABCD'), R90('DAB'), ...HALVES, perp('AC', 'BD')],
      text: 'ריבוע הוא מרובע שכל הצלעות שלו **שוות** וכל הזוויות שלו **ישרות**.\nלכן הוא **מלבן** (זוויות ישרות) וגם **מעוין** (צלעות שוות) — ויש לו את כל התכונות של שניהם:\n• האלכסונים **שווים** (מלבן)\n• האלכסונים **מאונכים** וחוצים את הזוויות (מעוין)\nבהוכחה כותבים קודם "ABCD מלבן" או "ABCD מעוין", ואז משתמשים בתכונה.' },
  ],
  example: {
    whyRow: 1, whyChoices: ['sq-def', 'pgram-angles'],
    problem: {
      id: 'q-ex', dir: 'use', theorem: 'sq-def', fig: E1_FIG, given: 'ABCD ריבוע. E על BC ו־F על CD, כך ש־BE = CF.',
      facts: [SQ('ABCD'), on('E', 'BC'), on('F', 'CD'), eq('BE', 'CF')], goal: eq('AE', 'BF'),
      plan: 'צלעות שוות + זוויות ישרות (הגדרת ריבוע) ← צ.ז.צ ← AE = BF',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABE', 'BCF'), rows: [
          { claim: eq('AB', 'BC'), reason: 'sq-def', why: 'בריבוע כל הצלעות שוות.' },
          { claim: eq(ang('ABE'), ang('BCF'), 90), reason: 'sq-def', look: ['∢ABE', '∢BCF'],
            why: '∢ABE היא ∢B של הריבוע ו־∢BCF היא ∢C. בריבוע כל הזוויות ישרות.' },
          { claim: eq('BE', 'CF'), reason: 'given' },
          { claim: cong('ABE', 'BCF'), reason: 'sas', why: 'שתי צלעות (AB, BE) והזווית הישרה שביניהן — צ.ז.צ.' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AE', 'BF'), rows: [
          { claim: eq('AE', 'BF'), reason: 'cp-sides' },
        ] },
      ],
    },
  },
  pick: [
    { id: 'q-p1', kind: 'which', q: 'ABCD ריבוע, ו־AC אלכסון. כמה ∢BAC?', fig: K1, marks: [...SIDES('ABCD'), R90('DAB')],
      choices: ['45°', '90°', '60°'], answer: 0,
      why: 'ריבוע הוא מעוין, והאלכסון במעוין חוצה את הזווית. ∢A = 90°, ולכן ∢BAC = 45°.' },
    { id: 'q-p2', kind: 'which', q: 'ריבוע הוא…', choices: ['מלבן וגם מעוין', 'מלבן, אבל לא מעוין', 'מעוין, אבל לא מלבן'], answer: 0,
      why: 'לריבוע יש זוויות ישרות (מלבן) וצלעות שוות (מעוין).' },
  ],
  calc: [
    { kind: 'num', id: 'q-k1', fig: K1C, given: 'ABCD ריבוע. האלכסונים נחתכים ב־O.',
      facts: [SQ('ABCD'), on('O', 'AC'), on('O', 'BD')], marks: [...SIDES('ABCD'), R90('ABC')],
      ask: 'חשבו את ∢OBC.', of: ang('OBC'), answer: 45, unit: '°',
      look: ['∢ABC', '∢OBC'], lookAsk: 'ריבוע הוא גם מעוין. מה עושה האלכסון BD לזווית ∢B?', tool: 'rhom-diags-bisect',
      wrong: { 90: 'זו כל הזווית ∢B. האלכסון חוצה אותה.', 30: 'האלכסון חוצה את ∢B לשני חצאים שווים: חצי מ־90°.' },
      steps: [
        { text: 'ריבוע הוא מעוין', claim: RHOM('ABCD'), reason: 'sq-rect-rhom' },
        { text: 'במעוין האלכסון BD חוצה את ∢B: ∢OBC = ∢OBA', claim: eq(ang('OBC'), ang('OBA')), reason: 'rhom-diags-bisect' },
        { text: 'בריבוע ∢ABC = 90°, ולכן ∢OBC = 45° (חצי מ־90°)', claim: A('OBC', 45), reason: 'sq-def' },
      ] },
  ],
  complete: [
    { id: 'q-c1', dir: 'use', theorem: 'sq-rect-rhom', fig: Q1F, given: 'ABCD ריבוע. האלכסונים נחתכים ב־O.',
      facts: [SQ('ABCD'), on('O', 'AC'), on('O', 'BD')], goal: eq(ang('OAB'), ang('OBA')),
      plan: 'ריבוע הוא מלבן ← האלכסונים שווים וחוצים זה את זה (AO = BO) ← △AOB שווה שוקיים ← ∢OAB = ∢OBA',
      rows: [
        { claim: RECT('ABCD'), reason: 'sq-rect-rhom', claimChips: RCH('ABCD') },
        { claim: eq('AO', 'BO'), reason: 'rect-diags', why: 'האלכסונים במלבן שווים וחוצים זה את זה: AO = BO.', work: 'AO = ½AC = ½BD = BO' },
        { claim: eq(ang('OAB'), ang('OBA')), reason: 'iso-base-angles' },
      ] },
    { id: 'q-c2', dir: 'use', theorem: 'rect-diags', fig: Q2F, given: 'ABCD ריבוע. האלכסונים נחתכים ב־O. E על OA ו־F על OB, כך ש־OE = OF.',
      facts: [SQ('ABCD'), on('O', 'AC'), on('O', 'BD'), on('E', 'OA'), on('F', 'OB'), eq('OE', 'OF')], goal: eq('AF', 'BE'),
      plan: 'ריבוע הוא מלבן ← AO = BO · זווית משותפת · OF = OE ← צ.ז.צ ← AF = BE',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AOF', 'BOE'), rows: [
          { claim: RECT('ABCD'), reason: 'sq-rect-rhom', claimChips: RCH('ABCD') },
          { claim: eq('AO', 'BO'), reason: 'rect-diags', work: 'AO = ½AC = ½BD = BO' },
          { claim: eq(ang('AOF'), ang('BOE')), reason: 'common-angle', why: '∢AOF ו־∢BOE הן אותה זווית: ∢AOB (F על OB, E על OA).' },
          { claim: eq('OF', 'OE'), reason: 'given' },
          { claim: cong('AOF', 'BOE'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('AF', 'BE'), rows: [
          { claim: eq('AF', 'BE'), reason: 'cp-sides' },
        ] },
      ] },
  ],
  alone: [
    { id: 'q-a1', dir: 'use', theorem: 'sq-def', fig: A1F, given: 'ABCD ריבוע. E על AB ו־F על BC, כך ש־AE = BF.',
      facts: [SQ('ABCD'), on('E', 'AB'), on('F', 'BC'), eq('AE', 'BF')], goal: eq('DE', 'AF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('DAE', 'ABF'), rows: [
          { claim: eq('DA', 'AB'), reason: 'sq-def' },
          { claim: eq(ang('DAE'), ang('ABF'), 90), reason: 'sq-def', why: '∢DAE היא ∢A של הריבוע ו־∢ABF היא ∢B: שתיהן ישרות.' },
          { claim: eq('AE', 'BF'), reason: 'given' },
          { claim: cong('DAE', 'ABF'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('DE', 'AF'), rows: [
          { claim: eq('DE', 'AF'), reason: 'cp-sides' },
        ] },
      ] },
    { id: 'q-a2', dir: 'use', theorem: 'rhom-diags-bisect', fig: A2F, given: 'ABCD ריבוע. E על AB ו־F על AD, כך ש־AE = AF.',
      facts: [SQ('ABCD'), on('E', 'AB'), on('F', 'AD'), eq('AE', 'AF')], goal: eq('CE', 'CF'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('AEC', 'AFC'), rows: [
          { claim: RHOM('ABCD'), reason: 'sq-rect-rhom', claimChips: HCH('ABCD'), ask: 'ריבוע הוא גם…? (כדי להשתמש באלכסון AC)' },
          { claim: eq('AE', 'AF'), reason: 'given' },
          { claim: eq(ang('EAC'), ang('FAC')), reason: 'rhom-diags-bisect' },
          { claim: eq('AC', 'AC'), reason: 'common-side' },
          { claim: cong('AEC', 'AFC'), reason: 'sas' },
        ] },
        { title: 'שלב ב: מסקנה', goal: eq('CE', 'CF'), rows: [
          { claim: eq('CE', 'CF'), reason: 'cp-sides' },
        ] },
      ] },
    { kind: 'num', id: 'q-a3', fig: A3F, given: 'ABCD ריבוע. E על BC, ו־∢BAE = 25°.',
      facts: [SQ('ABCD'), on('E', 'BC'), A('BAE', 25)], marks: [...SIDES('ABCD'), R90('ABE'), A('BAE', 25)],
      ask: 'חשבו את ∢AEC.', of: ang('AEC'), answer: 115, unit: '°',
      look: ['∢BAE', '∢ABE', '∢AEB'], lookAsk: 'קודם ∢AEB במשולש ABE (כמה ∢B בריבוע?). ואז: ∢AEC צמודה ל־∢AEB.', tool: 'sq-def',
      wrong: { 65: 'זו ∢AEB. ∢AEC צמודה לה: ביחד 180°.', 155: 'במשולש ABE יש זווית ישרה ב־B: ∢AEB = 180° - 90° - 25°.', 25: 'זו ∢BAE.' },
      steps: [
        { text: 'בריבוע ∢B = 90°', claim: R90('ABE'), reason: 'sq-def' },
        { text: 'במשולש ABE: ∢AEB = 180° - 90° - 25° = 65°', claim: A('AEB', 65), reason: 'angle-sum' },
        { text: '∢AEC = 180° - 65° = 115° (זוויות צמודות)', claim: A('AEC', 115), reason: 'adjacent' },
      ] },
  ],
};

/* ── lesson 2: how to prove a square ─────────────────────────────────── */
const S2_FIG = figure({ points: sq(6.5), draw: ['ABCDA'], tris: [] });
const V2_FIG = figure({ points: sq(8), draw: ['ABCDA', 'AC'], tris: ['ABC'] });
const RH_C = figure({ points: rh(7, 62), draw: ['ABCDA'] });
const XQ = figure({ points: { A: [-2, 0], C: [6, 0], B: [0, 3], D: [0, -5], O: [0, 0] }, draw: ['ABCDA', 'AOC', 'BOD'] });
const WQ1 = figure({ points: sq(8), draw: ['ABCDA', 'AC', 'BD'], tris: ['ABC', 'BAD'] });
const WQ2 = turned(figure({ points: sq(7.5), draw: ['ABCDA', 'AC'], tris: ['ABC', 'ADC'] }), 90);
const WA1 = turned(figure({ points: sqO(7.5), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['ABD'], long: ['AC', 'BD'], angles: ['AOB', 'BOC', 'COD', 'DOA'] }), 180, true);
const WA2 = turned(figure({ points: sq(7), draw: ['ABCDA', 'AC', 'BD'], tris: ['BCD', 'ADC'] }), -30);
const WA3 = figure({ points: sq(7.5), draw: ['ABCDA', 'AC', 'BD'], tris: ['ABC', 'BAD'] });
const L2 = {
  id: 'prove', n: 2, name: 'איך מוכיחים שמרובע הוא ריבוע', theorem: 'sq-by-rect-adjacent', introduces: ['sq-by-rect-adjacent', 'sq-by-rhom-diags'],
  intro: [
    { title: 'מה מספיק?', fig: S2_FIG, marks: [...RIGHTS('ABCD'), eq('AB', 'BC')],
      text: 'כדי להוכיח שמרובע הוא ריבוע מספיק אחד מאלה:\n• מרובע שכל הצלעות שלו **שוות** וכל הזוויות שלו **ישרות** (ההגדרה)\n• **מלבן** שבו **שתי צלעות סמוכות** שוות\n• **מעוין** שבו **האלכסונים שווים**\nלפעמים מוכיחים קודם מלבן (או מעוין), ורק אחר כך ריבוע.' },
  ],
  example: {
    whyRow: 2, whyChoices: ['sq-by-rect-adjacent', 'sq-by-rhom-diags'],
    problem: {
      id: 'v-ex', dir: 'prove', theorem: 'sq-by-rect-adjacent', fig: V2_FIG, given: 'ABCD מלבן. ∢BAC = ∢BCA.',
      facts: [RECT('ABCD'), eq(ang('BAC'), ang('BCA'))], goal: SQ('ABCD'),
      plan: '∢BAC = ∢BCA ← AB = CB (שתי צלעות סמוכות) ← מלבן בו הצלעות הסמוכות שוות ← ריבוע',
      rows: [
        { claim: eq(ang('BAC'), ang('BCA')), reason: 'given', why: 'כתוב בנתון.' },
        { claim: eq('AB', 'CB'), reason: 'iso-conv-angles', why: 'במשולש ABC: ∢BAC = ∢BCA, ולכן הצלעות שמולן שוות: CB = AB.' },
        { claim: SQ('ABCD'), reason: 'sq-by-rect-adjacent', claimChips: SCH('ABCD'),
          why: 'ABCD מלבן (נתון), ו־AB ו־CB הן צלעות סמוכות (נפגשות ב־B) והן שוות — ולכן ABCD ריבוע.' },
      ],
    },
  },
  pick: [
    { id: 'v-p1', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD כל הצלעות שוות. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'כל הצלעות שוות — זה מעוין. ריבוע צריך גם זוויות ישרות.',
      counter: { fig: RH_C, marks: SIDES('ABCD'), note: 'מעוין: כל הצלעות שוות, אבל הזוויות לא ישרות.' } },
    { id: 'v-p2', kind: 'enough', title: 'מספיק או לא?', q: 'במרובע ABCD האלכסונים שווים ומאונכים זה לזה. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 1,
      why: 'האלכסונים צריכים גם **לחצות** זה את זה (מקבילית). כאן הם לא נחתכים באמצע.',
      counter: { fig: XQ, marks: [eq('AC', 'BD'), perp('AC', 'BD')], note: 'AC = BD ו־AC ⊥ BD, אבל O לא אמצע שלהם: לא ריבוע.' } },
    { id: 'v-p3', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD מעוין, ו־∢A = 90°. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'מעוין הוא מקבילית; מקבילית עם זווית ישרה היא מלבן; ומלבן שכל הצלעות שלו שוות הוא ריבוע.' },
    { id: 'v-p4', kind: 'enough', title: 'מספיק או לא?', q: 'ABCD מלבן, ו־AC ⊥ BD. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 0,
      why: 'מלבן הוא מקבילית; מקבילית שבה האלכסונים מאונכים היא מעוין; ומעוין שבו האלכסונים שווים (כמו בכל מלבן) הוא ריבוע.' },
  ],
  complete: [
    { id: 'v-c1', dir: 'prove', theorem: 'sq-by-rhom-diags', fig: WQ1, given: 'ABCD מעוין. ∢ABC = ∢BAD.',
      facts: [RHOM('ABCD'), eq(ang('ABC'), ang('BAD'))], goal: SQ('ABCD'),
      plan: 'שלב א: חפיפה (צ.ז.צ) ← AC = BD · שלב ב: מעוין שבו האלכסונים שווים ← ריבוע',
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('ABC', 'BAD'), rows: [
          { claim: eq('BC', 'AD'), reason: 'rhom-def' },
          { claim: eq(ang('ABC'), ang('BAD')), reason: 'given' },
          { claim: eq('AB', 'BA'), reason: 'common-side' },
          { claim: cong('ABC', 'BAD'), reason: 'sas' },
        ] },
        { title: 'שלב ב: ריבוע', goal: SQ('ABCD'), rows: [
          { claim: eq('AC', 'BD'), reason: 'cp-sides' },
          { claim: SQ('ABCD'), reason: 'sq-by-rhom-diags', claimChips: SCH('ABCD'), why: 'ABCD מעוין (נתון), והאלכסונים שלו שווים: AC = BD — ריבוע.' },
        ] },
      ] },
    { id: 'v-c2', dir: 'prove', theorem: 'sq-by-rect-adjacent', fig: WQ2, given: 'ABCD מלבן. AC חוצה את ∢BAD.',
      facts: [RECT('ABCD'), bis('AC', 'BAD')], goal: SQ('ABCD'),
      plan: 'מלבן הוא מקבילית · אלכסון חוצה זווית ← מעוין ← AB = BC ← מלבן עם צלעות סמוכות שוות ← ריבוע',
      rows: [
        { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD') },
        { claim: RHOM('ABCD'), reason: 'rhom-by-bisect', claimChips: HCH('ABCD'), why: 'ABCD מקבילית, והאלכסון AC חוצה את ∢A — מעוין.' },
        { claim: eq('AB', 'BC'), reason: 'rhom-def' },
        { claim: SQ('ABCD'), reason: 'sq-by-rect-adjacent', claimChips: SCH('ABCD'), why: 'ABCD מלבן (נתון), ושתי צלעות סמוכות שלו שוות (AB = BC) — ריבוע.' },
      ] },
  ],
  alone: [
    { id: 'v-a1', dir: 'prove-use', theorem: 'sq-by-rect-adjacent', fig: WA1, given: 'ABCD מלבן. האלכסונים נחתכים ב־O. ∢ABD = ∢ADB.',
      facts: [RECT('ABCD'), on('O', 'AC'), on('O', 'BD'), eq(ang('ABD'), ang('ADB'))], goal: perp('AC', 'BD'),
      rows: [
        { claim: eq('AB', 'AD'), reason: 'iso-conv-angles', ask: 'במשולש ABD יש שתי זוויות שוות. מה זה אומר על הצלעות שמולן?' },
        { claim: SQ('ABCD'), reason: 'sq-by-rect-adjacent', claimChips: SCH('ABCD') },
        { claim: RHOM('ABCD'), reason: 'sq-rect-rhom', claimChips: HCH('ABCD') },
        { claim: perp('AC', 'BD'), reason: 'rhom-diags-perp', claimChips: [perp('AC', 'BD'), perp('AB', 'BD'), eq('AB', 'BD')] },
      ] },
    { id: 'v-a2', dir: 'prove', theorem: 'sq-by-rhom-diags', fig: WA2, given: 'ABCD מעוין. ∢BCD = ∢ADC.',
      facts: [RHOM('ABCD'), eq(ang('BCD'), ang('ADC'))], goal: SQ('ABCD'),
      stages: [
        { title: 'שלב א: חפיפה', goal: cong('BCD', 'ADC'), rows: [
          { claim: eq('BC', 'AD'), reason: 'rhom-def' },
          { claim: eq(ang('BCD'), ang('ADC')), reason: 'given' },
          { claim: eq('CD', 'DC'), reason: 'common-side' },
          { claim: cong('BCD', 'ADC'), reason: 'sas' },
        ] },
        { title: 'שלב ב: ריבוע', goal: SQ('ABCD'), rows: [
          { claim: eq('BD', 'AC'), reason: 'cp-sides' },
          { claim: SQ('ABCD'), reason: 'sq-by-rhom-diags', claimChips: SCH('ABCD') },
        ] },
      ] },
    { kind: 'num', id: 'v-a3', fig: WA3, given: 'ABCD מעוין, ו־AC = BD.',
      facts: [RHOM('ABCD'), eq('AC', 'BD')], marks: [...SIDES('ABCD'), eq('AC', 'BD')],
      ask: 'חשבו את ∢ABC.', of: ang('ABC'), answer: 90, unit: '°',
      look: ['AC', 'BD'], lookAsk: 'מעוין שבו האלכסונים שווים — איזו צורה זו?', tool: 'sq-by-rhom-diags',
      wrong: { 45: 'זו הזווית בין האלכסון לצלע. ∢ABC היא כל הזווית ב־B.', 60: 'הזוויות כאן לא של משולש שווה צלעות. איזו צורה זו?', 180: 'זה סכום שתי זוויות סמוכות.' },
      steps: [
        { text: 'מעוין שבו האלכסונים שווים ← ABCD ריבוע', claim: SQ('ABCD'), reason: 'sq-by-rhom-diags' },
        { text: 'בריבוע כל הזוויות ישרות: ∢ABC = 90°', claim: R90('ABC'), reason: 'sq-def' },
      ] },
  ],
};

/* ── "כמו במבחן" and the later-day master question ───────────────── */
const EXAM = {
  id: 'exam', dir: 'prove', theorem: 'sq-by-rect-adjacent',
  fig: turned(figure({ points: sqO(9), draw: ['ABCDA', 'AOC', 'BOD'], tris: ['AOB', 'COB'] }), 90),
  given: 'ABCD מלבן. האלכסונים נחתכים ב־O, ו־AC ⊥ BD.',
  facts: [RECT('ABCD'), on('O', 'AC'), on('O', 'BD'), perp('AC', 'BD')],
  goal: SQ('ABCD'),
  plan: 'סעיף א: מלבן הוא מקבילית (AO = OC) + זוויות ישרות ב־O ← צ.ז.צ · סעיף ב: AB = CB ← ריבוע',
  stages: [
    { title: 'סעיף א', goal: cong('AOB', 'COB'), rows: [
      { claim: PG('ABCD'), reason: 'rect-pgram', claimChips: PCH('ABCD') },
      { claim: eq('AO', 'OC'), reason: 'pgram-diags' },
      { claim: eq(ang('AOB'), ang('COB'), 90), reason: 'perp-def', why: 'AC ⊥ BD: הזוויות ב־O ישרות.' },
      { claim: eq('OB', 'OB'), reason: 'common-side' },
      { claim: cong('AOB', 'COB'), reason: 'sas' },
    ] },
    { title: 'סעיף ב', goal: SQ('ABCD'), rows: [
      { claim: eq('AB', 'CB'), reason: 'cp-sides' },
      { claim: SQ('ABCD'), reason: 'sq-by-rect-adjacent', claimChips: SCH('ABCD'), why: 'ABCD מלבן (נתון), ושתי צלעות סמוכות שלו שוות (AB = CB) — ריבוע.' },
    ] },
  ],
};
// master: P on the diagonal AC with ∢ABP = x (B [8,0], the ray from B at x above BA meets AC: y = x); x = 20° (later
// tries: 15°, 30°)
const masterFig = (x) => {
  const t = 8 / (Math.cos(x * RAD) + Math.sin(x * RAD)), y = t * Math.sin(x * RAD);
  return turned(figure({ points: { ...sq(8), P: [y, y] }, draw: ['ABCDA', 'APC', 'BP', 'DP'], tris: ['ABP', 'ADP'], angles: ['PDC'] }), 180);
};
const masterCalc = (x) => ({
  given: `∢ABP = ${x}°.`, facts: [A('ABP', x)], answer: 90 - x,
  wrong: { [x]: 'זו ∢ADP. ∢PDC היא החלק השני של ∢D.', 90: 'זו כל הזווית ∢ADC.' },
  steps: [
    { text: `לפי סעיף א: ∢ADP = ∢ABP = ${x}° (זוויות מתאימות במשולשים חופפים)`, claim: eq(ang('ADP'), ang('ABP')), reason: 'cp-angles' },
    { text: 'בריבוע ∢ADC = 90°', claim: R90('ADC'), reason: 'sq-def' },
    { text: `∢PDC = 90° - ${x}° = ${90 - x}°`, claim: A('PDC', 90 - x) },
  ],
});
const MASTER = {
  id: 'master', dir: 'use', theorem: 'rhom-diags-bisect',
  fig: masterFig(20),
  variants: [{ fig: masterFig(15), parts: { ב: masterCalc(15) } }, { fig: masterFig(30), parts: { ב: masterCalc(30) } }],
  given: 'ABCD ריבוע. P נקודה על האלכסון AC.',
  facts: [SQ('ABCD'), on('P', 'AC')],
  plan: 'ריבוע הוא מעוין ← AB = AD, האלכסון AC חוצה את ∢A ← צ.ז.צ · ואז זוויות מתאימות ← ∢PDC',
  parts: [
    { label: 'א', goal: cong('ABP', 'ADP'), rows: [
      { claim: RHOM('ABCD'), reason: 'sq-rect-rhom', claimChips: HCH('ABCD') },
      { claim: eq('AB', 'AD'), reason: 'rhom-def' },
      { claim: eq(ang('BAP'), ang('DAP')), reason: 'rhom-diags-bisect', why: 'ABCD מעוין: האלכסון AC חוצה את ∢A, ו־P עליו.' },
      { claim: eq('AP', 'AP'), reason: 'common-side' },
      { claim: cong('ABP', 'ADP'), reason: 'sas' },
    ] },
    { label: 'ב', kind: 'num', ...masterCalc(20),
      ask: 'חשבו את ∢PDC.', of: ang('PDC'), unit: '°',
      look: ['∢ABP', '∢ADP', '∢PDC'], lookAsk: 'לפי סעיף א: איזו זווית שווה ל־∢ABP? ומה כל ∢ADC בריבוע?', tool: 'sq-def' },
  ],
};

/* ── memory questions (≥ 4 per card: which · complete · follows · enough) ── */
const MF = figure({ points: sqO(7), draw: ['ABCDA', 'AOC', 'BOD'] });
const RE_M = figure({ points: { A: [0, 0], B: [9, 0], C: [9, 5], D: [0, 5] }, draw: ['ABCDA', 'AC', 'BD'] });
const MEMORY = [
  // הגדרה
  { id: 'm-qd-1', theorem: 'sq-def', kind: 'complete', q: 'השלימו: ריבוע הוא מרובע שבו כל הצלעות שוות ו___.', choices: ['כל הזוויות ישרות', 'האלכסונים מאונכים', 'הצלעות הנגדיות מקבילות'], answer: 0,
    why: 'ההגדרה: צלעות שוות וזוויות ישרות. השאר — תכונות שנובעות ממנה.' },
  { id: 'm-qd-2', theorem: 'sq-def', kind: 'follows', q: 'KLMN ריבוע, KL = 5. מה עוד ידוע?', choices: ['LM = 5 ו־∢L = 90°', 'KM = 5', 'LN = 10'], answer: 0,
    why: 'כל הצלעות שוות וכל הזוויות ישרות. KM ו־LN הם אלכסונים.' },
  { id: 'm-qd-3', theorem: 'sq-def', kind: 'which', q: 'ABCD ריבוע. לפי מה ∢BCD = 90°?', fig: MF,
    choices: ['הגדרת ריבוע', 'מלבן בו הצלעות הסמוכות שוות הוא ריבוע', 'האלכסונים במעוין מאונכים'], answer: 0,
    why: 'הריבוע ידוע, והזווית הישרה נובעת מההגדרה.' },
  { id: 'm-qd-4', theorem: 'sq-def', kind: 'enough', q: 'במרובע ABCD כל הזוויות ישרות. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'כל הזוויות ישרות — זה מלבן. ריבוע צריך גם צלעות שוות.',
    counter: { fig: RE_M, marks: [R90('DAB'), R90('ABC'), R90('BCD'), R90('CDA')], note: 'מלבן: כל הזוויות ישרות, אבל AB ארוכה מ־BC.' } },
  // מלבן וגם מעוין
  { id: 'm-qr-1', theorem: 'sq-rect-rhom', kind: 'complete', q: 'השלימו: ריבוע הוא ___.', choices: ['מלבן וגם מעוין', 'מלבן בלבד', 'מעוין בלבד'], answer: 0,
    why: 'זוויות ישרות (מלבן) וצלעות שוות (מעוין).' },
  { id: 'm-qr-2', theorem: 'sq-rect-rhom', kind: 'follows', q: 'ABCD ריבוע, והאלכסונים נחתכים ב־O. מה נכון?', fig: MF, choices: ['AC = BD וגם AC ⊥ BD', 'AC = BD בלבד', 'AC ⊥ BD בלבד'], answer: 0,
    why: 'כמו במלבן — שווים; כמו במעוין — מאונכים.' },
  { id: 'm-qr-3', theorem: 'sq-rect-rhom', kind: 'which', q: 'ABCD ריבוע. למה האלכסון AC חוצה את ∢A?', fig: MF,
    choices: ['ריבוע הוא מעוין, והאלכסונים במעוין חוצים את הזוויות', 'הגדרת ריבוע', 'ריבוע הוא מלבן, והאלכסונים במלבן שווים'], answer: 0,
    why: 'חוצה זווית היא תכונה של המעוין — והריבוע הוא מעוין.' },
  { id: 'm-qr-4', theorem: 'sq-rect-rhom', kind: 'enough', q: 'ABCD מלבן. האם ABCD בטוח מעוין?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'רק ריבוע הוא גם מלבן וגם מעוין. מלבן רגיל אינו מעוין.',
    counter: { fig: RE_M, marks: [R90('DAB'), eq('AC', 'BD')], note: 'מלבן: AB ≠ BC, ולכן הוא לא מעוין.' } },
  // מלבן עם צלעות סמוכות שוות
  { id: 'm-qa-1', theorem: 'sq-by-rect-adjacent', kind: 'which', q: 'ABCD מלבן, ו־AB = BC. לפי מה ABCD ריבוע?',
    choices: ['מלבן בו הצלעות הסמוכות שוות הוא ריבוע', 'מעוין שבו האלכסונים שווים הוא ריבוע', 'מקבילית שבה שתי צלעות סמוכות שוות היא מעוין'], answer: 0,
    why: 'יש מלבן ושתי צלעות סמוכות שוות — המשפט ההפוך.' },
  { id: 'm-qa-2', theorem: 'sq-by-rect-adjacent', kind: 'complete', q: 'השלימו: ___ בו הצלעות הסמוכות שוות הוא ריבוע.', choices: ['מלבן', 'מעוין', 'מרובע'], answer: 0,
    why: 'מלבן. במעוין כל הצלעות כבר שוות — וזה עוד לא ריבוע.' },
  { id: 'm-qa-3', theorem: 'sq-by-rect-adjacent', kind: 'follows', q: 'PQRS מלבן, ו־PQ = PS. מה נובע?', choices: ['PQRS ריבוע', 'PQRS מעוין, אבל לא ריבוע', 'PR ⊥ QS בלבד'], answer: 0,
    why: 'PQ ו־PS נפגשות ב־P: צלעות סמוכות. מלבן כזה הוא ריבוע.' },
  { id: 'm-qa-4', theorem: 'sq-by-rect-adjacent', kind: 'enough', q: 'ABCD מלבן, ו־AB = DC. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'AB ו־DC נגדיות — הן שוות בכל מלבן. צריך צלעות סמוכות.',
    counter: { fig: RE_M, marks: [eq('AB', 'DC')], note: 'מלבן: AB = DC, אבל AB ≠ BC.' } },
  // מעוין עם אלכסונים שווים
  { id: 'm-qg-1', theorem: 'sq-by-rhom-diags', kind: 'which', q: 'ABCD מעוין, ו־AC = BD. לפי מה ABCD ריבוע?',
    choices: ['מעוין שבו האלכסונים שווים הוא ריבוע', 'מקבילית שבה האלכסונים שווים היא מלבן', 'האלכסונים במלבן שווים'], answer: 0,
    why: 'יש מעוין ואלכסונים שווים — המשפט ההפוך של הריבוע.' },
  { id: 'm-qg-2', theorem: 'sq-by-rhom-diags', kind: 'complete', q: 'השלימו: מעוין שבו האלכסונים ___ הוא ריבוע.', choices: ['שווים', 'מאונכים', 'חוצים זה את זה'], answer: 0,
    why: 'שווים. מאונכים וחוצים — יש בכל מעוין.' },
  { id: 'm-qg-3', theorem: 'sq-by-rhom-diags', kind: 'follows', q: 'KLMN מעוין, האלכסונים נחתכים ב־O, ו־KO = LO. מה נובע?', choices: ['KLMN ריבוע', 'KLMN מעוין בלבד', 'KL = KM'], answer: 0,
    why: 'KO ו־LO חצאים של שני האלכסונים: האלכסונים שווים — ריבוע.' },
  { id: 'm-qg-4', theorem: 'sq-by-rhom-diags', kind: 'enough', q: 'ABCD מעוין, ו־AC ⊥ BD. האם ABCD בטוח ריבוע?', choices: ['כן', 'לא בהכרח'], answer: 1,
    why: 'בכל מעוין האלכסונים מאונכים. לריבוע צריך שהם יהיו **שווים**.',
    counter: { fig: figure({ points: { ...rh(7, 62) }, draw: ['ABCDA', 'AC', 'BD'] }), marks: [...SIDES('ABCD'), perp('AC', 'BD')], note: 'מעוין: AC ⊥ BD, אבל AC ארוך מ־BD — לא ריבוע.' } },
];

/* hint 1's question for this chapter's own reasons (problem.js only knows the shared ones) */
const ASKS = {
  'sq-def': 'אלה צלעות / זוויות של הריבוע. מה ידוע על כל הצלעות ועל כל הזוויות בריבוע?',
  'sq-rect-rhom': 'ריבוע הוא גם…? כך מותר להשתמש בתכונות של מלבן ושל מעוין.',
  'sq-by-rect-adjacent': 'המרובע כבר מלבן? יש שתי צלעות סמוכות שוות?',
  'sq-by-rhom-diags': 'המרובע כבר מעוין? מה ידוע על האלכסונים?',
  'rect-pgram': 'מלבן הוא גם…? כך מותר להשתמש בתכונות של מקבילית.',
  'rect-diags': 'אלה קטעים על האלכסונים של המלבן. מה ידוע על האלכסונים במלבן?',
  'rhom-def': 'אלה צלעות של המעוין. מה ידוע על כל הצלעות במעוין?',
  'rhom-diags-perp': 'אלה האלכסונים של המעוין. מה הזווית ביניהם?',
  'rhom-diags-bisect': 'הזוויות האלה הן משני צדי אלכסון של המעוין, באותו קודקוד. מה האלכסון עושה לזווית?',
  'rhom-by-bisect': 'כבר הוכחנו שזו מקבילית? האלכסון חוצה זווית?',
  'pgram-diags': 'O מפגש האלכסונים של המקבילית. מה האלכסונים עושים זה לזה?',
  'iso-base-angles': 'במשולש יש שתי צלעות שוות. מה ידוע על הזוויות שמולן?',
  'iso-conv-angles': 'במשולש יש שתי זוויות שוות. מה זה אומר על הצלעות שמולן?',
  'perp-def': 'מה אומר "מאונך" על הזוויות בנקודת החיתוך?',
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
  id: 'g9-square', grade: 9, n: 9, name: 'ריבוע', when: 'מרץ–אפריל', months: [3, 4],
  reasons: ['given', 'midpoint', 'bisector', 'median', 'altitude', 'perp-def', 'common-side', 'common-angle', 'vertical', 'adjacent', 'angle-sum', 'alternate', 'corresponding',
    'sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles', 'iso-def', 'iso-base-angles', 'iso-conv-angles',
    'pgram-def', 'pgram-sides', 'pgram-angles', 'pgram-diags', 'pgram-by-diags',
    'rect-def', 'rect-pgram', 'rect-diags', 'rect-by-right', 'rect-by-diags',
    'rhom-def', 'rhom-pgram', 'rhom-diags-perp', 'rhom-diags-bisect', 'rhom-by-adjacent', 'rhom-by-perp', 'rhom-by-bisect',
    'sq-def', 'sq-rect-rhom', 'sq-by-rect-adjacent', 'sq-by-rhom-diags'],
  cards: ['sq', 'sq-def', 'sq-rect-rhom', 'sq-by-rect-adjacent', 'sq-by-rhom-diags', 'rect-diags', 'rhom-diags-perp', 'rhom-diags-bisect', 'rhom-by-bisect'],
  theorems: CARDS,
  lessons: [L1, L2],
  exam: EXAM, master: MASTER, memory: MEMORY,
};
