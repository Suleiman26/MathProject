/* qtype tri-3-6-a "שרשרת שווי שוקיים": ABC with AB = AC, D on AC and one more pair of equal sides. The student types every missing angle
   on the drawing, in any order (board #241; src/components/geo/AngleFill.jsx).
     near  BD = BC (D near C)   given ∢A or ∢C: the other one, ∢BDC, ∢DBC, ∢ABD
     far   BD = AD              given ∢A or ∢C: the other one, ∢ABD, ∢DBC
   Only the small pair has ticks: a tick in the middle of AC would stand on one of its two parts; AB = AC is written. The letters
   rotate; below, A B C D are the roles. Pure, no React. Tests: ./a6-chains.test.mjs */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { DEG, deg, plainParts, turned } from './a6-kit.js';

export const TEXT = {
  title: 'שרשרת שווי שוקיים', label: 'משלימים את הזוויות בציור',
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
    Not 42: D would stand almost in the middle of AC; not 34: two "?" would touch; not 30: every angle would be a multiple of 15, and an equation that fits by chance would pass. A fixed list: a search would lay out dozens of drawings on the phone (the test goes over all of them) */
export const APEX = { near: [38, 40, 44, 46], far: [24, 28, 32] };
/** [turn, mirrored]: the drawing lies on one of its long sides, as large as a phone allows */
export const turnsOf = (a) => [[90 - a / 2, true], [90 + a / 2, false], [270 - a / 2, true], [270 + a / 2, false]];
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
/** the asked angles for AngleFill (src/components/geo/angle-fill.js). g = anglesOf as functions of the apex: an equation is judged by its meaning */
export function partsOf(it) {
  const { A, B, C, D } = it.at, w = it.g, near = it.kind === 'near', G = (k) => (p) => anglesOf(it.kind, p.a)[k];
  const N = { a: `∢${A}`, c: `∢${C}`, bdc: `∢${B}${D}${C}`, dbc: `∢${D}${B}${C}`, abd: `∢${A}${B}${D}` }, ID = { a: `a:${A}${B}${C}`, c: `a:${C}${A}${B}`, bdc: `a:${D}${B}${C}`, dbc: `a:${B}${D}${C}`, abd: `a:${B}${A}${D}` };
  const q = (k) => `[[${N[k]}]]`, first = (k) => `כדאי למצוא קודם את ${q(k)}`, abc = `∢${A}${B}${C}`, small = `${B}${D}${C}`;
  const whole = { x: G('c'), msg: `זה הגודל של כל [[${abc}]], ו-[[${B}${D}]] מחלק אותה לשתי זוויות` };
  const split = `[[${abc}]] מורכבת משתי זוויות: [[${N.abd}]] ו-[[${N.dbc}]]`, equal = (t) => `זוויות הבסיס במשולש [[${t}]] שוות`, sum = (t) => `סכום הזוויות במשולש [[${t}]]`;
  const all = {
    a: () => ({
      rule: () => `במשולש [[${it.t3}]] הזוויות ליד [[${B}]] וליד [[${C}]] שוות, והסכום של כל השלוש הוא [[180°]]`,
      wrong: [{ x: (p) => 180 - G('c')(p), msg: `גם הזווית ליד [[${B}]] שווה ל-[[${deg(w.c)}]], ומורידים את שתיהן מ-[[180°]]` }, { x: G('c'), msg: `זוויות הבסיס הן ליד [[${B}]] וליד [[${C}]], ו-${q('a')} היא זווית הראש` }],
      eq: `x + ${w.c} + ${w.c} = 180`, way: `${N.a} = 180° - 2 * ${w.c}° = ${w.a}°`, why: sum(it.t3),
    }),
    c: () => ({
      rule: () => `במשולש [[${it.t3}]] השוקיים הן [[${A}${B}]] ו-[[${A}${C}]], ולכן הזוויות השוות הן ליד [[${B}]] וליד [[${C}]]`,
      wrong: [{ x: (p) => 180 - p.a, msg: 'זה הסכום של שתי זוויות הבסיס, והן שוות' }],
      eq: `2x + ${w.a} = 180`, way: `${N.c} = (180° - ${w.a}°) : 2 = ${w.c}°`, why: equal(it.t3),
    }),
    bdc: (has) => ({
      rule: (f) => (has('c', f) ? `במשולש [[${small}]] השוקיים הן [[${B}${D}]] ו-[[${B}${C}]], ולכן הזוויות השוות הן ליד [[${D}]] וליד [[${C}]]` : `${first('c')}, כי במשולש [[${small}]] היא שווה ל-${q('bdc')}`),
      wrong: [{ x: (p) => 180 - G('c')(p), msg: `זה הגודל של הזווית הצמודה, [[∢${A}${D}${B}]]` }],
      eq: `x + ${180 - w.c} = 180`, way: `${N.bdc} = ${N.c} = ${w.c}°`, why: equal(small),
    }),
    abd: (has) => (near ? {
      rule: (f) => (has('dbc', f) ? split : first('dbc')), wrong: [whole],
      eq: `x + ${w.dbc} = ${w.c}`, way: `${N.abd} = ${w.c}° - ${w.dbc}° = ${w.abd}°`, why: `חלק מ-[[${abc}]]`,
    } : {
      rule: (f) => (has('a', f) ? `במשולש [[${A}${B}${D}]] השוקיים הן [[${B}${D}]] ו-[[${A}${D}]], ולכן הזוויות השוות הן ליד [[${A}]] וליד [[${B}]]` : `${first('a')}, כי במשולש [[${A}${B}${D}]] היא שווה ל-${q('abd')}`),
      wrong: [whole], eq: `x + x + ${180 - 2 * w.a} = 180`, way: `${N.abd} = ${N.a} = ${w.a}°`, why: equal(`${A}${B}${D}`),
    }),
    dbc: (has) => (near ? {
      rule: (f) => (has('c', f) || has('bdc', f) ? `סכום הזוויות במשולש [[${small}]] הוא [[180°]]` : first('c')), wrong: [whole],
      eq: `x + ${w.c} + ${w.c} = 180`, way: `${N.dbc} = 180° - 2 * ${w.c}° = ${w.dbc}°`, why: sum(small),
    } : {
      rule: (f) => (!has('abd', f) ? first('abd') : !has('c', f) ? first('c') : split), wrong: [whole],
      eq: `x + ${w.abd} = ${w.c}`, way: `${N.dbc} = ${w.c}° - ${w.abd}° = ${w.dbc}°`, why: `חלק מ-[[${abc}]]`,
    }),
  };
  const has = (k, found) => k === it.given || found.includes(ID[k]), asked = ['a', 'c', 'bdc', 'dbc', 'abd'].filter((k) => k !== it.given && (near || k !== 'bdc'));
  const parts = asked.map((k) => ({ k, id: ID[k], name: N[k], answer: w[k], f: G(k), ...all[k](has) }));
  // not asked: the given angle, all of ∢ABC and the two angles at D (they are easy to name even when they have no "?")
  const others = [G(it.given), G('c'), (p) => 180 - G('bdc')(p), ...(near ? [] : [G('bdc')])];
  return { parts, sys: { at: [{ a: it.a }, { a: it.a + 2.3 }, { a: it.a - 1.7 }], others } };
}
export const KINDS = ['near-a', 'near-c', 'far-a', 'far-c'];
export function makeCard(r, k2, key) {
  const [kind, given] = k2.split('-'), a = pick(r, APEX[kind]), names = pick(r, SETS), [turn, flip] = pick(r, turnsOf(a)), fig = figOf(kind, a, names, turn, flip);
  const [A, B, C, D] = names, g = anglesOf(kind, a);
  const it = { key, kind, given, a, g, names, at: { A, B, C, D }, t3: `${A}${B}${C}`, fig, h: H };
  it.pair = kind === 'near' ? [`${B}${D}`, `${B}${C}`] : [`${B}${D}`, `${A}${D}`];
  it.text = `במשולש [[${it.t3}]] נתון ש-[[${A}${B} = ${A}${C}]] וגם [[${it.pair[0]} = ${it.pair[1]}]], והנקודה [[${D}]] נמצאת על הצלע [[${A}${C}]]`;
  it.figLabel = `משולש ${it.t3} שבו הצלעות ${A}${B} ו-${A}${C} שוות. הנקודה ${D} על ${A}${C}, והקטעים ${it.pair[0]} ו-${it.pair[1]} שווים. זווית ${given === 'a' ? A : C} היא ${g[given]} מעלות`;
  it.sig = `${kind}${a}`;
  Object.assign(it, partsOf(it));
  return it;
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'ic');
