/* qtype tri-3-1-f "בונים סביב קטע נתון": the segment AB on dot paper. Step 1: a place for C so that AB is the hypotenuse of a right triangle.
   Step 2: the same segment as a leg. Step 3: where the right angle is then. Every right crossing passes (dot products). Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { WIN, SPOTS, LETTERS, N, angleAt, degText, dot, onLine, point, poly, square, vec, within } from './dots.js';

export const TEXT = {
  title: 'בונים סביב קטע נתון', label1: '1. הקטע הוא היתר', label2: '2. הקטע הוא ניצב', label3: '3. איפה הזווית הישרה?',
  lesson: 'היתר נמצא תמיד מול הזווית הישרה, והניצבים הם שתי הצלעות שיוצרות אותה',
};
export const SHAPES = [[4, 2], [2, 4], [3, 3], [4, 4], [4, -2], [2, -4], [3, -3], [4, -4]];
/** the corner of the right angle: 'A' | 'B' | 'C' (the places, not the letters), or null */
export const rightAt = (A, B, C) => (onLine(C, A, B) ? null : dot(vec(A, B), vec(A, C)) === 0 ? 'A' : dot(vec(B, A), vec(B, C)) === 0 ? 'B' : dot(vec(C, A), vec(C, B)) === 0 ? 'C' : null);
export const rights = (A, B, role) => SPOTS.filter((C) => { const v = rightAt(A, B, C); return role === 'hyp' ? v === 'C' : v === 'A' || v === 'B'; });
/** every place the segment may lie: both ends a unit inside, enough right crossings of both kinds, one of each a unit inside (the shown answer) */
export const PLACES = SHAPES.flatMap(([dx, dy]) => SPOTS.map((A) => [A, [A[0] + dx, A[1] + dy]])).filter(([A, B]) => within(A, 1) && within(B, 1)
  && [['hyp', 2], ['leg', 3]].every(([k, n]) => { const q = rights(A, B, k); return q.length >= n && q.some((C) => within(C, 1)); }));

export function message(it, role, C) {
  const [a, b, c] = it.l, v = rightAt(it.A, it.B, C), ab = N(a + b), P = { A: a, B: b, C: c };
  if (role === 'hyp') return v ? `הזווית הישרה כאן ליד ${N(P[v])}, ולכן ${ab} הוא ניצב` : `במשולש הזה אין זווית ישרה: ליד ${N(c)} יש ${N(degText(angleAt(C, it.A, it.B)))}`;
  return v ? `הזווית הישרה כאן ליד ${N(c)}, ולכן ${ab} הוא היתר` : `הזוויות בקצות ${ab} לא ישרות: ${N(`∢${a} = ${degText(angleAt(it.A, it.B, C))}`)} ו-${N(`∢${b} = ${degText(angleAt(it.B, it.A, C))}`)}`;
}
export function check(it, role, C) {
  if (onLine(C, it.A, it.B)) return { empty: true, note: `שלוש הנקודות על ישר אחד, ואין משולש. הזיזו את ${N(it.l[2])}` };
  const v = rightAt(it.A, it.B, C);
  return (role === 'hyp' ? v === 'C' : v === 'A' || v === 'B') ? { ok: true } : { msg: message(it, role, C), bad: { p: C, i: 0 } };
}
export const given = (it) => [poly('base', [it.A, it.B], false), point(it.A, it.l[0]), point(it.B, it.l[1])];
export function drawn(it, C, over) {
  if (!C) return [];
  const T = { A: it.A, B: it.B, C }, v = over && rightAt(it.A, it.B, C), rest = v && Object.keys(T).filter((k) => k !== v);
  return [...(onLine(C, it.A, it.B) ? [] : [poly('tri', [it.A, it.B, C])]), ...(v ? [square(T[v], T[rest[0]], T[rest[1]])] : []), point(C, it.l[2])];
}
const plane = (it, role) => ({ look: 'dots', win: WIN, n: 1, clearNote: 'all', given: given(it), own: ([C]) => drawn(it, C), check: ([C]) => check(it, role, C), after: ([C]) => drawn(it, C, true) });
export const step1 = (it) => ({ ...plane(it, 'hyp'), label: TEXT.label1, ask: it.ask1, answer: [it.show1], solved: `${N(it.l[0] + it.l[1])} נמצא מול הזווית הישרה, ולכן הוא היתר` });
export const step2 = (it) => ({ ...plane(it, 'leg'), label: TEXT.label2, ask: it.ask2, answer: [it.show2], solved: `${N(it.l[0] + it.l[1])} הוא אחת הצלעות של הזווית הישרה, ולכן הוא ניצב` });

function third(r, l, role) {
  const [a, b, c] = l, ab = N(a + b), hyp = role === 'hyp';
  const opts = [{ key: 'far', text: `רק ליד ${N(c)}` }, { key: 'ends', text: `ליד ${N(a)} או ליד ${N(b)}` }, { key: 'any', text: 'ליד כל אחד משלושת הקודקודים' }];
  const wrong = hyp ? { ends: `כשהזווית הישרה ליד ${N(a)} או ליד ${N(b)}, הקטע ${ab} הוא ניצב`, any: `ליד ${N(a)} או ליד ${N(b)} היא הופכת את ${ab} לניצב` }
    : { far: `כשהזווית הישרה ליד ${N(c)}, היא מול ${ab}, ולכן הוא היתר`, any: `ליד ${N(c)} היא הופכת את ${ab} ליתר` };
  return {
    label: TEXT.label3, ask: `${ab} הוא ${hyp ? 'היתר' : 'ניצב'} במשולש ישר זווית. איפה יכולה להיות הזווית הישרה?`, opts: shuffle(r, opts), right: hyp ? 'far' : 'ends', wrong: (k) => wrong[k],
    why: hyp ? `היתר הוא הצלע שמול הזווית הישרה, ומול ${ab} נמצא ${N(c)}` : `ניצב הוא צלע של הזווית הישרה, ולכן היא באחד הקצוות של ${ab}`,
  };
}
export function card(r, key, role, [A, B], l) {
  const ab = N(l[0] + l[1]), c = N(l[2]), show = (k) => pick(r, rights(A, B, k).filter((C) => within(C, 1)));
  return {
    key, role, A, B, l, sig: `${A}-${B}-${role}`, show1: show('hyp'), show2: show('leg'), three: third(r, l, role),
    ask1: `סמנו נקודה ${c} כך שהמשולש יהיה ישר זווית, והקטע ${ab} יהיה היתר`, ask2: `אותו קטע: סמנו נקודה ${c} כך שהמשולש יהיה ישר זווית, והקטע ${ab} יהיה ניצב`,
  };
}
export function makeDeck(r = Math.random) {
  return deckOf(r, bag(r, ['leg', 'hyp']), (rr, role, key) => card(rr, key, role, pick(rr, PLACES), pick(rr, LETTERS)), 'as');
}
