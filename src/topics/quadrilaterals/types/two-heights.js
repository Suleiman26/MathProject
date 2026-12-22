/* qtype qd-4-2-a "שני גבהים": a parallelogram, one side and the height to it → the area; then the height to the other side. By turns
   the given pair is the lying side or the slanted one. The second height is in the layout from the start, drawn with step 2. */
import { pick } from '../../equations-advanced/more-kit.js';
import { para, withSides, height, settle, veil, checkNums, deck, fitH } from './qd-kit.js';
import { cm, CM2, near, offHeight, heightClear } from './measures.js';

export const TEXT = {
  title: 'שני גבהים', label1: '1. שטח המקבילית', label2: '2. הגובה השני',
  lesson: 'לכל צלע יש גובה משלה, ושני הזוגות נותנים אותו שטח',
};
export const H = 200;
/** b = BC (the longer side, lying), a = AB, hb / ha = the heights to them. Both feet are inside their side: on an extension the number of
    the second height would stand under BC, beside the number of BC. ha is whole, or a half with the smaller numbers. */
export const LIST = [];
for (let b = 6; b <= 30; b++) for (let a = 5; a < b; a++) for (let hb = 3; hb < a; hb++) {
  const ha = (b * hb) / a;
  if (Number.isInteger(b <= 24 ? 2 * ha : ha) && ha !== a && b >= 1.09 * a && b <= 2.5 * a && hb <= 0.95 * a && a - Math.sqrt(b * b - ha * ha) >= 0.08 * b) LIST.push({ a, b, hb, ha });
}
/** where the two heights stand: [from, side] for BC, then for AB; the first clean pair is taken */
const SPOTS = {
  1: [[['D', 'BC'], ['D', 'AB']], [['B', 'AD'], ['D', 'AB']], [['D', 'BC'], ['B', 'CD']], [['B', 'AD'], ['B', 'CD']]],
  [-1]: [[['A', 'BC'], ['A', 'CD']], [['C', 'AD'], ['A', 'CD']], [['A', 'BC'], ['C', 'AB']], [['C', 'AD'], ['C', 'AB']]],
};
export function figOf({ a, b, hb, ha }, lean) {
  const make = (lay, sl) => () => {
    const f = withSides(para({ ab: a, bc: b, h: hb, lean }, { marks: 'none' }), { [lay[1]]: b, [sl[1]]: a });
    return { ...height(height(f, lay[0], lay[1], { value: hb }), sl[0], sl[1], { value: ha, name: '_K' }), lay, sl };
  };
  const f = settle(SPOTS[lean].map(([l, s]) => make(l, s)), H);
  if (!f) return null;
  const h = fitH(f, H);
  return heightClear(f, h, f.lay[0], '_H', f.lay[1]) && heightClear(f, h, f.sl[0], '_K', f.sl[1]) ? f : null;
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', lean = his || kind[0] === 'R' ? 1 : -1, lying = his || kind[1] === 'b';
  let x = his ? { a: 15, b: 18, hb: 10, ha: 12 } : pick(r, LIST), fig = figOf(x, lean);
  for (let t = 0; !fig && t < 200; t++) { x = pick(r, LIST); fig = figOf(x, lean); }
  const { a, b, hb, ha } = x, S = b * hb;
  // the given pair (1) and the other side (2)
  const [s1, h1, s2, h2] = lying ? [b, hb, a, ha] : [a, ha, b, hb], p1 = lying ? fig.lay : fig.sl, p2 = lying ? fig.sl : fig.lay, f1 = lying ? '_H' : '_K', f2 = lying ? '_K' : '_H';
  const n1 = p1[1], n2 = p2[1], c = { key, kind, a, b, hb, ha, S, s1, h1, s2, h2, n1, n2, fig, sig: `${lying ? 'b' : 'a'}${a},${b},${hb}` };
  c.h = fitH(fig, H);
  c.text = `במקבילית [[ABCD]] הצלע [[${n1}]] היא ${cm(s1)}, והגובה אליה הוא ${cm(h1)}. הצלע [[${n2}]] היא ${cm(s2)}`;
  c.intro = `ומה הגובה לצלע [[${n2}]]?`;
  const hid = `|${p2[0]}${f2}`;
  c.veil = (n) => veil(n === 0 ? { hide: [hid] } : n === 1 ? { ask: [hid] } : { found: [hid] });
  c.states = (n) => (n === 0 ? offHeight(p2[0], f2, n2) : {});
  c.figLabel = `מקבילית ABCD. הצלע ${n1} ${s1} סנטימטרים והגובה אליה ${h1} סנטימטרים, הצלע ${n2} ${s2} סנטימטרים`;
  c.check1 = checkNums(c, 1, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, a * b)) return 'כפלתם צלע בצלע. צריך צלע ואת הגובה אליה';
      if (near(v, s2 * h1)) return `הגובה [[${h1}]] הוא הגובה לצלע [[${n1}]], לא לצלע [[${n2}]]`;
      if (near(v, S / 2)) return 'זה חצי מהשטח. במקבילית כופלים צלע בגובה אליה, בלי לחלק ב-[[2]]';
      if (near(v, 2 * (a + b))) return 'זה ההיקף. מחפשים את השטח';
      return 'שטח המקבילית הוא צלע כפול הגובה אליה';
    },
  });
  c.check2 = checkNums(c, 2, {
    answers: [h2], names: [{ t: 'גובה', m: true }],
    msg: (i, v) => {
      if (near(v, h1)) return `זה הגובה לצלע [[${n1}]], ולצלע אחרת יש גובה אחר`;
      if (near(v, s1) || near(v, s2)) return `זה אורך של צלע. מחפשים את הגובה לצלע [[${n2}]]`;
      if (near(v, S / s2 / 2)) return 'במקבילית השטח הוא צלע כפול הגובה אליה, בלי לחלק לשניים';
      if (near(v, S)) return `זה השטח. עכשיו מחלקים אותו בצלע [[${n2}]]`;
      return `השטח שמצאתם הוא גם [[${s2}]] כפול הגובה לצלע [[${n2}]]`;
    },
  });
  c.done1 = `[[${s1} · ${h1} = ${S}]], והשטח הוא [[${S}]]\u00a0${CM2}`;
  c.done2 = `[[${S} : ${s2} = ${h2}]], והגובה לצלע [[${n2}]] הוא ${cm(h2)}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['Rb', 'Ra', 'Lb', 'La'], make: makeCard, prefix: 'th' });
