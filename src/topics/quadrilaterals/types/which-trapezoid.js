/* qtype qd-5-1-f "איזה טרפז זה?": six cards, each the four angles of ABCD, where AD and BC should be the parallel sides. General, isosceles, right
   or no trapezoid at all? AD ∥ BC exactly when the two angles at one leg add up to 180° (∢A + ∢B). Never a parallelogram, and in a "no trapezoid" card
   the other two sides are not parallel either (∢A + ∢D is not 180°). Every card adds up to 360°. Pure, no React. Screen: ./WhichTrapezoid.jsx */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { card, deg, SHARP } from './four-angles.js';

export const TEXT = {
  title: 'איזה טרפז זה?', label: 'מיון הכרטיסים',
  text: 'בכל כרטיס ארבע הזוויות של מרובע אחר, וכל זווית כתובה בפינה שלה. הצלעות [[AD]] ו-[[BC]] אמורות להיות הבסיסים המקבילים.',
  ask: 'איזה מרובע מתאים לזוויות שבכרטיס?',
  lesson: 'הבסיסים מקבילים כשהזוויות ליד אותה שוק משלימות ל-[[180°]], ואת סוג הטרפז רואים מהזוויות ליד אותו בסיס',
};
export const BOXES = [{ id: 'gen', title: 'טרפז כללי' }, { id: 'iso', title: 'טרפז שווה-שוקיים' }, { id: 'right', title: 'טרפז ישר-זווית' }, { id: 'none', title: 'לא טרפז' }];
const wide = (r, x) => (r() < 0.5 ? x : 180 - x);
export const isTrap = ([A, B]) => A + B === 180;
export const okNone = ([A, B, C, D]) => Math.abs(A + B - 180) >= 5 && Math.abs(A + D - 180) >= 5 && [A, B, C, D].every((x) => x >= 40 && x <= 140);
export const MAKE = {
  iso: (r) => { const x = wide(r, pick(r, SHARP)); return card([x, 180 - x, 180 - x, x], 'iso'); },
  right: (r) => { const x = wide(r, pick(r, SHARP)); return card(r() < 0.5 ? [90, 90, 180 - x, x] : [x, 180 - x, 90, 90], 'right'); },
  gen: (r) => { for (;;) { const x = wide(r, pick(r, SHARP)), y = wide(r, pick(r, SHARP)); if (Math.abs(x - y) >= 5 && Math.abs(x + y - 180) >= 5) return card([x, 180 - x, 180 - y, y], 'gen'); } },
  /* three false friends: equal angles at one base (his 80, 95, 105, 80) · one or two right angles · angles one step away from a trapezoid */
  noneBase: (r) => { for (;;) { const x = wide(r, pick(r, SHARP)), d = pick(r, [5, 10, 15, 20, 25, -5, -10, -15, -20, -25]), v = [x, 180 - x + d, 180 - x - d, x]; const w = r() < 0.5 ? v : [v[1], v[0], v[3], v[2]]; if (okNone(w)) return card(w, 'none'); } },
  noneRight: (r) => { for (;;) { const x = wide(r, pick(r, SHARP)), y = wide(r, pick(r, SHARP)), v = shuffle(r, [90, x, y, 270 - x - y]); if (okNone(v)) return card(v, 'none'); } },
  noneNear: (r) => { for (;;) { const x = wide(r, pick(r, SHARP)), y = wide(r, pick(r, SHARP)), d = pick(r, [5, 10, 15, -5, -10, -15]), v = [x, 180 - x + d, 180 - y - d, y]; if (okNone(v) && new Set(v).size === 4 && !v.includes(90)) return card(v, 'none'); } },
};
const NONE = ['noneBase', 'noneRight', 'noneNear'];
const SPLITS = ['2-2-1-1', '2-1-2-1', '2-1-1-2', '1-2-2-1', '1-2-1-2', '1-1-2-2', '1-1-1-3'];
export function makeCard(r, split, key) {
  const n = split.split('-').map(Number), out = [], no = shuffle(r, NONE);
  BOXES.forEach((b, i) => {
    for (let k = 0; k < n[i]; k++) { let c; do c = MAKE[b.id === 'none' ? no[k] : b.id](r); while (out.some((x) => x.v.join() === c.v.join())); out.push(c); }
  });
  const cards = shuffle(r, out).map((c, k) => ({ id: `c${k}`, ...c }));
  return { key, split, cards, sig: cards.map((c) => c.v.join()).sort().join('/') };
}
/** a true reason, never the name of the right box */
export function why(c, said) {
  const [A, B, C, D] = c.v, line = (n, x, y) => `[[∢${n[0]}]] ו-[[∢${n[1]}]] הן [[${x}]] ו-[[${y}]] מעלות`;
  if (c.box === 'none') return `${line('AB', A, B)}. הן ליד אותה שוק, ולא משלימות ל-[[180°]]`;
  if (said === 'none') return `${line('AB', A, B)}. הן ליד אותה שוק, וכן משלימות ל-[[180°]]`;
  if (said === 'right') return 'אין בכרטיס הזה זווית של [[90°]]';
  if (said === 'iso') return `${line('AD', A, D)}. הן ליד אותו בסיס, והן שונות`;
  return c.box === 'iso' ? 'הבסיסים מקבילים, אבל יש שם מדויק יותר. השוו בין הזוויות ליד אותו בסיס' : 'הבסיסים מקבילים, אבל יש שם מדויק יותר. בדקו כמה מעלות בכל זווית';
}
/** Sulaiman's four cards first, with two more */
const HIS = [card([70, 110, 110, 70], 'iso'), card([80, 95, 105, 80], 'none'), card([75, 105, 120, 60], 'gen'), card([90, 90, 120, 60], 'right'), card([125, 55, 55, 125], 'iso'), card([90, 100, 110, 60], 'none')];
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, SPLITS), makeCard, 'wt'); let first = true;
  return () => { if (!first) return deal(); first = false; return { key: 'wt-his', split: '1-2-1-2', cards: HIS.map((c, i) => ({ id: `c${i}`, ...c })), sig: 'his' }; };
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
