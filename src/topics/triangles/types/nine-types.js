/* qtype tri-2-1-d "טבלת תשעת הצירופים": a 3 × 3 table, rows by angles and columns by sides, and nine small marked triangles: one for each of the seven
   kinds that exist, and two more of kinds that are there already (they stay outside). Three rounds, a row each: a triangle in every place, or "לא קיים".
   Then why the empty place is empty. Marks: equal sides and right angles only. A triangle is right-angled, or its biggest angle is ≥ 105° or ≤ 78°;
   unmarked sides differ by 8% or more. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';

export const ROWS = [{ id: 'sharp', name: 'חד זווית' }, { id: 'right', name: 'ישר זווית' }, { id: 'wide', name: 'קהה זווית' }];
export const COLS = [{ id: 'eq', name: 'שווה צלעות' }, { id: 'iso', name: 'שווה שוקיים' }, { id: 'diff', name: 'שונה צלעות' }];
export const KINDS = ['sharp-eq', 'sharp-iso', 'sharp-diff', 'right-iso', 'right-diff', 'wide-iso', 'wide-diff'];
export const NONE = 'none';
const nameOf = (list, id) => list.find((x) => x.id === id).name;

export const TEXT = {
  title: 'טבלת תשעת הצירופים', given: 'לכל משולש מתאים מקום אחד: השם המדויק ביותר לפי הזוויות ולפי הצלעות',
  tray: 'המשולשים', left: 'למשולשים שנשארו אין מקום פנוי', no: 'לא קיים',
  hint: 'לחצו על משולש ואחר כך על משבצת. אם אין משולש כזה, לחצו על המשבצת הריקה',
  inHand: 'עכשיו לחצו על המשבצת שלו בשורה המסומנת',
  empty: 'קודם מלאו את המשבצות בשורה המסומנת', missing1: 'נשארה בשורה משבצת אחת ריקה', missing: 'נשארו בשורה משבצות ריקות',
  own: 'במשולש שבעמודה "שווה שוקיים" כל שלוש הצלעות שוות, ויש לו עמודה משלו',
  lesson: 'במשולש שווה צלעות כל זווית היא [[60°]], ולכן אין בו זווית ישרה או קהה',
};

/** the two angles at the base; the third completes 180° */
export const SHAPES = {
  'sharp-eq': [[60, 60]],
  'sharp-iso': [[68, 68], [70, 70], [72, 72], [66, 66], [52, 52], [53, 53]],
  'sharp-diff': [[46, 60], [47, 58], [48, 58], [44, 60], [47, 60]],
  'right-iso': [[45, 45]],
  'right-diff': [[90, 32], [90, 35], [90, 38], [90, 30]],
  'wide-iso': [[36, 36], [35, 35], [34, 34], [33, 33], [37, 37]],
  'wide-diff': [[108, 44], [110, 42], [112, 41], [115, 39], [118, 37], [106, 47]],
};
const RAD = Math.PI / 180;
/** a small drawing: laid out on 96 × 81, shown at 64 × 54 */
export const BOX = { W: 96, H: 81, pad: 8 }, SHOW = 2 / 3;
export function triFig(kind, [B, C], turn) {
  const A = 180 - B - C, c = Math.sin(C * RAD) / Math.sin(A * RAD), t = turn * RAD, spin = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  const points = { _b: spin([0, 0]), _c: spin([1, 0]), _a: spin([c * Math.cos(B * RAD), c * Math.sin(B * RAD)]) };
  const S = [['_a', '_b'], ['_a', '_c'], ['_b', '_c']], eq = kind.endsWith('eq') ? S : kind.endsWith('iso') ? S.slice(0, 2) : [];
  const v = B === 90 ? '_b' : '_a', [p, q] = ['_a', '_b', '_c'].filter((x) => x !== v);
  return { points, hide: ['_a', '_b', '_c'], polys: [{ id: 't', pts: ['_a', '_b', '_c'] }], sides: eq.map(([a, b]) => ({ a, b, ticks: 1 })), angles: kind.startsWith('right') ? [{ v, a: p, b: q, right: true }] : [] };
}
const drawn = new Map();
/** { L: the layout, short: the shortest side in px as shown }; laid out once */
export function small(kind, shape, turn) {
  const key = `${kind}${shape}${turn}`;
  if (!drawn.has(key)) { const fig = triFig(kind, shape, turn), L = layout(fig, BOX); drawn.set(key, { key, fig, L, short: Math.min(...L.lines.map((g) => Math.hypot(g.a[0] - g.b[0], g.a[1] - g.b[1]))) * SHOW }); }
  return drawn.get(key);
}
/** a random drawing of a kind, large enough: every side ≥ 28px as shown, and not a look-alike of the ones in `not` (the same shape in nearly the same turn) */
function draw(r, kind, not = []) {
  for (let k = 0; ; k++) {
    const shape = pick(r, SHAPES[kind]), turn = 15 * Math.floor(r() * 24), s = small(kind, shape, turn);
    if ((s.short < 28 && k < 200) || not.some((n) => n.kind === kind && n.key === s.key)) continue;
    if (kind === 'sharp-eq' && not.some((n) => n.kind === kind && (turn - n.turn) % 120 === 0)) continue;
    return { kind, shape, turn, key: s.key };
  }
}
const say = (kind) => { const [a, s] = kind.split('-'); return `${nameOf(ROWS, a)}, ${nameOf(COLS, s)}`; };
/** what a triangle's marks say, for a screen reader (the marks, not the name of its kind) */
const SEEN = { 'sharp-eq': 'שלוש צלעות מסומנות כשוות', 'sharp-iso': 'שתי צלעות מסומנות כשוות, כל הזוויות חדות', 'sharp-diff': 'בלי סימון, כל הזוויות חדות', 'right-iso': 'שתי צלעות מסומנות כשוות וזווית ישרה', 'right-diff': 'זווית ישרה, בלי צלעות מסומנות', 'wide-iso': 'שתי צלעות מסומנות כשוות וזווית קהה', 'wide-diff': 'זווית קהה, בלי צלעות מסומנות' };

