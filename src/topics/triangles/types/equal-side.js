/* qtype tri-3-5-e "לחצו על הצלע השווה": equal angles → equal sides, in any turn. Step 1: the two equal angles carry arcs; tap the side that
   equals the one in focus, or the button "no other side". Step 2: another triangle, two angles in numbers, so the third comes first.
   Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, side } from './right.js';
import { BASES } from './iso.js';
import { byName, cornersOf, heightFor, plain, seg, segId, target, turned } from './b3-kit.js';

export const TEXT = {
  title: 'לחצו על הצלע השווה', labels: ['1. לפי סימונים', '2. לפי מספרים'], none: 'אף צלע אחרת',
  hint: 'לחצו על צלע בציור או על הכפתור, ואחר כך על "בדיקה"', empty: 'קודם לחצו על צלע בציור או על הכפתור',
  lesson: 'במשולש, הצלעות שמול זוויות שוות הן צלעות שוות',
};
/** scalene triangles for step 2 (angles in degrees): no two sides look equal, no angle looks right */
export const SCALENE = [];
for (let a = 32; a <= 58; a++) for (let b = a + 6; b <= 110; b++) { const c = 180 - a - b; if (c > b && plain([a, b, c])) SCALENE.push([a, b, c]); }
const TURNS = Array.from({ length: 24 }, (_, i) => i * 15);

