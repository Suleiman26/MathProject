/* qtype qd-3-2-f "מה צריך בשביל זה?": a rhombus with four lengths written (side, both diagonals, height). Three questions on one drawing: tap only
   the numbers that the calculation uses. Any number of numbers can be marked, so the question does not say how many are needed.
   The area has two right answers; "in another way" then asks for the pair that was not used. Pure, no React.
   The rhombus: ./two-ways.js (3-4-5 times t: the only one whose height is a short decimal). */
import { pick } from '../../equations-advanced/more-kit.js';
import { deck } from './qd-kit.js';
import { n1 } from './measures.js';
import { T, figOf as rhombus } from './two-ways.js';

export const TEXT = {
  title: 'מה צריך בשביל זה?', given: 'כל האורכים כתובים בס"מ. לחצו רק על המספרים שמחשבים איתם ישירות, בלי למצוא קודם אורך אחר',
  hint: 'לחצו על מספר אחד או יותר, ואחר כך על "בדיקה"', empty: 'קודם לחצו על מספר בציור', tip: 'מעוין הוא גם מקבילית',
  lesson: 'קודם מחליטים מה מחשבים, ואז בוחרים את המספרים. לשטח המעוין יש שתי דרכים: שני האלכסונים, או צלע והגובה אליה',
};
export const H = 240, PAD = 30;
/** the four numbers: side, diagonals, height */
export const PARTS = ['side', 'AC', 'BD', 'h'];
/** question k has names of its own for the four numbers (the same places), so a ✓ of one question does not stay on the next one */
const own = (k) => Object.fromEntries([['side', 's'], ['h', 'h'], ['AC', 'a'], ['BD', 'b']].map(([n, x]) => [n, ['p', 'q'].map((e) => `_${x}${'xyz'[k]}${e}`)]));
export const idsOf = (k) => Object.fromEntries(Object.entries(own(k)).map(([n, x]) => [n, `t:s:${x.join('')}`]));
/** the side's number stands over the upper side: the ✓ of a number is at its top corner, and under a side it would cover the side.
    Numbers on hidden pieces: [ends of the line, from, to, a hair to the side on which the number stands] */