/** why a triangle of `kind` does not belong in row a, column s: the first thing that is wrong (always true for that triangle) */
export function whyNot(kind, a, s) {
  const [ta, ts] = kind.split('-');
  if (ta !== a) return ta === 'right' ? 'במשולש המסומן יש זווית ישרה' : a === 'right' ? 'במשולש המסומן אין זווית ישרה' : ta === 'wide' ? 'הזווית הגדולה במשולש המסומן גדולה מ-[[90°]]' : 'כל הזוויות במשולש המסומן קטנות מ-[[90°]]';
  return s === 'eq' ? 'לא כל הצלעות במשולש המסומן שוות' : s === 'iso' ? 'במשולש המסומן אין צלעות שמסומנות כשוות' : 'במשולש המסומן יש צלעות שמסומנות כשוות';
}
/** one row. cells = { eq, iso, diff }: a triangle's id, NONE or null */
export function checkRow(tris, a, cells) {
  const at = COLS.map((c) => cells[c.id] ?? null), left = at.filter((x) => x === null).length;
  if (left) return { empty: true, note: left === 3 ? TEXT.empty : left === 1 ? TEXT.missing1 : TEXT.missing };
  const kind = (x) => tris.find((t) => t.id === x).kind, exists = (s) => KINDS.includes(`${a}-${s}`);
  // an equilateral triangle under "שווה שוקיים" is not a mistake of the names: it only has a more exact place
  if (at[1] !== NONE && kind(at[1]) === `${a}-eq`) return { empty: true, note: TEXT.own };
  const i = COLS.findIndex((c, k) => (at[k] === NONE ? exists(c.id) : kind(at[k]) !== `${a}-${c.id}`));
  if (i < 0) return { ok: true };
  const s = COLS[i].id;
  return { ok: false, col: s, msg: at[i] === NONE ? `יש משולש ${nameOf(ROWS, a)} שהוא גם ${nameOf(COLS, s)}` : whyNot(kind(at[i]), a, s) };
}
/** the card's kind: which kind has a second triangle · which empty place is asked about */
export const DECK = KINDS.flatMap((k) => ['right', 'wide'].map((w) => `${k}/${w}`));
export function makeCard(r, kind, key) {
  const [x1, asked] = kind.split('/'), x2 = pick(r, KINDS.filter((k) => k !== x1)), out = [];
  for (const k of [...KINDS, x1, x2]) out.push(draw(r, k, out));
  const tris = shuffle(r, out).map((t, i) => ({ ...t, id: `t${i + 1}`, say: `משולש ${i + 1}: ${SEEN[t.kind]}` }));
  const name = nameOf(ROWS, asked);
  const opts = shuffle(r, [
    { key: 'sixty', text: 'כל זווית במשולש שווה צלעות היא [[60°]]' },
    { key: 'noEq', text: `במשולש ${name} אין שתי צלעות שוות` },
    { key: 'sum', text: 'סכום הזוויות בו היה קטן מ-[[180°]]' },
  ]);
  return {
    key, kind, tris, asked, extra: [x1, x2], sig: tris.map((t) => t.key).join('|'),
    rounds: ROWS.map((row, i) => {
      const answer = Object.fromEntries(COLS.map((c) => { const t = tris.find((x) => x.kind === `${row.id}-${c.id}`); return [c.id, t ? t.id : NONE]; }));
      return { row: row.id, label: `${i + 1}. השורה: ${row.name}`, answer, solved: `${row.name}: ${Object.values(answer).filter((x) => x !== NONE).length === 3 ? 'שלושה סוגים' : 'שני סוגים'}` };
    }),
    last: {
      kind: 'choice', label: '4. למה המשבצת ריקה?', ask: `למה אין משולש ${name} שהוא גם שווה צלעות?`, opts, right: 'sixty', wide: true,
      why: `לכן אין במשולש שווה צלעות זווית ${asked === 'right' ? 'ישרה' : 'קהה'}`,
      wrong: (k) => (k === 'noEq' ? `בטבלה יש משולש ${name} עם שתי צלעות שוות` : 'סכום הזוויות בכל משולש הוא [[180°]]'),
    },
  };
}
export const nameOfCell = (a, s) => say(`${a}-${s}`);
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, DECK), makeCard, 'nt');
