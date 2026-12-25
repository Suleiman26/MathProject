/* qtype tri-3-2-f "בסיס והגובה שלו": one right triangle with the height to its hypotenuse. Round 1: tap a base and its height (one of two pairs).
   Round 2: the OTHER pair. Step 3: only now the lengths appear, and both pairs give the same area. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SAY, areaMsg } from './right.js';
import { byName, heightFor, segId, target, turned } from './b3-kit.js';

export const TEXT = {
  title: 'בסיס והגובה שלו', note: 'כל צלע יכולה להיות בסיס. הגובה שלה יוצא מהקודקוד שמולה ומאונך לה',
  labels: ['1. בסיס וגובה', '2. בסיס אחר והגובה שלו', '3. שטח המשולש'],
  ask1: 'לחצו על שני קטעים: בסיס והגובה שלו', ask2: 'יש עוד זוג כזה. לחצו על בסיס אחר ועל הגובה שלו',
  hint: 'לחצו על שני קטעים, ואחר כך על "בדיקה"', empty: 'קודם לחצו על שני קטעים בציור',
  given: (name) => `עכשיו נתונים כל האורכים, בס"מ. מה שטח המשולש [[${name}]]?`,
  lesson: 'לכל בסיס יש גובה משלו, אבל השטח של המשולש הוא אותו שטח: בסיס כפול הגובה שלו, חלקי [[2]]',
};
/** [the corner with the right angle, the two others, the foot of the height] */
export const LETTERS = ['ABCD', 'KLMN', 'DEFG', 'PQRS'];
const DEG = 180 / Math.PI, CM2 = 'סמ"ר';
const abc = (s) => [...s].sort().join(''), eq = (a, b) => Math.abs(a - b) < 1e-6;
const tenth = (v) => Math.round(v * 10) / 10;

