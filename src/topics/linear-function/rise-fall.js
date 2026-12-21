/* "עולה, יורד או אופקי" (qtypes lf-6-2-e), tab "תרגול נוסף" of chapter "6. משוואת y=mx+b" (sort plan 2026-12-21).
   Six line equations, no graph, three boxes. Pure logic, no React. Tests: node --test src/topics/linear-function/rise-fall.test.mjs
   Cards: y = mx + b, y = b + mx (the free number first), y = x, y = -x, y = b; m in ±1..±5, ±0.5, b in ±1..±8.
   Horizontal cards 0 : 1 : 2 on 10 : 50 : 40% of the rounds. Every round holds the two traps:
     the free number first with the other sign (3 - 2x, -3 + 2x): "the first sign / number I see" fails;
     a rising line with a minus in it (2x - 3, -3 + 2x): "a minus → falls" fails.
   And a card where "the sign between the two parts" fails (2x - 3, -2x + 3, -x), and one where "the free number's sign, reversed" fails (2x + 3). */
import { ri, pick, shuffle, lineStr } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'עולה, יורד או אופקי',
  label: 'מיון הישרים',
  ask: 'איך נראה כל ישר? מיינו בלי לצייר',
  lesson: 'מסתכלים רק על המספר שכופל את [[x]], גם כשהוא לא כתוב ראשון. אין [[x]]? הישר אופקי',
};
export const BOXES = [{ id: 'up', title: 'עולה' }, { id: 'down', title: 'יורד' }, { id: 'flat', title: 'אופקי' }];
const SIZES = [0.5, 1, 1, 2, 2, 3, 3, 4, 5];

export const card = (m, b, flip) => ({
  math: m ? lineStr(m, b, flip) : `y = ${b}`, m, b, box: m > 0 ? 'up' : m < 0 ? 'down' : 'flat', note: `[[m = ${m}]]`,
});
const round = (cards) => ({ cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: cards.map((c) => c.math).sort().join('|') });
const nzb = (r) => pick(r, [-1, 1]) * ri(r, 1, 8);
const isOther = (c) => !!c.m && /^y = -?\d+ [+-] /.test(c.math) && Math.sign(c.b) !== Math.sign(c.m);
const isUpMinus = (c) => c.m > 0 && c.b < 0;
const isMid = (c) => !!c.m && (/ - /.test(c.math) !== (c.m < 0));
const isSame = (c) => !!c.b && Math.sign(c.b) === Math.sign(c.m);

export function make(r = Math.random) {
  for (;;) {
    const u = r(), flats = u < 0.1 ? 0 : u < 0.6 ? 1 : 2, out = [];
    for (let i = 0; i < 6; i++) {
      if (i < flats) { out.push(card(0, nzb(r))); continue; }
      const up = r() < 0.54, m = (up ? 1 : -1) * pick(r, SIZES);
      // mostly the other sign in front of b, and b often first: the two traps (rates in the test)
      const b = ri(r, 1, 8) * (r() < (up ? 0.86 : 0.25) ? -1 : 1);
      out.push(Math.abs(m) === 1 && r() < 0.2 ? card(m, 0) : card(m, b, r() < 0.54));
    }
    if (new Set(out.map((c) => c.math)).size < 6 || !out.some(isOther) || !out.some(isUpMinus) || !out.some(isMid) || !out.some(isSame)) continue;
    const ups = out.filter((c) => c.box === 'up').length;
    if (ups < 1 || ups > 4 || 6 - flats - ups > 4) continue;
    return round(shuffle(r, out));
  }
}
/** Sulaiman's example, plus y = -2 */
export const FIRST = [round([card(2, -3), card(-1, 4), card(0, 5), card(-2, 3, true), card(1, -4, true), card(0, -2)])];

export function why(c, said) {
  if (!c.m) return `אין כאן [[x]]: [[y]] שווה תמיד [[${c.b}]]`;
  if (said === 'flat') return 'יש כאן [[x]], ולכן [[y]] משתנה כשה-[[x]] משתנה';
  if (c.m === 1) return 'לפני [[x]] אין מספר ואין מינוס: כשה-[[x]] גדל, גם [[y]] גדל';
  if (c.m === -1) return 'לפני [[x]] יש רק מינוס: כשה-[[x]] גדל, [[y]] קטן';
  return `המספר שכופל את [[x]] הוא [[${c.m}]], ${c.m > 0 ? 'חיובי' : 'שלילי'}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });
export const deck = (deal) => firstThen(FIRST, deal);
