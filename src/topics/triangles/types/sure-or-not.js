/* qtype tri-3-4-f "בטוח או לא בטוח?": six cards say something about a triangle; is it surely isosceles, surely not, or can we
   not know? Sorting into three boxes (src/components/sort). Pure, no React.
   card: { id, box, kind, d (its numbers), head (the first line), nums (the second line, maths), say, note?, fig? } */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { looksHonest } from './iso.js';

export const TEXT = {
  title: 'בטוח או לא בטוח?', label: 'מיון הכרטיסים',
  other: 'משולש אחר',
  ask: 'כל כרטיס אומר משהו על משולש אחר. האם המשולש שבכרטיס שווה שוקיים?',
  lesson: 'כדי לקבוע שמשולש הוא שווה שוקיים צריך נתון על צלעות או על זוויות, ולא מספיק להסתכל על הציור',
};
export const BOXES = [{ id: 'yes', title: 'בטוח שווה שוקיים' }, { id: 'no', title: 'בטוח שלא' }, { id: 'unk', title: 'אי אפשר לדעת' }];

/* every list is checked in the test: the box is computed again from the numbers */
const ANGLES_YES = [[40, 70], [70, 40], [50, 65], [65, 50], [80, 50], [50, 80], [100, 40], [40, 100], [30, 75], [75, 30], [20, 80], [120, 30], [30, 120], [110, 35], [70, 55], [55, 70], [45, 90]];
const ANGLES_NO = [[40, 60], [50, 60], [70, 60], [30, 80], [35, 65], [45, 75], [30, 90], [90, 40], [100, 50], [110, 40], [25, 95], [80, 40], [65, 45]];
const SIDES_YES = [[6, 6, 9], [5, 8, 8], [4, 7, 4], [10, 6, 10], [7, 9, 7], [5, 3, 5], [12, 12, 8], [9, 5, 9], [11, 7, 7]];
const SIDES_NO = [[5, 7, 9], [4, 6, 8], [3, 4, 5], [6, 8, 11], [7, 10, 12], [5, 8, 10], [9, 6, 7], [8, 5, 6]];
const TWO = [[5, 7], [6, 9], [4, 7], [8, 11], [7, 10], [5, 9], [6, 10], [9, 12]];
const ONE = [80, 50, 110, 40, 70, 100, 35];
const PERIM = [18, 20, 24, 30, 27, 36];
const FIG_BASES = [40, 41, 48, 50, 51, 52, 53, 54, 55, 56, 64].filter(looksHonest);
const TILT = [0, 0, 12, -12];

/** an exact isosceles triangle, tilted; marks: 'legs' (equal ticks), 'base' (equal arcs) or none (it only looks so) */
export function figure({ base, tilt, marks }) {
  const h = Math.tan(base * Math.PI / 180), t = tilt * Math.PI / 180, turn = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  return {
    points: { A: turn([0, h]), B: turn([-1, 0]), C: turn([1, 0]) }, polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
    sides: marks === 'legs' ? [{ a: 'A', b: 'B', ticks: 1 }, { a: 'A', b: 'C', ticks: 1 }] : [],
    angles: marks === 'base' ? [{ v: 'B', a: 'A', b: 'C', arcs: 1 }, { v: 'C', a: 'A', b: 'B', arcs: 1 }] : [],
  };
}
const list = (d, u = '') => d.map((x) => `${x}${u}`).join(', ');
const ofFig = (marks, say) => (r) => { const base = pick(r, FIG_BASES), tilt = pick(r, TILT); return { d: [base, tilt], fig: figure({ base, tilt, marks }), say }; };
export const MAKE = {
  anglesYes: (r) => { const d = pick(r, ANGLES_YES); return { d, head: 'שתי זוויות', nums: list(d, '°'), note: `הזווית השלישית: [[${180 - d[0] - d[1]}°]]` }; },
  sidesYes: (r) => { const d = pick(r, SIDES_YES); return { d, head: 'שלוש צלעות', nums: list(d) }; },
  ticks: ofFig('legs', 'ציור של משולש, ושתי צלעות מסומנות באותו סימן'),
  arcs: ofFig('base', 'ציור של משולש, ושתי זוויות מסומנות באותו סימן'),
  anglesNo: (r) => { const d = pick(r, ANGLES_NO); return { d, head: 'שתי זוויות', nums: list(d, '°'), note: `הזווית השלישית: [[${180 - d[0] - d[1]}°]]` }; },
  sidesNo: (r) => { const d = pick(r, SIDES_NO); return { d, head: 'שלוש צלעות', nums: list(d) }; },
  looks: ofFig('', 'ציור של משולש, בלי סימונים ובלי מספרים'),
  twoSides: (r) => { const d = pick(r, TWO); return { d, head: 'שתי צלעות', nums: list(d) }; },
  oneAngle: (r) => { const d = [pick(r, ONE)]; return { d, head: 'זווית אחת', nums: `${d[0]}°` }; },
  perimeter: (r) => { const d = [pick(r, PERIM)]; return { d, head: 'היקף', nums: `${d[0]}` }; },
};
const POOL = { yes: ['anglesYes', 'sidesYes', 'ticks', 'arcs'], no: ['anglesNo', 'sidesNo', 'anglesNo'], unk: ['looks', 'twoSides', 'oneAngle', 'perimeter'] };
const SPLITS = ['2-2-2', '2-2-2', '1-2-3', '1-3-2', '2-1-3', '2-3-1', '3-1-2', '3-2-1'];

