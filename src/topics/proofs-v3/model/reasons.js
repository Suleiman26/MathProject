/* Proofs v3: the shared reasons, each also a card for "המשפטים" (the 4-part card: wording in אם/אז colours, a drawing
   with only that pattern marked, "מתי משתמשים", one example row). Pure data. A chapter adds its own theorem cards
   (src/topics/proofs-v3/content/…) in the same shape; content/index.js merges them.

   Card: { id, short (the chip), name (the small line under it), group, plain (in simple words), if, then, full,
           when, fig, marks:[claims to mark], example:{ claim, reason } }
   `full` is always `${if} ${then}`: the two halves get the two colours. Wording: word for word from the Ministry
   (docs/proofs/ministry-theorems.md, its IDs in `src`); `unofficial: true` = no official wording exists, the usual
   classroom wording is used until Sulaiman approves it.
   Groups (the reason sheet and the theorems page, in this order): */
import { figure } from './figure.js';
import { eq, seg, ang } from './claims.js';

export const GROUPS = [
  { id: 'written', he: 'כתוב בשאלה' },
  { id: 'definition', he: 'הגדרות' },
  { id: 'seen', he: 'משותף לשני המשולשים' },
  { id: 'parallel', he: 'ישרים מקבילים' },
  { id: 'angles', he: 'זוויות' },
  { id: 'theorem', he: 'משפטים' },
  { id: 'follows', he: 'נובע מהמשפט' },
  { id: 'shape', he: 'צורות' },
];

const P = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const card = (o) => ({ ...o, full: o.if ? `${o.if} ${o.then}` : o.full });

