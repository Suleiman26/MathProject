/* qtype qd-4-2-e "מושכים את הצלע העליונה": base and height of a parallelogram stay, its top side slides along a parallel line. Where is the
   perimeter the smallest (a rectangle)? What happens to perimeter and area on the way? Then a rectangle that was pushed: its area.
   The slider counts places on the line (1, 2, 3 …), so its number does not give away the rectangle as "0" would. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { mistake } from '../../../components/geo/story-core.js';
import { heightClear } from '../../../components/geo/height.js';
import { checkNums, deck, para, withSides, height, fitH, issues } from './qd-kit.js';
import { cm } from './measures.js';
import { apart, startFar, share, evenly, span } from '../../../components/slide/slide-range.js';
import { ring, text, square } from '../../../components/slide/live-pic.js';

export const TEXT = {
  title: 'מושכים את הצלע העליונה', label1: '1. ההיקף הקטן ביותר', label2: '2. מה משתנה?', label3: '3. מלבן שהזיזו', slider: 'המקום של הצלע העליונה',
  lesson: 'השטח תלוי רק בבסיס ובגובה. כשמזיזים את הצלע העליונה משתנה ההיקף, והשטח נשאר אותו דבר',
};
const D1 = (n) => Math.round(n * 10) / 10;
/** a length or its rounded value: 5 → "5", 5.83 → "5.8 … בערך" */
const about = (v) => (Math.abs(v - D1(v)) < 1e-9 ? `[[${D1(v)}]]` : `[[${D1(v)}]] בערך`);
/** [base, height, from, to]: from … to = how far the top side can stand to the left and to the right of the rectangle */
export const POOL = [];
for (let b = 5; b <= 9; b++) for (let h = 4; h <= 7; h++) for (let lo = -9; lo < 0; lo++) for (let hi = 1; hi <= 9; hi++) {
  const v = span(lo, hi); if (v.length < 11 || v.length > 13 || !apart(v, 0) || b === h || b + hi - lo > 19) continue;
  POOL.push([b, h, lo, hi]);
}
const X0 = 58, WIDE = 214, TOP = 29, LOW = 30;
export function picOf({ b, h, lo, hi }) {
  const u = WIDE / (b + hi - lo), H = Math.round(TOP + h * u + LOW), y0 = H - LOW, y1 = y0 - h * u, x = (k) => X0 + (k - lo) * u, m = 26;
  return ({ v, at = v, over = false }) => {
    const s = at - 1 + lo, pA = [x(s + b), y1], pB = [x(b), y0], pC = [x(0), y0], pD = [x(s), y1], ok = over && v - 1 + lo === 0;
    return {
      h: H, fills: [{ pts: [pA, pB, pC, pD], ok }],
      lines: [...ring([pA, pB, pC, pD], 'main', { ok }), { a: [10, y1], b: [278, y1], k: 'rail' }, { a: [10, y0], b: [278, y0], k: 'rail' }, { a: [m, y1], b: [m, y0], k: 'helper' }],
      marks: [square([m, y0], [m, y1], [278, y0]), ...(ok ? [square(pC, pD, pB), square(pB, pA, pC)] : [])],
      texts: [text(pA[0], y1 - 14, 'A', 'letter'), text(pB[0], y0 + 15, 'B', 'letter'), text(pC[0], y0 + 15, 'C', 'letter'), text(pD[0], y1 - 14, 'D', 'letter'),
        text((pB[0] + pC[0]) / 2, y0 + 15, b), text(m + 13, (y0 + y1) / 2, h)],
    };
  };
}
/** step 3: a rectangle b × h, pushed until its slanted side is s (h, push, s are a right triangle) */
export const TILTS = [[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [12, 9, 15]];
const H3 = 200;
function tiltFig(b, [h, , s], lean) {
  const f = height(withSides(para({ ab: s, bc: b, h, lean }), { BC: b, AB: s }), lean > 0 ? 'D' : 'A', 'BC', { value: h });
  return !issues(f, H3).length && heightClear(f, fitH(f, H3), lean > 0 ? 'D' : 'A', '_H', 'BC') ? f : null;
}
export const PUSHED = TILTS.flatMap((t) => span(5, 14).filter((b) => b > t[1] + 1 && b !== t[0] && b !== t[2]).map((b) => [b, t]));
const OPTS = { away: ['ההיקף גדל, והשטח לא משתנה', 'ההיקף קטן, והשטח לא משתנה', 'גם ההיקף וגם השטח גדלים', 'גם ההיקף וגם השטח קטנים'] };
export function makeCard(r, kind, key) {
  const his = kind === 'his', back = his ? false : kind === 'back', [b, h, lo, hi] = his ? [7, 5, -3, 7] : evenly(r, POOL, (x) => -x[2] / (x[3] - x[2])), vals = span(1, hi - lo + 1), a = 1 - lo;
  const c = { key, kind, b, h, lo, hi, vals, answer: a, start: his ? 9 : startFar(r, vals, [a], 3) };
  const side = (v) => Math.hypot(v - a, h), per = (v) => 2 * (b + side(v));
  c.text = `במקבילית [[ABCD]] הבסיס הוא ${cm(b)} והגובה אליו ${cm(h)}. הצלע העליונה זזה על ישר שמקביל לבסיס. באיזה מקום ההיקף הוא הקטן ביותר?`;
  c.draw = picOf(c);
  c.figLabel = (v) => `מקבילית ABCD: בסיס ${b}, גובה ${h}, הצלע העליונה במקום ${v}`;
  c.slide = {
    label: TEXT.label1, sliders: [{ label: TEXT.slider, min: 1, max: vals.length, start: c.start }], answer: a,
    check: (v) => (v === a ? { ok: true } : { msg: `במקום [[${v}]] ההיקף הוא ${about(per(v))}, ויש מקום עם היקף קטן יותר` }),
    line: (v, over) => (over ? `ההיקף: ${about(per(v))}, השטח: [[${b * h}]]` : null),
    solved: `כאן המקבילית היא מלבן, וההיקף שלה הוא [[${per(a)}]]`,
  };
  c.ask2 = back ? 'מחזירים את הצלע העליונה לאט אל המקום של המלבן. מה קורה בדרך?' : 'מזיזים את הצלע העליונה מהמקום של המלבן, רחוק יותר ויותר. מה קורה?';
  c.opts = shuffle(r, OPTS.away.map((text, i) => ({ key: 'gksb'[i], text })));
  c.right = back ? 'k' : 'g';
  c.why = `הבסיס והגובה לא השתנו, ולכן השטח נשאר [[${b} * ${h} = ${b * h}]], ורק הצלעות הנטויות ${back ? 'מתקצרות' : 'מתארכות'}`;
  c.wrong = (k) => (k === 's' || k === 'b' ? 'הבסיס והגובה נשארים אותו דבר בכל המקומות, ולכן השטח לא משתנה' : `כשהצלע העליונה ${back ? 'חוזרת אל המקום של המלבן, הצלעות הנטויות מתקצרות' : 'מתרחקת מהמקום של המלבן, הצלעות הנטויות מתארכות'}`);
  let q = null, lean = 1;
  for (let i = 0; i < 60 && !q; i++) { const [b3, t] = his ? [9, TILTS[0]] : pick(r, PUSHED); lean = r() < 0.5 ? 1 : -1; const f = b3 === b && t[0] === h ? null : tiltFig(b3, t, lean); if (f) q = { b: b3, h: t[0], s: t[2], fig: f }; }
  const S = q.b * q.h;
  c.push = q; c.S = S; c.h3 = fitH(q.fig, H3); c.sig = `${b},${h},${lo},${q.b},${q.h},${q.s}`;
  c.ask3 = `במלבן אחר הצלעות הן ${cm(q.b)} ו-${cm(q.h)}. מזיזים את הצלע העליונה, ועכשיו הצלע הנטויה היא ${cm(q.s)}. מה השטח עכשיו?`;
  c.figLabel3 = `מקבילית: בסיס ${q.b}, צלע נטויה ${q.s}, גובה ${q.h}`;
  c.check3 = checkNums(c, 3, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => mistake(v, [
      [q.b * q.s, 'הצלע הנטויה אינה הגובה'], [2 * (q.b + q.s), 'זה ההיקף. מה השטח?'], [2 * (q.b + q.h), 'זה ההיקף של המלבן. מה השטח?'],
      [S / 2, 'כאן לא מחלקים ב-[[2]]: שטח של מקבילית הוא בסיס כפול הגובה'], [q.b + q.h, 'חיברתם את הצלעות. בשטח כופלים'],
    ], 'השטח תלוי רק בבסיס ובגובה, והם לא השתנו'),
  });
  c.done3 = `השטח לא השתנה: [[${q.b} * ${q.h} = ${S}]]`;
  c.per = per; c.about = about;
  return c;
}
export const spot = (c) => share(c.vals, c.answer);
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['away', 'back'], make: makeCard, prefix: 'tp' });
