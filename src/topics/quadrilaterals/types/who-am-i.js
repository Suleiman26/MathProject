/* qtype qd-6-2-f "מי אני?": small quadrilaterals with nothing but marks (equal sides, parallel sides, right angles) → the most exact name.
   Two sorting steps, because six boxes do not fit a phone: 1 ריבוע / מלבן / מעוין / מקבילית · 2 מקבילית / טרפז / דלתון.
   Every drawing really is what its marks say, and never looks like more. A square is a rectangle, a rhombus and a parallelogram too: so the
   question is the MOST exact name, and a reason says so. Pure, no React. Screen: ./WhoAmI.jsx */
import { deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { MATCH_NOTE } from '../../../components/sort/sort-core.js';
import { para, rhomb, trap, kite, withAngles } from './qd-kit.js';

export const TEXT = {
  title: 'מי אני?', label1: '1. ארבעה שמות', label2: '2. שלושה שמות',
  text: 'בכל כרטיס מרובע אחר. קוראים רק את הסימונים: קווים זהים מסמנים צלעות שוות, חצים זהים מסמנים צלעות מקבילות, וריבוע קטן מסמן זווית ישרה.',
  ask: 'מה השם המדויק ביותר של כל מרובע לפי הסימונים?',
  lesson: 'השם המדויק ביותר הוא השם שמשתמש בכל הסימונים שבציור',
};
export const NAME = { sq: 'ריבוע', re: 'מלבן', rh: 'מעוין', pa: 'מקבילית', tr: 'טרפז', ki: 'דלתון' };
export const BOXES = [['sq', 're', 'rh', 'pa'], ['pa', 'tr', 'ki']].map((l) => l.map((id) => ({ id, title: NAME[id] })));

const right = (f, names) => withAngles(f, Object.fromEntries([...names].map((n) => [n, { right: true }])));
const four = (f) => ({ ...f, sides: ['AB', 'BC', 'CD', 'DA'].map((s) => ({ a: s[0], b: s[1], ticks: 1 })) });
/** the ways to mark a shape: [what is read aloud, the figure from its measures]. sh = one of SHAPE[box] */
export const MARKS = {
  sq: {
    one: ['ארבע צלעות מסומנות כשוות וזווית ישרה אחת', () => right(four(para({ A: 90, ab: 1, bc: 1 }, { marks: 'none' })), 'B')],
    all: ['ארבע צלעות מסומנות כשוות וארבע זוויות ישרות', () => right(four(para({ A: 90, ab: 1, bc: 1 }, { marks: 'none' })), 'ABCD')],
    two: ['ארבע צלעות מסומנות כשוות ושתי זוויות ישרות', () => right(four(para({ A: 90, ab: 1, bc: 1 }, { marks: 'none' })), 'AB')],
  },
  re: {
    all: ['ארבע זוויות ישרות', ([k]) => right(para({ A: 90, ab: 1, bc: k }, { marks: 'none' }), 'ABCD')],
    ticks: ['שני זוגות של צלעות נגדיות מסומנות כשוות וזווית ישרה אחת', ([k]) => right(para({ A: 90, ab: 1, bc: k }, { marks: 'ticks' }), 'B')],
    par: ['שני זוגות של צלעות נגדיות מסומנות כמקבילות וזווית ישרה אחת', ([k]) => right(para({ A: 90, ab: 1, bc: k }, { marks: 'par' }), 'C')],
  },
  rh: {
    ticks: ['ארבע צלעות מסומנות כשוות', ([A, flat]) => rhomb({ A, pose: flat ? 'flat' : 'corner' })],
    both: ['ארבע צלעות מסומנות כשוות, ושתיים מהן גם כמקבילות', ([A]) => { const f = four(para({ A, ab: 1, bc: 1 }, { marks: 'none' })); return { ...f, sides: f.sides.map((s) => (s.a + s.b === 'BC' || s.a + s.b === 'DA' ? { ...s, par: 1 } : s)) }; }],
  },
  pa: {
    par: ['שני זוגות של צלעות נגדיות מסומנות כמקבילות', ([A, k]) => para({ A, ab: 1, bc: k }, { marks: 'par' })],
    ticks: ['שני זוגות של צלעות נגדיות מסומנות כשוות', ([A, k]) => para({ A, ab: 1, bc: k }, { marks: 'ticks' })],
  },
  tr: {
    par: ['זוג אחד של צלעות מסומנות כמקבילות', ([top, bottom, h, left]) => trap({ top, bottom, h, left })],
    right: ['זוג אחד של צלעות מסומנות כמקבילות ושתי זוויות ישרות', ([top, bottom, h]) => right(trap({ top, bottom, h, left: bottom - top }), 'AB')],
    legs: ['זוג אחד של צלעות מסומנות כמקבילות ושתי הצלעות האחרות מסומנות כשוות', ([top, bottom, h]) => trap({ top, bottom, h }, { marks: 'both' })],
  },
  ki: {
    ticks: ['שתי צלעות סמוכות מסומנות כשוות, וגם שתי הצלעות האחרות מסומנות כשוות', ([up, down, half]) => kite({ up, down, half })],
    right: ['שתי צלעות סמוכות מסומנות כשוות, גם שתי האחרות, ושתי זוויות ישרות', ([, , , k]) => right(kite({ up: 1, down: k * k, half: k }), 'RL')],
  },
};
/** the measures (the test checks every one of them with every way of marking, every tilt and both flips) */
export const SHAPE = {
  sq: [[1]], re: [[1.35], [1.5], [1.7]],
  rh: [[66, 1], [72, 1], [78, 1], [66, 0], [74, 0], [104, 1]],
  pa: [[62, 1.3], [68, 1.45], [75, 1.35], [75, 1.6], [112, 1.5]],
  tr: [[1.2, 1.9, 0.8, 0.17], [1.4, 2.3, 0.9, 0.18], [1.2, 2.4, 0.9, 0.24]],
  ki: [[0.5, 1.5, 0.62, 1.5], [0.45, 1.2, 0.9, 1.6], [0.55, 1.5, 0.66, 1.7]],
};
export const TILTS = [0, 15, -20];
export function figure(box, mark, shape, tilt, flip) {
  const f = MARKS[box][mark][1](shape), t = ((box === 'ki' ? 90 : 0) + tilt) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);   // a kite lies down: it is as big as the others
  return { ...f, points: Object.fromEntries(Object.entries(f.points).map(([n, [x0, y]]) => { const x = flip ? -x0 : x0; return [n, [x * c - y * s, x * s + y * c]]; })) };
}
const card = (r, box, mark) => {
  const shape = pick(r, SHAPE[box].filter((x) => !(mark === 'both' && !x[1]))), tilt = pick(r, TILTS), flip = r() < 0.5;
  return { box, mark, sh: `${shape}/${tilt}/${flip ? 1 : 0}`, fig: figure(box, mark, shape, tilt, flip), say: `מרובע, ${MARKS[box][mark][0]}` };
};
/** how many cards of each box: 5 cards in four boxes, 4 in three; a box may stay empty, none holds more ways than it has */
const SPLIT = [
  [[2, 1, 1, 1], [1, 2, 1, 1], [1, 1, 2, 1], [1, 1, 1, 2], [2, 1, 2, 0], [0, 2, 1, 2], [1, 0, 2, 2], [2, 2, 0, 1], [1, 2, 2, 0], [0, 1, 2, 2]],
  [[2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2, 0], [2, 0, 2], [0, 2, 2]],
];
function cards(r, k) {
  const n = pick(r, SPLIT[k]), out = [];
  BOXES[k].forEach((b, i) => { const ways = k && b.id === 'pa' && r() < 0.6 ? ['par', 'ticks'] : shuffle(r, Object.keys(MARKS[b.id]));   // step 2: arrows must not mean "trapezoid"
    for (const m of ways.slice(0, n[i])) out.push(card(r, b.id, m)); });
  return shuffle(r, out).map((c, i) => ({ id: `s${k}c${i}`, ...c }));
}
export function make(r, _kind, key) {
  const one = cards(r, 0), two = cards(r, 1);
  return { key, one, two, sig: [...one, ...two].map((c) => c.box + c.mark + c.sh).join('|') };
}
const MORE = 'השם נכון, אבל יש שם מדויק ממנו: ';
/** a true mark that the chosen name leaves out, or that it needs and is not there; never the name of the right box */
export function why(c, said) {
  const k = `${c.box}>${said}`;
  switch (k) {
    case 'sq>re': return `${MORE}מסומן גם שכל ארבע הצלעות שוות`;
    case 'sq>rh': return `${MORE}מסומנת גם זווית ישרה`;
    case 'sq>pa': return `${MORE}מסומנות גם ארבע צלעות שוות וגם זווית ישרה`;
    case 're>pa': return `${MORE}מסומנת גם זווית ישרה`;
    case 'rh>pa': return `${MORE}מסומן גם שכל ארבע הצלעות שוות`;
    case 're>sq': case 're>rh': return 'לא מסומן כאן שכל ארבע הצלעות שוות';
    case 'rh>sq': case 'rh>re': case 'pa>re': return 'לא מסומנת כאן זווית ישרה';
    case 'pa>sq': return 'לא מסומנת כאן זווית ישרה, ולא מסומן שכל הצלעות שוות';
    case 'pa>rh': return 'לא מסומן כאן שכל ארבע הצלעות שוות';
    case 'tr>pa': return 'מסומן כאן רק זוג אחד של צלעות מקבילות';
    case 'ki>pa': return 'הצלעות שמסומנות כשוות הן סמוכות, לא נגדיות';
    case 'pa>tr': return c.mark === 'par' ? 'מסומנים כאן שני זוגות של צלעות מקבילות, לא רק אחד' : 'מסומנים כאן שני זוגות של צלעות נגדיות שוות';
    case 'ki>tr': return 'לא מסומנות כאן צלעות מקבילות';
    case 'pa>ki': return c.mark === 'par' ? 'מסומנות כאן צלעות מקבילות, ולא מסומנות צלעות סמוכות שוות' : 'הצלעות שמסומנות כשוות הן נגדיות, לא סמוכות';
    default: return 'לא מסומנות כאן שתי צלעות סמוכות שוות';                       // tr>ki
  }
}
export const spec = (it, k) => ({ cards: k ? it.two : it.one, boxes: BOXES[k], why, hint: k ? undefined : MATCH_NOTE, layout: k ? 'stack' : 'grid' });
/** Sulaiman's three first: four equal sides without a right angle, adjacent equal sides, one pair of arrows */
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, () => null, make, 'wai'); let first = true;
  return () => {
    if (!first) return deal(); first = false;
    const g = (list, k) => list.map(([b, m], i) => ({ id: `s${k}c${i}`, ...card(r, b, m) }));
    return { key: 'wai-his', sig: 'his', one: g([['rh', 'ticks'], ['re', 'ticks'], ['sq', 'one'], ['pa', 'par'], ['re', 'all']], 0), two: g([['tr', 'par'], ['ki', 'ticks'], ['pa', 'ticks'], ['tr', 'right']], 1) };
  };
}