export const REASONS = {
  given: card({
    id: 'given', short: 'נתון', name: 'כתוב בשאלה', group: 'written', full: 'נתון',
    plain: 'מה שכתוב בשאלה — מותר להשתמש בו בלי להוכיח.',
  }),
  midpoint: card({
    id: 'midpoint', short: 'אמצע קטע', name: 'הגדרה', group: 'definition', unofficial: true, src: 'C3',
    plain: 'אמצע קטע? שני החלקים שווים.',
    if: 'אמצע קטע הוא נקודה על הקטע', then: 'המחלקת אותו לשני קטעים שווים.',
    when: 'כתוב בנתון "אמצע" — מסמנים שני חלקים שווים.',
    fig: figure({ points: { A: [0, 0], M: [5, 0], B: [10, 0] }, draw: ['AMB'] }),
    marks: [eq('AM', 'MB')], example: { claim: eq('AM', 'MB'), reason: 'midpoint' },
  }),
  bisector: card({
    id: 'bisector', short: 'חוצה זווית', name: 'הגדרה', group: 'definition', src: 'A5',
    plain: 'חוצה זווית? שתי הזוויות שוות.',
    if: 'חוצה זווית הוא קרן העוברת בקודקוד הזווית', then: 'ומחלקת אותה לשתי זוויות השוות זו לזו.',
    when: 'כתוב בנתון "חוצה את הזווית" — מסמנים שתי זוויות שוות.',
    fig: figure({ points: { A: [0, 0], B: [10, 0], C: P(10, 70), D: P(10, 35) }, draw: ['AB', 'AC', 'AD'], angles: ['BAD', 'DAC'] }),
    marks: [eq(ang('BAD'), ang('DAC'))], example: { claim: eq(ang('BAD'), ang('DAC')), reason: 'bisector' },
  }),
  median: card({
    id: 'median', short: 'תיכון', name: 'הגדרה', group: 'definition', src: 'C1',
    plain: 'תיכון יוצא מקודקוד ומגיע לאמצע הצלע שמולו.',
    if: 'תיכון במשולש הוא קטע', then: 'המחבר קודקוד לאמצע הצלע שמולו.',
    when: 'כתוב "תיכון" — שני חלקי הצלע שמולו שווים.',
    fig: figure({ points: { A: [3, 7], B: [0, 0], C: [10, 0], D: [5, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] }),
    marks: [eq('BD', 'DC')], example: { claim: eq('BD', 'DC'), reason: 'median' },
  }),
  altitude: card({
    id: 'altitude', short: 'גובה', name: 'הגדרה', group: 'definition', unofficial: true, src: 'C2',
    plain: 'גובה יורד מקודקוד ופוגש את הצלע שמולו בזווית ישרה.',
    if: 'גובה במשולש הוא קטע היוצא מקודקוד', then: 'ומאונך לצלע שמולו (או להמשכה).',
    when: 'כתוב "גובה" — יש זווית ישרה בנקודה שבה הוא פוגש את הצלע.',
    fig: figure({ points: { A: [3, 7], B: [0, 0], C: [10, 0], D: [3, 0] }, draw: ['AB', 'AC', 'BDC', 'AD'], tris: ['ABD', 'ACD'] }),
    marks: [eq(ang('ADB'), ang('ADC'), 90)], example: { claim: eq(ang('ADB'), ang('ADC'), 90), reason: 'altitude' },
  }),
  'common-side': card({
    id: 'common-side', short: 'צלע משותפת', name: 'משותף לשני המשולשים', group: 'seen', unofficial: true, src: '2O',
    plain: 'אותה צלע בשני המשולשים — שווה לעצמה.',
    if: 'צלע משותפת לשני משולשים', then: 'שווה לעצמה.',
    when: 'שני משולשים "נוגעים" זה בזה לאורך צלע אחת.',
    fig: figure({ points: { A: [0, 0], C: [10, 0], B: [4, 5], D: [4, -4] }, draw: ['AB', 'BC', 'AC', 'AD', 'DC'], tris: ['ABC', 'ADC'] }),
    marks: [eq('AC', 'AC')], example: { claim: eq('AC', 'AC'), reason: 'common-side' },
  }),
  'common-angle': card({
    id: 'common-angle', short: 'זווית משותפת', name: 'משותף לשני המשולשים', group: 'seen', unofficial: true, src: '2O',
    plain: 'אותה זווית בשני המשולשים — שווה לעצמה.',
    if: 'זווית משותפת לשני משולשים', then: 'שווה לעצמה.',
    when: 'שני משולשים שיוצאים מאותו קודקוד, על אותן שתי קרניים.',
    fig: figure({ points: { A: [0, 0], D: [5, 0], B: [10, 0], E: P(5, 60), C: P(10, 60) }, draw: ['ADB', 'AEC', 'BE', 'CD'], tris: ['ABE', 'ACD'] }),
    marks: [eq(ang('BAE'), ang('CAD'))], example: { claim: eq(ang('A'), ang('A')), reason: 'common-angle' },
  }),
  vertical: card({
    id: 'vertical', short: 'זוויות קדקודיות', name: 'משפט', group: 'angles', src: 'A4',
    plain: 'שני ישרים נחתכים? הזוויות שמול זו את זו שוות.',
    if: 'זוויות קדקודיות', then: 'שוות זו לזו.',
    when: 'שני קטעים נחתכים בנקודה, ויש זווית מכל צד של נקודת החיתוך.',
    fig: figure({ points: { A: [0, 6], B: [10, 0], C: [0, 0], D: [10, 6], O: [5, 3] }, draw: ['AOB', 'COD'], angles: ['AOC', 'BOD'] }),
    marks: [eq(ang('AOC'), ang('BOD'))], example: { claim: eq(ang('AOC'), ang('BOD')), reason: 'vertical' },
  }),
  alternate: card({
    id: 'alternate', short: 'זוויות מתחלפות', name: 'משפט · ישרים מקבילים', group: 'parallel', src: 'B5',
    plain: 'בין ישרים מקבילים, הזוויות "בצורת Z" שוות.',
    if: 'זוויות מתחלפות בין ישרים מקבילים', then: 'שוות זו לזו.',
    when: 'כתוב בנתון שני ישרים מקבילים, וקטע שחוצה את שניהם.',
    fig: figure({ points: { A: [0, 6], B: [10, 6], C: [0, 0], D: [10, 0], E: [6, 6], F: [3, 0] }, draw: ['AEB', 'CFD', 'EF'], angles: ['AEF', 'EFD'] }),
    marks: [eq(ang('AEF'), ang('EFD'))], example: { claim: eq(ang('AEF'), ang('EFD')), reason: 'alternate' },
  }),
  corresponding: card({
    id: 'corresponding', short: 'זוויות מתאימות בין מקבילים', name: 'משפט · ישרים מקבילים', group: 'parallel', src: 'B6',
    plain: 'בין ישרים מקבילים, הזוויות "בצורת F" שוות.',
    if: 'זוויות מתאימות בין ישרים מקבילים', then: 'שוות זו לזו.',
    when: 'כתוב בנתון שני ישרים מקבילים, והזוויות באותו צד של החותך.',
    fig: figure({ points: { A: [0, 6], B: [10, 6], C: [0, 0], D: [10, 0], E: [6, 6], F: [3, 0], G: [7, 8] }, draw: ['AEB', 'CFD', 'GEF'], angles: ['GEB', 'EFD'] }),
    marks: [eq(ang('GEB'), ang('EFD'))], example: { claim: eq(ang('GEB'), ang('EFD')), reason: 'corresponding' },
  }),
};

/** Every reason the screens may show: the shared ones plus a chapter's own cards (later wins). */
export function reasonIndex(...cardLists) {
  const out = { ...REASONS };
  for (const list of cardLists) for (const c of list || []) out[c.id] = c;
  return out;
}

/** The congruence theorems (a wrong pick among them gets the "conditions" sentence, mistakes.js). */
export const CONGRUENCE = ['sas', 'asa', 'sss', 'hl'];
export const termOf = { seg, ang };
