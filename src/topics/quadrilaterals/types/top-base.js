/* qtype qd-5-1-e "מזיזים את הבסיס העליון": the short base of a trapezoid slides along a line parallel to the long base. Where is the
   trapezoid isosceles? Where does it have a right angle (two places, both taken)? Then the angle at the other leg, in the trapezoid
   the student made. No angle is live: a checked place tells its angles. The slider counts places on the line; small marks, one
   centimetre apart, let the student measure what is left on each side. */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, trap, withAngles, fitH, veil } from './qd-kit.js';
import { cm } from './measures.js';
import { apart, share, evenly, span } from '../../../components/slide/slide-range.js';
import { ring, text, ticks, square } from '../../../components/slide/live-pic.js';

export const TEXT = {
  title: 'מזיזים את הבסיס העליון', label1: '1. טרפז שווה-שוקיים', label2: '2. טרפז ישר-זווית', label3: '3. הזווית השנייה', slider: 'המקום',
  mark: 'בין כל שני סימנים קטנים: [[1]] ס"מ',
  lesson: 'זוויות ליד אותה שוק משלימות ל-[[180°]], ולכן בטרפז ישר-זווית יש תמיד שתי זוויות ישרות, ליד אותה שוק',
};
const R = Math.PI / 180;
export const H3 = 200;
/** the trapezoid with a right angle on the left (C, D) or on the right (B, A); a = the angle at the other end of the long base */
export const rightFig = ({ big, small, h, a }, left) => {
  const f = trap({ top: small, bottom: big, h, left: left ? 0 : big - small });
  return withAngles(f, left ? { C: { right: true }, D: { right: true }, B: a, A: 180 - a } : { B: { right: true }, A: { right: true }, C: a, D: 180 - a });
};
/** lo … hi = how far D can stand from C; the three places of interest are off the middle and off the ends (numbers only, no drawing) */
export function rangesOf(big, d) {
  const list = [];
  for (let lo = -5; lo <= -1; lo++) for (let hi = d + 1; hi <= d + 6; hi++) { const v = span(lo, hi); if (v.length >= 11 && v.length <= 16 && apart(v, d / 2) && Math.max(big, hi + big - d) - lo <= 20) list.push([lo, hi]); }
  return list;
}
/** the finished table: [long base, difference of the bases, the angles that are left when the other leg stands upright]. Built and proved by
    buildShapes() in top-base.test.mjs: it draws every trapezoid, so it never runs on the page. */
