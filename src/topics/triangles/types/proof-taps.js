/* qtype tri-1-1-e "ההוכחה בשלוש לחיצות": why the angles of a triangle make 180°. A line through A parallel to BC. Taps 1 and 2: the angle at A
   that equals ∢B (∢C), in ONE drawing that collects the marks of all steps. Step 3: why the three together are 180°. The letters stay ABC, as in the lesson. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { cornersOf, heightFor, plain, turned } from './b3-kit.js';

export const TEXT = {
  title: 'ההוכחה בשלוש לחיצות', note: 'מוכיחים שסכום הזוויות במשולש הוא [[180°]]', given: 'הישר [[DE]] עובר דרך [[A]] ומקביל לצלע [[BC]]',
  labels: ['1. זווית אחת ליד הישר', '2. הזווית השנייה', '3. למה זה מוכיח?'],
  hint: 'לחצו על זווית ליד הישר המקביל, ואחר כך על "בדיקה"', empty: 'קודם לחצו על זווית בציור',
  lesson: 'שלוש הזוויות של המשולש שוות לשלוש זוויות שיושבות יחד על ישר אחד, ולכן הסכום שלהן [[180°]]',
};

/** [∢B, ∢C]: the three angles all look different, none looks right */
export const PAIRS = [];
for (let b = 36; b <= 80; b++) for (let c = 36; c <= 80; c++) { const a = 180 - b - c; if (a >= 36 && plain([a, b, c]) && Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) >= 6) PAIRS.push([b, c]); }
/** the three angles at A: beside B, the triangle's own, beside C */
export const AT = { B: 'a:DAB', A: 'a:BAC', C: 'a:CAE' };
export const NAMES = { [AT.B]: '∢DAB', [AT.A]: '∢BAC', [AT.C]: '∢CAE' };
export const TURNS = [0, 180, 90, 270, 20, 340, 160, 200];

/** ONE drawing for the whole proof (board 222). order = 'BC' | 'CB': the angle of step 1, then of step 2. An angle and its equal at A carry the
    same number of arcs (and the same colour): one in step 1, two in step 2; the triangle's own angle at A gets three, in step 3 */
export function figOf([b, c], turn, flip, order) {
  const [B, C, A] = cornersOf(b, c), reach = 0.52, n = (k) => order.indexOf(k) + 1;
  return {
    points: turned({ A, B, C, D: [A[0] - reach, A[1]], E: [A[0] + reach, A[1]] }, turn, flip),
    polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'D', b: 'E', kind: 'main' }],
    sides: [{ a: 'A', b: 'E', par: 1 }, { a: 'B', b: 'C', par: 1 }],
    angles: [{ v: 'A', a: 'D', b: 'B', arcs: n('B') }, { v: 'A', a: 'B', b: 'C', arcs: 3 }, { v: 'A', a: 'C', b: 'E', arcs: n('C') },
      { id: 'a:B', v: 'B', a: 'A', b: 'C', arcs: n('B') }, { id: 'a:C', v: 'C', a: 'A', b: 'B', arcs: n('C') }],
  };
}
const round = (of, i) => {
  const other = of === 'B' ? 'C' : 'B';
  return {
    of, label: TEXT.labels[i], ask: `לחצו על הזווית ליד [[A]] ששווה לזווית המסומנת, [[∢${of}]]`,
    states: { [`a:${of}`]: 'focus' }, right: AT[of], tone: ['a', 'b'][i], plus: [`a:${of}`],
    msg: ([id]) => (id === AT.A ? 'הזווית הזאת היא [[∢BAC]] של המשולש עצמו' : `הזווית הזאת נמצאת בצד של [[${other}]], ליד הצלע [[A${other}]]`),
    solved: `[[${NAMES[AT[of]]} = ∢${of}]] כי אלה זוויות מתחלפות בין ישרים מקבילים`,
  };
};
export const WHY = [
  { key: 'flat', text: 'שלוש הזוויות ליד [[A]] יושבות יחד על ישר אחד' },
  { key: 'alt', text: 'זוויות מתחלפות בין ישרים מקבילים תמיד משלימות ל-[[180°]]' },
  { key: 'all', text: 'כך זה בכל משולש, ולכן זה נכון גם במשולש הזה' },
];
const NO = { alt: 'זוויות מתחלפות בין ישרים מקבילים שוות זו לזו, לא משלימות', all: 'זה מה שרוצים להוכיח, אז אי אפשר להסתמך על זה' };
export const KINDS = ['BC', 'CB'];
export function makeCard(r, kind, key) {
  let fig, h = null, turn, flip, ang;
  for (let t = 0; t < 90 && !h; t++) { ang = pick(r, PAIRS); turn = pick(r, TURNS); flip = r() < 0.5; fig = figOf(ang, turn, flip, kind); h = heightFor([fig], { hs: [200, 240], parts: ['AB', 'AC', 'BC'], min: 64 }); }
  return {
    key, kind, ang, turn, flip, fig, h, rounds: [round(kind[0], 0), round(kind[1], 1)], targets: ['B', 'A', 'C'].map((k) => ({ id: AT[k], name: NAMES[AT[k]] })),
    figLabel: 'משולש ABC והישר DE שעובר דרך A ומקביל ל-BC',
    choice: { label: TEXT.labels[2], ask: 'למה סכום שלוש הזוויות של המשולש הוא [[180°]]?', opts: shuffle(r, WHY), right: 'flat', why: 'אחת מהן היא [[∢BAC]], והשתיים האחרות שוות ל-[[∢B]] ול-[[∢C]]', wrong: (k) => NO[k] },
    sig: `${kind}${ang}${turn}${flip}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'pt');