/** the reason: what the card really says, never which box is right */
export function why(c, said) {
  const d = c.d, m = (x) => `[[${x}]]`;
  switch (c.kind) {
    case 'anglesYes': case 'anglesNo':
      return said === 'unk' ? `מ-${m(`${d[0]}°`)} ו-${m(`${d[1]}°`)} אפשר לחשב את הזווית השלישית`
        : `חשבו את הזווית השלישית במשולש עם ${m(`${d[0]}°`)} ו-${m(`${d[1]}°`)}, והשוו בין שלוש הזוויות`;
    case 'sidesYes': case 'sidesNo':
      return said === 'unk' ? `בכרטיס ${m(list(d))} ידועות כל שלוש הצלעות, ואפשר להשוות ביניהן` : `השוו בין הצלעות ${m(list(d))}: האם יש שתיים שוות?`;
    case 'ticks': return 'סימן זהה על שתי צלעות בציור אומר שהן שוות';
    case 'arcs': return 'סימן זהה בשתי זוויות בציור אומר שהן שוות';
    case 'looks': return 'בציור אין סימונים ואין מספרים, ולפי המראה לא קובעים';
    case 'twoSides': return `הצלע השלישית יכולה להיות ${m(d[0])}, ${m(d[1])} או אורך אחר`;
    case 'oneAngle': return `ליד ${m(`${d[0]}°`)} שתי הזוויות האחרות יכולות להיות שוות או שונות`;
    default: return `ההיקף ${m(d[0])} לא אומר מה האורך של כל צלע`;
  }
}
export function makeCard(r, split, key) {
  const n = split.split('-').map(Number), cards = [];
  let figs = 0;
  ['yes', 'no', 'unk'].forEach((box, i) => {
    let kinds = shuffle(r, POOL[box]);
    // two angles whose third one makes the pair (40°, 70°) are in every round: no round is solved without working out an angle
    if (box === 'yes') kinds = ['anglesYes', ...kinds.filter((k) => k !== 'anglesYes')];
    // the drawing without marks is the heart of the idea: in the first card of "cannot know" three times out of four
    if (box === 'unk' && r() < 0.75) kinds = ['looks', ...kinds.filter((k) => k !== 'looks')];
    for (const kind of kinds) {
      if (cards.filter((c) => c.box === box).length === n[i]) break;
      const isFig = ['ticks', 'arcs', 'looks'].includes(kind);
      if (isFig && figs === (box === 'unk' ? 2 : 1)) continue;
      let c;
      do c = MAKE[kind](r); while (cards.some((x) => x.nums && x.nums === c.nums && x.head === c.head));
      if (isFig) figs++;
      cards.push({ ...c, kind, box, say: c.say || `${c.head}: ${c.nums}` });
    }
  });
  const out = shuffle(r, cards).map((c, i) => ({ id: `c${i}`, ...c }));
  return { key, split, cards: out, sig: out.map((c) => `${c.kind}${c.d}`).sort().join('/') };
}
export function makeDeck(r = Math.random) { return deckOf(r, bag(r, SPLITS), makeCard, 'so'); }
/** 'stack': the names of the boxes are too long to stand beside the cards */
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why, layout: 'stack' });
