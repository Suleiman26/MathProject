/* qtype qd-1-2-b "ריבועים בשורה": k equal squares in a row → the perimeter of the shape; then why it is less than the sum of the
   perimeters: how many sides of the squares stayed inside. The planned step 2 had one answer for ever ("sides stayed inside"),
   so the count is part of every answer, and the right one is the smallest, the middle and the largest count by turns. */
import { pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { veil, checkNums, deck, fitH } from './qd-kit.js';
import { cm, near } from './measures.js';

export const TEXT = {
  title: 'ריבועים בשורה', label1: '1. היקף הצורה', label2: '2. למה הוא קטן יותר?',
  lesson: 'היקף הוא רק הקו שמסביב: צלעות שנשארו בתוך הצורה לא נספרות בו',
};
export const H = 200;
/** k squares, side a. The outline _p _q _r _s, the inner lines _t1 _u1 …; the length of the whole shape shows after step 1 */
export function figOf(k, a) {
  const points = { _p: [0, 0], _q: [k * a, 0], _r: [k * a, a], _s: [0, a] }, segs = [], p = ['_p', '_q', '_r', '_s'], L = 'abcdefgh';
  for (let i = 1; i < k; i++) { points[`_t${L[i]}`] = [i * a, 0]; points[`_u${L[i]}`] = [i * a, a]; segs.push({ a: `_t${L[i]}`, b: `_u${L[i]}`, kind: 'helper' }); }
  return {
    points, polys: [{ id: 'q', pts: p }], segs, hide: Object.keys(points), allow: ['_p_q=_r_s', '_q_r=_s_p'],
    sides: [{ a: '_s', b: '_p', value: String(a) }, { a: '_p', b: '_q', value: String(k * a) }],
    angles: p.map((n, i) => ({ v: n, a: p[(i + 3) % 4], b: p[(i + 1) % 4], id: `a:${n}`, right: true })),
  };
}
/** is it a card? never where the perimeter and the area are the same number */
export const okCard = (k, a) => k * a * a !== 2 * (k + 1) * a;
export const COUNT = (k) => 2 * (k - 1);
/** the two wrong counts, by the place of the right one */
export function others(k, place, r) {
  if (place === 'big') return k > 2 ? [k - 1, k] : [1, 2 * k];
  return place === 'mid' ? [k > 2 ? pick(r, [k - 1, k]) : 1, 2 * k] : [2 * k, 4 * k];
}
export const SAY = (n) => (n === 1 ? 'צלע אחת של הריבועים נשארה בתוך הצורה' : `[[${n}]] צלעות של הריבועים נשארו בתוך הצורה`);
export const WHY_NOT = { short: 'הצלעות של הריבועים התקצרו', area: 'השטח של הצורה קטן מהשטח של כל הריבועים יחד' };

export function makeCard(r, kind, key) {
  const his = kind === 'his', place = his ? 'mid' : kind;
  let k = 3, a = 4;
  if (!his) do { k = ri(r, 2, 6); a = ri(r, 2, 12); } while (!okCard(k, a) || (k === 2 && place === 'big'));
  const P = 2 * (k + 1) * a, all = 4 * k * a, n = COUNT(k), area = k * a * a;
  const c = { key, kind, k, a, P, all, n, area, fig: figOf(k, a), sig: `${k},${a}` };
  c.h = fitH(c.fig, H);
  c.text = `מצמידים [[${k}]] ריבועים זהים בשורה. אורך הצלע של כל ריבוע הוא ${cm(a)}. מה ההיקף של הצורה שמתקבלת?`;
  c.veil = (i) => veil(i ? { found: ['|_p_q'] } : { hide: ['|_p_q'] });
  c.states = (i) => (i === 2 ? Object.fromEntries(c.fig.segs.map((s) => [`s:${s.a}${s.b}`, 'focus'])) : {});
  c.figLabel = `${k} ריבועים צמודים בשורה, אורך הצלע ${a} סנטימטרים`;
  c.check1 = checkNums(c, 1, {
    answers: [P], names: [{ t: 'היקף', m: true }],
    msg: (i, v) => {
      if (near(v, all)) return `[[${all}]] הוא סכום ההיקפים של כל הריבועים. הוא כולל גם צלעות שנשארו בתוך הצורה`;
      if (near(v, all - (k - 1) * a)) return 'כל קו פנימי הוא צלע של שני ריבועים, ואף אחת מהשתיים לא נמצאת מסביב';
      if (near(v, area)) return 'זה השטח של הצורה. מחפשים את ההיקף';
      if (near(v, (k + 1) * a)) return 'זה אורך ועוד רוחב. בהיקף יש שניים מכל אחד';
      if (near(v, 2 * k * a)) return 'אלה רק הצלעות שלמעלה ושלמטה. חסרות שתי הצלעות שבקצוות';
      if (near(v, 4 * a)) return 'זה ההיקף של ריבוע אחד';
      if (near(v, k * a)) return 'זה האורך של צד אחד בלבד';
      return 'סופרים רק את הצלעות שנמצאות מסביב לצורה, בלי הקווים שבפנים';
    },
  });
  c.done1 = `מתקבל מלבן של [[${k * a}]] על [[${a}]], וההיקף הוא ${cm(P)}`;
  c.ask = `סכום ההיקפים של [[${k}]] הריבועים הוא ${cm(all)}. למה ההיקף של הצורה קטן ממנו?`;
  const two = others(k, place, r), no = pick(r, Object.keys(WHY_NOT));
  c.opts = shuffle(r, [...[n, ...two].map((x) => ({ key: `n${x}`, text: SAY(x) })), { key: no, text: WHY_NOT[no] }]);
  c.right = `n${n}`;
  c.why = `[[${n}]] צלעות של [[${a}]] הן [[${n * a}]], ואכן [[${all} - ${n * a} = ${P}]]`;
  c.wrong = (x) => {
    if (x === 'short') return `אורך הצלעות לא השתנה: כל צלע היא עדיין [[${a}]]`;
    if (x === 'area') return 'השטח של כל הריבועים יחד לא השתנה, כי אין ביניהם חפיפה';
    const m = Number(x.slice(1));
    if (m === k - 1) return 'זה מספר הקווים הפנימיים. כל קו כזה הוא צלע של שני ריבועים';
    if (m === k) return 'זה מספר הריבועים. צריך לספור את הצלעות שבפנים';
    if (m === 2 * k) return 'לכל אחד משני הריבועים שבקצוות יש רק צלע אחת בפנים, לא שתיים';
    return `[[${m}]] הוא מספר כל הצלעות של הריבועים, וחלק מהן נמצאות מסביב`;
  };
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['small', 'mid', 'big'], make: makeCard, prefix: 'sr' });
