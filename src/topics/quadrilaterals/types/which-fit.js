/* qtype qd-6-2-c "למי מתאימה הנוסחה?": five small quadrilaterals with their diagonals → tick those that S = d1·d2 : 2 fits (or, by turns, does
   not fit); then numbers: in a rectangle or an isosceles trapezoid the formula gives another number than the area.
   The right angle at the crossing is drawn only after step 1: before it, it would be the answer. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { distPointSeg } from '../../new/chapters/geometry/geo.js';
import { checkMulti } from '../../../components/geo/steps-core.js';
import { trap, withSides, withAngles, height, para, rhomb, kite, checkNums, deck, fitH, issues } from './qd-kit.js';
import { cm, near } from './measures.js';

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
/* shape, m, n, d, the short base of the trapezoid, then the place of the diagonal's number (see numbered): from which corner, how far along, which side.
   Kept as a list: they are the sets whose numbers all read at a glance (diagClear, heightClear; the test proves each), and a search is slow on a phone */
export const NUMS = [
  ['re', 4, 3, 5, 0, 'AC', 0.24, 1], ['re', 8, 6, 10, 0, 'AC', 0.24, 1],
  ['tr', 8, 6, 10, 5, 'BD', 0.28, 1], ['tr', 8, 6, 10, 4, 'BD', 0.32, 1], ['re', 12, 5, 13, 0, 'AC', 0.24, -1],
  ['re', 12, 9, 15, 0, 'AC', 0.24, 1], ['tr', 12, 9, 15, 7, 'BD', 0.28, 1], ['tr', 12, 9, 15, 6, 'BD', 0.32, 1],
  ['re', 15, 8, 17, 0, 'AC', 0.24, -1], ['tr', 15, 8, 17, 12, 'BD', 0.24, 1], ['re', 16, 12, 20, 0, 'AC', 0.24, 1],
  ['tr', 16, 12, 20, 8, 'BD', 0.32, 1], ['re', 24, 10, 26, 0, 'AC', 0.24, -1], ['re', 20, 15, 25, 0, 'AC', 0.24, 1],
  ['tr', 20, 15, 25, 10, 'BD', 0.32, 1],
].map(([shape, m, n, d, a, on, t, e]) => ({ shape, m, n, d, spot: [on[0], on[1], t, e * 1e-4], ...(a ? { a, b: 2 * m - a } : {}) }));
export const H = 168;
/* the number of a diagonal stands on a short piece of it near one end, inside the shape: at the crossing it could belong to either of the two, and
   outside it reads as the length of a side. The hair (1e-4) by which the piece lies beside its line says on which side of it the number goes. */
