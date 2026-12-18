/* "מה היה בסוגריים?" (qtypes pr-3-3-f), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ג. חזקה עם מקדם".
   A result C·vᴱ (like 64x⁶) and the empty template (c·v^i)^o; the tiles build it. ALL the ways must be found:
   (cv^i)^o = c^o·v^(i·o), so a way is an outer exponent o ≥ 2 with o | E and C = c^o (c > 1); i = E / o ≥ 1.
   Every target has 2 or 3 ways. The tile "1" is always in the tray: (2x¹)⁶ is accepted and written (2x)⁶.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/bracket-ways.test.mjs
   Text convention: math inside Hebrew is [[…]] (M syntax). No full stop right after math. */
import { T } from './tile-template-core.js';

export const LETTERS = ['x', 'a', 'y', 'm', 'b'];
/** the targets [C, E]: 2–3 ways each, E ≤ 12, C ≤ 729 (enumerated in the test) */
export const POOL = [
  [16, 4], [16, 8], [16, 12], [64, 6], [64, 12], [81, 4], [81, 8], [81, 12], [256, 4], [256, 8], [256, 12],
  [512, 9], [625, 4], [625, 8], [625, 12], [729, 6], [729, 12],
];

/** the whole number c > 1 with c^o = C, or 0 */
export function rootOf(C, o) {
  const r = Math.round(C ** (1 / o));
  for (const c of [r - 1, r, r + 1]) if (c > 1 && c ** o === C) return c;
  return 0;
}
/** the ways to write C·v^E as (c·v^i)^o, by growing o: [{ c, i, o }] */
export function waysOf(C, E) {
  const out = [];
  for (let o = 2; o <= E; o++) { if (E % o) continue; const c = rootOf(C, o); if (c) out.push({ c, i: E / o, o }); }
  return out;
}

const pw = (v, e) => (e === 1 ? v : String(e).length > 1 || e < 0 ? `${v}^{${e}}` : `${v}^${e}`);
const big = (c, o) => (c ** o <= 99999 ? String(c ** o) : `${c}^${o}`);
/** (c·v^i)^o in M syntax; inner exponent 1 is written v */
export const expr = (v, c, i, o) => `(${c}${pw(v, i)})^${String(o).length > 1 ? `{${o}}` : o}`;
export const mono = (v, C, E) => `${C}${pw(v, E)}`;

/** the tray: what the ways need (a value twice when one way uses it twice) + tile 1 + 2 distractors, sorted */
export function trayOf(C, E, ways, rand) {
  const need = new Map();
  for (const w of ways) {
    const cnt = new Map();
    for (const x of [w.c, w.i, w.o]) cnt.set(x, (cnt.get(x) || 0) + 1);
    for (const [x, k] of cnt) need.set(x, Math.max(need.get(x) || 0, k));
  }
  if (!need.has(1)) need.set(1, 1);
  const bad = (x) => !Number.isInteger(x) || x < 2 || x > 32 || x === C || need.has(x);
  const slips = [];
  for (const w of ways) { slips.push(C / w.o, E - w.o); }
  const extra = [];
  for (const x of slips) if (!bad(x) && !extra.includes(x)) extra.push(x);
  shuffle(extra, rand);
  const pick = extra.slice(0, 2);
  const fill = [3, 4, 5, 6, 7, 8, 9].filter((x) => !bad(x) && !pick.includes(x));
  shuffle(fill, rand);
  while (pick.length < 2) pick.push(fill.shift());
  const tiles = [];
  for (const [x, k] of need) for (let j = 0; j < k; j++) tiles.push(x);
  return [...tiles, ...pick].sort((a, b) => a - b);
}

function shuffle(a, rand) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** the template ( [c] v^[i] )^[o] */
export const tokens = (v) => [T.tx('('), T.slot(0, false, 'המקדם'), T.v(v), T.slot(1, true, 'המעריך של האות'), T.tx(')'), T.slot(2, true, 'המעריך שבחוץ')];

