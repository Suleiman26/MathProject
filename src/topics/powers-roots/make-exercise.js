/* "ממציאים תרגיל" (qtypes pr-3-7-f), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ז. ביטוי מעורב".
   Template □ · □ ÷ □ (the signs are printed) and seven tiles: two powers of a power, like (x²)³, and five plain powers.
   Build an exercise that equals the target AND uses a power of a power; find 2 ways out of 3–6. Every tray also holds
   at least one right-valued exercise without brackets (a yellow note, not counted).
   Right = first + second − third (exponents, whole numbers, exact); swapping the two multiplied tiles = the same way.
   Pure logic, no React. Screen: ./MakeExercise.jsx. Tests: node --test src/topics/powers-roots/make-exercise.test.mjs */
import { T } from './tile-template-core.js';
import { deckOf } from '../../components/tiles/tile-step-core.js';

export const LETTERS = ['x', 'a', 'y', 'm', 'b'];
/** the powers of a power, by what they are worth */
export const BRACKETS = { 6: [[2, 3], [3, 2]], 8: [[2, 4], [4, 2]], 9: [[3, 3]], 10: [[2, 5], [5, 2]], 12: [[3, 4], [4, 3], [2, 6], [6, 2]] };
export const WORTHS = Object.keys(BRACKETS).map(Number);
const pick = (r, a) => a[Math.floor(r() * a.length)];
const pw = (v, e) => (e === 1 ? v : e > 9 || e < 0 ? `${v}^{${e}}` : `${v}^${e}`);
const N = (s) => `[[${s}]]`;

/** the ways and the bracket-free fillings of a tray (exponent, bracket?) for every target 2–12 */
export function count(es, br) {
  const ways = new Map(), plain = new Map();
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) for (let k = 0; k < es.length; k++) {
    if (k === i || k === j) continue;
    const E = es[i] + es[j] - es[k];
    const m = br[i] || br[j] || br[k] ? ways : plain;
    m.set(E, (m.get(E) || 0) + 1);
  }
  return { ways, plain };
}
/** the targets a tray can carry: 3–6 ways and a bracket-free trap */
export function targets(es, br) {
  const { ways, plain } = count(es, br);
  return [...ways].filter(([E, n]) => E >= 2 && E <= 12 && n >= 3 && n <= 6 && plain.get(E)).map(([E]) => E);
}
const TOKENS = [T.slot(0, false, 'הגורם הראשון'), T.tx('·'), T.slot(1, false, 'הגורם השני'), T.tx('÷'), T.slot(2, false, 'המחלק')];

export function make(r = Math.random) {
  for (;;) {
    const a = pick(r, WORTHS), b = pick(r, WORTHS);
    if (a >= b) continue;
    const pl = [2, 3, 4, 5, 6, 7, 8, 9];
    while (pl.length > 5) pl.splice(Math.floor(r() * pl.length), 1);
    const es = [a, b, ...pl];
    const ok = targets(es, es.map((_, i) => i < 2));
    if (!ok.length) continue;
    const E = pick(r, ok), v = pick(r, LETTERS);
    const tiles = es.map((e, i) => {
      if (i > 1) return { v: `p${e}`, e, math: pw(v, e), say: `${v} בחזקת ${e}`, w: 1 };
      const [p, q] = pick(r, BRACKETS[e]);
      return { v: `b${p}${q}`, e, p, q, math: `(${v}^${p})^${q}`, say: `${v} בחזקת ${p}, הכול בחזקת ${q}`, w: 3 };
    });
    return { sig: `${es}|${E}`, v, E, need: 2, slots: 3, tokens: TOKENS, tiles };
  }
}
export const makeDeck = (r = Math.random) => deckOf([0], make, r);
export const target = (it) => pw(it.v, it.E);

const val = (ts, f = (t) => t.e) => f(ts[0]) + f(ts[1]) - f(ts[2]);
const line = (ts) => `${ts[0].e} + ${ts[1].e} - ${ts[2].e} = ${val(ts)}`;
export const rules = {
  right: (ts, it) => val(ts) === it.E,
  same: ([a, b, c]) => `${Math.min(a, b)},${Math.max(a, b)},${c}`,
  near: (ts, it) => (ts.some((t) => t.q) ? null : `יוצא ${N(target(it))}, אבל בלי חזקה של חזקה. השתמשו גם באריח עם סוגריים.`),
  dup: 'את התרגיל הזה כבר מצאתם (סדר הכפל לא משנה). בנו תרגיל אחר.',
  hit: (ts) => `נכון, במעריכים: ${N(line(ts))}`,
  miss: (ts, it) => {
    const base = `במעריכים: ${N(line(ts))}, ולא ${N(it.E)}`;
    // the inner and outer exponents were added: that slip gives exactly the target
    return val(ts, (t) => (t.q ? t.p + t.q : t.e)) === it.E ? `${base}, כי בחזקה של חזקה כופלים את המעריכים.` : base;
  },
  way: (ts) => `${ts[0].math}·${ts[1].math}÷${ts[2].math}`,
};

export const TEXT = { title: 'ממציאים תרגיל' };
export const stepText = (it) => ({
  label: 'בונים תרגיל',
  ask: `בנו שני תרגילים שונים שהתוצאה שלהם ${N(target(it))}, ובכל אחד השתמשו גם בחזקה של חזקה (יש יותר משניים).`,
  wayN: (n) => `תרגיל ${n}`,
  show: 'הצגת התרגילים',
  more: 'אפשר גם:',
  tray: 'האריחים',
});
export const lesson = () => 'שלושה חוקים בתרגיל אחד: בחזקה של חזקה כופלים את המעריכים, בכפל מחברים אותם ובחילוק מחסרים.';