function numbered(f, [p, q, t, e], d) {
  const P = f.points, [a, b] = [P[p], P[q]], at = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + e];
  return { ...f, points: { ...P, _p: at(t - 0.06), _q: at(t + 0.06) }, hide: [...(f.hide || []), '_p', '_q'], sides: [...f.sides, { a: '_p', b: '_q', expr: String(d) }], on: p + q };
}
/** the number of the diagonal reads at a glance: inside the shape, beside its own line, 5px and more from every other one (20 from the height), away from the crossing */
export function diagClear(fig, h) {
  const L = layout(fig, { H: h }), P = L.pts, t = L.texts.find((x) => x.for === 's:_p_q'), ring = fig.polys[0].pts, own = [...fig.on].sort().join('');
  if (!t) return false;
  const box = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([x, y]) => [t.x + (x * t.w) / 2, t.y + (y * t.h) / 2]);
  const turn = ring.map((n, i) => { const a = P[n], b = P[ring[(i + 1) % 4]]; return Math.sign((b[0] - a[0]) * (t.y - a[1]) - (b[1] - a[1]) * (t.x - a[0])); });
  const lines = [...ring.map((n, i) => n + ring[(i + 1) % 4]), 'AC', 'BD', ...(P._H ? [`${fig.from}_H`] : [])], ends = (l) => [P[l[0]], P[l.slice(1)]];
  const gap = (l) => Math.min(...box.map((q) => distPointSeg(q, ...ends(l)))), mine = gap(own);
  const [a, c, b, d] = ['A', 'C', 'B', 'D'].map((n) => P[n]), den = (a[0] - c[0]) * (b[1] - d[1]) - (a[1] - c[1]) * (b[0] - d[0]), k = ((a[0] - b[0]) * (b[1] - d[1]) - (a[1] - b[1]) * (b[0] - d[0])) / den;
  const X = [a[0] + k * (c[0] - a[0]), a[1] + k * (c[1] - a[1])];
  return turn.every((x) => x === turn[0]) && mine <= 8 && lines.every((l) => l === own || gap(l) >= Math.max(l === `${fig.from}_H` ? 20 : 5, mine)) && Math.hypot(t.x - X[0], t.y - X[1]) >= 26;
}
export function bigFig(x) {
  if (x.shape === 're') return numbered(withSides(withAngles(para({ A: 90, ab: x.n, bc: x.m }, { ...DIAG, marks: 'none' }), { A: { right: true }, B: { right: true }, C: { right: true }, D: { right: true } }), { BC: x.m, AB: x.n }), x.spot, x.d);
  return { ...numbered(height(withSides(trap({ top: x.a, bottom: x.b, h: x.n }, { ...DIAG, marks: 'ticks' }), { AD: x.a, BC: x.b }), 'D', 'BC', { value: x.n }), x.spot, x.d), from: 'D' };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', no = !his && kind[0] === 'n', drop = his ? 'tr' : pick(r, Object.keys(SHAPES));
  const x = his ? NUMS.find((q) => q.shape === 're' && q.d === 10) : pick(r, NUMS.filter((q) => q.shape === kind.slice(1))), fig = bigFig(x);
  const list = his ? ['sq', 'rh', 'ki', 're', 'pa'] : shuffle(r, Object.keys(SHAPES).filter((k) => k !== drop));
  const { m, n, d, shape } = x, S = m * n, F = (d * d) / 2, rect = shape === 're';
  const c = { key, kind, no, drop, list, x, S, F, fig, from: fig.from, sig: `${no}${drop}${shape}${m},${n},${x.a || 0}` };
  c.h0 = fitH(fig, H);
  c.poses = list.map(() => (r() < 0.5 ? 1 : 0));
  c.right = list.filter((k) => SHAPES[k].fit !== no);
  c.ask = no ? 'לאילו מהמרובעים שבציור הנוסחה לא מתאימה? סמנו את כולם' : 'לאילו מהמרובעים שבציור הנוסחה מתאימה? סמנו את כולם';
  const mean = no ? 'לא ניצבים זה לזה' : 'ניצבים זה לזה';
  c.msg = (picked) => {
    const q = checkMulti(picked, c.right);
    if (q.wrong.length) { const w = list.find((k) => q.wrong.includes(k)); /* the drawn one: a square is a rectangle too */ return `${SHAPES[w].of}${no ? '' : ' שבציור'} האלכסונים ${no ? 'כן ניצבים זה לזה, והנוסחה מתאימה' : 'לא ניצבים זה לזה, והנוסחה לא מתאימה'}`; }
    return q.missed === 1 ? `חסר עוד מרובע שהאלכסונים שלו ${mean}` : `חסרים עוד מרובעים שהאלכסונים שלהם ${mean}`;
  };
  c.why = 'הנוסחה מתאימה כשהאלכסונים ניצבים זה לזה, כמו שמסומן עכשיו בציורים';
  c.intro = rect ? `במלבן הצלעות הן ${cm(m)} ו-${cm(n)}, וכל אלכסון הוא ${cm(d)}. מה השטח שלו, ומה יוצא לפי הנוסחה?`
    : `בטרפז שווה-שוקיים הבסיסים הם ${cm(x.a)} ו-${cm(x.b)}, הגובה ${cm(n)} וכל אלכסון ${cm(d)}. מה השטח שלו, ומה יוצא לפי הנוסחה?`;
  c.figLabel = rect ? `מלבן, הצלעות ${m} ו-${n}, האלכסון ${d}` : `טרפז שווה-שוקיים, הבסיסים ${x.a} ו-${x.b}, הגובה ${n}, האלכסון ${d}`;
  c.check2 = checkNums(c, 2, {
    answers: [S, F], names: [{ t: 'שטח', m: true }, 'תוצאה בנוסחה'],
    msg: (i, v) => {
      if (i) {
        if (near(v, d * d)) return 'חסרה החלוקה ב-[[2]]';
        if (near(v, S / 2) || near(v, S)) return rect ? 'בנוסחה כופלים את האלכסונים, לא את הצלעות' : 'בנוסחה כופלים את האלכסונים, לא את הבסיסים והגובה';
        if (near(v, d) || near(v, 2 * d)) return 'כופלים את שני האלכסונים זה בזה, ואחר כך מחלקים ב-[[2]]';
        return 'כופלים אלכסון באלכסון, ומחלקים ב-[[2]]';
      }
      if (rect) return near(v, S / 2) ? 'במלבן כופלים אורך ברוחב, בלי לחלק ב-[[2]]' : near(v, 2 * (m + n)) ? 'זה ההיקף. מחפשים את השטח' : 'השטח של מלבן הוא אורך כפול רוחב';
      return near(v, 2 * S) ? 'חסרה החלוקה ב-[[2]]' : 'שטח הטרפז הוא חצי מסכום הבסיסים, כפול הגובה';
    },
  });
  c.done2 = `השטח הוא [[${S}]], אבל הנוסחה נותנת [[${F}]], ולכן היא לא מתאימה כאן`;
  return c;
}
export const clean = (c) => issues(c.fig, c.h0);
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['yre', 'nre', 'ytr', 'ntr'], make: makeCard, prefix: 'wf' });