/** a card: { v, C, E, ways, tiles, target (M), toks } */
export function makeCard(rand = Math.random, at = Math.floor(rand() * POOL.length)) {
  const [C, E] = POOL[at % POOL.length];
  const v = LETTERS[Math.floor(rand() * LETTERS.length) % LETTERS.length];
  const ways = waysOf(C, E);
  return { v, C, E, ways, tiles: trayOf(C, E, ways, rand), target: mono(v, C, E), toks: tokens(v) };
}

/** cards without a target twice until all the pool was used (and never the same one twice in a row) */
export function makeDeck(rand = Math.random) {
  let bag = [];
  let last = -1;
  return () => {
    if (!bag.length) { bag = shuffle(POOL.map((_, k) => k), rand); if (bag[bag.length - 1] === last) bag.unshift(bag.pop()); }
    last = bag.pop();
    return makeCard(rand, last);
  };
}

/** true when the filling [c, i, o] equals the target by value */
export const equals = (card, [c, i, o]) => c ** o === card.C && i * o === card.E;

/** a check. found = the o's found so far.
    → { kind: 'new' | 'dup' | 'wrong', way?, msg } */
export function judge(card, vals, found) {
  const [c, i, o] = vals;
  const { v, C, E } = card;
  const e = expr(v, c, i, o);
  if (equals(card, vals)) {
    const way = card.ways.find((w) => w.o === o);
    if (found.includes(o)) return { kind: 'dup', way, msg: `כבר מצאתם את [[${e}]], חפשו דרך אחרת` };
    const left = card.ways.length - found.length - 1;
    const tail = left === 0 ? '' : left === 1 ? ', נשארה עוד דרך אחת' : `, נשארו עוד ${left} דרכים`;
    return { kind: 'new', way, msg: `נכון: [[${e} = ${card.target}]]${tail}` };
  }
  const P = i * o;
  const okC = c ** o === C, okE = P === E;
  let why;
  if (!okC && okE) why = c * o === C ? 'את המקדם מעלים בחזקה, לא כופלים' : `המקדם יוצא [[${big(c, o)}]] ולא [[${C}]]`;
  else if (okC && !okE) why = i + o === E ? 'בחזקה של חזקה כופלים את המעריכים, לא מחברים' : `המעריך יוצא [[${P}]] ולא [[${E}]]`;
  else why = c * o === C && i + o === E ? 'מעלים בחזקה את המקדם וכופלים את המעריכים' : 'גם המקדם וגם המעריך לא מתאימים';
  return { kind: 'wrong', msg: `לא: [[${e} = ${big(c, o)}${pw(v, P)}]], ${why}` };
}

/** the closing lines [text, equation]: the outer exponent goes to the coefficient AND to the letter's exponent */
export function lesson(card) {
  const w = card.ways[card.ways.length > 2 ? 1 : 0];
  const { v } = card;
  return [`המעריך שבחוץ חל גם על המקדם וגם על החזקה של [[${v}]]:`, `[[${expr(v, w.c, w.i, w.o)} = ${w.c}^${w.o}${v}^{${w.i}·${w.o}} = ${card.target}]]`];
}

export const TEXT = {
  title: 'מה היה בסוגריים?',
  intro: 'גררו אריחי מספרים לתבנית, או לחצו על אריח ואז על מקום ריק. מצאו את כל הדרכים לקבל את הביטוי.',
  label: 'מצאו את כל הדרכים',
  ways: (n) => (n === 2 ? 'יש כאן שתי דרכים' : `יש כאן ${n} דרכים`),
  wayN: (k) => `דרך ${k}`,
  fill: 'גררו אריח לכל אחד משלושת המקומות',
  one: 'חסר המעריך של האות. אם אין מעריך, שימו 1',
  check: 'בדיקה',
  show: 'הצגת הדרכים',
  win: (n) => (n === 2 ? 'כל הכבוד! מצאתם את שתי הדרכים' : `כל הכבוד! מצאתם את כל ${n} הדרכים`),
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  tray: 'אריחי המספרים',
};