/** the leg r-p has the length a, the leg r-q the length b; the hypotenuse lies on y = 0 before the turn */
export function figOf([r, p, q, f], [a, b], turn, numbers) {
  const c = Math.hypot(a, b), k = (a * a) / c, h = (a * b) / c, V = (x, y, v) => ({ a: x, b: y, value: String(v) });
  return {
    points: turned({ [p]: [0, 0], [q]: [c, 0], [r]: [k, h], [f]: [k, 0] }, turn),
    // lines, not a polygon: the ✓ of the height stays beside it, inside the triangle
    segs: [...[[r, p], [r, q], [p, q]].map(([x, y]) => ({ a: x, b: y, kind: 'main' })), { a: r, b: f, kind: 'helper' }],
    sides: numbers ? [V(r, p, a), V(r, q, b), V(p, q, c), V(r, f, tenth(h))] : [],
    angles: [{ v: r, a: p, b: q, right: true }, { v: f, a: r, b: q, right: true }],
  };
}
/** the turns in which all four lengths have a clear place, with one height for the drawing with and without them (low: the numbers stay in sight above the keypad) */
const WAYS = new Map();
export function waysOf(l, legs) {
  const key = l.join('') + legs, b = Math.atan2(legs[1], legs[0]) * DEG;      // the angle at p
  if (!WAYS.has(key)) WAYS.set(key, [0, 180, 90, 270, -b, 180 - b, 90 - b, 270 - b].map((turn) => ({ turn, h: heightFor([figOf(l, legs, turn), figOf(l, legs, turn, true)], { parts: [l[0] + l[1], l[0] + l[2], l[1] + l[2], l[0] + l[3]], min: 56, share: 0.7, hs: [168, 200, 240] }) })).filter((w) => w.h));
  return WAYS.get(key);
}
export const KINDS = Array.from({ length: 10 }, (_, i) => i + 1).flatMap((k) => ['l', 'r'].map((s) => `${k}${s}`));
export function makeCard(rnd, kind, key) {
  const k = parseInt(kind, 10), legs = kind.endsWith('l') ? [3 * k, 4 * k] : [4 * k, 3 * k], [a, b] = legs, c = 5 * k, h = tenth(2.4 * k), S = 6 * k * k;
  const set = pick(rnd, LETTERS).split(''), l = [...shuffle(rnd, set.slice(0, 3)), set[3]], [r, p, q, f] = l, { turn, h: H } = pick(rnd, waysOf(l, legs));
  const AB = abc(r + p), AC = abc(r + q), BC = abc(p + q), AD = abc(r + f), ids = (x) => x.map((s) => segId(s));
  const legsPair = ids([AB, AC]), hypPair = ids([BC, AD]);
  const said = { [legsPair.join()]: `[[${AB}]] ו-[[${AC}]] מאונכים, ולכן כל אחד מהם הוא גובה לשני`, [hypPair.join()]: `[[${AD}]] מאונך ל-[[${BC}]], ולכן הוא הגובה לבסיס [[${BC}]]` };
  const pairOf = (v) => [legsPair, hypPair].find((s) => abcIds(s) === abcIds(v));
  const msg = (v) => {
    const [x, y] = byName(v.map((id) => ({ name: id.slice(2) }))).map((t) => t.name);
    if (v.includes(segId(BC))) return `בין [[${x}]] ל-[[${y}]] אין זווית ישרה, ולכן אף אחד מהם לא גובה לשני`;
    return `[[${x}]] ו-[[${y}]] לא מאונכים זה לזה, ולכן אף אחד מהם לא גובה לשני`;
  };
  const mS = (v) => (v > 0 && [a * h, b * h].some((x) => eq(v, x) || eq(v, x / 2)) ? `[[${eq(v, a * h) || eq(v, a * h / 2) ? a : b}]] ו-[[${h}]] הם אורכים של קטעים לא מאונכים` : areaMsg(v, [a, b, c]));
  const areaOf = [`לפי הניצבים: [[{${a} * ${b}|2} = ${S}]] ${CM2}`, `לפי היתר: [[{${c} * ${h}|2} = ${S}]] ${CM2}`];
  return {
    key, kind, l, legs, c, alt: h, S, turn, h: H, pairs: [legsPair, hypPair],
    fig: figOf(l, legs, turn), numbered: figOf(l, legs, turn, true), targets: byName([AB, AC, BC, AD].map((s) => target(s))),
    /** first = the pair that ended round 1 (found or shown), undefined while it is open */
    rounds: (first) => {
      const one = first && pairOf(first), other = one === hypPair ? legsPair : hypPair;
      return [
        { label: TEXT.labels[0], ask: TEXT.ask1, need: 2, tone: 'a', bead: '1', right: [legsPair, hypPair], answer: rndFirst(kind) ? legsPair : hypPair, msg, solved: (v) => said[(pairOf(v) || legsPair).join()] },
        {
          label: TEXT.labels[1], ask: TEXT.ask2, need: 2, tone: 'b', bead: '2', answer: other, solved: said[other.join()],
          check: (v) => (one && pairOf(v) === one ? { empty: true, note: 'את הזוג הזה כבר ראינו. חפשו זוג אחר' } : pairOf(v) === other ? { ok: true } : { ok: false, msg: msg(v) }),
        },
      ];
    },
    /** the colours of step 3: each pair keeps the one of its round. → [the legs' tone, the other pair's tone] */
    tones: (first) => (pairOf(first || legsPair) === hypPair ? ['b', 'a'] : ['a', 'b']),
    area: { label: TEXT.labels[2], rows: [{ name: 'השטח', unit: CM2 }], ask: TEXT.given(abc(r + p + q)), check: (vals) => checkBoxes([S], vals, (i, v) => mS(v), ['שטח']), solved: areaOf },
    figLabel: `משולש ${abc(r + p + q)} עם זווית ישרה ליד ${r}, והגובה ${AD} ליתר`, numLabel: `אותו משולש: ${AB} שווה ${a}, ${AC} שווה ${b}, ${BC} שווה ${c}, ${AD} שווה ${h}`,
    sig: `${kind}${l.join('')}${Math.round(turn)}`,
  };
}
const abcIds = (v) => [...v].sort().join();
const rndFirst = (kind) => kind.endsWith('l');           // which pair "הצגת התשובה" shows in round 1: half and half
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'bh');
