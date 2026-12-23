/* qtype tri-4-1-d "מניחים משולש על משולש" (chapter "חפיפה"): is △ABC congruent to △DEF? Drag, turn and flip it until it covers the other one exactly,
   or say that it cannot. Then: the congruence in the right order and a pair to judge by eye, or what is different.
   No React. Screen: ./LayOver.jsx. Test: ./lay-over.test.mjs

   Everything is in screen pixels of a 288 × h stage (y down). A pose = { d, turn, flip } of the geometry kit (interact-core.js poseApply: flip across the
   vertical through its middle, turn about its middle, move); a turn is a multiple of 45, so the two buttons reach every place.
   The magnet takes hold only when two corners would lie on two corners of the other triangle: so it holds in the same way when a side fits and
   when everything fits, and also when the triangles are not congruent (they share the side AB = DE). It never says "right". */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { poseApply, centroid } from '../../../components/geo/interact-core.js';
import { W, boxOf, text } from '../../../components/slide/live-pic.js';
import { segBoxDist } from '../../../components/geo/geo-core.js';

export const H = 236, H2 = 176, STEP = 45, MAGNET = 12, EDGE = 5;
export const START = { d: [0, 0], turn: 0, flip: false, none: false, moved: false };
export const TEXT = {
  title: 'מניחים משולש על משולש', label1: '1. מניחים ובודקים', label2: '2. כותבים את החפיפה', label2b: '2. מה שונה?', label3: '3. בלי לגרור',
  text: 'המשולשים [[ABC]] ו-[[DEF]] חופפים? נסו להניח את [[ABC]] בדיוק על [[DEF]]', none: 'המשולשים לא חופפים', turn: 'סיבוב', flip: 'היפוך', left: 'סיבוב שמאלה', right: 'סיבוב ימינה',
  move: 'גררו קודם את [[ABC]] אל [[DEF]]', far: 'כאן [[ABC]] לא מכסה את [[DEF]] בדיוק. אפשר לגרור, לסובב ולהפוך', can: 'יש דרך לכסות את [[DEF]] בדיוק. נסו עוד סיבובים, וגם היפוך',
  fits: '[[ABC]] מכסה את [[DEF]] בדיוק', cannot: 'אי אפשר לכסות את [[DEF]] בדיוק', ask2: 'איזה קודקוד מונח על איזה? השלימו לפי הסדר', part: 'השלימו את שלושת הקודקודים',
  ask2b: 'מה ההבדל בין המשולשים, כאשר [[A]] מונחת על [[D]] ו-[[B]] מונחת על [[E]]?',
  yes: 'משולשים חופפים מכסים זה את זה בדיוק, גם אחרי סיבוב או היפוך', no: 'מספיק הבדל בצלע אחת או בזווית אחת, והמשולשים כבר לא חופפים',
};
/** three sides, all different enough to be seen (no triangle looks isosceles, right-angled, or like its own mirror image) */
export const SHAPES = [[5, 6, 7], [5, 7, 8], [6, 8, 9], [6, 7, 8.2], [7, 9, 10], [10, 12.5, 15]];
const RAD = Math.PI / 180, sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], len = (p) => Math.hypot(p[0], p[1]);
const others = (i) => [0, 1, 2].filter((k) => k !== i);
export const same = (p, q, eps = 1) => len(sub(p, q)) < eps;

/** the corners A, B, C from AB, AC and the angle at A */
const build = (ab, ac, deg) => [[0, 0], [ab, 0], [ac * Math.cos(deg * RAD), -ac * Math.sin(deg * RAD)]];
const angleOf = (a, b, c) => Math.acos((b * b + c * c - a * a) / (2 * b * c)) / RAD;                     // facing a
export const sidesOf = (P) => [len(sub(P[0], P[1])), len(sub(P[1], P[2])), len(sub(P[2], P[0]))];
export const anglesOf = (P) => { const [ab, bc, ca] = sidesOf(P); return [angleOf(bc, ab, ca), angleOf(ca, ab, bc), angleOf(ab, bc, ca)]; };
/** all its sides and angles can be told apart by eye, and no angle looks right */
export const plain = (P) => { const s = sidesOf(P).sort((x, y) => x - y), a = anglesOf(P); return s[0] / s[1] <= 0.92 && s[1] / s[2] <= 0.92 && a.every((x) => x >= 32 && Math.abs(x - 90) >= 6); };
export const put = (P, pose) => poseApply(P, pose);
const box = (P) => [Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[0])), Math.max(...P.map((p) => p[1]))];
const at = (P, c) => { const g = centroid(P); return P.map((p) => add(sub(p, g), c)); };
/** which way the corners run on the screen: true = with the clock */
export const clockwise = (P) => (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]) > 0;
/** how many corners of the piece lie on corners of the other triangle */
export const onCorners = (Q, T) => Q.filter((q) => T.some((t) => same(q, t))).length;
/** the whole piece stays inside the stage */
export function bound(P, pose, h = H) {
  const b = box(put(P, pose)), off = (lo, hi, size) => (lo < EDGE ? EDGE - lo : hi > size - EDGE ? size - EDGE - hi : 0);
  return { ...pose, d: add(pose.d, [off(b[0], b[2], W), off(b[1], b[3], h)]) };
}
/** let go: two corners at least within `reach` of two corners → exactly there */
export function settle(P, T, pose, reach = MAGNET) {
  const Q = put(P, pose); let best = null;
  for (const q of Q) for (const t of T) {
    const d = sub(t, q); if (len(d) > reach) continue;
    const n = onCorners(Q.map((p) => add(p, d)), T);
    if (n >= 2 && (!best || n > best.n || (n === best.n && len(d) < len(best.d)))) best = { d, n };
  }
  return best ? { ...pose, d: add(pose.d, best.d) } : pose;
}
/** the pose that puts corner i of the piece on point t after this turn */
const poseOn = (P, { turn, flip }, i, t) => ({ d: sub(t, put(P, { turn, flip, d: [0, 0] })[i]), turn, flip });

