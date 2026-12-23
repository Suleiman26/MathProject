/* qtype tri-4-1-a "מהחפיפה לערך חסר": △ABC ≅ △FDE is given, the letters in the matching order → which corner matches B → a side or an angle
   of the second triangle. The first triangle is drawn; the second one only at the end, turned. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { deg, notAngle } from './iso.js';
import { triFig, turnsOf, noDeg, plain } from './a2-kit.js';
import { side } from './right.js';
import { ANGLES, CM, PAIRS, SHAPES, SIDES, anglesOf, nameOf } from './a5-kit.js';

export const TEXT = {
  title: 'מהחפיפה לערך חסר', label1: '1. קודקודים מתאימים', label2: '2. הגודל המבוקש',
  sub: 'שני משולשים חופפים. מה אפשר לדעת על המשולש השני?',
  lesson: 'סדר האותיות בחפיפה אומר מה שווה למה: האות הראשונה מתאימה לראשונה, השנייה לשנייה והשלישית לשלישית',
};
const PLACE = ['הראשון', 'השני', 'השלישי'];
/** three whole lengths whose triangle may be drawn */
export const LENGTHS = [];
for (let a = 5; a <= 15; a++) for (let b = 5; b <= 15; b++) for (let c = 5; c <= 15; c++) {
  if (a + b <= c || a + c <= b || b + c <= a) continue;
  const g = anglesOf([a, b, c]);
  if (g.every((x) => x >= 28 && Math.abs(x - 90) > 3) && Math.min(Math.abs(g[0] - g[1]), Math.abs(g[1] - g[2]), Math.abs(g[0] - g[2])) >= 4 && plain(g)) LENGTHS.push([a, b, c]);
}
/** third = the angle that matches the one nobody gave (180° first) · given = the one that matches a given one · side */
export const KINDS = ['third', 'given', 'side'], WEIGHTS = [2, 2, 3];
const eq = (a, b) => Math.abs(a - b) < 1e-6;

