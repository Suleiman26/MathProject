/* "שלושה אריחים" (qtypes pr-3-1-d), tab "תרגול נוסף" of chapter "3. פרמטרי", group "א. כפל פשוט".
   Template □ · □ · □ and six different tiles, each used once; find ALL the ways to the target.
   'plain' (60%): powers x¹ … x⁹ (x¹ is written x), exactly 3 ways. 'coef' (40%): number 1–6 times a power 1–6,
   exactly 2 ways, and at least 4 triples fit only the number and 4 only the exponent (so neither half is enough).
   Right = the product of the numbers and the sum of the exponents equal the target; the order does not matter.
   Pure logic, no React. Screen: ./ThreeTiles.jsx. Tests: node --test src/topics/powers-roots/three-tiles.test.mjs */
import { T } from './tile-template-core.js';
import { anyOrder, deckOf } from '../../components/tiles/tile-step-core.js';

export const LETTERS = ['x', 'a', 'y', 'm', 'b'];
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pw = (v, e) => (e === 1 ? v : e > 9 ? `${v}^{${e}}` : `${v}^${e}`);
/** c·v^e in M syntax, never "1x" or "x^1" */
export const mono = (v, c, e) => `${c === 1 ? '' : c}${pw(v, e)}`;
const sayOf = (v, c, e) => `${c === 1 ? '' : `${c} `}${v}${e === 1 ? '' : ` בחזקת ${e}`}`;
const tileOf = (v, c, e, w) => ({ v: `${c}|${e}`, c, e, math: mono(v, c, e), say: sayOf(v, c, e), w });

export function triples(n) {
  const out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) out.push([i, j, k]);
  return out;
}
const T6 = triples(6);

/** every plain card: six exponents of 1–9 and a target with exactly 3 triples */
let pool = null;
export function plainPool() {
  if (pool) return pool;
  pool = [];
  for (let m = 0; m < 512; m++) {
    const es = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((e) => m & (1 << (e - 1)));
    if (es.length !== 6) continue;
    const by = new Map();
    for (const t of T6) { const s = t.reduce((a, i) => a + es[i], 0); by.set(s, (by.get(s) || 0) + 1); }
    for (const [E, n] of by) if (n === 3) pool.push({ es, E });
  }
  return pool;
}

/** a tray with numbers, or null when this draw is not good enough */
export function coefTry(r) {
  const seen = new Set();
  const ts = [];
  while (ts.length < 6) { const c = ri(r, 1, 6), e = ri(r, 1, 6); if (!seen.has(`${c}|${e}`)) { seen.add(`${c}|${e}`); ts.push([c, e]); } }
  if (ts.filter((t) => t[0] === 1).length > 2) return null;
  const val = T6.map((t) => [t.reduce((a, i) => a * ts[i][0], 1), t.reduce((a, i) => a + ts[i][1], 0)]);
  const good = val.filter(([C, E]) => C > 3 && C <= 99
    && val.filter((x) => x[0] === C && x[1] === E).length === 2
    && val.filter((x) => x[0] === C && x[1] !== E).length >= 4
    && val.filter((x) => x[0] !== C && x[1] === E).length >= 4);
  if (!good.length) return null;
  const [C, E] = good[Math.floor(r() * good.length)];
  return { ts, C, E };
}

export const NAMES = ['הגורם הראשון', 'הגורם השני', 'הגורם השלישי'];
const TOKENS = [T.slot(0, false, NAMES[0]), T.tx('·'), T.slot(1, false, NAMES[1]), T.tx('·'), T.slot(2, false, NAMES[2])];

export function make(r = Math.random, kind = 'plain') {
  const v = LETTERS[Math.floor(r() * LETTERS.length)];
  if (kind === 'plain') {
    const p = plainPool();
    const { es, E } = p[Math.floor(r() * p.length)];
    return { sig: `${es}|${E}`, kind, v, C: 1, E, need: 3, slots: 3, tokens: TOKENS, tiles: es.map((e) => tileOf(v, 1, e, 1)) };
  }
  for (;;) {
    const c = coefTry(r);
    if (!c) continue;
    const ts = c.ts.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    return { sig: `${ts.join(' ')}|${c.C}|${c.E}`, kind, v, C: c.C, E: c.E, need: 2, slots: 3, tokens: TOKENS, tiles: ts.map(([a, e]) => tileOf(v, a, e, 2)) };
  }
}
export const makeDeck = (r = Math.random) => deckOf(['plain', 'plain', 'plain', 'coef', 'coef'], make, r);

const prodC = (ts) => ts.reduce((a, t) => a * t.c, 1);
const sumE = (ts) => ts.reduce((a, t) => a + t.e, 0);
export const target = (it) => mono(it.v, it.C, it.E);
const N = (s) => `[[${s}]]`;

export const rules = {
  right: (ts, it) => prodC(ts) === it.C && sumE(ts) === it.E,
  same: anyOrder,
  dup: 'את הדרך הזאת כבר מצאתם. הסדר לא משנה.',
  hit: (ts, it) => (it.kind === 'plain'
    ? `נכון: ${N(`${ts.map((t) => t.e).join(' + ')} = ${it.E}`)}`
    : `נכון: ${N(`${ts.map((t) => t.c).join(' · ')} = ${it.C}`)} וגם ${N(`${ts.map((t) => t.e).join(' + ')} = ${it.E}`)}`),
  miss: (ts, it) => {
    const C = prodC(ts), E = sumE(ts);
    const base = `המכפלה היא ${N(mono(it.v, C, E))}, ולא ${N(target(it))}`;
    if (C === it.C && ts.reduce((a, t) => a * t.e, 1) === it.E) return `${base}, כי בכפל חזקות מחברים מעריכים.`;
    if (E === it.E && it.kind === 'coef' && ts.reduce((a, t) => a + t.c, 0) === it.C) return `${base}, כי את המקדמים כופלים ולא מחברים.`;
    return base;
  },
  way: (ts) => ts.map((t) => t.math).join('·'),
};

export const TEXT = { title: 'שלושה אריחים' };
export const stepText = (it) => ({
  label: 'בונים את המכפלה',
  ask: it.need === 3
    ? `יש שלוש דרכים לקבל ${N(target(it))} משלושה אריחים שונים. מצאו את כולן.`
    : `יש שתי דרכים לקבל ${N(target(it))} משלושה אריחים שונים. מצאו את שתיהן.`,
  wayN: (n) => `דרך ${n}`,
  show: 'הצגת הדרכים',
  more: 'אפשר גם:',
  tray: 'האריחים',
});
export const lesson = (it) => (it.kind === 'plain'
  ? `כשכופלים חזקות עם אותו בסיס מחברים את המעריכים. לכן חיפשנו שלושה מעריכים שסכומם ${N(it.E)}`
  : `את המקדמים כופלים, ואת המעריכים מחברים. לכן חיפשנו מקדמים שמכפלתם ${N(it.C)} ומעריכים שסכומם ${N(it.E)}`);
