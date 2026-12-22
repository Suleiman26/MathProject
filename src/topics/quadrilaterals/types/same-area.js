/* qtype qd-2-2-b "אותו שטח, היקף אחר": every rectangle with whole sides and one area, drawn to one scale → the perimeter of each;
   then another area, only in words: which of its four rectangles has the smallest (or the largest, by turns) perimeter. */
import { pick, shuffle } from '../../equations-advanced/more-kit.js';
import { textBox } from '../../../components/geo/geo-core.js';
import { checkNums, deck } from './qd-kit.js';
import { cm2, near } from './measures.js';

export const TEXT = {
  title: 'אותו שטח, היקף אחר', label1: '1. ההיקף של כל מלבן', label2: '2. ובשטח אחר?',
  lesson: 'גם כשהשטח שווה, ההיקף יכול להיות שונה: ככל שהמלבן קרוב יותר לריבוע, ההיקף קטן יותר',
};
export const pairs = (S) => { const out = []; for (let w = 1; w * w <= S; w++) if (S % w === 0) out.push([w, S / w]); return out; };
export const AREAS = [12, 16, 18, 20, 24, 28, 30, 32, 40, 42, 44, 45, 50, 52, 54, 56];
export const NEXT = [24, 30, 40, 42, 54, 56, 64, 66, 70, 78, 88];      // four rectangles each

/* ── the drawing: the longest rectangle above, the others under it from right to left. One scale for all. px, 288 wide ── */
const W = 288, SIDE = 26, TOP = 12, UNDER = 21, GAPY = 12, SZ = 14;
export function draw2(S) {
  const P = pairs(S), rest = P.slice(1), room = W - SIDE * rest.length - 18;
  const u = Math.min(18, 70 / rest[rest.length - 1][0], (W - 2 * SIDE) / P[0][1], room / rest.reduce((s, p) => s + p[1], 0));
  const rects = [], place = (p, x, y) => rects.push({ p, x, y, w: p[1] * u, h: p[0] * u });
  place(P[0], (W - P[0][1] * u) / 2, TOP);
  const y2 = TOP + u + UNDER + GAPY, hi = rest[rest.length - 1][0] * u, used = rest.reduce((s, p) => s + p[1] * u, 0) + SIDE * (rest.length - 1);
  // right to left: the second pair is the rightmost one
  let x = W - (W - used - 12) / 2;
  for (const p of rest) { x -= p[1] * u; place(p, x, y2 + hi - p[0] * u); x -= SIDE; }
  const texts = rects.flatMap((q) => [[q.p[1], q.x + q.w / 2, q.y + q.h + 12], [q.p[0], q.x - 5 - textBox(q.p[0], SZ).w / 2, q.y + q.h / 2]].map(([t, tx, ty]) => ({ t: String(t), x: tx, y: ty, ...textBox(t, SZ) })));
  return { W, H: Math.ceil(y2 + hi + UNDER + 4), u, rects, texts };
}
export const nameOf = ([w, l]) => `[[${w}]] על [[${l}]]`;

export function makeCard(r, kind, key) {
  const his = kind === 'his', max = kind === 'max', S = his ? 24 : pick(r, AREAS);
  const S2 = his ? 54 : pick(r, NEXT.filter((x) => x !== S)), P = pairs(S), P2 = pairs(S2), per = (p) => 2 * (p[0] + p[1]);
  const c = { key, kind, S, S2, max, pairs: P, pairs2: P2, pic: draw2(S), sig: `${S},${S2},${max}` };
  c.text = `לפניכם כל המלבנים ששטחם ${cm2(S)} ואורכי הצלעות שלהם מספרים שלמים. חשבו את ההיקף של כל אחד`;
  c.picLabel = `מלבנים ששטחם ${S}: ${P.map(([w, l]) => `${w} על ${l}`).join(', ')}`;
  const ans = P.map(per);
  c.check1 = checkNums(c, 1, {
    answers: ans, names: P.map((p) => ({ t: `היקף של ${nameOf(p)}`, m: true })),
    msg: (i, v) => {
      const [w, l] = P[i];
      if (near(v, w + l)) return 'זה אורך ועוד רוחב. בהיקף יש שניים מכל אחד';
      if (near(v, S)) return 'זה השטח. כאן מחפשים את ההיקף';
      if (near(v, 2 * w + l) || near(v, 2 * l + w)) return 'אלה רק שלוש צלעות. חסרה עוד אחת';
      if (near(v, 2 * S)) return 'זה פעמיים השטח. להיקף מחברים אורך ורוחב, וכופלים ב-[[2]]';
      if (ans.some((x) => near(x, v))) return 'זה ההיקף של מלבן אחר בציור';
      return 'מחברים אורך ורוחב, וכופלים ב-[[2]]';
    },
  });
  const sq = (p) => (p[0] === p[1] ? ' (גם ריבוע הוא מלבן)' : ''), low = P[P.length - 1];
  c.done1 = `ההיקף הקטן ביותר הוא [[${per(low)}]], של המלבן ${nameOf(low)}${sq(low)}`;
  c.ask = `עכשיו השטח הוא ${cm2(S2)}. לאיזה מלבן יש ההיקף ה${max ? 'גדול' : 'קטן'} ביותר?`;
  c.opts = shuffle(r, P2).map((p) => ({ key: String(p[0]), text: nameOf(p) }));
  const best = max ? P2[0] : P2[P2.length - 1];
  c.right = String(best[0]);
  c.why = `אורך ועוד רוחב הם [[${best[0]} + ${best[1]} = ${best[0] + best[1]}]], הסכום ה${max ? 'גדול' : 'קטן'} ביותר`;
  c.wrong = (k) => { const p = P2.find((x) => String(x[0]) === k); return `ההיקף של המלבן הזה הוא [[${per(p)}]], ויש מלבן עם היקף ${max ? 'גדול' : 'קטן'} יותר`; };
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['min', 'max'], make: makeCard, prefix: 'sa' });
