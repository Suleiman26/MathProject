/* qtype tri-2-1-e "הגבול בין הסוגים": a slider turns one angle; where does the kind of the triangle change, and for how many whole values is it
   acute? The three angles run live, the kind is never said before a check. Card 1 is Sulaiman's isosceles triangle. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS } from './right.js';
import { deg, notAngle } from './iso.js';
import { noDeg } from './a2-kit.js';
import { apart, arc, ring, span, square, startFar, text, tick, unit } from './b5-kit.js';

export const TEXT = {
  title: 'הגבול בין הסוגים', label1: '1. מכוונים אל הגבול', label2: '2. מעלה אחת ליד', label3: '3. כמה ערכים?',
  lesson: 'הזווית הגדולה ביותר קובעת את הסוג לפי זוויות, ומעלה אחת יכולה לשנות אותו',
};
const RAD = Math.PI / 180, TOP = 28, LOW = 28, A = (n) => `∢${n}`, eq = (n, v) => `[[${A(n)} = ${deg(v)}]]`;
const WHOLE = 'כתבו מספר שלם';

/* ── the pictures ── */
/** AB lies flat, ∢B stands still, so C runs on a ray. Everything for the angle a in units of AB: C = [x, y] */
const cAt = (a, b) => { const d = Math.sin(b * RAD) / Math.sin((a + b) * RAD); return [d * Math.cos(a * RAD), d * Math.sin(a * RAD)]; };
/** the biggest scale at which the whole range fits */
export function fit(b, lo, hi) {
  const all = span(lo, hi).map((a) => cAt(a, b)), x0 = Math.min(0, ...all.map((c) => c[0])), x1 = Math.max(1, ...all.map((c) => c[0])), top = Math.max(...all.map((c) => c[1]));
  const s = Math.min(210, 156 / top, 236 / (x1 - x0));
  return { s, x0, x1, h: Math.round(top * s) + TOP + LOW };
}
/** is [∢B, from, to] a good slider? The answer 90 − ∢B neither in the middle nor near an end, the triangle never small; not 46: there the
    first value of the count is also its answer. The table below is frozen (nothing heavy when the page loads); the test proves every entry */