/* ── letters ── */
const edges = (P) => P.map((p, i) => [p, P[(i + 1) % 3]]);
const boxes = (a, b) => a[0] - 2 < b[2] && b[0] - 2 < a[2] && a[1] - 1 < b[3] && b[1] - 1 < a[3];
/** a letter at a corner: the nearest clear place to `dir` (a unit vector), off every line and every letter that is there already */
function letter(name, v, dir, lines, taken, h, from = 12) {
  const a0 = Math.atan2(dir[1], dir[0]);
  for (const r of [from, from + 2, from + 4, from + 7, from + 10]) for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
    const a = a0 + k * 22 * RAD, t = text(v[0] + r * Math.cos(a), v[1] + r * Math.sin(a), name, 'letter'), b = boxOf(t);
    if (b[0] < 1 || b[1] < 1 || b[2] > W - 1 || b[3] > h - 1 || taken.some((x) => boxes(b, boxOf(x)))) continue;
    if (lines.every(([p, q]) => segBoxDist(p, q, b) >= 2.6)) return t;
  }
  return null;
}
const outward = (P, i) => { const v = sub(P[i], centroid(P)), l = len(v); return [v[0] / l, v[1] / l]; };
const inward = (P, i) => { const [a, b] = others(i).map((k) => { const v = sub(P[k], P[i]), l = len(v); return [v[0] / l, v[1] / l]; }), m = add(a, b), l = len(m); return { u: [m[0] / l, m[1] / l], sin: Math.sqrt(1 - (l / 2) ** 2) }; };
/** inside its own corner: as near to it as both sides allow */
const inside = (P, i, name) => { const { u, sin } = inward(P, i), far = 12 / Math.max(0.3, sin); return text(P[i][0] + u[0] * far, P[i][1] + u[1] * far, name, 'letter'); };
/** the letters of one triangle that stands alone, outside its corners */
const around = (P, names, h, taken = [], more = []) => P.reduce((list, p, i) => [...list, letter(names[i], p, outward(P, i), [...edges(P), ...more], [...taken, ...list], h)], []);
/** the letters of the piece: inside its corners. Where it lies on the other triangle: clear of that triangle's lines and letters too */
export function pieceLetters(Q, T, fixed, h = H) {
  const inn = Q.map((_, i) => inside(Q, i, 'ABC'[i]));
  if (onCorners(Q, T) < 2) return inn;
  const lines = [...edges(Q), ...edges(T)], list = [];
  inn.forEach((t, i) => {
    const b = boxOf(t), ok = lines.every(([p, q]) => segBoxDist(p, q, b) >= 2.4) && ![...fixed, ...list].some((x) => boxes(b, boxOf(x)));
    list.push(ok ? t : letter(t.t, Q[i], inward(Q, i).u, lines, [...fixed, ...list], h) || letter(t.t, Q[i], outward(Q, i), lines, [...fixed, ...list], h) || t);
  });
  return list;
}

/* ── a card ── */
/** 'turn' and 'flip' = congruent (what is needed to cover it). The others: AB = DE, and one thing is different, always clearly:
    long / short = AC is longer / shorter than DF; wide / narrow = ∢A is greater / smaller than ∢D */
