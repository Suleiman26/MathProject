/* qtype tri-3-6-a "שרשרת שווי שוקיים": ABC with AB = AC, D on AC and one more pair of equal sides.
     near  BD = BC (D near C)   given ∢A: 1. ∢C, ∢BDC  2. ∢DBC, ∢ABD     given ∢C: 1. ∢A, ∢BDC  2. ∢DBC, ∢ABD
     far   BD = AD              given ∢A: 1. ∢ABD, ∢C  2. ∢DBC           given ∢C: 1. ∢A, ∢ABD  2. ∢DBC
   Only the small pair has ticks: a tick in the middle of AC would stand on one of its two parts; AB = AC is written. The letters
   rotate; below, A B C D are the roles. Pure, no React. Tests: ./iso-chain.test.mjs */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { notAngle } from './iso.js';
import { DEG, angleName, checker, deg, plainParts, turned } from './a6-kit.js';

export const TEXT = {
  title: 'שרשרת שווי שוקיים', labels: ['1. מהשוקיים אל הזוויות', '2. ממשיכים בשרשרת'],
  lesson: 'במשולש שווה שוקיים זוויות הבסיס שוות. בכל משולש בודקים קודם מי השוקיים',
};
export const SETS = [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['P', 'Q', 'R', 'S'], ['D', 'E', 'F', 'G']];
/** the four angles of a card from the apex a */
export const anglesOf = (kind, a) => { const c = (180 - a) / 2; return kind === 'near' ? { a, c, bdc: c, dbc: 180 - 2 * c, abd: c - (180 - 2 * c) } : { a, c, abd: a, bdc: 2 * a, dbc: c - a }; };
/** where D stands on AC, from A (AC = 1) */
const cutAt = (kind, a) => (kind === 'near' ? 1 - (2 * Math.sin(a / 2 / DEG)) ** 2 : 1 / (2 * Math.cos(a / DEG)));
const base = (kind, a) => { const k = cutAt(kind, a), x = Math.sin(a / 2 / DEG), y = Math.cos(a / 2 / DEG); return { A: [0, y], B: [-x, 0], C: [x, 0], D: [k * x, y - k * y] }; };
const EQUAL = { near: ['AB=AC', 'BC=BD'], far: ['AB=AC', 'AD=BD'] };
/** the apex angles that may be drawn: no part looks like something it is not, every number has its place inside its own angle.
    Not 42: D would stand almost in the middle of AC. A fixed list: a search would lay out dozens of drawings on the phone (the test goes over all of them) */
export const APEX = { near: [34, 38, 40, 44, 46], far: [24, 28, 30, 32] };
/** [turn, mirrored]: the drawing lies on one of its long sides, as large as a phone allows */
export const turnsOf = (a) => (a === 34 ? [[90, false], [90, true], [270, false], [270, true]] : [[90 - a / 2, true], [90 + a / 2, false], [270 - a / 2, true], [270 + a / 2, false]]);
export const H = 200;
export const honest = (kind, a) => plainParts(base(kind, a), ['ABC', 'ABD', 'BDC'], { equal: EQUAL[kind] });

