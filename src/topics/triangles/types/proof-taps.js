/* qtype tri-1-1-e "ההוכחה בשלוש לחיצות": why the angles of a triangle make 180°. A line through A parallel to BC. Taps 1 and 2: the angle at A
   that equals ∢B (∢C), in ONE triangle, turned for the second tap. Step 3: why the three together are 180°. The letters stay ABC, as in the lesson. Pure, no React. */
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

export function figOf([b, c], turn, flip, of) {
  const [B, C, A] = cornersOf(b, c), reach = 0.52;
  return {
    points: turned({ A, B, C, D: [A[0] - reach, A[1]], E: [A[0] + reach, A[1]] }, turn, flip),
    polys: [{ id: 't', pts: ['A', 'B', 'C'] }], segs: [{ a: 'D', b: 'E', kind: 'main' }],
    sides: [{ a: 'A', b: 'E', par: 1 }, { a: 'B', b: 'C', par: 1 }],
    // wide: a big arc that shows only while the angle is chosen, right or wrong
    angles: [{ v: 'A', a: 'D', b: 'B', wide: true }, { v: 'A', a: 'B', b: 'C', wide: true }, { v: 'A', a: 'C', b: 'E', wide: true }, { id: `a:${of}`, v: of, a: 'A', b: of === 'B' ? 'C' : 'B', arcs: 1 }],
  };
}
/** same = the first tap's part: the second one is the same triangle, turned */
function part(r, of, same) {
  let fig, h = null, turn, flip, ang;
  for (let t = 0; t < 60 && !h; t++) { ang = same ? same.ang : pick(r, PAIRS); turn = pick(r, TURNS.filter((x) => !same || x !== same.turn)); flip = same ? same.flip : r() < 0.5; fig = figOf(ang, turn, flip, of); h = heightFor([fig], { hs: [200, 240], parts: ['AB', 'AC', 'BC'], min: 64 }); }
  const other = of === 'B' ? 'C' : 'B';
  return {
    of, ang, turn, flip, fig, h, ask: `לחצו על הזווית ליד [[A]] ששווה לזווית המסומנת, [[∢${of}]]`,
    targets: ['B', 'A', 'C'].map((k) => ({ id: AT[k], name: NAMES[AT[k]] })), states: { [`a:${of}`]: 'focus' }, right: AT[of],
    msg: ([id]) => (id === AT.A ? 'הזווית הזאת היא [[∢BAC]] של המשולש עצמו' : `הזווית הזאת נמצאת בצד של [[${other}]], ליד הצלע [[A${other}]]`),
    solved: `[[${NAMES[AT[of]]} = ∢${of}]] כי אלה זוויות מתחלפות בין ישרים מקבילים`,
    figLabel: `משולש ABC והישר DE שעובר דרך A ומקביל ל-BC. הזווית ליד ${of} מסומנת`,
  };
}
export const WHY = [
  { key: 'flat', text: 'שלוש הזוויות ליד [[A]] יושבות יחד על ישר אחד' },
  { key: 'alt', text: 'זוויות מתחלפות בין ישרים מקבילים תמיד משלימות ל-[[180°]]' },
  { key: 'all', text: 'כך זה בכל משולש, ולכן זה נכון גם במשולש הזה' },
];
const NO = { alt: 'זוויות מתחלפות בין ישרים מקבילים שוות זו לזו, לא משלימות', all: 'זה מה שרוצים להוכיח, אז אי אפשר להסתמך על זה' };
export const KINDS = ['BC', 'CB'];
export function makeCard(r, kind, key) {
  const one = part(r, kind[0]), two = part(r, kind[1], one);
  return {
    key, kind, one: { ...one, label: TEXT.labels[0] }, two: { ...two, label: TEXT.labels[1] },
    choice: { label: TEXT.labels[2], ask: 'למה סכום שלוש הזוויות של המשולש הוא [[180°]]?', opts: shuffle(r, WHY), right: 'flat', why: 'אחת מהן היא [[∢BAC]], והשתיים האחרות שוות ל-[[∢B]] ול-[[∢C]]', wrong: (k) => NO[k] },
    sig: `${kind}${one.ang}${one.turn}${one.flip}|${two.turn}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'pt');
