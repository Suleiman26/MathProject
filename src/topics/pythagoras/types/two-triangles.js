/* qtype py-2-1-e "שני משולשים בשרשרת": the hypotenuse of the small right triangle is a leg of the other. In which one does Pythagoras work already now (a
   tap)? Then the shared side, then the asked side. In half of the cards ('back') the known pair is in the other triangle and the chain runs
   backwards; without them "tap the smaller one" was right 94 times of 100. The two triangles are told apart by their letters, not by a colour or a number.
   Pure, no React. Test: node --test src/topics/pythagoras/types/two-triangles.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { badgeErrors, badgeSpot, honestyIssues, layout, snugH } from '../../../components/geo/geo-core.js';
import { CM, RIGHT, SAY, placed, roughly, scaleOf, squareOf } from './y1-kit.js';

export const TEXT = {
  title: 'שני משולשים בשרשרת', labels: ['1. מאיזה משולש מתחילים?', '2. הצלע המשותפת', '3. הצלע המבוקשת'], row: 'האורך',
  ask: 'באיזה משולש אפשר להשתמש במשפט פיתגורס כבר עכשיו? לחצו עליו בציור', hint: 'לחצו על אחד המשולשים, ואחר כך על "בדיקה"', empty: 'קודם לחצו על אחד המשולשים',
  lesson: 'מתחילים במשולש שבו ידועות שתי צלעות. מוצאים בו את הצלע המשותפת, ואז ידועות שתי צלעות גם במשולש השני',
};
/** [leg, leg, shared, the other leg of the second triangle, its hypotenuse] */
export const CHAINS = [[3, 4, 5, 12, 13], [6, 8, 10, 24, 26], [9, 12, 15, 8, 17], [9, 12, 15, 20, 25], [9, 12, 15, 36, 39], [12, 16, 20, 48, 52],
  [15, 20, 25, 60, 65], [18, 24, 30, 16, 34], [18, 24, 30, 40, 50], [15, 36, 39, 52, 65], [27, 36, 45, 24, 51], [36, 48, 60, 25, 65], [20, 48, 52, 39, 65]];
/* left out: 12-16-20-15-25, 24-32-40-30-50, 27-36-45-28-53. The outer angle at A comes out 90° or nearly, and has no mark.
   And 12-16-20-21-29, 24-32-40-42-58: the legs of the second triangle (20 and 21, 40 and 42) look equal, and have no mark */
export const KINDS = CHAINS.flatMap((c, i) => ['hyp', 'leg', 'bck'].map((k) => `${i}${k}`));
const DEG = 180 / Math.PI, name = (...n) => [...n].sort().join('');

