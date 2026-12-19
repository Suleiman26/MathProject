/* "מינוס זה שמאלה?" (qtypes pp-2-2-a), chapter "2. הזזות של פרבולה", group "הזזה אופקית". A student's sentence about
   y = a(x − p)^2 (a ∈ {1, 2, −1}, p ∈ ±{1…6}): "it is y = ax^2 moved … ". Step 1 נכון / לא נכון, step 2 the reason.
   Claims: true 50%, the sign swapped 35% (the classic mistake), "the number in the brackets moves it up / down" 15%.
   Chapter 2 never says "קודקוד" (board #140): the reasons talk about where the bracket is 0 and about the point (0, 0).
   Reasons (Fable result review M1): 4 options, a 2×2 of "where the bracket is 0" (x = p true / x = −p false) × "where
   (0, 0) goes" ((p, 0) / (−p, 0)); right = true zero + (p, 0). So "the option that agrees with the verdict" and "the only
   true zero" each keep 2 options (≤ 50%), blind 25%: the student needs the zero AND its link to the shift.
   Pure logic, no React. Tests: ./minus-left.test.mjs */
import { fv, pt, units, pick, shuffle, deckOf } from './pp-kit.js';

export const TEXT = {
  title: 'מינוס זה שמאלה?', label1: 'נכון או לא נכון', label2: 'הנימוק', ask2: 'בחרו את הנימוק הנכון:',
  why2: 'בהזזה אופקית בודקים איפה הביטוי שבסוגריים מתאפס',
  lesson: 'ב-[[y = (x - p)^2]] ההזזה היא ימינה כש-[[p]] חיובי ושמאלה כש-[[p]] שלילי',
};
export const PEOPLE = [['דני', 'כתב'], ['מאיה', 'כתבה'], ['עומר', 'כתב'], ['נועה', 'כתבה']];
export const SHARE = { true: 0.5, swap: 0.35, vertical: 0.15 };
export const TF = [{ key: 'yes', text: 'נכון' }, { key: 'no', text: 'לא נכון' }];

const inner = (p) => (p > 0 ? `x - ${p}` : `x + ${-p}`);
const hWord = (p) => (p > 0 ? 'ימינה' : 'שמאלה');
const vWord = (p) => (p > 0 ? 'למטה' : 'למעלה');   // the "vertical" misreading: x − 3 → down, x + 3 → up

export function make(r = Math.random, key = 'n1') {
  const a = pick(r, [1, 1, 2, -1]);
  const p = (r() < 0.5 ? 1 : -1) * (1 + Math.floor(r() * 6));
  const u = r();
  const kind = u < SHARE.true ? 'true' : u < SHARE.true + SHARE.swap ? 'swap' : 'vertical';
  const dir = kind === 'true' ? hWord(p) : kind === 'swap' ? hWord(-p) : vWord(p);
  const [who, verb] = pick(r, PEOPLE);
  // key = zero (t: x = p, f: x = −p) + where (0, 0) goes (t: (p, 0), f: (−p, 0))
  const opts = shuffle(r, ['tt', 'ff', 'tf', 'ft'].map((k) => ({
    key: k, zero: k[0] === 't' ? p : -p, to: k[1] === 't' ? p : -p,
    text: `[[${inner(p)}]] מתאפס כאשר [[x = ${k[0] === 't' ? p : -p}]], ולכן [[(0, 0)]] עוברת ל-[[${pt(k[1] === 't' ? p : -p, 0)}]]`,
  })));
  return { key, a, p, kind, dir, truth: kind === 'true', who, verb, opts, right2: 'tt', sig: `${a}|${p}|${kind}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'n');

export const formula = (it) => fv(it.a, it.p, 0);
export const base = (it) => fv(it.a, 0, 0);
export const sayWho = (it) => `${it.who} ${it.verb}:`;
export const claim = (it) => `הפרבולה [[y = ${formula(it)}]] היא [[y = ${base(it)}]] אחרי הזזה של ${units(Math.abs(it.p))} ${it.dir}`;
export const right1 = (it) => (it.truth ? 'yes' : 'no');

/** step 1, wrong: the fact, never the text of a step-2 option (that would hand over the reason) */
export function wrong1(it) {
  if (it.truth) return 'זה נכון, ובשלב הבא בוחרים למה';
  if (it.kind === 'swap') return `ההזזה היא ${hWord(it.p)}, ובשלב הבא בוחרים למה`;
  return 'מספר בתוך הסוגריים מזיז את הפרבולה ימינה או שמאלה, לא למעלה או למטה';
}
export function wrong2(it, said) {
  if (said[0] === 'f') return `[[${inner(it.p)} = 0]] כאשר [[x = ${it.p}]], לא כאשר [[x = ${-it.p}]]`;
  return `הנקודה [[(0, 0)]] עוברת למקום שבו הסוגריים מתאפסים: [[x = ${it.p}]]`;
}
