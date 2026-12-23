/* qtype tri-3-5-g "היקף מזוויות שוות": two equal angles are marked → which side equals a named one → two lengths come → the perimeter.
   The marked pair, the asked side and the order of the lengths all turn; in a quarter of the cards the named side is the base. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SETS } from './right.js';
import { okSides } from './leg-perimeter.js';
import { across, ang, facing, r2, sidesOf, triFig, turnsOf } from './a2-kit.js';

export const TEXT = {
  title: 'היקף מזוויות שוות', label1: '1. הצלעות השוות', label2: '2. היקף המשולש', none: 'אף צלע אחרת',
  lesson: 'הצלעות השוות הן אלה שמול הזוויות השוות, והן נכנסות להיקף פעמיים. הצלע שבין הזוויות השוות היא הבסיס',
};
const CM = 'ס"מ';
export const PAIRS = []; for (let leg = 4; leg <= 18; leg++) for (let base = 3; base <= 30; base++) if (leg !== base && okSides(leg, base)) PAIRS.push([leg, base]);
/** kind = the place of the apex in the name + which side is asked: a / b = a leg, z = the base (a quarter) */
export const KINDS = ['0', '1', '2'].flatMap((k) => ['a', 'b', 'z'].map((x) => k + x)), WEIGHTS = KINDS.map((k) => (k[1] === 'z' ? 2 : 3));
export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), top = names[+kind[0]], [u, v] = names.filter((x) => x !== top), [leg, base] = pick(r, PAIRS);
  const b = Math.acos(base / (2 * leg)) * 180 / Math.PI, angs = { [top]: 180 - 2 * b, [u]: b, [v]: b };
  const legs = [across(names, u), across(names, v)].sort(), B = across(names, top), asked = kind[1] === 'z' ? B : legs[kind[1] === 'a' ? 0 : 1];
  const right = asked === B ? 'no' : legs.find((s) => s !== asked), P = 2 * leg + base;
  const known = pick(r, legs), other = legs.find((s) => s !== known), order = shuffle(r, [[known, leg], [B, base]]);   // the two lengths of step 2
  const turn = pick(r, turnsOf(names, angs)), fig = triFig({ names, angs, turn, arcs: [u, v], lens: { [known]: leg, [B]: base } });
  const opp = (s) => facing(names, s);
  const mP = (x) => {
    if (x <= 0) return 'היקף הוא מספר גדול מ-[[0]]';
    if (x === leg + base) return 'חיברתם רק שתי צלעות, ולמשולש יש שלוש';
    if (x === leg + 2 * base) return `[[${B}]] נכנסת להיקף פעם אחת. הצלע השלישית שווה ל-[[${known}]]`;
    if (x === leg * base || x === leg * base / 2) return 'היקף הוא סכום של צלעות, ולא מכפלה';
    if (x === 3 * leg || x === 3 * base) return 'במשולש הזה רק שתי צלעות שוות, ולא שלוש';
    if (x === 2 * leg) return `חיברתם רק את שתי השוקיים. חסרה הצלע [[${B}]]`;
    if (x === leg || x === base) return `[[${r2(x)}]] הוא האורך של צלע אחת, וההיקף הוא סכום של שלוש צלעות`;
    return `ההיקף הוא הסכום [[${sidesOf(names).join(' + ')}]], ולכן מצאו קודם את האורך של [[${other}]]`;
  };
  return {
    key, kind, names, u, v, asked, right, leg, base, B, known, other, P, fig,
    hide: { [`s:${known}`]: 'hide', [`s:${B}`]: 'hide' },
    text: `במשולש [[${names.join('')}]] שתי הזוויות המסומנות שוות זו לזו`,
    one: {
      label: TEXT.label1, ask: `איזו צלע שווה ל-[[${asked}]]?`, right, opts: [...sidesOf(names).filter((s) => s !== asked).map((s) => ({ key: s, text: `[[${s}]]` })), { key: 'no', text: TEXT.none }],
      why: right === 'no' ? `[[${asked}]] נמצאת מול זווית שלא סומנה, ולכן היא הבסיס` : `הן נמצאות מול הזוויות השוות, [[${ang(u)}]] ו-[[${ang(v)}]]`,
      wrong: (k) => (asked === B ? `[[${asked}]] נמצאת מול [[${ang(top)}]], והזווית הזאת לא מסומנת. לכן אין צלע ששווה לה`
        : k === 'no' ? `[[${asked}]] נמצאת מול [[${ang(opp(asked))}]], זווית מסומנת. הצלע שמול הזווית המסומנת השנייה שווה לה`
          : `[[${k}]] נמצאת מול [[${ang(opp(k))}]], והזווית הזאת לא מסומנת`),
    },
    given: `נתון: [[${order[0].join(' = ')}]] ו-[[${order[1].join(' = ')}]] (ב${CM})`,
    rows: [{ name: 'ההיקף', unit: CM }], check: (vals) => checkBoxes([P], vals, (i, x) => mP(x), ['היקף']),
    solved: [`[[${other} = ${known} = ${leg}]]`, `ההיקף: [[${leg} + ${leg} + ${base} = ${P}]] ${CM}`],
    figLabel: `משולש ${names.join('')}. הזוויות ליד ${u} וליד ${v} מסומנות כשוות`, fig2Label: `אותו משולש: ${known} שווה ${leg}, ${B} שווה ${base}`,
    sig: `${names.join('')}${kind}${leg}-${base}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'ap');
