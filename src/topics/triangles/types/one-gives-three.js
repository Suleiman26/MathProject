/* qtype tri-3-7-a "תכונה אחת נותנת שלוש": an isosceles triangle and ONE property of AM (median / altitude / bisector). Step 1: the two numbers that
   follow from the other two. Step 2: another triangle, another property: what is sure? Scalene (one thing) in 3 of 4, isosceles (all) in 1 of 4. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { KINDS, NAMES, LETTERS, ISO_LETTERS, ISO_BASES, POSITIVE, deg, sid, aid, drawCev, markOf, isoPoints, legTicks, pickScalene, clean, eq } from './cev.js';
import { notAngle } from './iso.js';

export const TEXT = {
  title: 'תכונה אחת נותנת שלוש', label1: '1. מה עוד יודעים?', label2: '2. ובמשולש אחר?',
  lesson: 'במשולש שווה שוקיים הגובה לבסיס, התיכון לבסיס וחוצה זווית הראש הם אותו קטע. במשולש שונה צלעות לא',
  hint: 'אפשר להתחיל מכל סימן שאלה בציור',
};
/** what the given segment is called in an isosceles triangle */
export const ISO_NAME = { med: 'תיכון לבסיס', alt: 'גובה לבסיס', bis: 'חוצה זווית הראש' };
export const ALL = 'all';
export const claimOf = (k, [v, b, c, f]) => ({ med: `${b}${f} = ${f}${c}`, alt: `∢${v}${f}${b} = 90°`, bis: `∢${b}${v}${f} = ∢${f}${v}${c}` })[k];
/** what a claim says about the segment */
export const saysOf = (k, [v, b, c, f]) => ({ med: `[[${v}${f}]] מגיע לאמצע הצלע`, alt: `[[${v}${f}]] מאונך לצלע`, bis: `[[${v}${f}]] מחלק את הזווית לשתי זוויות שוות` })[k];