export function goodRange([b, lo, hi]) {
  if (b === 46 || hi - lo < 38 || hi + b > 150 || !apart(lo, hi, 90 - b, 0.18)) return false;
  const f = fit(b, lo, hi); return f.s >= 88 && f.h <= 212;
}
const RANGES = {
  30: '32-100 36-100 40-100 38-115 12-75 14-80 16-70 18-85 20-75',
  31: '30-100 34-100 38-100 40-105 12-70 14-75 16-80 18-85 20-70',
  32: '32-95 36-95 40-95 38-110 12-70 14-75 16-80 18-85 20-70',
  33: '30-95 34-95 38-95 40-100 12-70 14-75 16-80 18-85 20-70',
  34: '28-95 32-95 36-95 40-95 38-110 12-70 14-75 16-65 18-80 20-70',
  35: '30-90 34-90 38-90 40-95 36-115 12-65 14-70 16-75 18-80 20-65',
  36: '28-90 32-90 36-90 40-90 38-105 12-65 14-70 16-75 18-80 20-65',
  37: '30-85 34-85 38-85 40-85 36-105 12-65 14-70 16-75 20-65 22-60',
  38: '30-85 34-85 38-85 40-85 36-105 12-65 14-70 16-60 18-65 20-70',
  39: '30-80 34-80 38-80 40-80 36-100 12-60 14-65 16-70 20-60 22-70',
  40: '30-80 34-80 38-80 40-80 36-100 12-60 14-65 16-70 20-60 22-70',
  41: '32-75 36-75 38-80 40-80 34-85 12-60 14-65 16-70 18-60 20-65',
  42: '30-75 34-75 36-75 38-80 40-80 12-60 14-65 16-70 18-60',
  43: '32-70 34-75 36-75 38-80 26-85 12-55 14-60 16-65 20-60 22-65',
  44: '30-70 32-70 34-75 36-75 38-80 12-55 14-60 16-65 20-60',
  45: '28-70 32-70 34-75 36-75 30-80 12-55 14-60 16-65 18-60',
  47: '24-70 28-70 30-70 32-70 34-75 12-50 14-55 16-60',
  48: '26-65 28-70 30-70 32-70 22-75 12-50 14-55 16-60',
  49: '24-65 26-65 28-70 30-70 32-70 12-50 14-55',
  50: '22-65 26-65 28-70 30-70 32-70 12-50 14-55',
  51: '22-65 26-65 28-70 30-70 32-70 12-50 14-55',
  52: '20-65 24-65 26-65 28-70 30-70 12-50 14-55',
  53: '22-60 24-65 26-65 28-70 16-75 12-50',
  54: '20-60 22-60 24-65 26-65 28-70 12-50',
  55: '18-60 22-60 24-65 26-65 20-70 12-50',
  56: '16-60 20-60 22-60 24-65 26-65',
  57: '14-60 18-60 20-60 22-60 24-65',
  58: '16-55 18-60 20-60 22-60 12-65',
  59: '14-55 16-55 18-60 20-60 22-60',
  60: '12-55 16-55 18-60 20-60 22-60',
  61: '12-55 16-55 18-60 20-60 22-60',
  62: '12-55 14-55 16-55 18-60 20-60',
  63: '12-50 14-55 16-55 18-60',
  64: '12-50 14-55 16-55 18-60',
  65: '12-50 14-55 16-55',
};
export const POOL = Object.entries(RANGES).flatMap(([b, list]) => list.split(' ').map((x) => [Number(b), ...x.split('-').map(Number)]));
const inLeft = ([b, lo, hi]) => (90 - b - lo) / (hi - lo) < 0.5;
export function sceneTwo({ l: [a, b, c], b: B, lo, hi, flip }) {
  const f = fit(B, lo, hi), y0 = f.h - LOW, left = (288 - (f.x1 - f.x0) * f.s) / 2 - f.x0 * f.s;
  const put = ([x, y]) => { const X = left + x * f.s; return [flip ? 288 - X : X, y0 - y * f.s]; };
  const A0 = put([0, 0]), B0 = put([1, 0]), e = unit([put(cAt(60, B))[0] - B0[0], put(cAt(60, B))[1] - B0[1]]);
  const reach = Math.min((B0[1] - 2) / -e[1], e[0] < 0 ? (B0[0] - 2) / -e[0] : (286 - B0[0]) / e[0]), end = [B0[0] + e[0] * reach, B0[1] + e[1] * reach];
  const out = flip ? [e[1], -e[0]] : [-e[1], e[0]];        // away from the triangle, square to the ray: the letter of C never meets the ray
  return (x, { was = null, over = false, ok = over } = {}) => {
    const C = put(cAt(x, B)), tri = [A0, B0, C], t = was === null ? null : put(cAt(was, B));
    return {
      h: f.h, fills: [{ pts: tri, ok }], marks: [arc(A0, B0, C), arc(B0, A0, C), over ? square(C, A0, B0) : arc(C, A0, B0)],
      lines: [{ a: B0, b: end, k: 'rail' }, ...(t ? ring([A0, B0, t], 'was') : []), ...ring(tri, 'main', { ok })],
      texts: [text(A0[0], y0 + 15, a, 'letter'), text(B0[0], y0 + 15, b, 'letter'), text(C[0] + out[0] * 15, C[1] + out[1] * 15, c, 'letter')],
    };
  };
}
/** his card: the apex A on top, the legs swing */
export function sceneIso({ l: [a, b, c], lo }) {
  const r = 138, h = Math.round(r * Math.cos((lo / 2) * RAD)) + TOP + LOW, V = [144, TOP], leg = (x, d) => [144 + d * r * Math.sin((x / 2) * RAD), TOP + r * Math.cos((x / 2) * RAD)];
  return (x, { was = null, over = false, ok = over } = {}) => {
    const B = leg(x, -1), C = leg(x, 1);
    return {
      h, fills: [{ pts: [V, B, C], ok }], marks: [over ? square(V, B, C) : arc(V, B, C), arc(B, V, C), arc(C, V, B), tick(V, B), tick(V, C)],
      lines: [...(was === null ? [] : ring([V, leg(was, -1), leg(was, 1)], 'was')), ...ring([V, B, C], 'main', { ok })],
      texts: [text(V[0], V[1] - 14, a, 'letter'), text(B[0], B[1] + 15, b, 'letter'), text(C[0], C[1] + 15, c, 'letter')],
    };
  };
}