export const TABLE = [
  [8, 4, [50, 55]],
  [9, 4, [55, 60]],
  [9, 6, [40]],
  [10, 4, [60]],
  [10, 6, [40, 45]],
  [11, 4, [50, 65]],
  [11, 6, [45, 50]],
  [11, 8, [35, 50]],
  [12, 4, [50, 55]],
  [12, 6, [40, 50, 55]],
  [12, 8, [35, 40]],
  [13, 4, [50, 55, 60]],
  [13, 6, [40, 45, 55]],
  [13, 8, [35, 40, 45]],
  [14, 4, [50, 55, 60]],
  [14, 6, [50]],
  [14, 8, [40, 45, 50]],
];
/** small = the short base, a = the angle that is left (exact: it sets the height h) */
export const SHAPES = TABLE.flatMap(([big, d, as]) => as.map((a) => ({ big, small: big - d, d, a, h: d * Math.tan(a * R) })));
const X0 = 20, WIDE = 248, TOP = 32, LOW = 34;
export function picOf({ big, small, h, lo, hi, d }) {
  const long = Math.max(big, hi + small) - lo, u = WIDE / long, H = Math.round(TOP + h * u + LOW), y0 = H - LOW, y1 = y0 - h * u, x = (k) => X0 + (k - lo) * u;
  const dash = [y1, y0].map((y) => { const segs = span(0, long).map((k) => [[X0 + k * u, y - 3.5], [X0 + k * u, y + 3.5]]); return { k: 'thin', segs, d: segs.map(([p, q]) => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}V${q[1].toFixed(1)}`).join('') }; });
  return ({ v, at = v, over = false, goal = 1 }) => {
    const s = at - 1 + lo, k = v - 1 + lo, pA = [x(s + small), y1], pB = [x(big), y0], pC = [x(0), y0], pD = [x(s), y1], pts = [pA, pB, pC, pD];
    const same = k === d / 2 && (over || goal === 2), iso = same && over && goal === 1, left = over && goal === 2 && k === 0, right = over && goal === 2 && k === d, ok = iso || left || right;
    return {
      h: H, fills: [{ pts, ok }], lines: [...ring(pts, 'main', { ok }), { a: [8, y1], b: [280, y1], k: 'rail' }, { a: [8, y0], b: [280, y0], k: 'rail' }],
      marks: [...dash, ...(same ? [ticks(pA, pB), ticks(pC, pD)] : []), ...(left ? [square(pC, pD, pB), square(pD, pC, pA)] : []), ...(right ? [square(pB, pA, pC), square(pA, pB, pD)] : [])],
      texts: [text(pA[0], y1 - 17, 'A', 'letter'), text(pB[0], y0 + 18, 'B', 'letter'), text(pC[0], y0 + 18, 'C', 'letter'), text(pD[0], y1 - 17, 'D', 'letter'),
        text((pB[0] + pC[0]) / 2, y0 + 18, big), text((pA[0] + pD[0]) / 2, y1 - 17, small)],
    };
  };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', low = kind !== 'up', sh = his ? SHAPES.find((x) => x.big === 12 && x.d === 6 && x.a === 50) : evenly(r, SHAPES, (x) => x.d), [lo, hi] = his ? [-2, 10] : evenly(r, rangesOf(sh.big, sh.d), ([a, b]) => (sh.d / 2 - a) / (b - a)), { big, small, d, a, h } = sh;
  const vals = span(1, hi - lo + 1), iso = 1 - lo + d / 2, L = 1 - lo, Rt = 1 - lo + d, far = vals.slice(1, -1).filter((v) => Math.abs(v - iso) >= 2 && v !== L && v !== Rt);
  const lows = far.filter((v) => v < iso), highs = far.filter((v) => v > iso), showLeft = r() < 0.5;
  const c = { key, kind, big, small, d, a, h, lo, hi, vals, iso, L, Rt, sig: `${big},${d},${a},${lo}`, start: his ? 11 : pick(r, (r() < 0.5 && lows.length) || !highs.length ? lows : highs) };
  /** the angles at C and B when the short base stands at place v */
  const base = (v) => { const s = v - 1 + lo; return [Math.atan2(h, s) / R, Math.atan2(h, big - s - small) / R]; }, w = (x) => Math.round(x);
  c.base = base;
  c.text = `בטרפז [[ABCD]] הבסיס הארוך הוא ${cm(big)} והבסיס הקצר ${cm(small)}. הבסיס הקצר זז על ישר שמקביל לבסיס הארוך. באיזה מקום הטרפז שווה-שוקיים?`;
  c.draw = picOf(c);
  c.figLabel = (v) => `טרפז ABCD: בסיס ארוך ${big}, בסיס קצר ${small}, הבסיס הקצר במקום ${v}`;
  const set = { label: TEXT.slider, min: 1, max: vals.length };
  c.slide1 = {
    label: TEXT.label1, sliders: [{ ...set, start: c.start }], answer: iso,
    check: (v) => { const [x, y] = base(v); return v === iso ? { ok: true } : { msg: `במקום [[${v}]] הזוויות ליד הבסיס הארוך הן בערך [[${w(x)}°]] ו-[[${w(y)}°]], והן לא שוות` }; },
    solved: `בכל צד נשאר אותו מרחק, ${cm(d / 2)}, ולכן השוקיים שוות`,
  };
  c.ask2 = 'ועכשיו: באיזה מקום יש בטרפז זווית ישרה?';
  c.slide2 = (left) => ({
    label: TEXT.label2, sliders: [{ ...set, start: iso }], answer: showLeft ? L : Rt,
    check: (v) => {
      if (v === L || v === Rt) return { ok: true };
      const [x, y] = base(v), n = Math.abs(x - 90) <= Math.abs(y - 90) ? x : y, s = w(Math.min(n, 180 - n));      // n and 180 − n stand at one leg: equally near
      return { msg: `במקום [[${v}]] אין זווית ישרה, והקרובות ביותר לזווית ישרה הן [[${s}°]] ו-[[${180 - s}°]] בערך` };
    },
    solved: left ? 'גם [[∢C]] וגם [[∢D]] ישרות: הן ליד אותה שוק' : 'גם [[∢B]] וגם [[∢A]] ישרות: הן ליד אותה שוק',
  });
  c.leftOf = (v, how) => (how === 'shown' ? showLeft : v !== Rt);
  /** step 3, for the side that the student chose: the angle at the other leg, once the lower one is given and once the upper one */
  c.last = Object.fromEntries([true, false].map((left) => {
    const [dn, up] = left ? ['B', 'A'] : ['C', 'D'], [g, q] = low ? [dn, up] : [up, dn], val = { [dn]: a, [up]: 180 - a }, ans = val[q], fig = rightFig(sh, left), z = left ? 'C' : 'B';
    return [left, {
      g, q, ans, given: val[g], fig, h: fitH(fig, H3), veil: veil({ ask: [q] }), found: veil({ found: [q] }),
      ask: `כמה מעלות ב-[[∢${q}]] אם [[∢${g} = ${val[g]}°]]?`,
      label: `טרפז ישר-זווית ABCD, הזווית ${g} היא ${val[g]} מעלות`,
      check: checkNums(c, `3${z}`, {
        answers: [ans], names: [`זווית [[${q}]]`],
        msg: (i, v) => {
          if (v === val[g]) return `[[∢${q}]] ו-[[∢${g}]] ליד אותה שוק. הן לא שוות, הן משלימות ל-[[180°]]`;
          if (v === 90) return `הזוויות הישרות הן ליד השוק השנייה, לא ב-[[∢${q}]]`;
          if (v === 90 - val[g] || v === val[g] - 90) return 'זוויות ליד אותה שוק משלימות ל-[[180°]], לא ל-[[90°]]';
          if (v === 360 - val[g]) return 'הסכום של ארבע הזוויות הוא [[360°]], וכאן מדובר רק בשתי זוויות ליד אותה שוק';
          return 'זוויות ליד אותה שוק משלימות ל-[[180°]]';
        },
      }),
      done: `[[180 - ${val[g]} = ${ans}]], ולכן [[∢${q} = ${ans}°]]`,
    }];
  }));
  return c;
}
export const spot = (c) => share(c.vals, c.iso);
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['low', 'up'], make: makeCard, prefix: 'tb' });
