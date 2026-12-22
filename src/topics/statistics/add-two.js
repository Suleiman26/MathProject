/* "מוסיפים שניים" (qtypes st-2-4-f), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים", unit "חציון".
   A sorted list of 3 different numbers and number tiles that are not in it. Add two of them so that the median
   becomes the target; find 2 ways.
   'new'  (50%) the target is one of the 7 tiles, between two numbers of the list: it must be added, and of the 6 other
          tiles exactly 2 keep it in the middle (so knowing only "the target is needed" is not enough). Half of the
          cards go up and half go down: 2 ways.
   'side' (30%) the target is the largest (or smallest) number of the list: both added numbers go beyond it: 3 ways.
   'keep' (20%) the median stays: one number on each side, 1 tile on one side and 5 on the other: 5 ways.
   Right = the third of the five sorted numbers equals the target.
   Pure logic, no React. Screen: ./AddTwo.jsx. Tests: node --test src/topics/statistics/add-two.test.mjs */
import { T } from '../powers-roots/tile-template-core.js';
import { anyOrder, deckOf } from '../../components/tiles/tile-step-core.js';

export const TOP = 20;
const N = (s) => `[[${s}]]`;
const asc = (a, b) => a - b;
function some(r, from, n) { const a = from.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out.length === n ? out : null; }
const span = (a, b, not = []) => { const out = []; for (let x = a; x <= b; x++) if (!not.includes(x)) out.push(x); return out; };

/** the tiles of one draw, or null: up = the target goes up (new) / the largest (side) / the single tile is below (keep) */
function draw(r, kind, up) {
  const list = some(r, span(1, TOP), 3).sort(asc);
  const [a, b, c] = list;
  if (kind === 'new') {
    const mids = up ? span(b + 1, c - 1) : span(a + 1, b - 1);
    if (!mids.length) return null;
    const t = mids[Math.floor(r() * mids.length)];
    const lo = some(r, span(1, t - 1, list), up ? 4 : 2), hi = some(r, span(t + 1, TOP, list), up ? 2 : 4);
    return lo && hi ? { list, target: t, nums: [t, ...lo, ...hi] } : null;
  }
  const t = kind === 'keep' ? b : up ? c : a;
  const lo = some(r, span(1, t - 1, list), kind === 'keep' ? (up ? 1 : 5) : 3);
  const hi = some(r, span(t + 1, TOP, list), kind === 'keep' ? (up ? 5 : 1) : 3);
  return lo && hi ? { list, target: t, nums: [...lo, ...hi] } : null;
}

const TOKENS = [T.slot(0, false, 'המספר הראשון שמוסיפים'), T.slot(1, false, 'המספר השני שמוסיפים'), T.cap('מוסיפים:')];
export function make(r = Math.random, [kind, up] = ['new', true]) {
  for (;;) {
    const d = draw(r, kind, up);
    if (!d) continue;
    const nums = d.nums.sort(asc);
    return { sig: `${d.list}|${d.target}`, kind, up, list: d.list, target: d.target, need: 2, slots: 2, tokens: TOKENS, tiles: nums.map((n) => ({ v: n, n, math: String(n), say: String(n), w: 1 })) };
  }
}
const five = (kind, n) => Array.from({ length: n }, (_, i) => [kind, i % 2 === 0]);
/** 20 cards = 10 new, 6 side, 4 keep, each half up and half down */
export const KINDS = [...five('new', 10), ...five('side', 6), ...five('keep', 4)];
export const makeDeck = (r = Math.random) => deckOf(KINDS, make, r);

/** the five numbers after adding, sorted */
export const after = (ts, it) => [...it.list, ...ts.map((t) => t.n)].sort(asc);
export const rules = {
  right: (ts, it) => after(ts, it)[2] === it.target,
  same: anyOrder,
  dup: 'את שני המספרים האלה כבר מצאתם. הסדר לא משנה.',
  hit: (ts, it) => `נכון, החציון של ${N(after(ts, it).join(', '))} הוא ${N(it.target)}`,
  miss: (ts, it) => `אחרי שמסדרים את חמשת המספרים, המספר האמצעי הוא ${N(after(ts, it)[2])}, ולא ${N(it.target)}`,
  way: (ts) => ts.map((t) => t.n).sort(asc).join(', '),
};

export const TEXT = { title: 'מוסיפים שניים', list: 'הרשימה:' };
export const stepText = (it) => ({
  label: 'מוסיפים שני מספרים',
  ask: `הוסיפו לרשימה שני מספרים כך שהחציון יהיה ${N(it.target)}, ומצאו ${it.kind === 'new' ? 'את שתי הדרכים.' : 'שתי דרכים (יש יותר).'}`,
  wayN: (n) => `דרך ${n}`,
  show: 'הצגת הדרכים',
  more: 'אפשר גם:',
  tray: 'המספרים',
});
export function lesson(it) {
  const t = N(it.target);
  if (it.kind === 'new') return `כדי ש-${t} יהיה באמצע, צריך להוסיף אותו, ולדאוג שיהיו שני מספרים קטנים ממנו ושני מספרים גדולים ממנו.`;
  if (it.kind === 'keep') return `${t} כבר באמצע. כדי שיישאר שם מוסיפים מספר אחד קטן ממנו ומספר אחד גדול ממנו.`;
  return it.up
    ? `${t} הוא המספר הגדול ביותר ברשימה. כדי שיהיה באמצע, שני המספרים שמוסיפים צריכים להיות גדולים ממנו.`
    : `${t} הוא המספר הקטן ביותר ברשימה. כדי שיהיה באמצע, שני המספרים שמוסיפים צריכים להיות קטנים ממנו.`;
}
