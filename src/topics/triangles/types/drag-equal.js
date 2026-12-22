/* qtype tri-3-4-d "גוררים עד שוויון": the base BC on dot paper. Step 1: three places for A with AB = AC (every right crossing passes; the lengths
   come only after "בדיקה"). Step 2: on what line are all such places. Pure, no React; the plane: src/components/graph/GraphStep.jsx, look 'dots'. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { WIN, SPOTS, LETTERS, N, across, dash, fits, lenText, onLine, point, poly, sq, vec, within } from './dots.js';

export const TEXT = {
  title: 'גוררים עד שוויון', label1: '1. שלושה מקומות', label2: '2. כל המקומות',
  lesson: 'כל המקומות של קודקוד הראש נמצאים על ישר אחד: הוא עובר באמצע הבסיס ומאונך לו',
};
/** how BC lies: [dx, dy] */
export const BASES = { flat: [[4, 0], [6, 0]], up: [[0, 6]], tilt: [[3, 3], [4, 4], [3, -3], [4, -4]] };
export const good = (A, B, C) => sq(A, B) === sq(A, C) && !onLine(A, B, C);
export const rights = (B, C) => SPOTS.filter((A) => good(A, B, C));
/** every place BC may lie: both ends a unit inside, at least 4 right crossings, 3 of them a unit inside (the shown answer) */
export const PLACES = Object.fromEntries(Object.entries(BASES).map(([k, ds]) => [k, ds.flatMap(([dx, dy]) => SPOTS.map((B) => [B, [B[0] + dx, B[1] + dy]]))
  .filter(([B, C]) => within(B, 1) && within(C, 1) && rights(B, C).length >= 4 && rights(B, C).filter((A) => within(A, 1)).length >= 3)]));

const OPTS = (b, c) => [
  { key: 'mid', text: `על ישר שעובר באמצע ${N(b + c)} ומאונך לו` }, { key: 'end', text: `על ישר שעובר דרך הקודקוד ${N(b)} ומאונך ל-${N(b + c)}` },
  { key: 'par', text: `על ישר שמקביל לצלע ${N(b + c)}` }, { key: 'circ', text: `על מעגל שהמרכז שלו הוא ${N(b)}` },
];
export function card(r, key, kind, B, C, l) {
  const [a, b, c] = l, ab = a + b, ac = a + c, all = rights(B, C);
  const wrong = { end: `על הישר הזה הזווית ליד ${N(b)} ישרה, ולכן ${N(ac)} היא היתר, והיא ארוכה מ-${N(ab)}`, par: `על ישר כזה יש רק נקודה אחת שבה ${N(`${ab} = ${ac}`)}`, circ: `על המעגל הזה ${N(ab)} לא משתנה, אבל ${N(ac)} משתנה` };
  return {
    key, kind, B, C, l, right: all, answer: shuffle(r, all.filter((A) => within(A, 1))).slice(0, 3), sig: `${B}-${C}`,
    head: `הצלע ${N(b + c)} היא הבסיס של משולש שווה שוקיים. איפה יכול להיות הקודקוד ${N(a)}?`,
    ask1: `סמנו שלושה מקומות שונים ל-${N(a)}, כך שבכל אחד מהם ${N(`${ab} = ${ac}`)}`,
    solved1: `בכל אחד משלושת המקומות ${N(`${ab} = ${ac}`)}`,
    two: { ask: `על איזה קו נמצאים כל המקומות של ${N(a)}?`, opts: shuffle(r, OPTS(b, c)), right: 'mid', wrong: (k) => wrong[k], why: `כל נקודה על הישר הזה רחוקה מ-${N(b)} בדיוק כמו מ-${N(c)}` },
  };
}
export function check(it, pts) {
  const [a, b, c] = it.l, { B, C } = it;
  if (pts.some((A) => onLine(A, B, C))) return { empty: true, note: `נקודה אחת נמצאת על הישר ${N(b + c)}, ושם אין משולש. הזיזו אותה` };
  const wrong = pts.map((p, i) => ({ p, i })).filter(({ p }) => !good(p, B, C)); if (!wrong.length) return { ok: true };
  const p = wrong[0].p;
  return { msg: `בנקודה המסומנת ב-✕: ${N(lenText(a + b, sq(p, B)))} אבל ${N(lenText(a + c, sq(p, C)))}`, bad: wrong[0], more: wrong.length - 1 };
}
export const given = (it) => [poly('base', [it.B, it.C], false), point(it.B, it.l[1]), point(it.C, it.l[2])];
export const legs = (it, pts) => pts.filter((A) => A && !onLine(A, it.B, it.C)).map((A) => poly('legs', [it.B, A, it.C], false));
/** while the student builds: all the triangles, or only the last one where a letter would lose its place among so many lines */
export function own(it, pts) { const all = legs(it, pts); return fits([...given(it), ...all], pts.filter(Boolean)) ? all : all.slice(-1); }
/** the line of all places, once step 2 is answered */
export function middle(it) { const d = vec(it.B, it.C), m = [(it.B[0] + it.C[0]) / 2, (it.B[1] + it.C[1]) / 2]; return dash('line', across(m, [m[0] - d[1], m[1] + d[0]])); }
export const step1 = (it, line) => ({
  label: TEXT.label1, look: 'dots', win: WIN, n: 3, clearNote: 'all', ask: it.ask1, given: given(it), own: (pts) => own(it, pts), check: (pts) => check(it, pts),
  answer: it.answer, after: (pts) => [...(line ? [middle(it)] : []), ...legs(it, pts)], solved: it.solved1,
});
export const KINDS = ['flat', 'up', 'tilt', 'tilt'];
/** the first two exercises have a flat base */
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS); let n = 0;
  return deckOf(r, () => (n++ < 2 ? 'flat' : next()), (rr, kind, key) => { const [B, C] = pick(rr, PLACES[kind]); return card(rr, key, kind, B, C, pick(rr, LETTERS)); }, 'de');
}