/* ── the texts ── */
const oneNum = (right, vals, msg, name) => checkBoxes([right], noDeg(vals), (i, v) => msg(v), [name]);
function countMsg(from, right, more) {
  return (v) => {
    if (!Number.isInteger(v) || v < 0) return WHOLE;
    if (Math.abs(v - right) === 1) return `סופרים מ-[[${deg(from)}]] עד [[89°]], כולל שניהם`;
    return more(v);
  };
}
function iso(key) {
  const lo = 30, hi = 115, l = ['A', 'B', 'C'];
  return {
    key, kind: 'his', l, b: null, lo, hi, answer: 90, start: 55, last: 91, count: 89, sig: 'his', draw: sceneIso({ l, lo }), slider: 'זווית הראש',
    angles: (x) => [['A', x], ['B', (180 - x) / 2], ['C', (180 - x) / 2]],
    text: 'במשולש שווה שוקיים [[AB = AC]], והמחוון משנה את זווית הראש [[∢A]]',
    ask1: 'כוונו את [[∢A]] לערך הקטן ביותר שבו המשולש כבר לא חד זווית',
    check1: (x) => (x === 90 ? { ok: true } : { msg: x < 90 ? `כאן ${eq('A', x)}, והמשולש עדיין חד זווית` : `כאן ${eq('A', x)}: כבר עברתם את הגבול` }),
    solved1: `כאן ${eq('A', 90)}, והמשולש ישר זווית`,
    ask2: 'מהו הערך השלם הקטן ביותר של [[∢A]] שבו המשולש קהה זווית?',
    check2: (vals) => oneNum(91, vals, (v) => {
      const no = notAngle(v); if (no) return no;
      if (v === 90) return 'כאשר [[∢A = 90°]] המשולש ישר זווית';
      if (!Number.isInteger(v)) return WHOLE;
      return v < 90 ? `כאשר ${eq('A', v)} המשולש חד זווית` : 'יש ערך שלם קטן יותר שמתאים';
    }, 'זווית'),
    solved2: `כבר כאשר ${eq('A', 91)} המשולש קהה זווית`,
    ask3: 'לכמה ערכים שלמים של [[∢A]] המשולש חד זווית?',
    check3: (vals) => oneNum(89, vals, countMsg(1, 89, () => 'המשולש חד זווית כל עוד [[∢A]] קטנה מ-[[90°]]'), 'מספר'),
    solved3: 'מ-[[1°]] עד [[89°]] יש [[89]] ערכים שלמים',
  };
}
export function makeCard(r, kind, key) {
  if (kind === 'his') return iso(key);
  const left = r() < 0.5, half = POOL.filter((p) => inLeft(p) === left), B = pick(r, [...new Set(half.map((p) => p[0]))]), [, lo, hi] = pick(r, half.filter((p) => p[0] === B)), l = shuffle(r, pick(r, SETS).split('')), [a, b, c] = l, edge = 90 - B, up = kind === 'up', flip = r() < 0.5;
  const C = (x) => 180 - B - x, ofA = A(a), last = up ? edge + 1 : edge - 1, right = `כאשר ${eq(a, edge)} יש במשולש זווית ישרה`;
  /** what is true for a value of ∢A */
  const now = (v) => (v > 90 ? `כאשר ${eq(a, v)} המשולש קהה זווית` : `כאשר ${eq(a, v)} מתקבלת ${eq(c, C(v))}, והמשולש ${C(v) > 90 ? 'קהה' : 'חד'} זווית`);
  return {
    key, kind, l, b: B, lo, hi, flip, answer: edge, start: startFar(r, lo, hi, edge, 8), last, count: B - 1, sig: `${B}${kind}`, slider: `הזווית ${a}`,
    draw: sceneTwo({ l, b: B, lo, hi, flip }), angles: (x) => [[a, x], [b, B], [c, C(x)]],
    text: `במשולש [[${[...l].sort().join('')}]] נתון ${eq(b, B)}, והמחוון משנה את [[${ofA}]]`,
    ask1: `כוונו את [[${ofA}]] לערך הקטן ביותר שבו המשולש כבר לא קהה זווית`,
    check1: (x) => {
      if (x === edge) return { ok: true };
      if (x < edge) return { msg: `כאן ${eq(c, C(x))}, והמשולש עדיין קהה זווית` };
      if (x === 90) return { msg: `כאן ${eq(a, 90)}: כבר עברתם את הגבול` };
      return { msg: x > 90 ? `כאן ${eq(a, x)}, והמשולש שוב קהה זווית` : `כאן ${eq(c, C(x))}: כבר עברתם את הגבול` };
    },
    solved1: `כאן ${eq(c, 90)}, והמשולש ישר זווית`,
    ask2: up ? `מהו הערך השלם הקטן ביותר של [[${ofA}]] שבו המשולש חד זווית?` : `מהו הערך השלם הגדול ביותר של [[${ofA}]] שקטן מ-[[90°]] ושבו המשולש קהה זווית?`,
    check2: (vals) => oneNum(last, vals, (v) => {
      const no = notAngle(v); if (no) return no;
      if (v === edge) return right;
      if (v + B >= 180) return `הזוויות [[${ofA}]] ו-[[${A(b)}]] יחד קטנות מ-[[180°]]`;
      if (v === 90) return up ? `כאשר ${eq(a, 90)} המשולש ישר זווית` : `נתון שהזווית [[${ofA}]] קטנה מ-[[90°]]`;
      if (!up && v > 90) return `נתון שהזווית [[${ofA}]] קטנה מ-[[90°]]`;
      if (!Number.isInteger(v)) return WHOLE;
      if (up) return v < edge || v > 90 ? now(v) : 'יש ערך שלם קטן יותר שמתאים';
      return v > edge ? now(v) : 'יש ערך שלם גדול יותר שמתאים';
    }, 'זווית'),
    solved2: `כאשר ${eq(a, last)} מתקבלת ${eq(c, C(last))}, והמשולש ${up ? 'חד' : 'קהה'} זווית`,
    ask3: `לכמה ערכים שלמים של [[${ofA}]] המשולש חד זווית?`,
    check3: (vals) => oneNum(B - 1, vals, countMsg(edge + 1, B - 1, (v) => (v === 89 ? `כשהזווית [[${ofA}]] קטנה מ-[[${deg(edge)}]] המשולש קהה זווית` : `המשולש חד זווית רק כשגם [[${ofA}]] וגם [[${A(c)}]] קטנות מ-[[90°]]`)), 'מספר'),
    solved3: `מ-[[${deg(edge + 1)}]] עד [[89°]] יש [[${B - 1}]] ערכים שלמים`,
  };
}
export const KINDS = ['up', 'down'];
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, KINDS), makeCard, 'ke'); let first = true;
  return () => { if (first) { first = false; return makeCard(r, 'his', 'ke-his'); } return deal(); };
}