export function figOf(t, sharp, k = 0) {
  const base = rhombus(t, sharp), P = base.points, val = { side: 5 * t, AC: (sharp ? 8 : 6) * t, BD: (sharp ? 6 : 8) * t, h: 4.8 * t }, top = sharp ? 'A' : 'D', names = own(k), points = {}, sides = [];
  for (const n of ['A', 'B', 'C', 'D', '_H', '_ma', '_na', '_md', '_nd']) points[n] = P[n];
  const from = { side: ['D', 'A'], h: [top, '_H'], AC: ['_ma', '_na'], BD: ['_md', '_nd'] };
  for (const n of PARTS) { const [p, q] = names[n]; points[p] = P[from[n][0]]; points[q] = P[from[n][1]]; sides.push({ a: p, b: q, ...(n === 'side' || n === 'h' ? { value: String(n1(val[n])) } : { expr: String(n1(val[n])) }) }); }
  // the height always stands on the right, with air beside it (_w): the ✓ at the top corner of its number is then off every line
  points._w = [points._H[0] + (sharp ? 1 : -1) * 0.26 * Math.hypot(P.B[0] - P.C[0], P.B[1] - P.C[1]), points._H[1]];
  if (!sharp) for (const n of Object.keys(points)) points[n] = [-points[n][0], points[n][1]];
  delete points._ma; delete points._na; delete points._md; delete points._nd;
  return { ...base, points, hide: [...new Set(['_w', ...base.hide.filter((x) => points[x]), ...Object.values(names).flat()])], sides: [...base.sides.map(({ value, expr, ...s }) => s).filter((s) => s.ticks), ...sides] };
}
const has = (s, ...n) => n.every((x) => s.includes(x));
const WAY = { d: ['AC', 'BD'], h: ['side', 'h'] };
const keyOf = (s) => PARTS.filter((x) => s.includes(x)).join();
/** the questions: P = the rhombus' perimeter, X / Y = the perimeter of the triangle ABC / ABD, S = the area, W = the area in another way */
export function ask(q, c) {
  const { v } = c;
  if (q === 'P' || q === 'X' || q === 'Y') {
    const tri = q === 'X' ? 'ABC' : 'ABD', d = q === 'X' ? 'AC' : 'BD', off = q === 'X' ? 'BD' : 'AC', right = q === 'P' ? ['side'] : ['side', d];
    return {
      name: q === 'P' ? 'היקף המעוין' : `היקף המשולש ${tri}`, ask: q === 'P' ? 'אילו מספרים צריך בשביל היקף המעוין?' : `אילו מספרים צריך בשביל היקף המשולש [[${tri}]]?`, rights: () => [right],
      msg: (s) => {
        const extra = s.filter((x) => !right.includes(x)).length;
        if (has(s, ...right)) return extra === 1 ? 'אחד מהמספרים שסימנתם מיותר' : 'חלק מהמספרים שסימנתם מיותרים';
        if (q === 'P') return 'היקף הוא סכום הצלעות, ומה שסימנתם הוא לא צלע';
        if (s.includes(off)) return `האלכסון [[${off}]] הוא לא צלע של המשולש [[${tri}]]`;
        if (s.includes('h')) return `הגובה הוא לא צלע של המשולש [[${tri}]]`;
        return s[0] === 'side' ? `רק שתיים מהצלעות של המשולש [[${tri}]] הן צלעות של המעוין` : `[[${d}]] היא רק צלע אחת של המשולש [[${tri}]]`;
      },
      solved: q === 'P' ? `ארבע צלעות שוות: [[4 · ${v.side} = ${n1(4 * v.side)}]]` : `שתי צלעות של המעוין ואלכסון: [[${v.side} + ${v.side} + ${v[d]} = ${n1(2 * v.side + v[d])}]]`,
    };
  }
  const line = { d: `האלכסונים: [[${v.AC} · ${v.BD} : 2 = ${c.S}]]`, h: `צלע כפול הגובה אליה: [[${v.side} · ${v.h} = ${c.S}]]` };
  return {
    name: q === 'S' ? 'שטח המעוין' : 'השטח בדרך אחרת',
    ask: q === 'S' ? 'אילו מספרים צריך בשביל שטח המעוין?' : 'את השטח אפשר לחשב גם בדרך אחרת. אילו מספרים צריך בה?',
    rights: () => (q === 'S' ? [WAY.d, WAY.h] : [WAY[c.way === 'd' ? 'h' : 'd']]),
    note: (s) => (q === 'W' && keyOf(s) === keyOf(WAY[c.way]) ? 'זו הדרך הקודמת. סמנו מספרים לדרך אחרת' : null),
    msg: (s) => {
      if (s.length === 1) return 'שטח הוא מכפלה של שני אורכים, ומספר אחד לא מספיק';
      if (s.length > 2) return 'אפשר עם פחות: שני מספרים מספיקים';
      return s.includes('h') ? 'הגובה בציור הוא הגובה לצלע, לא לאלכסון' : 'מצלע ומאלכסון אחד לא מחשבים את השטח ישירות';
    },
    solved: (s) => line[s.includes('h') ? 'h' : 'd'],
  };
}
/** the order of the three questions; W only after S */
export const KINDS = ['PSW', 'XSW', 'YSW', 'SWP', 'SWX', 'SWY', 'PSX', 'YSP', 'SXP', 'XSY', 'PYS', 'YPS'];
export function makeCard(r, kind, key) {
  const his = kind === 'his', order = [...(his ? 'PSW' : kind)], t = his ? 1 : pick(r, T), sharp = !his && r() < 0.5;
  const v = Object.fromEntries(Object.entries({ side: 5 * t, AC: (sharp ? 8 : 6) * t, BD: (sharp ? 6 : 8) * t, h: 4.8 * t }).map(([n, x]) => [n, n1(x)]));
  const c = { key, kind, t, sharp, v, S: n1(24 * t * t), order, way: 'd', h: H, pad: PAD, sig: `${order.join('')}${t}${sharp}` };
  c.figLabel = `מעוין ABCD. הצלע ${v.side}, האלכסון AC ${v.AC}, האלכסון BD ${v.BD}, הגובה לצלע ${v.h}`;
  c.rounds = order.map((q, k) => {
    const Q = ask(q, c), ids = idsOf(k), part = (list) => list.filter((x) => x !== 'none').map((id) => PARTS.find((n) => ids[n] === id));
    return {
      q, label: `${k + 1}. ${Q.name}`, fig: figOf(t, sharp, k), need: 0, tip: q === 'S' ? TEXT.tip : null,
      targets: PARTS.map((n) => ({ id: ids[n], name: String(v[n]), part: n })),
      ask: Q.ask,
      // the way that is left is known only when the area question is over: read while the student works
      get answer() { return Q.rights()[0].map((n) => ids[n]); },
      check: (list) => {
        const s = part(list), note = Q.note && Q.note(s);
        if (note) return { empty: true, note };
        return Q.rights().some((x) => keyOf(x) === keyOf(s)) ? { ok: true } : { ok: false, msg: Q.msg(s) };
      },
      onValue: (list) => { if (q === 'S') c.way = part(list).includes('h') ? 'h' : 'd'; },
      solved: (list) => (typeof Q.solved === 'function' ? Q.solved(part(list)) : Q.solved),
    };
  });
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: KINDS, make: makeCard, prefix: 'nn' });