export const KINDS = ['turn', 'flip', 'turn', 'flip', 'long', 'short', 'wide', 'narrow'];
export const DIFF = { long: { ac: 1 / 1.24, da: 0 }, short: { ac: 1.24, da: 0 }, wide: { ac: 1, da: -20 }, narrow: { ac: 1, da: 20 } };
const DIFF_OPTS = [{ key: 'wide', text: '[[∢A]] גדולה מ-[[∢D]]' }, { key: 'narrow', text: '[[∢A]] קטנה מ-[[∢D]]' }, { key: 'long', text: '[[AC]] ארוכה מ-[[DF]]' }, { key: 'short', text: '[[AC]] קצרה מ-[[DF]]' }];

/** laid side on side, the two last corners are far apart, and BC does not run along EF */
export const apart = (P, T) => { const d = (p, [a, b]) => segBoxDist(a, b, [p[0], p[1], p[0], p[1]]); return len(sub(P[2], T[2])) >= 18 && Math.max(d(P[2], [T[1], T[2]]), d(T[2], [P[1], P[2]])) >= 11; };
/** two triangles from a shape: { P, T0 } (T0 = the other one, before it is turned) */
function two(r, kind, longest) {
  for (;;) {
    const [a, b, c] = shuffle(r, pick(r, SHAPES)), k = longest / Math.max(a, b, c), A = angleOf(a, b, c), P = build(c * k, b * k, A), x = DIFF[kind];
    if (!x) return { P, T0: P };
    const T0 = build(c * k, b * k * x.ac, A + x.da);
    if (plain(P) && plain(T0) && Math.max(...sidesOf(T0)) <= longest * 1.12 && apart(P, T0)) return { P, T0 };
  }
}
/** both in the stage, apart from each other, every letter with its place; null = this draw does not fit */
function stage(r, { P: P0, T0 }, turn, flip, names, h, first) {
  // both mirrored in half of the cards: A, B, C run with the clock as often as against it
  const base = { turn: ri(r, 0, 23) * 15, flip: r() < 0.5 }, P1 = put(P0, base), T1 = put(put(T0, base), { turn, flip });
  const place = (Q, x0, x1, y0, y1) => { const b = box(at(Q, [0, 0])), lx = x0 - b[0], hx = x1 - b[2], ly = y0 - b[1], hy = y1 - b[3]; return hx < lx || hy < ly ? null : at(Q, [lx + r() * (hx - lx), ly + r() * (hy - ly)]); };
  const up = r() < 0.5, side = r() < 0.5, m = 20, half = [m, W * 0.56], other = [W * 0.44, W - m], [px, tx] = side ? [half, other] : [other, half], py = up ? [m, h * 0.62] : [h * 0.38, h - m], ty = up ? [h * 0.38, h - m] : [m, h * 0.62];
  const P = place(P1, px[0], px[1], ...(h > 200 ? py : [m, h - m])), T = P && place(T1, tx[0], tx[1], ...(h > 200 ? ty : [m, h - m])); if (!T) return null;
  // apart: every corner of one is at least 22px from the other's sides
  const far = (X, Y) => X.every((x) => edges(Y).every(([p, q]) => segBoxDist(p, q, [x[0] - 1, x[1] - 1, x[0] + 1, x[1] + 1]) >= (first ? 22 : 30))) && !X.some((x) => clockIn(Y, x));
  if (!far(P, T) || !far(T, P)) return null;
  const letters = around(T, names, h, [], edges(P)); return letters.every(Boolean) ? { P, T, letters } : null;
}
const clockIn = (Y, x) => { const s = edges(Y).map(([p, q]) => (q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0])); return s.every((v) => v > 0) || s.every((v) => v < 0); };
const draw = (make) => { for (let i = 0; i < 400; i++) { const c = make(); if (c) return c; } throw new Error('no room'); };

