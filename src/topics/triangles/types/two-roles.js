/* qtype tri-3-1-d "קטע אחד, שני תפקידים": a right triangle and the height to its hypotenuse make three right triangles. Rounds 1 and 2: tap
   the hypotenuse of the coloured one (two of the three). Step 3: one segment, its role in two of the triangles. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { byName, heightFor, seg, segId, target, turned } from './b3-kit.js';

export const TEXT = {
  title: 'קטע אחד, שני תפקידים', note: 'הגובה ליתר מחלק את המשולש לשני משולשים ישרי זווית',
  labels: ['1. היתר של משולש אחד', '2. היתר של משולש אחר', '3. קטע אחד בשני משולשים'],
  hint: 'לחצו על קטע בציור, ואחר כך על "בדיקה"', empty: 'קודם לחצו על קטע בציור',
  lesson: 'יתר וניצב הם תפקידים בתוך משולש מסוים: היתר נמצא מול הזווית הישרה שלו, והניצבים יוצאים ממנה',
};
/** [the corner with the right angle, the two others, the foot of the height] */
export const LETTERS = ['ABCD', 'KLMN', 'DEFG', 'PQRS'];
/** the angle at p: never one that makes two sides look equal, and both parts of the hypotenuse stay long enough for a finger */
export const ANGLES = [32, 33, 34, 35, 36, 37, 38, 39, 51, 52, 53, 54, 55, 56, 57, 58];
/** the hypotenuse below / above / beside, a leg flat or upright, and slanted */
const TURNS = [0, 180, 90, 270, 20, 200, 'p', 'p2', 'q', 'q2'];
const DEG = Math.PI / 180;
const turnOf = (t, b) => (typeof t === 'number' ? t : (t[0] === 'p' ? -b : 90 - b) + (t[1] ? 180 : 0));
const abc = (list) => [...list].sort().join('');

/** the three right triangles: x = its right angle, hyp = its hypotenuse */
export function threeOf([r, p, q, f]) {
  return { one: { name: abc([r, p, f]), pts: [r, p, f], x: f, hyp: r + p }, two: { name: abc([r, q, f]), pts: [r, q, f], x: f, hyp: r + q }, all: { name: abc([r, p, q]), pts: [r, p, q], x: r, hyp: p + q } };
}
export const linesOf = ([r, p, q, f], id) => (id === 'all' ? [r + p, r + q, r + f, p + q] : [r + p, r + q, r + f, p + f, q + f]);
/** id = the coloured triangle: in the big one its hypotenuse is one part, in the small ones each half is */
export function figOf(l, b, turn, id, tag) {
  const [r, p, q, f] = l, c = Math.cos(b * DEG), s = Math.sin(b * DEG), T = threeOf(l);
  return {
    points: turned({ [p]: [0, 0], [q]: [1, 0], [r]: [c * c, c * s], [f]: [c * c, 0] }, turn),
    regions: ['all', 'one', 'two'].map((k) => ({ id: k, pts: T[k].pts })),
    segs: linesOf(l, id).map((ab) => seg(ab, ab === r + f ? 'helper' : 'main', tag)),
    angles: [{ v: r, a: p, b: q, right: true }, { v: f, a: r, b: p, right: true }, { v: f, a: r, b: q, right: true }],
  };
}
const TAGS = ['s', 'u'], WAYS = new Map();
/** the turns in which this triangle is drawn large and every part is ≥ 50 px, for these letters */
export function waysOf(l, b) {
  const key = l.join('') + b;
  if (!WAYS.has(key)) WAYS.set(key, TURNS.map((t) => { const turn = turnOf(t, b); return { turn, h: heightFor([figOf(l, b, turn, 'one', 's')], { parts: linesOf(l, 'one'), hs: [168, 200, 240] }) }; }).filter((w) => w.h));
  return WAYS.get(key);
}
export const role = (T, ab) => (abc(T.hyp) === abc(ab) ? 'h' : 'l');
const NAME = { h: 'יתר', l: 'ניצב' };
/** what the tapped segment is, for the triangle T in colour */
export function tapMsg(T, ab, height) {
  if (T.pts.includes(ab[0]) && T.pts.includes(ab[1])) return `[[${ab}]] יוצא מהזווית הישרה של [[${T.name}]], ולכן הוא ניצב בו`;
  return ab === height ? `[[${ab}]] הוא הגובה, ולא צלע של המשולש [[${T.name}]]` : `[[${ab}]] הוא לא צלע של המשולש [[${T.name}]]`;
}
/** kind: 'first-second-asked': the two coloured triangles, and the segment of step 3 (p / q = a leg of the big one, f = the height) */
export const KINDS = [['one', 'two'], ['two', 'one'], ['one', 'all'], ['all', 'one'], ['two', 'all'], ['all', 'two']].flatMap(([a, b]) => ['p', 'q', 'f'].map((x) => `${a}-${b}-${x}`));
export function makeCard(r, kind, key) {
  const [k1, k2, ask] = kind.split('-'), set = pick(r, LETTERS).split(''), l = [...shuffle(r, set.slice(0, 3)), set[3]], b = pick(r, ANGLES), { turn, h } = pick(r, waysOf(l, b)), T = threeOf(l);
  const [x, p, q, f] = l, height = abc([x, f]), asked = abc([x, { p, q, f }[ask]]);
  const pair = shuffle(r, ask === 'p' ? ['one', 'all'] : ask === 'q' ? ['two', 'all'] : ['one', 'two']), roles = pair.map((k) => role(T[k], asked)).join('');
  const two = (rr) => pair.map((k, i) => `${NAME[rr[i]]} ב-[[${T[k].name}]]`).join(', ');
  const where = (k) => (role(T[k], asked) === 'h' ? `ב-[[${T[k].name}]] הוא מול הזווית הישרה` : `ב-[[${T[k].name}]] הוא יוצא מהזווית הישרה`);
  const why = ask === 'f' ? `[[${asked}]] יוצא מהזווית הישרה בשני המשולשים` : `${where(pair[0])}, ${where(pair[1])}`;
  return {
    key, kind, l, b, turn, h, asked, pair, roles, T,
    rounds: [k1, k2].map((k, i) => ({
      label: TEXT.labels[i], ask: `לחצו על היתר של המשולש הצבוע, [[${T[k].name}]]`, tri: k, fig: figOf(l, b, turn, k, TAGS[i]), states: { [k]: 'focus' },
      targets: byName(linesOf(l, k).map((ab) => target(ab, TAGS[i]))), right: segId(T[k].hyp, TAGS[i]),
      msg: ([id]) => tapMsg(T[k], id.slice(2), height), solved: `[[${abc(T[k].hyp)}]] נמצא מול הזווית הישרה של [[${T[k].name}]]`,
    })),
    /** the drawing of step 3: nothing coloured, the asked segment has the halo */
    last: { fig: figOf(l, b, turn, 'one', 'v'), states: { [segId(asked, 'v')]: 'focus' } },
    choice: { label: TEXT.labels[2], ask: `מה התפקיד של [[${asked}]] בכל אחד מהמשולשים?`, opts: shuffle(r, ['hl', 'lh', 'll', 'hh']).map((k) => ({ key: k, text: two(k) })), right: roles, why, wrong: why },
    figLabel: `משולש ${T.all.name} עם זווית ישרה ליד ${x}, והגובה ${height} ליתר`,
    sig: `${kind}${b}${l.join('')}${turn}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'tr');