export function makeCard(r, kind, key) {
  const [L1, set] = pick(r, PAIRS), L2 = shuffle(r, set).join(''), isSide = kind === 'side';
  const len = isSide ? pick(r, LENGTHS) : null, angs = isSide ? anglesOf(len) : pick(r, SHAPES);        // by place: angs[0] at the first letter, len[0] the side facing it
  const at = shuffle(r, [0, 1, 2]), asked = isSide ? pick(r, SIDES) : `a${at[0]}`;
  const free = kind === 'third' ? at[0] : kind === 'given' ? at[1] : null;                             // the angle that is not given
  const i1 = isSide ? pick(r, [0, 1, 2]) : at[1 + Math.floor(r() * 2)];                                // step 1 never asks about the corner of step 2
  const val = (el) => (isSide ? len[3 - el[1] - el[2]] : angs[+el[1]]), answer = val(asked), els = isSide ? SIDES : ANGLES;
  const N1 = (el) => nameOf(L1, el), N2 = (el) => nameOf(L2, el), given = els.filter((el) => el !== `a${free}`), show = given.map((el) => `[[${N1(el)} = ${isSide ? val(el) : deg(val(el))}]]`);
  const by = (L) => Object.fromEntries([...L].map((n, i) => [n, angs[i]])), lens = (L) => Object.fromEntries(SIDES.map((el) => [side(...nameOf(L, el)), len[3 - el[1] - el[2]]]));
  const draw = (L, turn, flip) => { const f = triFig({ names: [...L], angs: by(L), turn, ...(isSide ? { lens: lens(L) } : { show: [...L] }) }); return flip ? { ...f, points: Object.fromEntries(Object.entries(f.points).map(([n, [x, y]]) => [n, [-x, y]])) } : f; };
  const turns = turnsOf([...L1], by(L1)), t1 = pick(r, turns), t2 = pick(r, turns.length > 1 ? turns.filter((t) => t !== t1) : turns);
  const right = L2[i1], q = N2(asked);
  const msgA = (v) => {
    const no = notAngle(v); if (no) return no;
    const hit = ANGLES.find((el) => el !== asked && eq(val(el), v));
    if (hit) return `[[${deg(v)}]] הוא הגודל של [[${N1(hit)}]], והיא מתאימה ל-[[${N2(hit)}]] ולא ל-[[${q}]]`;
    if (kind === 'third') {
      const sum = 180 - answer;
      if (eq(v, sum)) return 'זה הסכום של שתי הזוויות הנתונות. הזווית השלישית משלימה אותו ל-[[180°]]';
      return `[[${q}]] מתאימה ל-[[${N1(asked)}]], וסכום הזוויות במשולש [[${L1}]] הוא [[180°]]`;
    }
    return `בדקו באיזה מקום כתובה האות [[${q[1]}]] ב-[[△${L2}]], ואיזו אות כתובה באותו מקום ב-[[△${L1}]]`;
  };
  const msgS = (v) => {
    if (v <= 0) return 'אורך הוא מספר גדול מ-[[0]]';
    const hit = SIDES.find((el) => el !== asked && eq(val(el), v));
    if (hit) return `[[${v}]] הוא האורך של [[${N1(hit)}]], והיא מתאימה ל-[[${N2(hit)}]] ולא ל-[[${q}]]`;
    return `בדקו באילו מקומות כתובות [[${q[0]}]] ו-[[${q[1]}]] ב-[[△${L2}]], ואילו אותיות כתובות שם ב-[[△${L1}]]`;
  };
  const partOf = (L, el) => { if (el[0] === 's') return `s:${side(...nameOf(L, el))}`; const v = L[+el[1]], [a, b] = [...L].filter((n) => n !== v); return `a:${a}${v}${b}`; };
  return {
    key, kind, L1, L2, angs, len, asked, i1, answer, unit: isSide ? CM : '°',
    title: `[[△${L1} ≅ △${L2}]]`,
    one: {
      label: TEXT.label1, ask: `איזה קודקוד במשולש [[${L2}]] מתאים ל-[[${L1[i1]}]]?`, right, opts: [...set].map((k) => ({ key: k, text: `[[${k}]]` })),
      why: `[[${L1[i1]}]] ו-[[${right}]] כתובים שניהם במקום ${PLACE[i1]}`,
      wrong: (k) => `[[${L1[i1]}]] כתוב במקום ${PLACE[i1]}, ו-[[${k}]] כתוב במקום ${PLACE[L2.indexOf(k)]}`,
    },
    text: isSide ? `האורכים במשולש [[${L1}]] כתובים בציור (בס"מ)` : `במשולש [[${L1}]] נתון: ${show.join(' ו-')}`,
    ask: isSide ? `מה האורך של [[${q}]]?` : `מה הגודל של [[${q}]]?`, name: `[[${q}]]`, say: isSide ? `הצלע ${q}` : `זווית ${q[1]}`,
    fig: draw(L1, t1, false), veil: free === null ? {} : { [partOf(L1, `a${free}`)]: 'hide' }, part: free === null ? null : partOf(L1, `a${free}`),
    fig2: draw(L2, t2, r() < 0.5), part2: partOf(L2, asked),
    check: (vals) => checkBoxes([answer], isSide ? vals : noDeg(vals), (i, v) => (isSide ? msgS(v) : msgA(v)), [isSide ? 'אורך' : 'גודל']),
    solved: isSide ? `[[${q} = ${N1(asked)} = ${answer}]] ${CM}` : kind === 'third' ? `[[${N1(asked)} = ${deg(answer)}]], ולכן גם [[${q} = ${deg(answer)}]]` : `[[${q} = ${N1(asked)} = ${deg(answer)}]]`,
    cap: `המשולש השני, [[${L2}]]: כל החלקים המתאימים שווים`,
    figLabel: `משולש ${L1}: ${given.map((el) => (isSide ? `${N1(el)} שווה ${val(el)}` : `זווית ${N1(el)[1]} היא ${val(el)} מעלות`)).join(', ')}`,
    figLabel2: `משולש ${L2}: ${els.map((el) => (isSide ? `${N2(el)} שווה ${val(el)}` : `זווית ${N2(el)[1]} היא ${val(el)} מעלות`)).join(', ')}`,
    sig: `${kind}${L1}${L2}${(len || angs).join('-')}${asked}${i1}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'mv');
