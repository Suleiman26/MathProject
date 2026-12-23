/* qtype qd-1-1-e "ריבוע מאריחים": step 1, a number of tiles that makes a full square: how many in a row (the shared slider step)? Step 2, a number
   that does not: the side of the largest square, and the tiles left out. Pure. Screen: ./TileSquare.jsx. */
import { pick, ri } from '../../equations-advanced/more-kit.js';
import { checkNums, deck } from './qd-kit.js';
import { mistake } from './story-kit.js';

export const TEXT = {
  title: 'ריבוע מאריחים', label1: '1. ריבוע מלא', label2: '2. הריבוע הגדול ביותר', slider: 'אריחים בכל שורה',
  lesson: 'רק מספר ששווה למספר שלם כפול עצמו מסתדר בריבוע מלא. בכל מספר אחר נשארים אריחים בחוץ',
};
export const W = 288, PAD = 12, H1 = 194;
export const SQUARES = [4, 5, 6, 7, 8, 9, 10], PLACES = 11;
/** the numbers of step 2: 10-60, no square, at least 2 left out */
export const OTHERS = [];
for (let n = 10; n <= 60; n++) { const m = Math.floor(Math.sqrt(n)); if (n - m * m >= 2) OTHERS.push(n); }

/** where the tiles stand: n tiles, v in a row, filled from the top right (as one writes) → [[column from the right, row], …] */
export const rowsOf = (n, v) => Array.from({ length: n }, (_, i) => [i % v, Math.floor(i / v)]);
/** the picture of step 1: one tile size for every place of the slider, so nothing is rescaled; in the middle of the frame */
export function pic1(c, { v, over }) {
  const u = Math.min((W - 2 * PAD) / (c.lo + PLACES - 1), (H1 - 2 * PAD) / Math.ceil(c.n / c.lo)), wide = v * u, y0 = (H1 - Math.ceil(c.n / v) * u) / 2;
  return { u, at: rowsOf(c.n, v).map(([x, y]) => [W / 2 + wide / 2 - (x + 1) * u, y0 + y * u]), ok: over && v * v === c.n };
}
/** the picture of step 2: a heap in rows of ten; after the step the m × m square on the right, the tiles left out beside it. One tile size and one height for both */
export function size2({ n2, m }) { const rows = Math.max(m, Math.ceil(n2 / 10)), u = Math.min(24, Math.floor(128 / rows)); return { u, H: rows * u + 2 * PAD }; }
export function pic2(c, over) {
  const { n2, m, k } = c, { u, H } = size2(c), cols = over ? m + 1 + Math.ceil(k / m) : 10, rows = over ? m : Math.ceil(n2 / 10);
  const pt = (x, y) => [(W + cols * u) / 2 - (x + 1) * u, (H - rows * u) / 2 + y * u];
  return Array.from({ length: n2 }, (_, i) => {
    if (!over) return { at: pt(i % 10, Math.floor(i / 10)), out: false };
    const j = i - m * m; return j < 0 ? { at: pt(i % m, Math.floor(i / m)), out: false } : { at: pt(m + 1 + Math.floor(j / m), j % m), out: true };
  });
}
const tiles = (k) => (k === 1 ? 'אריח אחד' : `[[${k}]] אריחים`);
export function makeCard(r, kind, key) {
  const his = kind === 'his', s = his ? 6 : Number(kind), n = s * s, n2 = his ? 20 : pick(r, OTHERS), m = Math.floor(Math.sqrt(n2)), k = n2 - m * m;
  const lo = Math.max(2, s - ri(r, 1, 3)), hi = lo + PLACES - 1;
  let start = s; while (Math.abs(start - s) < 2) start = ri(r, lo, hi);
  const c = { key, kind, s, n, n2, m, k, lo, hi, start, sig: `${n},${n2}` };
  c.sliders = [{ label: TEXT.slider, min: lo, max: hi, start }];
  c.ask1 = `[[${n}]] אריחים ריבועיים: סדרו אותם לריבוע אחד מלא`;
  c.checkS = (v) => {
    if (v === s) return { ok: true };
    const rows = Math.floor(n / v), rest = n - rows * v;
    return { msg: rest ? `[[${v}]] בכל שורה: השורה האחרונה לא מלאה, יש בה רק ${tiles(rest)}` : `[[${v}]] בכל שורה נותנים [[${rows}]] שורות. זה מלבן, לא ריבוע` };
  };
  c.solved1 = `[[${s} · ${s} = ${n}]], והריבוע מלא`;
  c.ask2 = `עכשיו יש [[${n2}]] אריחים. בונים מהם את הריבוע הגדול ביותר שאפשר`;
  c.check2 = checkNums(c, 2, {
    answers: [m, k], names: ['צלע של הריבוע', 'כמות שנשארה'],
    msg: (i, v) => {
      if (i === 0) {
        if (v === n2 / 2) return 'חילקתם לשניים. מחפשים מספר שכפול עצמו';
        if (v <= 0 || !Number.isInteger(v)) return 'בצלע של הריבוע יש מספר שלם של אריחים';
        return v > m ? `לריבוע עם צלע [[${v}]] צריך [[${v * v}]] אריחים, ויש רק [[${n2}]]` : `מ-[[${n2}]] אריחים אפשר לבנות ריבוע גדול יותר`;
      }
      return mistake(v, [[n2 - m, 'החסרתם רק שורה אחת של הריבוע'], [m * m, 'אלה האריחים שבתוך הריבוע. כמה נשארו בחוץ?'], [(m + 1) ** 2 - n2, 'זה מה שחסר לריבוע הבא. כמה נשארו בחוץ?']], 'מכל האריחים מחסירים את האריחים שבתוך הריבוע');
    },
  });
  c.done2 = `[[${m} · ${m} = ${m * m}]], ונשארים [[${n2} - ${m * m} = ${k}]]`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: SQUARES.map(String), make: makeCard, prefix: 'ts' });
