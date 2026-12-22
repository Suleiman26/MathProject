/* qtype tri-3-6-f "איזו זווית נתונה?": one angle of an isosceles triangle has the size v; six cards say WHERE it is. Which three angles does
   the triangle have? v can be the apex or a base angle (even, under 90, never 60), so a card that does not say which one leaves both open.
   Sorting into three boxes (src/components/sort). Pure, no React. card: { id, box, head, tail, say } (two lines) */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'איזו זווית נתונה?', label: 'מיון הניסוחים',
  lesson: 'קודם שואלים איפה הזווית הנתונה: זווית הראש מופיעה במשולש פעם אחת, וזווית הבסיס מופיעה פעמיים',
};
export const VALUES = Array.from({ length: 31 }, (_, i) => 20 + 2 * i).filter((v) => v !== 60);   // 20, 22 … 80
const TENS = VALUES.filter((v) => v % 10 === 0);

/** the wordings: which angle each one means (apex, base, or it does not say) */
export const WORDS = {
  apex: [['הזווית', 'בין שתי השוקיים'], ['הזווית', 'מול הבסיס'], ['הזווית', 'שאינה זווית בסיס'], ['זווית הראש', 'של המשולש']],
  base: [['הזווית', 'ליד הבסיס'], ['הזווית', 'מול אחת השוקיים'], ['אחת הזוויות', 'השוות'], ['הזווית', 'בין שוק לבסיס'], ['זווית', 'שאינה זווית הראש']],
  unk: [['אחת מזוויות', 'המשולש'], ['זווית', 'ליד אחת השוקיים'], ['אחת הזוויות', 'החדות'], ['זווית', 'שקטנה מ-[[90°]]']],
};
/** the three angles, the smallest first */
export const anglesOf = (v, where) => (where === 'apex' ? [v, 90 - v / 2, 90 - v / 2] : [v, v, 180 - 2 * v]).sort((a, b) => a - b);
const plain = (t) => t.replace(/\[\[|\]\]/g, '');
const list = (a) => a.map((x) => `${x}°`).join(', ');

/** shortcuts that read one word only; a round that one of them solves is dealt again */
export const LAZY = {
  'one word: בסיס = base, שוק or ראש = apex': (t) => (/בסיס/.test(t) ? 'base' : /שוק|ראש/.test(t) ? 'apex' : 'unk'),
  'one word: שוק = base, בסיס or ראש = apex': (t) => (/שוק/.test(t) ? 'base' : /בסיס|ראש/.test(t) ? 'apex' : 'unk'),
  'הזווית = apex, the rest open': (t) => (/^(הזווית|זווית הראש)/.test(t) ? 'apex' : 'unk'),
  'הזווית = base, ראש = apex, the rest open': (t) => (/ראש/.test(t) ? 'apex' : /^הזווית/.test(t) ? 'base' : 'unk'),
};
const WHERE = { apex: 'היא זווית הראש', base: 'היא זווית בסיס' };
/** the reason: what the wording says about the place of the angle, never the three sizes */
export function why(c, said) {
  const name = `"${c.head} ${c.tail}"`;
  if (c.box === 'unk') return `${name}: לא נאמר אם זו זווית הראש או זווית בסיס`;
  if (said === 'unk') return `${name} ${WHERE[c.box]}, ולכן אפשר לחשב את שתי האחרות`;
  return `${name} ${WHERE[c.box]}. ${c.box === 'apex' ? 'במשולש יש רק אחת כזאת' : 'במשולש יש שתיים שוות כאלה'}`;
}
const SPLITS = ['2-2-2', '2-2-2', '1-2-3', '1-3-2', '2-1-3', '2-3-1', '3-1-2', '3-2-1'];

export function makeCard(r, split, key) {
  const v = pick(r, r() < 0.5 ? TENS : VALUES), n = split.split('-').map(Number);
  let cards;
  do {
    cards = shuffle(r, ['apex', 'base', 'unk'].flatMap((b, i) => shuffle(r, WORDS[b]).slice(0, n[i]).map(([head, tail]) => ({ box: b, head, tail, say: plain(`${head} ${tail}`) })))).map((c, i) => ({ id: `c${i}`, ...c }));
  } while (Object.values(LAZY).some((f) => cards.every((c) => f(c.say) === c.box)));
  const known = shuffle(r, ['apex', 'base']).map((b) => ({ id: b, title: `הזוויות: [[${list(anglesOf(v, b))}]]` }));
  return {
    key, v, cards, boxes: [...known, { id: 'unk', title: 'אי אפשר לדעת' }],
    ask: `במשולש שווה שוקיים יש זווית של [[${v}°]], וכל כרטיס אומר איפה היא. מהן שלוש הזוויות של המשולש?`,
    sig: `${v}|${known[0].id}|${cards.map((c) => c.say).sort().join('|')}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, SPLITS), makeCard, 'wa');
export const spec = (it) => ({ cards: it.cards, boxes: it.boxes, why, layout: 'stack' });
