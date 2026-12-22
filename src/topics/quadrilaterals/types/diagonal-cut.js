/* qtype qd-5-2-c "אלכסון חותך לשני משולשים": a diagonal cuts a trapezoid into two triangles with one height → the area of each, then
   the trapezoid = the two together, and the formula gives the same. The diagonal (AC / BD) and the place of the long base rotate. */
import { pick } from '../../equations-advanced/more-kit.js';
import { trap, withSides, height, settle, checkNums, deck, fitH } from './qd-kit.js';
import { CM2, cm, near, heightClear } from './measures.js';

export const TEXT = {
  title: 'אלכסון חותך לשני משולשים', label1: '1. השטח של כל משולש', label2: '2. שטח הטרפז',
  lesson: 'מכאן באה הנוסחה של הטרפז: שני משולשים עם אותו גובה, אחד על כל בסיס',
};
export const H = 168;      // low: with the keypad open the drawing, the boxes and the message share the screen
/** a = the short base, b = the long one, h = the height; both triangles have a whole area */
export const LIST = [];
for (let a = 3; a <= 12; a++) for (let b = a + 2; b <= 18; b++) for (let h = 3; h <= 10; h++) if (!((a * h) % 2) && !((b * h) % 2) && h >= 0.3 * b && h <= 0.75 * b && a >= 0.35 * b && a !== h && b !== h) LIST.push({ a, b, h });
export const TRI = { AC: [['ABC', 'BC'], ['ACD', 'AD']], BD: [['ABD', 'AD'], ['BCD', 'BC']] };
export function figOf({ a, b, h }, diag, up) {                       // up: the long base is AD, above
  const top = up ? b : a, bottom = up ? a : b;
  const from = { AC: [['A', 'BC'], ['C', 'AD']], BD: [['D', 'BC'], ['B', 'AD']] }[diag].filter((x) => (x[1] === 'AD') === up);
  const make = (t, [p, side]) => () => {
    // t = the part of (long − short) that stands out at the left end
    const f = trap({ top, bottom, h, left: (bottom - top) * t }, { diag: [diag], marks: 'none' });
    const g = height(withSides(f, { AD: top, BC: bottom }), p, side, { value: h });
    return { ...g, from: p, on: side, regions: TRI[diag].map(([n]) => ({ id: `t:${n}`, pts: [...n] })) };
  };
  const all = [0.3, 0.7, 0.4, 0.6, 0.22, 0.78].flatMap((t) => from.map((x) => () => { const f = make(t, x)(); return heightClear(f, fitH(f, H), f.from, '_H', f.on) ? f : null; }));
  return settle(all, H);
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', diag = his ? 'AC' : kind.slice(0, 2), up = !his && kind[2] === 'u';
  let x = his ? { a: 6, b: 10, h: 4 } : pick(r, LIST), fig = figOf(x, diag, up);
  for (let t = 0; !fig && t < 100; t++) { x = pick(r, LIST); fig = figOf(x, diag, up); }
  const { a, b, h } = x, T = TRI[diag], len = { AD: up ? b : a, BC: up ? a : b };
  const S = T.map(([, base]) => (len[base] * h) / 2), all = S[0] + S[1];
  const c = { key, kind, a, b, h, diag, up, len, T, S, all, fig, sig: `${diag}${up}${a},${b},${h}` };
  c.h0 = fitH(fig, H);
  c.text = `בטרפז [[ABCD]] הבסיסים הם ${cm(len.BC)} ו-${cm(len.AD)}, והגובה ${cm(h)}. האלכסון [[${diag}]] חותך אותו לשני משולשים. מה השטח של כל אחד?`;
  c.figLabel = `טרפז ABCD, הבסיס העליון ${len.AD}, הבסיס התחתון ${len.BC}, הגובה ${h}, והאלכסון ${diag}`;
  c.states = Object.fromEntries(T.map(([n], i) => [`t:${n}`, `qdt-${i + 1}`]));
  c.check1 = checkNums(c, 1, {
    answers: S, names: T.map(([n]) => ({ t: `שטח של [[${n}]]`, m: true })),
    msg: (i, v) => {
      const [n, base] = T[i], o = len[T[1 - i][1]];
      if (near(v, len[base] * h)) return 'שכחתם לחלק ב-[[2]]: בסיס כפול גובה הוא שטח של מקבילית';
      if (near(v, (o * h) / 2) || near(v, o * h)) return `הבסיס של המשולש [[${n}]] הוא [[${base}]], לא הבסיס השני`;
      if (near(v, len[base] + h)) return 'בשטח כופלים בסיס בגובה, לא מחברים';
      return 'שטח משולש הוא חצי מהמכפלה של בסיס בגובה. לשני המשולשים יש אותו גובה';
    },
  });
  c.check2 = checkNums(c, 2, {
    answers: [all], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, 2 * all)) return 'זה פעמיים השטח. בכל משולש כבר חילקתם ב-[[2]], ועכשיו רק מחברים';
      if (near(v, Math.abs(S[0] - S[1]))) return 'הטרפז בנוי משני המשולשים יחד: מחברים, לא מחסרים';
      if (S.some((s) => near(v, s))) return 'זה השטח של משולש אחד בלבד';
      return 'הטרפז בנוי משני המשולשים יחד';
    },
  });
  c.done1 = `[[${len[T[0][1]]} · ${h} : 2 = ${S[0]}]], ובמשולש השני [[${len[T[1][1]]} · ${h} : 2 = ${S[1]}]]`;
  c.done2 = `[[${S[0]} + ${S[1]} = ${all}]]\u00a0${CM2}`;
  c.line = `{${a} + ${b}|2} · ${h} = ${all}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['ACd', 'ACu', 'BDd', 'BDu'], make: makeCard, prefix: 'dc' });
