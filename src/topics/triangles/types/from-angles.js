/* qtype tri-3-4-a "זיהוי מהזוויות": two angles of a triangle → the third one → which sides are equal, if any. The live exercise asks from
   the sides. No whole drawing before the end: an exact one would show the equal sides. */
import { bag, deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS } from './right.js';
import { deg } from './iso.js';
import { isoBase, THIRD, across, ang, facing, noDeg, plain, thirdMsg, triFig, turnsOf } from './a2-kit.js';

export const TEXT = {
  title: 'זיהוי מהזוויות', label1: THIRD.label, label2: '2. צלעות שוות', ask2: 'אילו צלעות שוות במשולש?', none: 'אין שתי צלעות שוות',
  lesson: 'מול זוויות שוות נמצאות צלעות שוות. לכן אפשר לזהות משולש שווה שוקיים גם מהזוויות',
};
/** kind = the place of the apex in the name (0 1 2), or 'no': no equal sides. A quarter each */
export const KINDS = ['0', '1', '2', 'no'];
export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), angs = {};
  let hid;                                                     // the corner that is asked
  if (kind === 'no') {
    let t; do { const a = ri(r, 20, 120), b = ri(r, 20, 120); t = [a, b, 180 - a - b]; } while (!plain(t));
    names.forEach((n, i) => { angs[n] = t[i]; }); hid = pick(r, names);
  } else {
    const top = names[+kind], b = isoBase(r);
    names.forEach((n) => { angs[n] = n === top ? 180 - 2 * b : b; });
    hid = r() < 1 / 6 ? top : pick(r, names.filter((n) => n !== top));   // both given ones equal: now and then
  }
  const given = names.filter((n) => n !== hid), [a, b] = given.map((n) => angs[n]), ans = angs[hid];
  const eqOf = (v) => names.filter((n) => n !== v).map((n) => across(names, n)).sort().join(' = ');
  const opts = [...names.map((v) => eqOf(v)).sort(), 'no'], right = kind === 'no' ? 'no' : eqOf(names[+kind]);
  const base = names.filter((n) => kind !== 'no' && n !== names[+kind]);
  const fig = triFig({ names, angs, turn: pick(r, turnsOf(names, angs)), equal: right === 'no' ? [] : right.split(' = '), show: names });
  return {
    key, kind, names, angs, hid, given, ans, fig,
    text: `לפניכם שתי זוויות של משולש [[${names.join('')}]], ומחפשים את השלישית. אחר כך בדקו אם יש במשולש צלעות שוות`,
    corners: (st) => names.map((n) => (n !== hid ? { d: angs[n], text: `[[${ang(n)} = ${deg(angs[n])}]]` } : st ? { d: ans, how: st === 'done' ? 'found' : 'shown', text: `[[${ang(n)} = ${deg(ans)}]]` } : { d: null, text: `[[${ang(n)}]]` })),
    rows: [{ name: THIRD.row, unit: '°' }], check: (vals) => checkBoxes([ans], noDeg(vals), (i, v) => thirdMsg(hid, a, b, v), THIRD.box),
    solved: `[[${ang(hid)} = ${deg(ans)}]]`,
    two: {
      label: TEXT.label2, ask: TEXT.ask2, right, opts: opts.map((k) => ({ key: k, text: k === 'no' ? TEXT.none : `[[${k}]]` })),
      why: right === 'no' ? 'שלוש הזוויות שונות זו מזו, ולכן גם הצלעות שמולן שונות' : `[[${ang(base[0])} = ${ang(base[1])}]], והצלעות שמולן שוות. המשולש שווה שוקיים`,
      wrong: (k) => {
        if (k === 'no') return `יש כאן שתי זוויות שוות, [[${ang(base[0])}]] ו-[[${ang(base[1])}]], והצלעות שמולן שוות`;
        const [s, t] = k.split(' = '), [p, q] = [facing(names, s), facing(names, t)];
        return `מול [[${s}]] יש זווית של [[${deg(angs[p])}]], ומול [[${t}]] זווית של [[${deg(angs[q])}]], ולכן הצלעות האלה לא שוות`;
      },
    },
    partsLabel: `שתי זוויות של משולש ${names.join('')}: ${given.map((n) => `${n} היא ${angs[n]} מעלות`).join(', ')}`,
    figLabel: `המשולש ${names.join('')} עם שלוש הזוויות: ${names.map((n) => angs[n]).join(', ')}`,
    sig: `${names.join('')}${names.map((n) => angs[n])}${hid}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'fa');