export function figOf(kind, a, [A, B, C, D], turn, flip) {
  const g = anglesOf(kind, a), P = turned(base(kind, a), turn, flip), at = (v, x, y, val) => ({ id: `a:${v}${x}${y}`, v, a: x, b: y, value: deg(val) });
  return {
    points: { [A]: P.A, [B]: P.B, [C]: P.C, [D]: P.D }, polys: [{ id: 't', pts: [A, B, C] }], segs: [{ a: B, b: D, kind: 'main' }],
    sides: [{ a: B, b: D, ticks: 1 }, kind === 'near' ? { a: B, b: C, ticks: 1 } : { a: A, b: D, ticks: 1 }],
    angles: [at(A, B, C, g.a), at(C, A, B, g.c), at(D, B, C, g.bdc), at(B, A, D, g.abd), at(B, D, C, g.dbc)].filter((x) => kind === 'near' || x.v !== D),
  };
}
export function say(it) {
  const { A, B, C, D } = it.at, w = it.g, whole = `[[${deg(w.c)}]] היא כל [[∢${A}${B}${C}]], ו-[[${B}${D}]] מחלק אותה`;
  const split = `[[∢${A}${B}${C}]] מורכבת משתי זוויות: [[∢${A}${B}${D}]] ו-[[∢${D}${B}${C}]]`;
  const big = `במשולש [[${it.t3}]] השוקיים הן [[${A}${B}]] ו-[[${A}${C}]], ולכן הזוויות השוות הן ליד [[${B}]] וליד [[${C}]]`;
  const small = it.kind === 'near'
    ? `במשולש [[${B}${D}${C}]] השוקיים הן [[${B}${D}]] ו-[[${B}${C}]], ולכן הזוויות השוות הן ליד [[${D}]] וליד [[${C}]]`
    : `במשולש [[${A}${B}${D}]] השוקיים הן [[${B}${D}]] ו-[[${A}${D}]], ולכן הזוויות השוות הן ליד [[${A}]] וליד [[${B}]]`;
  return {
    a: (v) => (v === 180 - w.c ? `גם הזווית ליד [[${B}]] שווה ל-[[${deg(w.c)}]], ומורידים את שתיהן מ-[[180°]]` : `במשולש [[${it.t3}]] הזוויות ליד [[${B}]] וליד [[${C}]] שוות, והסכום של כל השלוש הוא [[180°]]`),
    c: (v) => (v === 180 - w.a ? 'זה הסכום של שתי זוויות הבסיס, והן שוות' : big),
    bdc: () => small,
    abd: (v) => (it.kind === 'far' ? small : v === w.c ? whole : split),
    dbc: (v) => (v === w.c ? whole : it.kind === 'near' ? `סכום הזוויות במשולש [[${B}${D}${C}]] הוא [[180°]]` : split),
  };
}
export const KINDS = ['near-a', 'near-c', 'far-a', 'far-c'];
export function makeCard(r, k2, key) {
  const [kind, given] = k2.split('-'), a = pick(r, APEX[kind]), names = pick(r, SETS), [turn, flip] = pick(r, turnsOf(a)), fig = figOf(kind, a, names, turn, flip);
  const [A, B, C, D] = names, g = anglesOf(kind, a);
  const it = { key, kind, given, a, g, names, at: { A, B, C, D }, t3: `${A}${B}${C}`, fig, h: H };
  const box = { a: [`∢${A}`, `a:${A}${B}${C}`], c: [`∢${C}`, `a:${C}${A}${B}`], bdc: [`∢${B}${D}${C}`, `a:${D}${B}${C}`], dbc: [`∢${D}${B}${C}`, `a:${B}${D}${C}`], abd: [`∢${A}${B}${D}`, `a:${B}${A}${D}`] };
  const other = given === 'a' ? 'c' : 'a', first = kind === 'near' ? [other, 'bdc'] : given === 'a' ? ['abd', 'c'] : ['a', 'abd'];
  const plan = [first, kind === 'near' ? ['dbc', 'abd'] : ['dbc']], words = say(it);
  it.plan = plan; it.ids = plan.map((l) => l.map((x) => box[x][1]));
  it.pair = kind === 'near' ? [`${B}${D}`, `${B}${C}`] : [`${B}${D}`, `${A}${D}`];
  it.text = `במשולש [[${it.t3}]] נתון ש-[[${A}${B} = ${A}${C}]] וגם [[${it.pair[0]} = ${it.pair[1]}]], והנקודה [[${D}]] נמצאת על הצלע [[${A}${C}]]`;
  it.figLabel = `משולש ${it.t3} שבו הצלעות ${A}${B} ו-${A}${C} שוות. הנקודה ${D} על ${A}${C}, והקטעים ${it.pair[0]} ו-${it.pair[1]} שווים. זווית ${given === 'a' ? A : C} היא ${g[given]} מעלות`;
  it.sig = `${kind}${a}`;
  it.steps = plan.map((l, i) => ({
    label: TEXT.labels[i], names: l.map((x) => box[x][0]), solved: [l.map((x) => `[[${box[x][0]} = ${deg(g[x])}]]`).join(' ו-')],
    check: checker(it, `s${i}`, { answers: l.map((x) => g[x]), names: l.map((x) => angleName(box[x][0])), msg: (j, v) => notAngle(v) || words[l[j]](v) }),
  }));
  return it;
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'ic');
