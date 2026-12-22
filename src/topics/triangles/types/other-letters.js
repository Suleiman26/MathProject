/* qtype tri-3-3-g "המשפט באותיות אחרות": a turned right triangle with other letters: the theorem in the names of its sides, then the right
   line after substituting two lengths (the hypotenuse and one leg). The drawing is laid out once with the two lengths; they show in step 2. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, CLEAR_TRIPLES, rightFig, side, sideId, turnsFor } from './right.js';

export const TEXT = {
  title: 'המשפט באותיות אחרות', label1: '1. כותבים את המשפט', label2: '2. מציבים אורכים',
  lesson: 'קודם מוצאים את היתר, הצלע שמול הזווית הישרה. סכום ריבועי הניצבים שווה לריבוע שלו',
};
export const thm = (x, y, z) => { const [a, b] = [x, y].sort(); return `${a}^2 + ${b}^2 = ${z}^2`; };

/** kind = '<letter set><place of the right angle>' */
export function makeCard(r, kind, key) {
  const L = SETS[+kind[0]].split(''), R = L[+kind[1]], [p, q] = shuffle(r, L.filter((x) => x !== R));
  const triple = pick(r, CLEAR_TRIPLES), legs = shuffle(r, triple.slice(0, 2)), c = triple[2], turn = pick(r, turnsFor(...legs)), name = L.join('');
  const g = side(R, p), x = side(R, q), hyp = side(p, q);        // the given leg, the other leg, the hypotenuse
  const fig = rightFig({ r: R, p, q, legs, turn, marks: { rp: { value: String(legs[0]) }, pq: { value: String(c) } } });
  const right1 = thm(g, x, hyp);
  const claim = { [thm(g, hyp, x)]: x, [thm(x, hyp, g)]: g };       // the wrong lines → the leg each one takes for the hypotenuse
  // the line without squares takes its right side by turns: always the hypotenuse would point at the true line
  const z = pick(r, [hyp, g, x]), [u, w] = [g, x, hyp].filter((n) => n !== z).sort(), sum = `${u} + ${w} = ${z}`, G = `${legs[0]}^2`, C = `${c}^2`;
  const right2 = `${G} + ${x}^2 = ${C}`, long = `${G} + ${C} = ${x}^2`, swap = `${C} + ${x}^2 = ${G}`;   // the asked side / the given leg taken for the hypotenuse
  const opt = (t) => ({ key: t, text: `[[${t}]]` });
  return {
    key, kind, fig, name, ids: [sideId(R, p), sideId(p, q)], figLabel: `משולש ${name} עם זווית ישרה ב-${R}`,
    one: { ask: `מהו משפט פיתגורס במשולש [[${name}]]?`, opts: shuffle(r, [right1, ...Object.keys(claim), sum]).map(opt), right: right1,
      why: `[[${hyp}]] נמצאת מול הזווית הישרה, ולכן היא היתר`,
      wrong: (t) => (t === sum ? 'במשפט פיתגורס מחברים את ריבועי הניצבים, לא את האורכים' : `הזווית הישרה ב-[[${R}]], ו-[[${claim[t]}]] יוצאת ממנה: היא ניצב ולא יתר`) },
    two: { ask: `נתון [[${g} = ${legs[0]}]] ו-[[${hyp} = ${c}]] (בס"מ). איזו שורה מתאימה?`, opts: shuffle(r, [right2, long, swap]).map(opt), right: right2,
      why: `היתר [[${hyp}]] ידוע, והניצב [[${x}]] הוא הצלע החסרה`, 
      wrong: (t) => (t === long ? `לפי השורה הזאת [[${x}]] יוצאת ארוכה מהיתר [[${hyp}]], וזה לא ייתכן` : `לפי השורה הזאת היתר הוא [[${g}]], אבל היתר הוא [[${hyp}]], הצלע שמול הזווית הישרה`) },
    sig: `${name}${R}${g}${legs}-${Math.round(turn)}`,
  };
}
export const KINDS = SETS.flatMap((_, i) => [0, 1, 2].map((k) => `${i}${k}`));
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'ol');
