/* qtype tri-3-10-h "שטח משני חצאים": the altitude to the base cuts an isosceles triangle into two identical right triangles.
   'len'   BM, AM → the area of ABM → the area of ABC
   'whole' the area of ABM, AM → the area of ABC → BM
   'half'  the area of ABC, BM → the area of ABM → AM */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { layout, snugH } from '../../../components/geo/geo-core.js';
import { ISO_LETTERS, POSITIVE, sid, drawCev, isoPoints, legTicks, honestRatio, clean, eq } from './cev.js';

export const TEXT = {
  title: 'שטח משני חצאים', half1: '1. שטח של חצי', all1: '1. שטח כל המשולש', all2: '2. שטח כל המשולש', len: '2. אורך חסר',
  lesson: 'הגובה לבסיס מחלק את המשולש לשני משולשים ישרי זווית זהים, ולכן השטח של כל אחד הוא חצי מהשטח כולו',
};
const CM = 'ס"מ', CM2 = 'סמ"ר';
/** [half of the base, altitude]: whole areas, never two equal numbers on the card */
export const PAIRS = []; for (let b = 3; b <= 14; b++) for (let h = 4; h <= 24; h++) if (b !== h && (b * h) % 2 === 0 && honestRatio(h / b)) PAIRS.push([b, h]);

