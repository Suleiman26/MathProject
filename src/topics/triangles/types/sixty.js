/* qtype tri-3-11-g "שתי צלעות שוות וזווית אחת": two equal sides and ONE angle → the two other angles → is it equilateral? 60° always leads there,
   as the apex angle and as a base angle; any other angle never does. The last kind does not say which angle is given: both cases are worked out.
   The texts say "two equal sides are given", so nothing here depends on whether an equilateral triangle is also called isosceles. The triangle is
   in loose corners until the end: an exact drawing would show the answer. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { SETS } from './right.js';
import { deg, notAngle } from './iso.js';
import { ISO, across, ang, noDeg, sidesOf, triFig, turnsOf } from './a2-kit.js';
import { boxes } from './a4-kit.js';

export const TEXT = {
  title: 'שתי צלעות שוות וזווית אחת', label1: '1. הזוויות החסרות', label2: '2. המסקנה', ask: 'איזה משולש זה?', askEither: 'מה בטוח לגבי המשולש?',
  lesson: 'כששתי צלעות שוות ואחת הזוויות היא [[60°]], כל הזוויות הן [[60°]] והמשולש שווה צלעות. עם זווית אחרת זה לא קורה',
};
export const NAMES = { all: 'שווה צלעות', two: 'שווה שוקיים, אבל לא שווה צלעות', unsure: 'אי אפשר לדעת אם הוא שווה צלעות' };
/** apex / base = which angle is given · either = not said which · 60 or another size */
export const KINDS = ['apex60', 'base60', 'apexG', 'baseG', 'either60', 'eitherG'];
export const WEIGHTS = [2, 2, 2, 2, 1, 1];
/** another size: a base angle far enough from 60, so that the drawing at the end does not look equilateral */
export const FAR = ISO.filter((b) => Math.abs(b - 60) >= 4);
/** as an apex and as a base angle it gives an honest drawing */
export const BOTH = FAR.filter((g) => g % 2 === 0 && FAR.includes((180 - g) / 2));
const EQ60 = 'שלוש הזוויות הן [[60°]], ומול זוויות שוות נמצאות צלעות שוות';

