/* qtype qd-4-3-a "צלע מתוך ההיקף": a parallelogram, its perimeter and one side → the other side; then a height to the side that was
   found → the area. The height is in the layout from the start and is drawn with step 2, so nothing moves. */
import { para, withSides, height, issues, veil, checkNums, deck, fitH, draw } from './qd-kit.js';
import { cm, CM2, near, offHeight, heightClear } from './measures.js';

export const TEXT = {
  title: 'צלע מתוך ההיקף', label1: '1. הצלע השנייה', label2: '2. שטח המקבילית',
  lesson: 'חצי מההיקף הוא צלע אחת ועוד הצלע השנייה. לשטח צריך צלע ואת הגובה אליה',
};
export const H = 200;
/** no marks on the sides: the square of the height would stand on the mark in the middle of BC. lean 1: A sharp (the height falls from D), -1: A wide (from A). given = AB, found = BC (lying) */
export function figOf({ a, b, h, lean, up }) {
  const from = lean > 0 ? 'D' : 'A';
  return height(withSides(para({ ab: a, bc: b, h, lean }, { marks: 'none' }), { [up ? 'AB' : 'DC']: a, BC: b }), from, 'BC', { value: h });
}
const LIST = [];
for (let a = 4; a <= 14; a++) for (let b = 5; b <= 16; b++) for (let h = 2; h < a; h++) if (b !== a && b >= 0.75 * a && b <= 2.5 * a && h >= 0.4 * a && h <= 0.95 * a) LIST.push({ a, b, h });
export { LIST };
export const clean = (x) => { const f = figOf(x); return !f.segs.some((s) => s.kind === 'ext') && !issues(f, H).length && heightClear(f, fitH(f, H), x.lean > 0 ? 'D' : 'A', '_H', 'BC'); };   // the foot inside BC
export function makeCard(r, kind, key) {
  const his = kind === 'his', lean = his || kind[0] === 'R' ? 1 : -1, up = his || kind[1] === '1';
  const x = his ? { a: 9, b: 14, h: 5, lean, up } : { ...draw(r, LIST, (y) => clean({ ...y, lean, up })), lean, up };
  const { a, b, h } = x, P = 2 * (a + b), S = b * h, g = up ? 'AB' : 'CD', from = lean > 0 ? 'D' : 'A', hs = `|${from}_H`;
  const c = { key, kind, a, b, hh: h, P, S, g, fig: figOf(x), sig: `${a},${b},${h}` };
  c.h = fitH(c.fig, H);
  c.text = `היקף המקבילית [[ABCD]] הוא ${cm(P)}, והצלע [[${g}]] היא ${cm(a)}. מצאו את הצלע [[BC]]`;
  c.intro = `הגובה לצלע [[BC]] הוא ${cm(h)}. מה השטח?`;
  c.veil = (n) => (n === 0 ? veil({ ask: ['|BC'], hide: [hs] }) : veil({ found: ['|BC'] }));
  c.states = (n) => (n === 0 ? offHeight(from, '_H', 'BC') : {});
  c.figLabel = (n) => `מקבילית ABCD. ההיקף ${P} סנטימטרים, הצלע ${g} ${a} סנטימטרים${n ? `, הצלע BC ${b} סנטימטרים והגובה אליה ${h} סנטימטרים` : ''}`;
  c.check1 = checkNums(c, 1, {
    answers: [b], names: ['צלע [[BC]]'],
    msg: (i, v) => {
      if (near(v, P - a)) return `הורדתם רק צלע אחת. במקבילית יש שתי צלעות של [[${a}]]`;
      if (near(v, P - 2 * a)) return 'זה האורך של שתי הצלעות שנשארו יחד';
      if (near(v, P / 2)) return 'זה חצי מההיקף: שתי צלעות סמוכות יחד';
      if (near(v, a)) return `זו הצלע הנתונה, והיא שווה רק לצלע שמולה`;
      if (near(v, P / 4)) return 'חלוקה ב-[[4]] מתאימה כשכל הצלעות שוות, וכאן הן לא שוות';
      return `בהיקף יש שתי צלעות של [[${a}]] ועוד שתי צלעות כמו [[BC]]`;
    },
  });
  c.check2 = checkNums(c, 2, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, a * b)) return 'כפלתם צלע בצלע. שטח הוא צלע כפול הגובה אליה';
      if (near(v, a * h)) return `הגובה [[${h}]] הוא הגובה לצלע [[BC]], לא לצלע [[${g}]]`;
      if (near(v, S / 2)) return 'זה חצי מהשטח. במקבילית כופלים צלע בגובה אליה, בלי לחלק ב-[[2]]';
      if (near(v, P)) return 'זה ההיקף. מחפשים את השטח';
      return 'שטח המקבילית הוא צלע כפול הגובה אליה';
    },
  });
  c.done1 = `[[${P} : 2 = ${P / 2}]], ולכן [[BC = ${P / 2} - ${a} = ${b}]]`;
  c.done2 = `[[${b} · ${h} = ${S}]], והשטח הוא [[${S}]]\u00a0${CM2}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['R1', 'R0', 'L1', 'L0'], make: makeCard, prefix: 'os' });