/** names = three letters, angs = { letter: degrees } · arcs: the letters with an equal arc · show: the letters whose angle is printed */
export function figOf(names, angs, turn, { arcs = [], show = [] } = {}) {
  const [a, b, c] = names, P = cornersOf(angs[a], angs[b]), other = (v) => names.filter((n) => n !== v);
  const angle = (v, more) => ({ v, a: other(v)[0], b: other(v)[1], ...more });
  return {
    points: turned({ [a]: P[0], [b]: P[1], [c]: P[2] }, turn),
    polys: [{ id: 't', pts: names }],
    angles: [...arcs.map((v) => angle(v, { arcs: 1 })), ...show.map((v) => angle(v, { value: `${angs[v]}°` }))],
  };
}
const across = (names, v) => side(...names.filter((n) => n !== v));
const facing = (names, ab) => names.find((n) => !ab.includes(n));
/** one tap step. iso: [top, u, v] with equal angles at u and v; else three different angles. focus = the side it starts from */
function part(r, { names, angs, top, focus, arcs, show }) {
  let turn, fig, h = null;
  for (let t = 0; t < 40 && !h; t++) { turn = pick(r, TURNS); fig = figOf(names, angs, turn, { arcs, show }); h = heightFor([fig], { parts: ['01', '02', '12'].map(([i, j]) => names[i] + names[j]), min: 60 }); }
  const equal = top ? names.filter((n) => n !== top).map((v) => across(names, v)) : [], right = equal.includes(focus) ? equal.find((s) => s !== focus) : null;
  return { names, angs, top, focus, right, fig, h, turn, arcs, show, answer: [right ? segId(right) : 'none'], targets: byName(['01', '02', '12'].map(([i, j]) => target(names[i] + names[j]))), states: { [segId(focus)]: 'focus' } };
}
const own = (p) => `[[${p.focus}]] היא הצלע המודגשת עצמה. מחפשים צלע אחרת ששווה לה`;
/** "בדיקה": the side in focus itself is a note, not a try */
const checkOf = (p, say) => ([id]) => {
  if (id === segId(p.focus)) return { empty: true, note: own(p) };
  return id === p.answer[0] ? { ok: true } : { ok: false, msg: say(id === 'none' ? null : id.slice(2)) };
};
/** step 1, from the arcs */
export function sayArcs(p, s) {
  if (!s) return `[[${p.focus}]] נמצאת מול זווית מסומנת, ויש עוד זווית ששווה לה`;
  if (p.right) return `[[${s}]] נמצאת מול [[∢${facing(p.names, s)}]], והזווית הזאת לא מסומנת`;
  return `[[${s}]] נמצאת מול זווית מסומנת, ו-[[${p.focus}]] מול זווית שלא מסומנת`;
}
/** step 2, from the numbers: never a number that is not printed */
export function sayNumbers(p, s) {
  if (!s) return `חשבו את הזווית השלישית: אחת הזוויות שווה לזווית שמול [[${p.focus}]]`;
  return `[[${s}]] נמצאת מול [[∢${facing(p.names, s)}]], ו-[[${p.focus}]] מול [[∢${facing(p.names, p.focus)}]], והזוויות האלה שונות`;
}
/** kind = step 1 + step 2: a / b = a leg, z = the base (no other side); n = a scalene triangle (no other side) */
const ONE = ['a', 'b', 'a', 'b', 'a', 'b', 'z', 'z'], TWO = ['a', 'b', 'a', 'b', 'a', 'b', 'z', 'n'];
export const KINDS = ONE.flatMap((x) => TWO.map((y) => x + y));
/** legs shorter than the base / longer than it: half of the cards each, so "the shorter side" is no rule */
const HALVES = [BASES.filter((b) => b < 60), BASES.filter((b) => b > 60)];
const isoOf = (r, names, k) => {
  const b = pick(r, pick(r, HALVES)), top = pick(r, names), [u, v] = names.filter((n) => n !== top);
  return { names, top, angs: { [top]: 180 - 2 * b, [u]: b, [v]: b }, focus: k === 'z' ? side(u, v) : side(top, k === 'a' ? u : v), eq: [u, v] };
};
export function makeCard(r, kind, key) {
  const [la, lb] = shuffle(r, SETS).map((s) => shuffle(r, s.split('')));
  const i1 = isoOf(r, la, kind[0]), one = part(r, { ...i1, arcs: i1.eq }), eq1 = i1.eq.map((v) => `∢${v}`).sort();
  let two;
  if (kind[1] === 'n') { const t = shuffle(r, pick(r, SCALENE)), angs = Object.fromEntries(lb.map((n, i) => [n, t[i]])), top = pick(r, lb); two = part(r, { names: lb, angs, focus: across(lb, top), show: shuffle(r, lb).slice(0, 2) }); }
  else { const i2 = isoOf(r, lb, kind[1]); two = part(r, { ...i2, show: shuffle(r, [i2.top, pick(r, i2.eq)]) }); }
  const third = two.names.find((n) => !two.show.includes(n)), a3 = `הזווית השלישית היא [[${two.angs[third]}°]]`;
  const ask = (p) => `איזו צלע שווה ל-[[${p.focus}]], הצלע המודגשת?`;
  const lab = (p) => `משולש ${[...p.names].sort().join('')}, הצלע ${p.focus} מודגשת`;
  return {
    key, kind, one, two,
    steps: [
      { label: TEXT.labels[0], ask: ask(one), check: checkOf(one, (s) => sayArcs(one, s)), solved: one.right ? `[[${eq1.join(' = ')}]], ולכן [[${one.focus} = ${one.right}]]` : `[[${one.focus}]] נמצאת בין הזוויות השוות: היא הבסיס, והשוות הן שתי האחרות`, figLabel: `${lab(one)}. שתי זוויות שוות: ליד ${i1.eq.join(' וליד ')}` },
      { label: TEXT.labels[1], ask: ask(two), check: checkOf(two, (s) => sayNumbers(two, s)), solved: two.right ? `${a3}, ולכן [[${two.focus} = ${two.right}]]` : two.top ? `${a3}, והשוות הן שתי הצלעות האחרות` : `${a3}: אין זוויות שוות, ולכן אין צלעות שוות`, figLabel: `${lab(two)}. ${two.show.map((v) => `זווית ${v} היא ${two.angs[v]} מעלות`).join(', ')}` },
    ].map((s, i) => { const p = i ? two : one; return { ...s, fig: p.fig, h: p.h, targets: p.targets, states: p.states, answer: p.answer, none: TEXT.none, hint: TEXT.hint, empty: TEXT.empty }; }),
    sig: `${kind}${la.join('')}${Object.values(one.angs)}${one.turn}|${lb.join('')}${Object.values(two.angs)}${two.turn}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'es');
