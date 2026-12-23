/* qtype tri-3-5-h "קודם מחשבים זווית": two different angles and one side → the third angle → the side equal to the given one → its length.
   In a quarter of the cards the given side is the base: no side equals it, and the last step asks which equality does hold.
   No whole drawing before the end: an exact one would show the equal sides. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS } from './right.js';
import { deg } from './iso.js';
import { isoBase, THIRD, across, ang, facing, noDeg, sidesOf, thirdMsg, triFig, turnsOf } from './a2-kit.js';

export const TEXT = {
  title: 'קודם מחשבים זווית', label1: THIRD.label, label2: '2. צלע שווה', label3: '3. האורך', label3b: '3. השוויון הנכון', none: 'אף צלע אחרת',
  ask3b: 'אז אילו שתי צלעות כן שוות?',
  lesson: 'גם כשלא כתוב שהמשולש שווה שוקיים אפשר לגלות את זה: שתי זוויות שוות, והצלעות שמולן שוות',
};
const CM = 'ס"מ';
/** kind = which side is given (w = the apex angle, u = the other given angle, v = the asked one):
    'uw' the leg between the two given corners · 'vw' the other leg · 'uv' the base */
export const KINDS = ['uw', 'vw', 'uv'], WEIGHTS = [3, 3, 2];
export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), [w, u, v] = shuffle(r, names), b = isoBase(r), top = 180 - 2 * b;
  const angs = { [w]: top, [u]: b, [v]: b }, n = ri(r, 4, 15), corner = { u, v, w };
  const given = [corner[kind[0]], corner[kind[1]]].sort().join(''), right = kind === 'uv' ? 'no' : across(names, kind === 'uw' ? u : v);
  const others = sidesOf(names).filter((s) => s !== given), legs = [across(names, u), across(names, v)].sort(), base = across(names, w);
  const eqOf = (x) => names.filter((y) => y !== x).map((y) => across(names, y)).sort().join(' = ');
  const lens = right === 'no' ? { [given]: n } : { [given]: n, [right]: n };
  const fig = triFig({ names, angs, turn: pick(r, turnsOf(names, angs)), equal: legs, show: names, lens });
  const known = names.filter((x) => x !== v), gv = angs[facing(names, given)];
  const mL = (x) => {
    if (x <= 0) return 'אורך של צלע גדול מ-[[0]]';
    if (Object.values(angs).includes(x)) return `[[${deg(x)}]] הוא גודל של זווית, ומחפשים אורך של צלע`;
    return `[[${given}]] ו-[[${right}]] שוות באורכן. מה האורך של [[${given}]]?`;
  };
  return {
    key, kind, names, angs, hid: v, given, n, right, base, legs, fig, ans1: b,
    text: `במשולש [[${names.join('')}]] ידועות צלע אחת ושתי זוויות. מצאו קודם את הזווית השלישית`,
    stick: { text: `[[${given} = ${n}]] ${CM}`, len: 60 + 6 * n },
    corners: (st) => names.map((x) => (x !== v ? { d: angs[x], text: `[[${ang(x)} = ${deg(angs[x])}]]` } : st ? { d: b, how: st === 'done' ? 'found' : 'shown', text: `[[${ang(x)} = ${deg(b)}]]` } : { d: null, text: `[[${ang(x)}]]` })),
    rows1: [{ name: THIRD.row, unit: '°' }], check1: (vals) => checkBoxes([b], noDeg(vals), (i, x) => thirdMsg(v, angs[known[0]], angs[known[1]], x), THIRD.box),
    solved1: `[[${ang(v)} = ${deg(b)}]]`,
    two: {
      label: TEXT.label2, ask: `איזו צלע שווה ל-[[${given}]]?`, right, opts: [...others.map((s) => ({ key: s, text: `[[${s}]]` })), { key: 'no', text: TEXT.none }],
      why: right === 'no' ? `מול [[${given}]] יש זווית של [[${deg(top)}]], ואין עוד זווית כזאת. לכן [[${given}]] היא הבסיס` : `מול שתי הצלעות האלה יש זווית של [[${deg(b)}]], ולכן הן שוות`,
      wrong: (k) => (k === 'no' ? `מול [[${given}]] יש זווית של [[${deg(gv)}]], ויש עוד זווית כזאת. הצלע שמולה שווה ל-[[${given}]]`
        : `מול [[${given}]] יש זווית של [[${deg(gv)}]], אבל מול [[${k}]] יש זווית של [[${deg(angs[facing(names, k)])}]]`),
    },
    len: right === 'no' ? null : { ask: `מה האורך של [[${right}]], ששווה ל-[[${given}]]?`, rows: [{ name: 'האורך', unit: CM }], check: (vals) => checkBoxes([n], vals, (i, x) => mL(x), ['אורך']), solved: `[[${right} = ${given} = ${n}]] ${CM}` },
    eq: right !== 'no' ? null : { label: TEXT.label3b, ask: TEXT.ask3b, right: legs.join(' = '), opts: names.map(eqOf).sort().map((k) => ({ key: k, text: `[[${k}]]` })),
      why: `[[${ang(u < v ? u : v)} = ${ang(u < v ? v : u)}]], והצלעות שמולן שוות`, wrong: () => `בשוויון הזה מופיעה [[${given}]], והיא הבסיס` },
    partsLabel: `משולש ${names.join('')}: ${given} שווה ${n} סנטימטר, ${known.map((x) => `זווית ${x} היא ${angs[x]} מעלות`).join(', ')}`,
    figLabel: `המשולש ${names.join('')}: השוקיים ${legs.join(' ו-')}, הבסיס ${base}`,
    sig: `${names.join('')}${w}${u}${b}${given}${n}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'as');
