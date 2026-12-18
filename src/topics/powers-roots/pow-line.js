/* "חזקות על הציר" (qtypes pr-2-6-d), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "6. חזקה שלילית".
   Five powers of 2 (three of 2⁰…2³, two of 2⁻¹…2⁻³) go to their places: the main axis 0–8 (integer ticks) or the
   magnified piece 0–1 under it (ticks in eighths). Each drop is one check. Negative exponents crowd between 0 and 1.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/pow-line.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx); {p|q} a fraction. */

export const TICKS = 8; // both axes: 9 ticks, index 0–8 (main: the whole numbers 0–8; lens: eighths 0–1)
export const POS = [0, 1, 2, 3];
export const NEG = [-1, -2, -3];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fr = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };

/** 2^e as an exact fraction {n, d} */
export const val = (e) => (e >= 0 ? { n: 2 ** e, d: 1 } : { n: 1, d: 2 ** -e });
/** the value of a place: where 'm' (main) → i, 'l' (lens) → i/8 */
export const placeVal = (where, i) => (where === 'm' ? { n: i, d: 1 } : fr(i, TICKS));
export const same = (p, q) => p.n * q.d === q.n * p.d;
/** shown math of a fraction */
export const fmt = (p) => (p.d === 1 ? `${p.n}` : `{${p.n}|${p.d}}`);
export const pw = (e) => (e < 0 ? `2^{${e}}` : `2^${e}`);
/** 2^e with its working: 2^3 = 2 · 2 · 2 = 8 ; 2^{-2} = {1|2^2} = {1|4} */
export function worked(e) {
  if (e >= 2) return `${pw(e)} = ${Array(e).fill(2).join(' · ')} = ${2 ** e}`;
  if (e >= 0) return `${pw(e)} = ${2 ** e}`;
  if (e === -1) return `${pw(e)} = {1|2}`;
  return `${pw(e)} = {1|2^${-e}} = {1|${2 ** -e}}`;
}

/** where a fraction 0…1 along an axis lands: the nearest tick */
export const snap = (f) => Math.max(0, Math.min(TICKS, Math.round(f * TICKS)));

/** all 12 sets; the idea's own first */
export const SETS = (() => {
  const out = [];
  for (let skip = 3; skip >= 0; skip--) for (let nk = 2; nk >= 0; nk--) out.push([...POS.filter((_, i) => i !== skip).reverse(), ...NEG.filter((_, i) => i !== nk)]);
  return out;
})();
const IDEA = [3, 1, 0, -1, -2];

export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = pick(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  let first = idea;
  let bag = [];
  let last = '';
  return () => {
    let s;
    if (first) { first = false; s = IDEA.slice(); } else {
      if (!bag.length) bag = shuffle(SETS);
      let i = bag.findIndex((x) => x.join() !== last);
      if (i < 0) i = 0;
      s = shuffle(bag.splice(i, 1)[0]);
    }
    last = s.slice().sort((a, b) => b - a).join();
    return { es: s };
  };
}

export const TEXT = {
  title: 'חזקות על הציר',
  intro: 'גררו כל חזקה למקומה על הציר, או לחצו על חזקה ואז על המקום שלה. מתחת לציר יש הגדלה של הקטע שבין [[0]] ל-[[1]]',
  label: 'מקמו את החזקות על הציר',
  tray: 'החזקות',
  lens: 'הקטע שבין 0 ל-1, בהגדלה',
  pick: 'בחרו קודם חזקה, ואז לחצו על המקום שלה בציר.',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד! כל החזקות במקומן.',
  spot: (where, i) => (where === 'm' ? `המספר ${i}` : i === 0 ? 'המספר 0' : i === TICKS ? 'המספר 1' : `${fr(i, TICKS).n} חלקי ${fr(i, TICKS).d}`),
};
export const question = () => 'מקמו על הציר את חמש החזקות של [[2]]';

/** a chip with exponent e dropped on (where, i) → { ok, msg } | { trap, msg } */
export function check(e, where, i, before = 0) {
  const v = val(e);
  const p = placeVal(where, i);
  if (same(v, p)) return { ok: true, msg: `נכון: [[${worked(e)}]]` };
  const P = fmt(p);
  // the first wrong drop of a chip: a hint without the value (the worked value would give the place away)
  if (!before) {
    if (e < 0 && p.n === 0) return { trap: 'zero', msg: 'חזקה של 2 אף פעם לא מגיעה ל-0: היא קטנה מ-1 אבל גדולה מ-0. חפשו בקטע המוגדל.' };
    if (e < 0) return { trap: where === 'm' ? (p.n === 2 ** -e ? 'flip' : 'big') : 'frac', msg: `[[${pw(e)}]] אינו [[${P}]]: המינוס במעריך הופך את החזקה לשבר, [[1]] חלקי חזקה של [[2]]. חפשו בקטע המוגדל.` };
    if (e === 0 && p.n === 0) return { trap: 'zero0', msg: 'חזקה עם מעריך 0 אינה שווה 0.' };
    if (where === 'm' && e >= 2 && i === 2 * e) return { trap: 'twice', msg: `[[${pw(e)}]] אינו [[2 · ${e}]]: המעריך אומר כמה פעמים כופלים את 2 בעצמו.` };
    if (where === 'm' && e >= 1 && i === e) return { trap: 'exp', msg: 'המעריך אומר כמה פעמים כופלים את 2, לא איפה המספר על הציר.' };
    return { trap: 'other', msg: `[[${pw(e)}]] אינו [[${P}]]: המעריך אומר כמה פעמים כופלים את 2.` };
  }
  if (e < 0) {
    if (p.n === 0) return { trap: 'zero', msg: `[[${worked(e)}]], קטן מ-1 אבל גדול מ-0. חזקה של 2 אף פעם לא מגיעה ל-0.` };
    if (where === 'm' && p.n === 2 ** -e) return { trap: 'flip', msg: `[[${pw(e)}]] אינו [[${P}]]: המינוס במעריך הופך את החזקה לשבר, [[${worked(e)}]]. חפשו אותו בקטע המוגדל.` };
    if (where === 'm') return { trap: 'big', msg: `[[${worked(e)}]], קטן מ-1. חפשו אותו בקטע המוגדל שבין 0 ל-1.` };
    return { trap: 'frac', msg: `[[${worked(e)}]], ולא [[${P}]]` };
  }
  if (e === 0 && p.n === 0) return { trap: 'zero0', msg: `[[2^0 = 1]], ולא 0: חזקה עם מעריך 0 שווה 1.` };
  if (where === 'm' && e >= 2 && i === 2 * e) return { trap: 'twice', msg: `[[${worked(e)}]], ולא [[2 · ${e} = ${2 * e}]]` };
  if (where === 'm' && e >= 1 && i === e) return { trap: 'exp', msg: `[[${worked(e)}]], ולא ${e}: המעריך אומר כמה פעמים כופלים את 2.` };
  return { trap: 'other', msg: `[[${worked(e)}]], ולא [[${P}]]` };
}

/** the closing line */
export function lesson(es) {
  const negs = es.filter((e) => e < 0).sort((a, b) => b - a);
  const shown = negs.map((e) => `[[${pw(e)} = ${fmt(val(e))}]]`).join(' ו-');
  return `החזקות עם מעריך שלילי, ${shown}, נמצאות בין 0 ל-1. ככל שהמעריך קטן יותר הן קרובות יותר ל-0, אבל הן אף פעם לא מגיעות ל-0 ולא עוברות לצד השלילי.`;
}
