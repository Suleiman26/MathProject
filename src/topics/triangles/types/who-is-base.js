/* qtype tri-3-4-g "מי הבסיס ומי הראש?": from the names alone → the base, the apex angle; then the way back, on a turned triangle with
   other letters: from the base to the equality. The base is the side that is not one of the two equal ones, wherever it lies. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, sideId } from './right.js';
import { ISO, across, ang, sidesOf, triFig, turnsOf } from './a2-kit.js';

export const TEXT = {
  title: 'מי הבסיס ומי הראש?', label1: '1. הבסיס', label2: '2. זווית הראש', label3: '3. מהבסיס לשוויון', tag: 'נתון',
  ask1: 'איזו צלע היא הבסיס?', ask2: 'איזו זווית היא זווית הראש?',
  ask3: 'איזה שוויון נכון במשולש הזה?',
  lesson: 'הבסיס הוא הצלע שאינה אחת משתי השוקיים, גם כשהוא לא למטה. זווית הראש נמצאת מולו, בין השוקיים',
};
export const KINDS = ['00', '01', '02', '10', '11', '12', '20', '21', '22'];   // the place of the apex in the name: triangle 1, triangle 2
const BASE = ISO.filter((b) => b !== 45);                                      // no right angle here: it would need its mark
const tri = (r, names, top, notBelow) => {
  const b = pick(r, BASE), angs = Object.fromEntries(names.map((n) => [n, n === top ? 180 - 2 * b : b])), base = across(names, top);
  const legs = sidesOf(names).filter((s) => s !== base);
  return { b, base, legs, fig: triFig({ names, angs, turn: pick(r, turnsOf(names, angs, notBelow ? base : null)), equal: legs }) };
};
export function makeCard(r, kind, key) {
  const [n1, n2] = shuffle(r, SETS).slice(0, 2).map((s) => s.split('')), t1 = n1[+kind[0]], t2 = n2[+kind[1]];
  const A = tri(r, n1, t1, false), B = tri(r, n2, t2, r() < 0.6), eqOf = (v, n) => n.filter((x) => x !== v).map((x) => across(n, x)).sort().join(' = ');
  const N1 = n1.join(''), N2 = n2.join(''), legs = shuffle(r, A.legs), right3 = eqOf(t2, n2);
  const opt = (k, text = k) => ({ key: k, text: `[[${text}]]` });
  return {
    key, kind, n1, n2, t1, t2, A, B,
    given: { name: N1, eq: legs.join(' = ') },
    one: { ask: TEXT.ask1, opts: sidesOf(n1).map((s) => opt(s)), right: A.base, why: `השוקיים הן [[${A.legs[0]}]] ו-[[${A.legs[1]}]], והצלע השלישית היא הבסיס`,
      wrong: (s) => `[[${s}]] היא אחת משתי הצלעות השוות, ולכן היא שוק ולא בסיס` },
    two: { ask: TEXT.ask2, opts: n1.map((v) => opt(v, ang(v))), right: t1, why: `השוקיים נפגשות ב-[[${t1}]], מול הבסיס [[${A.base}]]`,
      wrong: (v) => `זווית הראש נמצאת בין שתי השוקיים, וב-[[${v}]] נפגשים שוק ובסיס` },
    three: { ask: TEXT.ask3, opts: n2.map((v) => eqOf(v, n2)).sort().map((k) => opt(k)), right: right3,
      why: `[[${B.legs[0]}]] ו-[[${B.legs[1]}]] הן השוקיים, ולכן הן שוות`, wrong: () => `בשוויון הזה מופיע הבסיס [[${B.base}]], והוא אינו אחת מהשוקיים` },
    text3: `משולש אחר, [[${N2}]], גם הוא שווה שוקיים. הבסיס שלו הוא [[${B.base}]]`,
    baseId1: sideId(A.base[0], A.base[1]), baseId2: sideId(B.base[0], B.base[1]),
    fig1Label: `משולש ${N1}: השוקיים ${A.legs.join(' ו-')}, הבסיס ${A.base}`, fig2Label: `משולש ${N2} מסובב, הבסיס ${B.base} מודגש`,
    sig: `${N1}${kind}${N2}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'wb');
