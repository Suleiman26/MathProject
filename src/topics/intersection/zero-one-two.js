/* "אפס, אחת או שתיים" (qtypes ix-3-2-e), tab "תרגול נוסף" of chapter "3. פרבולה–פרבולה" (sort plan 2026-12-21, batch 2).
   Four pairs of parabolas, three boxes: how many common points. Pure logic, no React.
   Tests: node --test src/topics/intersection/zero-one-two.test.mjs
   Families (f, g = [a, b, c]; the order inside a pair is random; what is left after comparing is the card's note):
     none  same   x^2 + 3 | x^2 - 1      x^2 cancels, 3 = -1
           apart  x^2 + 1 | -x^2 - 1     x^2 = -1
           wide0  x^2 | 2x^2 + 3         x^2 = -3
     one   slide  x^2 | x^2 - 2x         x^2 cancels, -2x = 0
           touch  x^2 + 2 | -x^2 + 2     x^2 = 0
           wide1  x^2 | 3x^2             x^2 = 0
     two   lens   -x^2 + 2 | x^2         x^2 = 1
           wide2  x^2 + 4 | 2x^2         x^2 = 4
           root   x^2 | 2x^2 - 3x        x^2 - 3x = 0   (added to the plan: else "there is a bx → one point" always holds)
   Every round: a "slide" ("the same number before x^2 → no points" fails) and an apart / touch ("one opens up and one down
   → two points" fails). */
import { poly } from '../new/core.js';
import { ri, pick, shuffle, sumStr } from '../linear-function/more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'אפס, אחת או שתיים',
  label: 'מיון לפי נקודות משותפות',
  ask: 'כמה נקודות משותפות יש לכל זוג פרבולות?',
  lesson: 'משווים בין שתי הפונקציות ובודקים מה נשאר: כמה פתרונות יש למשוואה, כך מספר הנקודות',
};
export const BOXES = [{ id: 'none', title: 'אין נקודות' }, { id: 'one', title: 'נקודה אחת' }, { id: 'two', title: 'שתי נקודות' }];
const KIND = { same: 'none', apart: 'none', wide0: 'none', slide: 'one', touch: 'one', wide1: 'one', lens: 'two', wide2: 'two', root: 'two' };
const eqOf = (l, v) => `${sumStr(l)} = ${v}`;

/** left = the equation that is left, or null when the x's are gone too (then lost = "3 = -1") */
export function card(kind, f, g) {
  const [a, b, c] = f.map((v, i) => g[i] - v), out = { kind, box: KIND[kind], f, g };
  const gone = f[0] === g[0] ? sumStr([[f[0], 'x^2']]) : null;
  if (gone) Object.assign(out, b ? { gone, left: eqOf([[g[1] - f[1], 'x']], f[2] - g[2]) } : { gone, lost: `${f[2]} = ${g[2]}` });
  else out.left = b ? eqOf([[1, 'x^2'], [b / a, 'x']], -c / a) : `x^2 = ${-c / a || 0}`;
  const [p, q] = [f, g].map((v) => `y = ${poly(v)}`);
  out.lines = [p, q];
  out.text = `[[${p}]] וגם [[${q}]]`;
  out.say = `הזוג ${[p, q].join(' וגם ').replace(/-/g, '−').replace(/\^2/g, '²')}`;
  out.note = out.left ? `[[${out.left}]]` : `[[${gone}]] מתבטל`;
  return out;
}
const nz = (r, a, b) => { let v; do { v = ri(r, a, b); } while (!v); return v; };
const MAKE = {
  same: (r) => { const a = pick(r, [1, 1, -1, 2]), c = ri(r, -5, 5); return [[a, 0, c], [a, 0, c + nz(r, -5, 5)]]; },
  apart: (r) => { const c = ri(r, -4, 3); return [[1, 0, c + 2 * ri(r, 1, 3)], [-1, 0, c]]; },
  wide0: (r) => { const c = ri(r, -4, 4); return [[1, 0, c], [2, 0, c + ri(r, 1, 5)]]; },
  slide: (r) => { const a = pick(r, [1, 1, -1]), b = nz(r, -4, 4); return [[a, 0, r() < 0.5 ? 0 : b * pick(r, [-1, 1])], [a, b, 0]]; },
  touch: (r) => { const c = ri(r, -5, 5); return [[1, 0, c], [-1, 0, c]]; },
  wide1: (r) => { const c = ri(r, -4, 4); return [[1, 0, c], [pick(r, [2, 3]), 0, c]]; },
  lens: (r) => { const c = ri(r, -5, 4); return [[-1, 0, c + 2 * pick(r, [1, 1, 4])], [1, 0, c]]; },
  wide2: (r) => { const c = ri(r, -5, 2); return [[1, 0, c + pick(r, [1, 4, 9])], [2, 0, c]]; },
  root: (r) => [[1, 0, 0], [2, nz(r, -5, 5), 0]],
};
const REST = ['same', 'same', 'apart', 'wide0', 'wide0', 'wide1', 'lens', 'lens', 'lens', 'wide2', 'wide2', 'root', 'root', 'root', 'root', 'root'];
const round = (cards) => ({ cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: cards.map((c) => [...c.lines].sort().join('&')).sort().join('|') });

export function make(r = Math.random) {
  for (;;) {
    const kinds = ['slide', pick(r, ['apart', 'apart', 'touch']), pick(r, REST), pick(r, REST)];
    if (kinds[2] === kinds[3]) continue;
    const out = kinds.map((k) => { const [f, g] = MAKE[k](r); return r() < 0.5 ? card(k, f, g) : card(k, g, f); });
    if (out.some((c) => c.lines.some((l) => l.replace('^', '').length > 12)) || new Set(out.map((c) => [...c.lines].sort().join())).size < 4) continue;
    if (out.every((c) => (c.f[2] === c.g[2] ? 'one' : 'two') === c.box)) continue;      // the free numbers alone would do it
    return round(shuffle(r, out));
  }
}
/** Sulaiman's four pairs */
export const FIRST = [round([card('apart', [1, 0, 1], [-1, 0, -1]), card('lens', [1, 0, 0], [-1, 0, 2]), card('same', [1, 0, 3], [1, 0, -1]), card('slide', [1, 0, 0], [1, -2, 0])])];

/** what comparing (or the picture) gives for this pair, never how many points that makes */
export function why(c) {
  const at = `[[${c.lines[0]}]] ו-[[${c.lines[1]}]]:\n`;
  if (c.gone) return `${at}${c.left ? `משווים, [[${c.gone}]] מתבטל ונשאר [[${c.left}]]` : `משווים, [[${c.gone}]] מתבטל ונשאר [[${c.lost}]]`}`;
  if (c.f[0] === -c.g[0]) {
    const [up, down] = c.f[0] > 0 ? [c.f, c.g] : [c.g, c.f];
    return `${at}אחת פתוחה למעלה מהקודקוד [[(0, ${up[2]})]], והשנייה פתוחה למטה מהקודקוד [[(0, ${down[2]})]]`;
  }
  const k = c.kind === 'root' ? null : Number(c.left.split(' = ')[1]);
  const more = k === null ? ', ואפשר להוציא [[x]] מחוץ לסוגריים' : k < 0 ? ', וריבוע אף פעם לא שלילי' : k > 0 ? ', ובודקים גם מספר שלילי' : ', ובודקים איזה מספר בריבוע נותן [[0]]';
  return `${at}משווים, מסדרים ונשאר [[${c.left}]]${more}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });
export const deck = (deal) => firstThen(FIRST, deal);
