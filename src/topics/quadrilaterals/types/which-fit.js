/* qtype qd-6-2-c "למי מתאימה הנוסחה?": five small quadrilaterals with their diagonals → tick those that S = d1·d2 : 2 fits (or, by turns, does
   not fit); then numbers: in a rectangle or an isosceles trapezoid the formula gives another number than the area.
   The right angle at the crossing is drawn only after step 1: before it, it would be the answer. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkMulti } from '../../../components/geo/steps-core.js';
import { trap, withSides, withAngles, height, para, rhomb, kite, checkNums, deck, fitH, issues, settle } from './qd-kit.js';
import { cm, near, heightClear } from './measures.js';

export const TEXT = {
  title: 'למי מתאימה הנוסחה?', label1: '1. מסמנים מרובעים', label2: '2. בודקים במספרים',
  text: 'את השטח של דלתון מחשבים לפי הנוסחה של האלכסונים. האם היא מתאימה גם למרובעים אחרים?',
  formula: 'S = {d_1·d_2|2}',
  lesson: 'מכפלת האלכסונים חלקי [[2]] נותנת את השטח כשהאלכסונים ניצבים זה לזה',
};
/** name, "in a …" for the messages, does the formula fit */
export const SHAPES = {
  sq: { name: 'ריבוע', of: 'בריבוע', fit: true }, rh: { name: 'מעוין', of: 'במעוין', fit: true }, ki: { name: 'דלתון', of: 'בדלתון', fit: true },
  re: { name: 'מלבן', of: 'במלבן', fit: false }, pa: { name: 'מקבילית', of: 'במקבילית', fit: false }, tr: { name: 'טרפז שווה-שוקיים', of: 'בטרפז שווה-שוקיים', fit: false },
};
/* ── the small figures: side ticks and diagonals; mark = the right angle at the crossing ── */
const turn = (f) => ({ ...f, points: Object.fromEntries(Object.entries(f.points).map(([n, [x, y]]) => [n, [-y, x]])) });
const flip = (f) => ({ ...f, points: Object.fromEntries(Object.entries(f.points).map(([n, [x, y]]) => [n, [-x, y]])) });
const DIAG = { diag: ['AC', 'BD'] };
export function mini(k, pose, mark) {
  let f;
  if (k === 'sq') f = para({ A: 90, ab: 1, bc: 1 }, { ...DIAG, marks: 'none' });
  else if (k === 're') f = para({ A: 90, ab: 1, bc: 1.75 }, { ...DIAG, marks: 'ticks' });
  else if (k === 'pa') f = para({ A: 62, ab: 1, bc: 1.7 }, { ...DIAG, marks: 'ticks' });
  else if (k === 'tr') f = trap({ top: 1.25, bottom: 2.2, h: 0.95 }, { ...DIAG, marks: 'ticks' });
  else if (k === 'rh') f = turn(rhomb({ A: 66 }, DIAG));
  else f = turn(kite({ up: 0.55, down: 1.35, half: 0.62 }, { diag: ['TB', 'RL'] }));
  if (k === 'sq') f = { ...f, sides: ['AB', 'BC', 'CD', 'DA'].map((s) => ({ a: s[0], b: s[1], ticks: 1 })) };
  if (pose) f = flip(f);
  if (!mark) return f;
  const P = f.points, o = f.polys[0].pts, [a, b, c, d] = o.map((n) => P[n]);
  const den = (a[0] - c[0]) * (b[1] - d[1]) - (a[1] - c[1]) * (b[0] - d[0]), t = ((a[0] - b[0]) * (b[1] - d[1]) - (a[1] - b[1]) * (b[0] - d[0])) / den;
  return { ...f, points: { ...P, _X: [a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])] }, angles: [{ v: '_X', a: o[0], b: o[1], id: 'a:x', right: true }] };
}
/* ── step 2. In both shapes the area is m · n and the two diagonals are d, with m² + n² = d² (m = half the sum of the bases) ── */
export const TRIPLES = [[4, 3, 5], [8, 6, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [16, 12, 20], [24, 10, 26], [20, 15, 25], [6, 8, 10], [9, 12, 15]];
export const NUMS = [];
for (const [m, n, d] of TRIPLES) {
  if (m > n) NUMS.push({ shape: 're', m, n, d });
  for (let k = 1; k < m; k++) if (m - k >= 2 && m - k >= 0.28 * (m + k) && n <= 0.75 * (m + k) && n >= 0.38 * (m + k) && k >= 0.2 * m) NUMS.push({ shape: 'tr', m, n, d, a: m - k, b: m + k });
}
export const H = 200;
const wide = (s) => ({ AC: { expr: String(s) } });
export function bigFig(x) {
  if (x.shape === 're') return settle([() => withSides(withAngles(para({ A: 90, ab: x.n, bc: x.m }, { ...DIAG, marks: 'none' }), { A: { right: true }, B: { right: true }, C: { right: true }, D: { right: true } }), { BC: x.m, AB: x.n, ...wide(x.d) })], H);
  const f = () => trap({ top: x.a, bottom: x.b, h: x.n }, { ...DIAG, marks: 'ticks' });
  return settle([['D', '_H'], ['A', '_H']].map(([p]) => () => { const g = height(withSides(f(), { AD: x.a, BC: x.b, ...wide(x.d) }), p, 'BC', { value: x.n }); return heightClear(g, fitH(g, H), p, '_H', 'BC') ? { ...g, from: p } : null; }), H);
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', no = !his && kind[0] === 'n', drop = his ? 'tr' : pick(r, Object.keys(SHAPES));
  let x = his ? NUMS.find((q) => q.shape === 're' && q.d === 10) : pick(r, NUMS.filter((q) => q.shape === kind.slice(1))), fig = bigFig(x);
  for (let t = 0; !fig && t < 100; t++) { x = pick(r, NUMS.filter((q) => q.shape === kind.slice(1))); fig = bigFig(x); }
  const list = his ? ['sq', 'rh', 'ki', 're', 'pa'] : shuffle(r, Object.keys(SHAPES).filter((k) => k !== drop));
  const { m, n, d, shape } = x, S = m * n, F = (d * d) / 2, rect = shape === 're';
  const c = { key, kind, no, drop, list, x, S, F, fig, from: fig.from, sig: `${no}${drop}${shape}${m},${n},${x.a || 0}` };
  c.h0 = fitH(fig, H);
  c.poses = list.map(() => (r() < 0.5 ? 1 : 0));
  c.right = list.filter((k) => SHAPES[k].fit !== no);
  c.ask = no ? 'לאילו מרובעים הנוסחה הזאת לא מתאימה? סמנו את כולם' : 'לאילו מרובעים הנוסחה הזאת מתאימה? סמנו את כולם';
  const mean = no ? 'לא ניצבים זה לזה' : 'ניצבים זה לזה';
  c.msg = (picked) => {
    const q = checkMulti(picked, c.right);
    if (q.wrong.length) { const w = list.find((k) => q.wrong.includes(k)); return `${SHAPES[w].of} האלכסונים ${no ? 'כן ניצבים זה לזה, והנוסחה מתאימה' : 'לא ניצבים זה לזה, והנוסחה לא מתאימה'}`; }
    return q.missed === 1 ? `חסר עוד מרובע שהאלכסונים שלו ${mean}` : `חסרים עוד מרובעים שהאלכסונים שלהם ${mean}`;
  };
  c.why = 'הנוסחה מתאימה כשהאלכסונים ניצבים זה לזה. עכשיו הזווית הישרה מסומנת בציורים';
  c.intro = rect ? `במלבן הצלעות הן ${cm(m)} ו-${cm(n)}, וכל אלכסון הוא ${cm(d)}. מה השטח שלו, ומה יוצא לפי הנוסחה?`
    : `בטרפז שווה-שוקיים הבסיסים הם ${cm(x.a)} ו-${cm(x.b)}, הגובה ${cm(n)} וכל אלכסון ${cm(d)}. מה השטח שלו, ומה יוצא לפי הנוסחה?`;
  c.figLabel = rect ? `מלבן, הצלעות ${m} ו-${n}, האלכסון ${d}` : `טרפז שווה-שוקיים, הבסיסים ${x.a} ו-${x.b}, הגובה ${n}, האלכסון ${d}`;
  c.check2 = checkNums(c, 2, {
    answers: [S, F], names: [{ t: 'שטח', m: true }, 'תוצאה לפי הנוסחה'],
    msg: (i, v) => {
      if (i) {
        if (near(v, d * d)) return 'חסרה החלוקה ב-[[2]]';
        if (near(v, S / 2) || near(v, S)) return 'בנוסחה כופלים את האלכסונים, לא את הצלעות';
        if (near(v, d) || near(v, 2 * d)) return 'כופלים את שני האלכסונים זה בזה, ואחר כך מחלקים ב-[[2]]';
        return 'שני האלכסונים שווים: כופלים אלכסון באלכסון, ומחלקים ב-[[2]]';
      }
      if (rect) return near(v, S / 2) ? 'במלבן כופלים אורך ברוחב, בלי לחלק ב-[[2]]' : near(v, 2 * (m + n)) ? 'זה ההיקף. מחפשים את השטח' : 'השטח של מלבן הוא אורך כפול רוחב';
      return near(v, 2 * S) ? 'חסרה החלוקה ב-[[2]]' : 'שטח הטרפז: מחברים את שני הבסיסים, מחלקים ב-[[2]] וכופלים בגובה';
    },
  });
  c.done2 = `השטח הוא [[${S}]], אבל הנוסחה נותנת [[${F}]], ולכן היא לא מתאימה כאן`;
  return c;
}
export const clean = (c) => issues(c.fig, c.h0);
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['yre', 'nre', 'ytr', 'ntr'], make: makeCard, prefix: 'wf' });