export function makeCard(r, kind, key) {
  const names = pick(r, SETS).split(''), top = pick(r, names), [p, q] = names.filter((n) => n !== top), sixty = kind.endsWith('60'), either = kind.startsWith('either');
  const legs = [across(names, p), across(names, q)].sort(), isApex = kind.startsWith('apex');
  const base = sixty ? 60 : either ? 0 : pick(r, FAR), g = sixty ? 60 : either ? pick(r, BOTH) : isApex ? 180 - 2 * base : base;
  const all = sixty, from = either ? null : isApex ? top : pick(r, [p, q]);
  const angsOf = (b) => ({ [top]: 180 - 2 * b, [p]: b, [q]: b });
  const figFor = (b) => { const angs = angsOf(b); return triFig({ names, angs, turn: pick(r, turnsOf(names, angs)), equal: all ? sidesOf(names) : legs, show: names }); };
  const list = (b) => names.map((n) => deg(angsOf(b)[n])).join(', ');
  const rule = `[[${legs.join(' = ')}]], ומול צלעות שוות נמצאות זוויות שוות: [[${ang(p)} = ${ang(q)}]]`;
  const sum = `[[${ang(p)} = ${ang(q)}]], ושלוש הזוויות יחד הן [[180°]]`;
  // a wrong size v of corner n, when corner `giv` has g
  const say = (n, giv, v) => {
    const no = notAngle(v);
    if (no) return no;
    if (giv === top) {                                 // n is one of the two equal angles
      if (v === 180 - g) return `[[${deg(v)}]] הוא הסכום של שתי הזוויות [[${ang(p)}]] ו-[[${ang(q)}]] יחד`;
      return sum;
    }
    if (n !== top) return rule;
    if (v === 180 - g) return 'הורדתם זווית אחת, ובמשולש יש עוד זווית באותו גודל';
    if (v === 2 * g) return `זה הסכום של [[${ang(p)}]] ו-[[${ang(q)}]], והזווית השלישית משלימה אותו ל-[[180°]]`;
    return sum;
  };
  const cell = (n, d, how) => (d == null ? { d: null, text: `[[${ang(n)}]]` } : { d, how, text: `[[${ang(n)} = ${deg(d)}]]` });
  const c = { key, kind, names, top, p, q, legs, g, from, sixty, either, all, sig: `${names.join('')}${top}${kind}${from || ''}${g}` };
  const how = (st) => (st === 'done' ? 'found' : 'shown');
  if (either) {
    const cases = [{ giv: top, n: p, ans: (180 - g) / 2 }, { giv: p, n: top, ans: 180 - 2 * g }];
    Object.assign(c, {
      text: `במשולש [[${names.join('')}]] נתון: [[${legs.join(' = ')}]], ואחת הזוויות היא [[${deg(g)}]], אבל לא ידוע איזו. בדקו את שתי האפשרויות: האם המשולש שווה צלעות?`,
      parts: (st) => cases.map(({ giv, n, ans }) => names.map((m) => (m === giv ? cell(m, g) : cell(m, st ? angsOf(giv === top ? (180 - g) / 2 : g)[m] : null, how(st)))).map((x, i) => ({ ...x, asked: names[i] === n }))),
      caps: cases.map(({ giv }) => `אם [[${ang(giv)} = ${deg(g)}]]`),
      rows: cases.map(({ giv, n }) => ({ s: `אם [[${ang(giv)} = ${deg(g)}]], אז [[${ang(n)} =]]`, say: `גודל הזווית ${n} אם הזווית ${giv} היא ${g} מעלות` })),
      check: (vals) => boxes(cases.map((x) => x.ans), noDeg(vals), (i, v) => say(cases[i].n, cases[i].giv, v), ['זווית הראשונה', 'זווית השנייה']),
      solved: sixty ? ['בשתי האפשרויות הזוויות הן [[60°, 60°, 60°]]'] : [`אפשרות אחת: [[${list((180 - g) / 2)}]]`, `אפשרות שנייה: [[${list(g)}]]`],
      figs: sixty ? [figFor(60)] : [figFor((180 - g) / 2), figFor(g)],
    });
  } else {
    const b = isApex ? (180 - g) / 2 : g, A = angsOf(b), ask = names.filter((n) => n !== from);
    Object.assign(c, {
      text: `במשולש [[${names.join('')}]] נתון: [[${legs.join(' = ')}]] ו-[[${ang(from)} = ${deg(g)}]], ומחפשים את שתי הזוויות האחרות. איזה משולש זה?`,
      parts: (st) => [names.map((n) => (n === from ? cell(n, g) : cell(n, st ? A[n] : null, how(st))))], caps: [],
      rows: ask.map((n) => ({ s: `[[${ang(n)} =]]`, say: `גודל הזווית ${n}` })),
      check: (vals) => boxes(ask.map((n) => A[n]), noDeg(vals), (i, v) => say(ask[i], from, v), ask.map((n) => `זווית [[${ang(n)}]]`)),
      solved: [`הזוויות הן [[${list(b)}]]`], figs: [figFor(b)],
    });
  }
  const keys = either ? ['all', 'two', 'unsure'] : ['all', 'two'], right = all ? 'all' : 'two';
  const notAll = either ? `בשתי האפשרויות הזוויות לא כולן [[60°]], ולכן המשולש לא שווה צלעות. הצלעות השוות הן [[${legs.join(' = ')}]]`
    : `הזוויות לא כולן שוות, ולכן המשולש לא שווה צלעות. הצלעות השוות הן [[${legs.join(' = ')}]]`;
  const yes = either ? 'בשתי האפשרויות כל הזוויות הן [[60°]], ומול זוויות שוות נמצאות צלעות שוות' : EQ60;
  c.two = { label: TEXT.label2, ask: either ? TEXT.askEither : TEXT.ask, right, opts: keys.map((k) => ({ key: k, text: NAMES[k] })), why: all ? yes : notAll, wrong: () => (all ? yes : notAll) };
  c.partsLabel = `משולש ${names.join('')} בחלקים: ${either ? `זווית אחת היא ${g} מעלות, לא ידוע איזו` : `הזווית ${from} היא ${g} מעלות, והשתיים האחרות חסרות`}`;
  c.figLabels = c.figs.map((f) => `המשולש ${names.join('')} עם הזוויות ${f.angles.map((a) => a.value).join(', ')}`);
  return c;
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'sx');