/** does the altitude's number stand in the half of y? */
export function numberIn(fig, [v, , , f], y) {
  const L = layout(fig, { H: snugH(fig) }), t = L.texts.find((x) => x.for === sid(v, f));
  return !!t && Math.sign(t.x - L.pts[f][0]) === Math.sign(L.pts[y][0] - L.pts[f][0]);
}
export function makeCard(r, kind, key) {
  const l = pick(r, ISO_LETTERS), [v, b, c, f] = l, left = r() < 0.5, x = left ? b : c, y = left ? c : b; let B, H, fig;
  const half = left ? `${b}${f}` : `${f}${c}`, tri = left ? `${v}${b}${f}` : `${v}${f}${c}`, name = `${v}${b}${c}`, alt = `${v}${f}`;
  do {
    [B, H] = pick(r, PAIRS);
    const P = isoPoints({ ratio: H / B }, l), mid = (p) => [0.4 * P[p][0], 0.3 * (H / B)], S = String((B * H) / 2);
    // the altitude's number stands in the other half, not in the one whose area is asked (which side of its line: by the order of its ends)
    fig = [[v, f], [f, v]].map(([p, q]) => drawCev({ ...P, _x: mid(x), _y: mid(y) }, l, {
      sides: [...legTicks(l), { a: x, b: f, ...(kind === 'whole' ? { ask: String(B) } : { value: String(B) }) }, { a: p, b: q, ...(kind === 'half' ? { ask: String(H) } : { value: String(H) }) }],
      angles: [{ id: 'sq', v: f, a: v, b: y, right: true }], regions: [{ id: 'rx', pts: [v, x, f] }, { id: 'ry', pts: [v, y, f] }],
      notes: [{ at: '_x', text: `S=${S}`, dir: [0, -1] }, { at: '_y', text: `S=${S}`, dir: [0, -1] }],
    })).find((g) => numberIn(g, l, y) && clean(g));
  } while (!fig);
  const S = (B * H) / 2, W = B * H;
  const mHalfLen = (n) => (n <= 0 ? POSITIVE : eq(n, W) ? `זה שטח של מלבן שצלעותיו [[${B}]] ו-[[${H}]], והמשולש [[${tri}]] הוא חצי ממנו` : eq(n, B + H) ? 'חיברתם את האורכים. בשטח כופלים אותם'
    : `המשולש [[${tri}]] ישר זווית: שטחו הוא מכפלת הניצבים [[${half}]] ו-[[${alt}]] חלקי [[2]]`);
  const mWhole = (n) => (n <= 0 ? POSITIVE : eq(n, S) ? 'זה השטח של אחד משני המשולשים הזהים' : n < S ? `המשולש [[${name}]] גדול מ-[[${tri}]], ולכן שטחו גדול מ-[[${S}]]`
    : kind === 'len' && eq(n, 2 * W) ? `זה פי [[4]] מהשטח של [[${tri}]], ובמשולש [[${name}]] יש רק שני משולשים כאלה` : `המשולש [[${name}]] מורכב משני משולשים זהים, והשטח של כל אחד הוא [[${S}]]`);
  const mHalf = (n) => (n <= 0 ? POSITIVE : eq(n, W) ? `[[${W}]] הוא השטח של כל המשולש [[${name}]]` : n > W ? `המשולש [[${tri}]] הוא חלק מהמשולש [[${name}]], ולכן שטחו קטן מ-[[${W}]]` : 'הגובה לבסיס מחלק את המשולש לשני משולשים זהים');
  const mLen = (n) => {
    const want = kind === 'whole' ? half : alt, given = kind === 'whole' ? H : B, ans = kind === 'whole' ? B : H;
    if (n <= 0) return POSITIVE;
    if (eq(n, ans / 2)) return `[[${given} * ${want}]] הוא פעמיים השטח של [[${tri}]], לא השטח`;
    if (eq(n, 2 * ans)) return kind === 'whole' ? `זה אורך כל הבסיס [[${b}${c}]], ומחפשים רק את [[${half}]]` : `חישבתם עם השטח של כל המשולש, אבל [[${half}]] הוא רק חצי מהבסיס`;
    return `במשולש [[${tri}]] הניצבים הם [[${half}]] ו-[[${alt}]], והשטח שלו הוא [[${S}]]`;
  };
  // the equation of the missing length (board #237): the area of the half (or of the whole) with that length as x. Judged for every such triangle
  const base = kind === 'half', want = base ? alt : half, given = base ? B : H, X = base ? (t) => t.H : (t) => t.B, G = base ? (t) => t.B : (t) => t.H, oneS = (t) => (t.B * t.H) / 2;
  const equation = kind === 'len' ? null : {
    standard: `${given}*x/2 = ${S}`, ask: `כתבו משוואה לשטח המשולש [[${tri}]], ובה [[${want}]] הוא [[x]]`,
    spec: {
      at: [{ B, H }, { B: B + 1.3, H: H + 0.4 }, { B: B + 0.7, H: H + 2.9 }], names: [want, want[1] + want[0]], what: `[[${want}]]`, where: 'בתרגיל', done: 'זו כבר תשובה, ולא משוואה. אם מצאתם את האורך, כתבו אותו בתיבת התשובה',
      x: X, known: [G, oneS, (t) => 2 * oneS(t), (t) => 4 * oneS(t), (t) => 2 * G(t), (t) => G(t) / 2],
      wrong: [
        { x: (t) => X(t) / 2, msg: `[[${given} * x]] הוא פעמיים השטח של [[${tri}]], לא השטח` },
        { x: (t) => 2 * X(t), msg: `[[${W}]] הוא השטח של כל המשולש [[${name}]], אבל [[${half}]] הוא רק חצי מהבסיס` },
      ],
      rule: `השטח של [[${tri}]] הוא [[${S}]] ${CM2}. כתבו שהוא שווה למכפלת הניצבים [[${half}]] ו-[[${alt}]] חלקי [[2]]`,
    },
  };
  const box = (ans, msg, name1) => (vals) => checkBoxes([ans], vals, (i, n) => msg(n), [name1]);
  const area = (label, t) => ({ rows: [{ name: `שטח ${t}`, unit: CM2 }], label }), size = (t) => ({ rows: [{ name: t, unit: CM }], label: TEXT.len });
  const oneHalf = `שטח [[${tri}]]`, oneAll = `שטח [[${name}]]`, hx = 'rx';
  const D = {
    len: { given: `[[${half} = ${B}]] ו-[[${alt} = ${H}]] (בס"מ)`, steps: [
      { ...area(TEXT.half1, tri), check: box(S, mHalfLen, 'שטח'), solved: [`${oneHalf} הוא [[{${B} * ${H}|2} = ${S}]] ${CM2}`], tint: [hx] },
      { ...area(TEXT.all2, name), check: box(W, mWhole, 'שטח'), solved: [`${oneAll} הוא [[2 * ${S} = ${W}]] ${CM2}`], tint: ['rx', 'ry'] }] },
    whole: { given: `[[${alt} = ${H}]] ס"מ, והשטח של [[${tri}]] הוא [[${S}]] ${CM2}`, steps: [
      { ...area(TEXT.all1, name), check: box(W, mWhole, 'שטח'), solved: [`${oneAll} הוא [[2 * ${S} = ${W}]] ${CM2}`], tint: ['rx', 'ry'] },
      { ...size(half), check: box(B, mLen, 'אורך'), solved: [`במשולש [[${tri}]] מתקיים [[{${H} * x|2} = ${S}]]`, `ולכן [[${half} = ${B}]] ${CM}`], eq: equation, tint: [hx] }] },
    half: { given: `[[${half} = ${B}]] ס"מ, והשטח של [[${name}]] הוא [[${W}]] ${CM2}`, steps: [
      { ...area(TEXT.half1, tri), check: box(S, mHalf, 'שטח'), solved: [`${oneHalf} הוא [[{${W}|2} = ${S}]] ${CM2}`], tint: [hx] },
      { ...size(alt), check: box(H, mLen, 'אורך'), solved: [`במשולש [[${tri}]] מתקיים [[{${B} * x|2} = ${S}]]`, `ולכן [[${alt} = ${H}]] ${CM}`], eq: equation, tint: [hx] }] },
  }[kind];
  return {
    key, kind, l, B, H, S, W, x, tri, half, alt, name, fig, steps: D.steps, partLen: kind === 'whole' ? sid(x, f) : kind === 'half' ? sid(v, f) : null,
    text: `[[${alt}]] הוא הגובה לבסיס במשולש שווה שוקיים ([[${v}${b} = ${v}${c}]]). נתון: ${D.given}`,
    figLabel: `משולש שווה שוקיים ${name}. הגובה ${alt} מחלק אותו לשני משולשים ישרי זווית זהים`,
    sig: `${kind}${B}-${H}`,
  };
}
/** which of the two area numbers show: how = the state of step 1 ('done' | 'shown' | undefined) */
export function areaVeil(it, st) {
  const w = (s) => (s === 'done' ? 'found' : s ? 'shown' : 'hide');
  if (it.kind === 'len') return { _x: w(st[0]), _y: w(st[1]) };
  if (it.kind === 'whole') return { _y: w(st[0]) };
  return { _x: w(st[0]), _y: w(st[0]) };
}
export const KINDS = ['len', 'whole', 'half'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'th');
