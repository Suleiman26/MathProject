/* qtype tri-4-1-g "סדר הקודקודים": two congruent triangles and three equal parts (written, or marked in the drawing) → the right way to write the
   congruence → one more equal part, read from it. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { ANGLES, PAIRS, SHAPES, SIDES, eqOf, marksOf, nameOf, pairFig, say, sideBy } from './a5-kit.js';

export const TEXT = {
  title: 'סדר הקודקודים', label1: '1. כותבים את החפיפה', label2: '2. קוראים מהחפיפה',
  ask1: 'באיזו כתיבה הקודקודים בסדר המתאים?',
  lesson: 'כשכותבים חפיפה, כל קודקוד עומד באותו מקום כמו הקודקוד שמתאים לו. כך רואים מיד אילו צלעות ואילו זוויות שוות',
};
/** the three facts of each theorem, by corner p, q, r. The angle of צ.צ.ז faces the longer of its two sides */
const FACTS = {
  SSS: (p, q, r) => [sideBy(p, q), sideBy(q, r), sideBy(p, r)],
  SAS: (p, q, r) => [sideBy(p, q), sideBy(q, r), `a${q}`],
  ASA: (p, q) => [`a${p}`, `a${q}`, sideBy(p, q)],
  AAS: (p, q, r) => [`a${p}`, `a${q}`, sideBy(q, r)],
  SSA: (p, q, r) => [sideBy(p, q), sideBy(q, r), `a${p}`],
};
const PERMS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];                       // the first three are even, the others odd
/** by turns: the facts are written ('w'), or only marked in the drawing ('m') */
export const KINDS = Object.keys(FACTS).flatMap((t) => [`w${t}`, `m${t}`]);

export function makeCard(r, kind, key) {
  const th = kind.slice(1), marked = kind[0] === 'm', [L1, set] = pick(r, PAIRS), L2 = shuffle(r, set).join('');
  let P = null, shape, facts;
  for (let t = 0; t < 30 && !P; t++) {
    let [p, q, s] = shuffle(r, [0, 1, 2]);
    shape = pick(r, SHAPES);
    if (th === 'SSA' && shape[p] < shape[s]) [p, s] = [s, p];                                            // qs faces p: it must be the longer one
    facts = shuffle(r, FACTS[th](p, q, s));
    P = pairFig(r, [L1, L2].map((L) => ({ L, angs: shape, marks: marksOf(facts) })));
  }
  const write = (pm) => pm.map((i) => L2[i]).join(''), even = shuffle(r, PERMS.slice(1, 3))[0], odd = shuffle(r, PERMS.slice(3)).slice(0, 2);
  // the right one, one that moves all three letters and two that swap two: every option is as like the others as the right one
  const opts = shuffle(r, [PERMS[0], even, ...odd]).map(write).map((k) => ({ key: k, text: `[[△${L1} ≅ △${k}]]` }));
  const eqs = facts.map((el) => eqOf(L1, L2, el)), given = marked ? 'אבל לפי הסימנים' : 'אבל נתון';
  const same = (x, y) => [...x].sort().join('') === [...y].sort().join('');
  const wrong1 = (k) => { const el = facts.find((f) => !same(nameOf(k, f), nameOf(L2, f))); return `בכתיבה הזאת [[${nameOf(L1, el)}]] מתאימה ל-[[${nameOf(k, el)}]], ${given} [[${eqOf(L1, L2, el)}]]`; };
  // two parts of the asked sort at least are still open, so the answer is never just "the one that was not given"
  const asked = pick(r, (facts.filter((el) => el[0] === 's').length === 1 ? SIDES : ANGLES).filter((el) => !facts.includes(el))), isSide = asked[0] === 's', q = nameOf(L1, asked), right = nameOf(L2, asked);
  const list = (isSide ? SIDES : ANGLES).map((el) => ({ el, key: nameOf(L2, el) })).sort((x, y) => ([...x.key].sort().join('') < [...y.key].sort().join('') ? -1 : 1));
  const wrong2 = (k) => {
    const el = list.find((x) => x.key === k).el;
    if (!isSide) return `לפי הכתיבה [[${k}]] מתאימה ל-[[${nameOf(L1, el)}]], ולא ל-[[${q}]]`;
    const out = [+el[1], +el[2]].find((i) => !asked.slice(1).includes(String(i)));
    return `לפי הכתיבה [[${L2[out]}]] מתאים ל-[[${L1[out]}]], ו-[[${L1[out]}]] הוא לא קודקוד של [[${q}]]`;
  };
  const [i, j] = isSide ? [+asked[1], +asked[2]] : [+asked[1]];
  return {
    key, kind, th, marked, L1, L2, facts, eqs, asked, shape, fig: P.fig, h: P.h,
    text: `המשולשים [[${L1}]] ו-[[${L2.split('').sort().join('')}]] חופפים. ${marked ? 'סימנים זהים מראים חלקים שווים' : 'נתונים שלושה שוויונות'}`,
    one: {
      label: TEXT.label1, ask: TEXT.ask1, opts, right: L2, wrong: wrong1,
      why: `המתאימים: [[${L1[0]}]] ל-[[${L2[0]}]], וגם [[${L1[1]}]] ל-[[${L2[1]}]], וגם [[${L1[2]}]] ל-[[${L2[2]}]]`,
    },
    two: {
      label: TEXT.label2, ask: `לפי [[△${L1} ≅ △${L2}]], איזו ${isSide ? 'צלע' : 'זווית'} שווה ל-[[${q}]]?`, right, opts: list.map(({ key: k }) => ({ key: k, text: `[[${k}]]` })), wrong: wrong2,
      why: isSide ? `[[${L1[i]}]] מתאים ל-[[${L2[i]}]], ו-[[${L1[j]}]] מתאים ל-[[${L2[j]}]]` : `[[${L1[i]}]] ו-[[${L2[i]}]] כתובים באותו מקום`,
    },
    figLabel: `שני משולשים חופפים, ${L1} ו-${L2.split('').sort().join('')}. מסומן: ${eqs.map(say).join(', ')}`,
    sig: `${kind}${L1}${L2}${facts.join('')}${asked}${shape.join('-')}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'lo');
