/* qtype qd-1-3-g "מהיקף לשטח ובחזרה": two squares. Of one the perimeter is given → side and area; of the other the area → side and
   perimeter. Both are drawn to one scale, the given and the asked are written inside. */
import { textBox, layout } from '../../../components/geo/geo-core.js';
import { veil, checkNums, deck, fitH, draw } from './qd-kit.js';
import { cm, cm2, near } from './measures.js';

export const TEXT = {
  title: 'מהיקף לשטח ובחזרה', label1: '1. הריבוע הימני', label2: '2. הריבוע השמאלי',
  lesson: 'בשני הכיוונים עוברים דרך הצלע: מהיקף מחלקים ב-[[4]], ומשטח מוצאים מספר שכפול עצמו נותן את השטח',
};
/** the sides: 4 is out (there the area and the perimeter are the same number) */
export const SIDES = [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
export const okPair = ([a, b]) => a !== b && Math.max(a, b) / Math.min(a, b) <= 1.5;   // the smaller square still holds its two lines
export const PAIRS = SIDES.flatMap((a) => SIDES.map((b) => [a, b])).filter(okPair);
/** the right square a (letter R), the left one b (letter L), standing on one line */
export function figOf(a, b) {
  const gap = 0.35 * Math.max(a, b), sq = (k, x, s) => ({ [`_${k}a`]: [x, 0], [`_${k}b`]: [x + s, 0], [`_${k}c`]: [x + s, s], [`_${k}d`]: [x, s] });
  const points = { ...sq('L', 0, b), ...sq('R', b + gap, a) }, polys = [], sides = [], angles = [];
  for (const [k, s, t] of [['R', a, 1], ['L', b, 2]]) {
    const p = ['a', 'b', 'c', 'd'].map((x) => `_${k}${x}`);
    polys.push({ id: k, pts: p });
    p.forEach((n, i) => { sides.push({ a: n, b: p[(i + 1) % 4], ticks: t, ...(i ? {} : { value: String(s) }) }); angles.push({ v: n, a: p[(i + 3) % 4], b: p[(i + 1) % 4], id: `a:${n}`, right: true }); });
  }
  return { points, polys, segs: [], sides, angles, hide: Object.keys(points), allow: [] };
}
/** the two lines inside a square: [text, y from the middle] */
export const inside = (L, k) => { const p = L.polys.find((x) => x.id === k).pts; return { x: (p[0][0] + p[1][0]) / 2, y: (p[0][1] + p[2][1]) / 2, w: Math.abs(p[1][0] - p[0][0]) }; };
export const LINE = 10;
export const fits = (fig, h, list) => list.every(([k, t]) => { const q = inside(layout(fig, { H: h }), k), b = textBox(t, 14); return b.w <= q.w - 18 && LINE + b.h / 2 <= q.w / 2 - 12; });

// both boxes wrong: only the note on the side. The second number is made from it, and two notes push the squares off a phone screen.
const sideFirst = (check) => (vals) => { const r = check(vals); return r.msgs && r.msgs.length > 1 ? { ...r, msgs: r.msgs.slice(0, 1) } : r; };

export function makeCard(r, kind, key) {
  const [a, b] = kind === 'his' ? [9, 7] : draw(r, PAIRS, okPair), P = 4 * a, A = a * a, S = b * b, Q = 4 * b;
  const c = { key, kind, a, b, P, A, S, Q, fig: figOf(a, b), sig: `${a},${b}` };
  c.h = fitH(c.fig, 168);
  c.text = `בציור שני ריבועים. ההיקף של הימני הוא ${cm(P)}, והשטח של השמאלי הוא ${cm2(S)}`;
  c.figLabel = `שני ריבועים. לימני היקף ${P} סנטימטרים, לשמאלי שטח ${S} סנטימטרים רבועים`;
  // n = how many steps are over. In each square: the given, then what is asked
  c.lines = (n) => [
    { k: 'R', t: `P = ${P}`, how: '' }, { k: 'R', t: n > 0 ? `S = ${A}` : 'S = ?', how: n > 0 ? 'found' : 'ask' },
    { k: 'L', t: `S = ${S}`, how: '' }, { k: 'L', t: n > 1 ? `P = ${Q}` : 'P = ?', how: n > 1 ? 'found' : n ? 'ask' : 'wait' },
  ];
  const R = '|_Ra_Rb', Lf = '|_La_Lb';
  c.veil = (n) => veil(n === 0 ? { ask: [R], wait: [Lf] } : n === 1 ? { found: [R], ask: [Lf] } : { found: [R, Lf] });
  c.check1 = sideFirst(checkNums(c, 1, {
    answers: [a, A], names: ['צלע', { t: 'שטח', m: true }],
    msg: (i, v) => {
      if (i === 0) {
        if (near(v, P / 2)) return 'לריבוע ארבע צלעות שוות, וזה האורך של שתי צלעות יחד';
        if (near(v, P)) return 'זה ההיקף הנתון. מחפשים צלע אחת';
        if (near(v, P / 3)) return 'לריבוע ארבע צלעות שוות, לא שלוש';
        if (v * v === P) return `המספר שכפול עצמו נותן [[${P}]] מתאים לשטח, וכאן [[${P}]] הוא ההיקף`;
        return 'ההיקף הוא סכום של ארבע צלעות שוות';
      }
      if (near(v, P * P)) return 'זה ההיקף כפול עצמו. שטח הוא צלע כפול צלע';
      if (near(v, P)) return 'זה ההיקף. שטח הוא צלע כפול צלע';
      if (near(v, 2 * a)) return 'זו פעמיים הצלע. שטח הוא צלע כפול צלע';
      if (near(v, P * P / 4)) return 'זה הריבוע של חצי ההיקף. שטח הוא צלע אחת כפול עצמה';
      return 'שטח הריבוע הוא צלע כפול צלע';
    },
  }));
  c.check2 = sideFirst(checkNums(c, 2, {
    answers: [b, Q], names: ['צלע', { t: 'היקף', m: true }],
    msg: (i, v) => {
      if (i === 0) {
        if (near(v, S / 4)) return 'חלוקה ב-[[4]] מתאימה להיקף. כאן נתון השטח';
        if (near(v, S / 2)) return `זה חצי מהשטח. מחפשים מספר שכפול עצמו נותן [[${S}]]`;
        if (near(v, S)) return 'זה השטח הנתון. מחפשים את הצלע';
        return `מחפשים מספר שכפול עצמו נותן [[${S}]]`;
      }
      if (near(v, 2 * b)) return 'זה האורך של שתי צלעות בלבד';
      if (near(v, 3 * b)) return 'זה האורך של שלוש צלעות בלבד';
      if (near(v, S)) return 'זה השטח. היקף הוא סכום ארבע הצלעות';
      if (near(v, 4 * S)) return 'כפלתם את השטח ב-[[4]], וצריך לכפול את הצלע';
      return 'ההיקף הוא סכום ארבע הצלעות השוות';
    },
  }));
  c.done1 = `הצלע: [[${P} : 4 = ${a}]], והשטח: [[${a} · ${a} = ${A}]]`;
  c.done2 = `הצלע: [[${b}]], כי [[${b} · ${b} = ${S}]], וההיקף: [[4 · ${b} = ${Q}]]`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['any'], make: makeCard, prefix: 'pa' });