export function makeCard(r, kind, key) {
  const fit = kind === 'turn' || kind === 'flip', names = fit ? shuffle(r, ['D', 'E', 'F']) : ['D', 'E', 'F'];
  const main = draw(() => {
    const flip = fit ? kind === 'flip' : r() < 0.5, turn = STEP * ri(r, flip ? 0 : 1, 7), s = stage(r, two(r, kind, 104), turn, flip, names, H, true); if (!s) return null;
    const lay = { ...poseOn(s.P, { turn, flip }, 0, s.T[0]) }, Q = put(s.P, lay), b = box(Q);
    // laid: A on D and B on E (and C on F when they are congruent), inside the stage, with room for the letters
    if (!same(Q[1], s.T[1], 1e-6) || b[0] < EDGE || b[1] < EDGE || b[2] > W - EDGE || b[3] > H - EDGE) return null;
    // the letters of the other triangle must stay clear when the piece lies on it
    const over = around(s.T, names, H, [], edges(Q)); if (!over.every(Boolean)) return null;
    const own = pieceLetters(Q, s.T, over), lines = [...edges(Q), ...edges(s.T)];
    if (!own.every((t, i) => lines.every(([p, q]) => segBoxDist(p, q, boxOf(t)) >= 2.4) && ![...over, ...own.slice(0, i)].some((x) => boxes(boxOf(t), boxOf(x))))) return null;
    return { ...s, letters: fit ? over : s.letters, over, lay, turn, flip };
  });
  const { P, T, lay } = main, right = names.join('');
  /** v = { d, turn, flip, none, moved } */
  const check = (v) => {
    if (v.none) return fit ? { msg: TEXT.can } : { ok: true };
    if (!v.moved) return { empty: true, note: TEXT.move };
    const Q = put(P, v), n = onCorners(Q, T);
    if (n === 3) return { ok: true };
    if (n === 2) { const i = Q.findIndex((q) => !T.some((t) => same(q, t))); return { msg: `הצלע [[${others(i).map((k) => 'ABC'[k]).join('')}]] מכסה צלע של [[DEF]], אבל [[${'ABC'[i]}]] לא על קודקוד` }; }
    return { msg: TEXT.far };
  };
  const order = {
    right, check: (v) => { if (v.length < 3) return { empty: true, note: TEXT.part }; const i = [0, 1, 2].find((k) => v[k] !== right[k]); return i === undefined ? { ok: true } : { msg: `בציור [[${'ABC'[i]}]] לא מונחת על [[${v[i]}]]` }; },
    solved: `[[△ABC ≅ △${right}]]`,
  };
  let last;
  if (fit) {
    const need = pick(r, ['turn', 'flip']), pair = draw(() => stage(r, two(r, 'turn', 92), STEP * ri(r, need === 'flip' ? 0 : 1, 7), need === 'flip', ['K', 'L', 'M'], H2, false));
    const mine = around(pair.P, 'ABC', H2, pair.letters, edges(pair.T)), way = (Q) => (clockwise(Q) ? 'עם כיוון השעון' : 'נגד כיוון השעון');
    const why = need === 'turn' ? `גם הקודקודים [[ABC]] וגם [[KLM]] מסודרים ${way(pair.P)}, ולכן מספיק לסובב` : `הקודקודים [[ABC]] מסודרים ${way(pair.P)}, אבל [[KLM]] ${way(pair.T)}. לכן צריך גם להפוך`;
    last = { P: pair.P, T: pair.T, letters: [...pair.letters, ...mine], step: { label: TEXT.label3, ask: 'גם כאן [[△ABC ≅ △KLM]] לפי הסדר. איך מניחים את [[ABC]] על [[KLM]]?', right: need, opts: [{ key: 'turn', text: 'מספיק לסובב' }, { key: 'flip', text: 'צריך גם להפוך' }], why, wrong: 'עברו באצבע לפי הסדר על הקודקודים [[ABC]] ואחר כך על [[KLM]] ובדקו: בשני המשולשים זה אותו כיוון סיבוב?' } };
  } else {
    const why = { long: '[[F]] נמצאת על [[AC]], לפני [[C]]', short: '[[C]] נמצאת על [[DF]], לפני [[F]]', wide: 'הצלע [[DF]] נמצאת בתוך [[∢A]], ולכן [[∢A]] גדולה יותר', narrow: 'הצלע [[AC]] נמצאת בתוך [[∢D]], ולכן [[∢A]] קטנה יותר' }[kind];
    const about = (k) => (k === 'long' || k === 'short'), other = about(kind) ? '[[AC]] ו-[[DF]] יוצאות מ-[[A]] באותו כיוון, ולכן הזוויות שוות' : '[[C]] ו-[[F]] באותו מרחק מ-[[A]], ולכן הצלעות שוות';
    const seen = { wide: 'הצלע [[DF]] נמצאת בתוך [[∢A]]', narrow: 'הצלע [[AC]] נמצאת בתוך [[∢D]]' }[kind] || why;      // a wrong answer hears what to look at, not the conclusion
    last = { step: { label: TEXT.label2b, ask: TEXT.ask2b, right: kind, opts: DIFF_OPTS, why, wrong: (k) => (about(k) === about(kind) ? seen : other) } };
  }
  return {
    key, kind, fit, P, T, names, letters: main.letters, over: main.over, lay, turn: main.turn, flip: main.flip, check, order, last, lesson: fit ? TEXT.yes : TEXT.no,
    answer: fit ? { ...lay, none: false, moved: true } : { ...START, none: true, moved: true },
    figLabel: 'שני משולשים: ABC שאפשר להזיז, ו-DEF שנשאר במקום',
    sig: `${kind}${P.flat().map(Math.round).join()}${right}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'lo');
/** two poses that show the same thing are one try */
export const keyOf = (P) => (v) => (v.none ? 'none' : put(P, v).map((p) => p.map((n) => Math.round(n / 4)).join()).join(' '));
