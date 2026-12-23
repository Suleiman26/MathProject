/* qtype tri-3-3-e "שלשות בזוגות": five or six pairs of legs; which of the three hypotenuses belongs to each one, or none of them? One of the three
   numbers is always the plain SUM of a pair on the screen (3 and 4 → 7). Whole-number triples (right.js). Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { TRIPLES } from './right.js';

export const TEXT = {
  title: 'שלשות בזוגות', label: 'מתאימים יתר לניצבים',
  ask: 'בכל כרטיס שני ניצבים של משולש ישר זווית. לאיזה יתר הם מתאימים?',
  hint: 'אפשר לשים כמה כרטיסים באותו מקום, ומקום יכול להישאר ריק',
  lesson: 'סכום ריבועי הניצבים שווה לריבוע היתר. כדאי לזכור שלשות כמו [[3, 4, 5]] וגם [[5, 12, 13]]',
};
export const NONE = 'none';
const HYPS = [...new Set(TRIPLES.map((t) => t[2]))];
/** the three numbers: '17' = 5 + 12, and also the hypotenuse of 8, 15 · '25' = a hypotenuse of two pairs, with a sum that is no hypotenuse ·
    'two' = a sum and two hypotenuses of one pair each. (With hypotenuses up to 30 only 25 has two pairs, and only 17 is both.) */
export const KINDS = ['17', '17', '25', '25', 'two'];
const SUMS = TRIPLES.filter(([a, b]) => !HYPS.includes(a + b));

/** shortcuts without squares; a round that one of them solves is dealt again. Each one → the number it taps, or undefined = no box */
export const LAZY = {
  'the sum of the two': (a, b, nums) => nums.find((n) => n === a + b),
  'the first box over the long leg': (a, b, nums) => nums.find((n) => n > Math.max(a, b)),
  'the first box over the long leg, if it is near': (a, b, nums) => nums.find((n) => n > Math.max(a, b) && n <= Math.max(a, b) + 6),
};
export function makeCard(r, kind, key) { let c; do c = deal(r, kind, key); while (Object.values(LAZY).some((f) => c.cards.every((x) => (f(x.a, x.b, c.nums) ?? null) === (c.nums.includes(x.c) ? x.c : null)))); return c; }
function deal(r, kind, key) {
  const trap = kind === '17' ? TRIPLES.find((t) => t[2] === 13 && t[0] === 5) : pick(r, SUMS), sum = trap[0] + trap[1];
  const other = shuffle(r, HYPS.filter((h) => h !== 17 && h !== 25 || kind === '17' && h === 25));
  const nums = [sum, ...(kind === '25' ? [25, other[0]] : other.slice(0, 2))].sort((a, b) => a - b);
  const fit = TRIPLES.filter((t) => nums.includes(t[2])), out = shuffle(r, TRIPLES.filter((t) => !nums.includes(t[2]) && t !== trap));
  const cards = [...fit]; if (!fit.includes(trap)) cards.push(trap);
  const n = kind === 'two' || (fit.length < 4 && r() < 0.5) ? 5 : 6;
  cards.push(...out.slice(0, n - cards.length));
  return {
    key, kind, nums, sum, sig: `${nums}|${cards.map((t) => t.join('.')).sort()}`,
    boxes: [...nums.map((x) => ({ id: `h${x}`, title: `יתר [[${x}]]` })), { id: NONE, title: 'אין כאן יתר מתאים' }],
    cards: shuffle(r, cards).map(([a, b, c], i) => {
      const [p, q] = r() < 0.5 ? [a, b] : [b, a];
      return { id: `c${i}`, box: nums.includes(c) ? `h${c}` : NONE, a: p, b: q, c, text: `[[${p}]] ו-[[${q}]]`, say: `ניצבים ${p} ו-${q}`, ...(nums.includes(c) ? {} : { note: `היתר: [[${c}]]` }) };
    }),
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'tp');
/** the reason: the student's own box is tried in the theorem; the right hypotenuse itself is never said */
export function why({ a, b, c }, said) {
  const sq = `[[${a}^2 + ${b}^2 = ${c * c}]]`;
  if (said === NONE) return `${sq}, ויש כאן יתר שזה הריבוע שלו`;
  const n = Number(said.slice(1));
  return n === a + b ? `[[${a} + ${b} = ${n}]], אבל מחברים את הריבועים ולא את האורכים` : `${sq}, אבל [[${n}^2 = ${n * n}]]`;
}
export const spec = (it) => ({ cards: it.cards, boxes: it.boxes, why, layout: 'stack' });

/** the line at the end: how long it took and how many wrong checks (nothing after "הצגת התשובה", no time after 20 minutes) */
export function endLine(ms, wrong) {
  const s = Math.max(1, Math.round(ms / 1000)), m = wrong === 0 ? 'בלי טעויות' : wrong === 1 ? 'טעות אחת' : wrong === 2 ? 'שתי טעויות' : `[[${wrong}]] טעויות`;
  return s > 1200 ? m : `זמן: [[${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}]] דקות, ${m}`;
}