const PARTS = { med: ['bis', 'alt'], alt: ['bis', 'med'], bis: ['med', 'alt'] };   // the two that are asked
function first(r, given) {
  const l = pick(r, ISO_LETTERS), [v, b, c, f] = l, name = `${v}${b}${c}`;
  let base, BC, fig;
  const id = { med: sid(b, f), bis: aid(b, v, f), alt: aid(v, f, c) };
  do {
    base = pick(r, ISO_BASES); BC = 2 * ri(r, 4, 15);
    const m = markOf(given, l, 2), ask = {
      med: { sides: [{ a: b, b: f, ask: String(BC / 2) }] },
      bis: { angles: [{ id: id.bis, v, a: b, b: f, value: deg(90 - base) }] },
      alt: { angles: [{ id: id.alt, v: f, a: v, b: c, right: true, value: '90°' }] },
    };
    const all = [m, ...PARTS[given].map((k) => ask[k])];
    fig = drawCev(isoPoints({ base }, l), l, { sides: [...legTicks(l), ...all.flatMap((x) => x.sides || [])], angles: all.flatMap((x) => x.angles || []), dim: { value: String(BC) } });
  } while (!clean(fig));
  const apex = 180 - 2 * base, half = 90 - base, is = `${ISO_NAME[given]}`;
  const say = {
    med: (x) => (x <= 0 ? POSITIVE : eq(x, BC) ? `[[${BC}]] הוא כל הבסיס, ומחפשים רק את [[${b}${f}]]` : eq(x, 2 * BC) ? `[[${b}${f}]] הוא חלק מהבסיס, ולכן הוא קצר מ-[[${BC}]]`
      : `במשולש שווה שוקיים ${is} הוא גם תיכון: הוא מגיע לאמצע הבסיס`),
    bis: (x) => notAngle(x) || (eq(x, apex) ? `[[${deg(apex)}]] היא כל זווית הראש, ו-[[${v}${f}]] מחלק אותה` : eq(x, base) ? `[[${deg(base)}]] היא זווית הבסיס ליד [[${b}]], לא הזווית ליד [[${v}]]`
      : eq(x, 90) ? `[[∢${b}${v}${f}]] היא חלק מזווית הראש, ולכן היא קטנה מ-[[${deg(apex)}]]` : `במשולש שווה שוקיים ${is} הוא גם חוצה זווית הראש`),
    alt: (x) => notAngle(x) || (eq(x, apex) ? `[[${deg(apex)}]] היא זווית הראש, ומחפשים את הזווית ליד [[${f}]]` : `במשולש שווה שוקיים ${is} הוא גם גובה. איזו זווית יוצר גובה?`),
  };
  // 90 > a wide apex: then "smaller than the apex" is false
  const bis = say.bis; say.bis = (x) => (eq(x, 90) && apex > 90 ? `במשולש שווה שוקיים ${is} הוא גם חוצה זווית הראש` : bis(x));
  const info = { med: [`${b}${f}`, BC / 2, ''], bis: [`∢${b}${v}${f}`, half, '°'], alt: [`∢${v}${f}${c}`, 90, '°'] };
  return {
    l, base, BC, apex, given, fig,
    parts: PARTS[given].map((k) => ({ k, id: id[k], name: info[k][0], answer: info[k][1], unit: info[k][2], msg: say[k] })),
    text: `במשולש [[${name}]] נתון: [[${v}${b} = ${v}${c}]], הבסיס [[${b}${c} = ${BC}]] ס"מ, זווית הראש [[∢${b}${v}${c} = ${deg(apex)}]], והקטע [[${v}${f}]] הוא ${is}`,
    figLabel: `משולש שווה שוקיים ${name}. ${v}${f} הוא ${is}. הבסיס ${b}${c} שווה ${BC}`,
  };
}
function second(r, given, iso, l1) {
  const sets = (iso ? ISO_LETTERS : LETTERS).filter((x) => x[0] !== l1[0]), l = pick(r, sets), [v, b, c, f] = l, name = `${v}${b}${c}`;
  let fig, sig;
  if (iso) {
    const base = pick(r, ISO_BASES.filter((x) => x <= 64)), m = markOf(given, l, 2);
    fig = drawCev(isoPoints({ base }, l), l, { sides: [...legTicks(l), ...(m.sides || markOf('med', l, 2).sides)], angles: [...markOf('alt', l).angles, ...markOf('bis', l).angles] }); sig = `i${base}`;
  } else { const x = pickScalene(r, given, l, (tri, P) => drawCev(P, l, markOf(given, l))); fig = x.fig; sig = `${x.tri.B}-${x.tri.C}`; }
  const text = (k) => `[[${claimOf(k, l)}]]`, right = iso ? ALL : given;
  return {
    l, given, iso, fig, sig,
    figLabel: iso ? `משולש שווה שוקיים ${name}: ${v}${f} הוא גם תיכון, גם גובה וגם חוצה זווית` : `משולש שונה צלעות ${name}: ${v}${f} הוא ${NAMES[given]} בלבד`,
    text: iso ? `במשולש שווה שוקיים [[${name}]] ([[${v}${b} = ${v}${c}]]) נתון רק ש-[[${v}${f}]] הוא ${ISO_NAME[given]}`
      : `במשולש שונה צלעות [[${name}]] נתון רק ש-[[${v}${f}]] הוא ${NAMES[given]}`,
    ask: 'מה בטוח נכון? בחרו את התשובה המלאה',
    opts: [...shuffle(r, KINDS).map((k) => ({ key: k, text: text(k) })), { key: ALL, text: 'כל השלושה' }], right,
    why: iso ? `המשולש שווה שוקיים, ולכן [[${v}${f}]] הוא גם תיכון, גם גובה וגם חוצה זווית` : `${NAMES[given]}: ${saysOf(given, l)}. השאר לא נכון כאן: במשולש שונה צלעות אלה שלושה קטעים שונים`,
    wrong: (k) => (iso ? `${text(k)} נכון, אבל לא רק הוא: המשולש שווה שוקיים, ולכן כל השלושה נכונים`
      : k === ALL ? 'כל השלושה נכונים יחד רק במשולש שווה שוקיים. כאן הצלעות שונות' : `זה בטוח במשולש שווה שוקיים. כאן הצלעות שונות, ו${NAMES[given]} לא חייב לקיים את זה`),
  };
}
/** kind = '<given 1>-<given 2>-<iso | sc>' */
export function makeCard(r, kind, key) {
  const [g1, g2, t] = kind.split('-'), one = first(r, g1), two = second(r, g2, t === 'iso', one.l);
  return { key, kind, one, two, sig: `${g1}${one.base}-${one.BC}-${g2}${two.sig}` };
}
export const CARD_KINDS = KINDS.flatMap((a) => KINDS.filter((b) => b !== a).flatMap((b) => ['sc1', 'sc2', 'sc3', 'iso'].map((t) => `${a}-${b}-${t}`)));
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, CARD_KINDS), makeCard, 'og');