/** the corners round the outline: A, B the right angle of the small triangle, C and A share the side, D. Region "one" is the triangle to start with. l = the four letters in that order */
export function chainFig([a, b, c, d, e], l, kind, turn, flip) {
  const [A, B, C, D] = l, u = [b / c, a / c];                 // B at 0, A on the x axis, C on the y axis; the second triangle goes out from C
  const points = placed({ [A]: [a, 0], [B]: [0, 0], [C]: [0, b], [D]: [u[0] * d, b + u[1] * d] }, turn, flip), val = (x) => ({ value: String(x) });
  const AB = { a: A, b: B, ...val(a) }, BC = { a: B, b: C, ...val(b) }, CD = { a: C, b: D, ...val(d) }, AD = { a: A, b: D, ...val(e) }, back = kind === 'bck', small = [A, B, C], big = [A, C, D];
  return {
    points, polys: [{ id: 'q', pts: [A, B, C, D] }], segs: [{ a: A, b: C, kind: 'main' }],
    regions: [{ id: 'one', pts: back ? big : small }, { id: 'two', pts: back ? small : big }],
    angles: [{ v: B, a: A, b: C, right: true }, { v: C, a: A, b: D, right: true }],
    // the known numbers first: they find their places before the two that are asked, so they never move
    sides: [...(back ? [AB, CD, AD] : kind === 'hyp' ? [AB, BC, CD] : [AB, BC, AD]), { a: A, b: C, ...val(c) }, back ? BC : kind === 'hyp' ? AD : CD],
  };
}
/** the same drawing before anything is found: without the two asked numbers (their "?" are drawn by askSpots) */
export const openFig = (fig) => ({ ...fig, sides: fig.sides.slice(0, 3) });
/** the ✓ / ✕ of a tapped triangle is placed without knowing the two "?": a drawing where it would meet one is not used */
const badgeMeets = (fig, h, L) => { const O = layout(openFig(fig), { H: h }); return ['one', 'two'].flatMap((id) => badgeErrors({ ...O, texts: L.texts }, badgeSpot(O, id))); };
const problems = (fig, l, h) => {
  const [A, B, C, D] = l, L = layout(fig, { H: h });
  const shown = fig.sides.slice(0, 3).map((s) => s.a + s.b);
  return [...L.errors, ...badgeMeets(fig, h, L), ...honestyIssues(fig, { shown, allow: [`${C}${D}=${A}${D}`] })];
};
/** the ways a chain can lie: a side flat, mirrored or not, either leg of the first triangle beside the second one; large, everything clear */
const WAYS = new Map();
export function waysOf(i, kind) {
  const key = `${i}${kind}`;
  if (WAYS.has(key)) return WAYS.get(key);
  const l = 'ABCD', all = [], [x, y, ...rest] = CHAINS[i];
  for (const ch of [[x, y, ...rest], [y, x, ...rest]]) for (const flip of [false, true]) {
    const P = chainFig(ch, l, kind, 0, flip).points;
    for (const [p, q] of ['AB', 'BC', 'CD', 'AD', 'AC']) for (const half of [0, 180]) {
      const turn = -Math.atan2(P[q][1] - P[p][1], P[q][0] - P[p][0]) * DEG + half;
      const fig = chainFig(ch, l, kind, turn, flip), h = snugH(fig);
      all.push({ ch, turn, flip, h, s: scaleOf(fig.points), bad: problems(fig, l, h).length });
    }
  }
  const ok = all.filter((x) => !x.bad), best = Math.max(0, ...ok.map((x) => x.s)), out = ok.filter((x) => x.s >= 0.85 * best);
  WAYS.set(key, out);
  return out;
}
export function makeCard(r, id, key) {
  const kind = id.slice(-3), i = Number(id.slice(0, -3)), ways = shuffle(r, waysOf(i, kind));
  // the letters go round the outline from any corner; a letter wider than A may need another place, so the drawing is checked again
  let l, fig, way;
  for (const w of ways) {
    const s = pick(r, [0, 1, 2, 3]), dir = r() < 0.5 ? 'ABCD' : 'DCBA'; way = w; l = (dir + dir).slice(s, s + 4).split(''); fig = chainFig(w.ch, l, kind, w.turn, w.flip);
    if (!problems(fig, l, w.h).length) break;
  }
  const ch = way.ch, [a, b, c, d, e] = ch, [A, B, C, D] = l, hyp = kind === 'hyp', back = kind === 'bck', small = name(A, B, C), big = name(A, C, D), one = back ? big : small, two = back ? small : big;
  const len = { [name(A, B)]: a, [name(B, C)]: b, [name(C, D)]: d, [name(A, D)]: e }, shared = name(A, C), asked = back ? name(B, C) : hyp ? name(A, D) : name(C, D), givenName = back ? name(A, B) : hyp ? name(C, D) : name(A, D);
  const known = fig.sides.slice(0, 3).map((s) => name(s.a, s.b)), answer = len[asked];
  const swap = r() < 0.5;
  return {
    key, kind, chain: ch, l, fig, open: openFig(fig), h: way.h, one, two, shared, asked, answers: [c, answer], given: len[givenName], sig: `${i}${kind}`,
    sharedId: `s:${shared}`, askedId: `s:${asked}`, givenName,
    targets: (swap ? ['two', 'one'] : ['one', 'two']).map((x) => ({ id: x, name: x === 'one' ? one : two })),
    text: `הצלע [[${shared}]] משותפת לשני משולשים ${RIGHT.replace('ישר', 'ישרי')}. מה האורך של [[${asked}]] (בס"מ)?`,
    figLabel: `המשולשים ${one} ו-${two}, צלע משותפת ${shared}. ${known.map((n) => `${n} שווה ${len[n]}`).join(', ')}`,
    tapMsg: `במשולש [[${two}]] ידועה רק צלע אחת. במשפט פיתגורס צריך לדעת שתיים`,
    tapOk: `מתחילים במשולש [[${one}]]`,
    solved: back ? [[`${e}^2 - ${d}^2 = ${c * c}`, `√${c * c} = ${c}`], [`${c}^2 - ${a}^2 = ${b * b}`, `√${b * b} = ${b}`]] : [[`${a}^2 + ${b}^2 = ${c * c}`, `√${c * c} = ${c}`], hyp ? [`${c}^2 + ${d}^2 = ${e * e}`, `√${e * e} = ${e}`] : [`${e}^2 - ${c}^2 = ${d * d}`, `√${d * d} = ${d}`]],
  };
}
/** step 0 = the shared side, 1 = the asked side */
export function wrongMsg(it, k, v) {
  const [a, b, c, d, e] = it.chain, g = it.given, hyp = it.kind === 'hyp';
  if (v <= 0) return SAY.positive;
  if (it.kind === 'bck') return wrongBack(it, k, v, [a, c, d, e]);
  if (k === 0) {
    if (same(v, a + b)) return SAY.added;
    if (same(v, c * c)) return squareOf(c * c, 'הצלע המשותפת');
    if (same(v, g)) return `זה האורך של [[${it.givenName}]], צלע במשולש השני`;
    if (roughly(v, Math.sqrt(Math.abs(b * b - a * a)))) return 'הצלע המשותפת היא היתר: מחברים את הריבועים, לא מחסרים';
    if (v <= Math.max(a, b)) return `הצלע המשותפת היא היתר, ולכן היא ארוכה מ-[[${Math.max(a, b)}]]`;
    return `במשולש [[${it.one}]] הצלע המשותפת היא היתר: הריבוע שלה שווה לסכום ריבועי הניצבים`;
  }
  const first = [a, b].some((x) => roughly(v, Math.sqrt(Math.abs(g * g + (hyp ? 1 : -1) * x * x))));
  if (same(v, it.answers[1] ** 2)) return squareOf(v, 'הצלע המבוקשת');
  if (hyp) {
    if (same(v, c + g)) return SAY.added;
    if (first) return `במשולש [[${it.two}]] הניצבים הם [[${it.shared} = ${c}]] ו-[[${it.givenName} = ${g}]]`;
    if (v <= Math.max(c, g)) return `הצלע המבוקשת היא היתר, ולכן היא ארוכה מ-[[${Math.max(c, g)}]]`;
    return `במשולש [[${it.two}]] הצלע המבוקשת היא היתר: הריבוע שלה שווה לסכום ריבועי הניצבים`;
  }
  if (roughly(v, Math.sqrt(g * g + c * c)) || same(v, g + c)) return `כאן נתון היתר, [[${it.givenName} = ${g}]]: מחסרים, לא מחברים`;
  if (same(v, g - c)) return SAY.minus;
  if (first) return `במשולש [[${it.two}]] הניצב הידוע הוא הצלע המשותפת, [[${it.shared} = ${c}]]`;
  if (v >= g) return `[[${g}]] הוא היתר, ולכן הוא ארוך מהצלע המבוקשת`;
  return 'חסר ניצב: מחסרים מריבוע היתר את ריבוע הניצב הידוע';
}
/** the chain backwards: both times the hypotenuse is known (h) and a leg (n), and the other leg is asked */
function wrongBack(it, k, v, [a, c, d, e]) {
  const [h, n] = k ? [c, a] : [e, d];
  if (same(v, it.answers[k] ** 2)) return squareOf(v, k ? 'הצלע המבוקשת' : 'הצלע המשותפת');
  if (k === 0 && same(v, a)) return `זה האורך של [[${it.givenName}]], צלע במשולש השני`;
  if (roughly(v, Math.sqrt(h * h + n * n)) || same(v, h + n) || same(v, h * h + n * n)) return `במשולש [[${k ? it.two : it.one}]] ידוע היתר, [[${h}]]: מחסרים, לא מחברים`;
  if (same(v, h - n)) return SAY.minus;
  if (k && [d, e].some((x) => roughly(v, Math.sqrt(Math.abs(x * x - a * a))))) return `במשולש [[${it.two}]] היתר הוא הצלע המשותפת, [[${it.shared} = ${c}]]`;
  if (v >= h) return `[[${h}]] הוא היתר, ולכן הוא ארוך מהצלע ${k ? 'המבוקשת' : 'המשותפת'}`;
  return 'חסר ניצב: מחסרים מריבוע היתר את ריבוע הניצב הידוע';
}
export const check = (it, k, vals) => onceCheck(it, `s${k}`, vals, (x) => checkBoxes([it.answers[k]], x, (i, v) => wrongMsg(it, k, v), [TEXT.row]));
/** what the drawing shows from step 1 on: st = the states of the three steps */
/** the student's own equation in step k: 0 the shared side, 1 the asked side (components/eqbox/PythSteps.jsx, fixes board #209) */
export const eqSpec = (it, k) => {
  const [a, b, c, d, e] = it.chain, name = k ? it.asked : it.shared, own = k ? [a, b, c, d, e] : [];
  const [kind, known] = it.kind === 'bck' ? ['leg', k ? [a, c] : [d, e]] : !k ? ['hyp', [a, b]] : it.kind === 'hyp' ? ['hyp', [c, d]] : ['leg', [c, e]];
  return {
    kind, known, name, what: `האורך של [[${name}]]`,
    other: (v) => (!k && same(v, it.given) ? `[[${v}]] הוא האורך של [[${it.givenName}]], צלע במשולש השני`
      : own.some((x) => same(x, v)) ? `[[${v}]] הוא צלע במשולש [[${it.one}]], ועכשיו פותרים את המשולש [[${it.two}]]` : null),
  };
};
export const light = (it, st) => {
  const say = (x) => (x === 'shown' ? 'shown' : 'found');
  return { veil: { [it.sharedId]: st[1] ? say(st[1]) : 'ask', [it.askedId]: st[2] ? say(st[2]) : st[1] ? 'ask' : 'wait' }, states: st[2] ? (st[2] === 'done' ? { [it.askedId]: 'ok' } : {}) : { [st[1] ? 'two' : 'one']: 'focus' } };
};
/** the places of the two "?" while the drawing is only tapped: exactly where the numbers will stand */
export const askSpots = (it) => layout(it.fig, { H: it.h }).texts.filter((t) => t.for === it.sharedId || t.for === it.askedId).map((t) => ({ id: t.for, x: t.x, y: t.y }));
/** the tapped step, for geoTap (TwoTriangles.jsx) and for tapOk (the test) */
export const tapStep = (it) => ({ label: TEXT.labels[0], ask: TEXT.ask, fig: it.open, h: it.h, figLabel: it.figLabel, targets: it.targets, right: 'one', msg: it.tapMsg, solved: it.tapOk, hint: TEXT.hint, empty: TEXT.empty });
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS, KINDS.map((k) => (k.endsWith('bck') ? 2 : 1))); let last = '';
  const draw = () => { let k = next(); for (let t = 0; t < 9 && parseInt(k, 10) === parseInt(last, 10); t++) k = next(); last = k; return k; };   // never the same chain twice in a row
  return deckOf(r, draw, makeCard, 'tt');
}
