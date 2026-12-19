/* "מינוס זה שמאלה?" (qtypes pp-2-2-a), chapter "2. הזזות של פרבולה", group "הזזה אופקית". A student's sentence about
   y = a(x − p)^2 (a ∈ {1, 2, −1}, p ∈ ±{1…6}): "it is y = ax^2 moved … ". Step 1 נכון / לא נכון, step 2 the reason.
   Claims: true 50%, the sign swapped 35% (the classic mistake), "the number in the brackets moves it up / down" 15%.
   Chapter 2 never says "קודקוד" (board #140): the reasons talk about where the bracket is 0 and about the point (0, 0).
   Reasons (Fable review SHOULD 1): the two "מתאפס" options stop at the zero, so the student links the zero to the
   direction himself: right "x − 3 מתאפס כאשר x = 3", wrong solve "… כאשר x = −3", and one of "the sign is the
   direction" / "the number moves it up or down". Pure logic, no React. Tests: ./minus-left.test.mjs */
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
  const third = pick(r, ['sign', 'number']);
  const opts = shuffle(r, [
    { key: 'zero', text: `[[${inner(p)}]] מתאפס כאשר [[x = ${p}]]` },
    { key: 'solve', text: `[[${inner(p)}]] מתאפס כאשר [[x = ${-p}]]` },
    third === 'sign'
      ? { key: 'sign', text: p > 0 ? 'המינוס בסוגריים אומר שזזים שמאלה' : 'הפלוס בסוגריים אומר שזזים ימינה' }
      : { key: 'number', text: `המספר [[${Math.abs(p)}]] שבסוגריים ${p > 0 ? 'מוריד' : 'מעלה'} את הפרבולה ${units(Math.abs(p))}` },
  ]);
  return { key, a, p, kind, dir, truth: kind === 'true', who, verb, opts, sig: `${a}|${p}|${kind}` };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'n');

export const formula = (it) => fv(it.a, it.p, 0);
export const base = (it) => fv(it.a, 0, 0);
export const sayWho = (it) => `${it.who} ${it.verb}:`;
export const claim = (it) => `הפרבולה [[y = ${formula(it)}]] היא [[y = ${base(it)}]] אחרי הזזה של ${units(Math.abs(it.p))} ${it.dir}`;
export const right1 = (it) => (it.truth ? 'yes' : 'no');

/** step 1, wrong: the fact, never the text of a step-2 option (that would hand over the reason) */
export function wrong1(it) {
  if (it.truth) return `זה נכון: הנקודה [[(0, 0)]] באמת עוברת ל-[[${pt(it.p, 0)}]], ובשלב הבא בוחרים למה`;
  if (it.kind === 'swap') return `הנקודה [[(0, 0)]] עוברת ל-[[${pt(it.p, 0)}]], ${it.p > 0 ? 'מימין' : 'משמאל'} לראשית, ובשלב הבא בוחרים למה`;
  return 'מספר בתוך הסוגריים מזיז את הפרבולה ימינה או שמאלה, לא למעלה או למטה';
}
export function wrong2(it, said) {
  if (said === 'solve') return `[[${inner(it.p)} = 0]] כאשר [[x = ${it.p}]]`;
  if (said === 'sign') return 'הסימן שבסוגריים הפוך לכיוון ההזזה';
  return 'מספר בתוך הסוגריים לא מזיז למעלה או למטה';
}
