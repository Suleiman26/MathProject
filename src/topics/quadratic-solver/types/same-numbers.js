/* "אותם מספרים" (qtypes qs-6-1-f), chapter "6. הכל יחד", tab "תרגול נוסף" (batch M2; plan-match.md + Fable's review).
   Two numbers d and N in the whole round. Boxes = four equations, cards = five one-sentence stories, three skins per box:
     MUL  x(x + d) = N          SUM  x + (x + d) = N        (x = the smaller of the two)
     PER  2x + 2(x + d) = N     TRI  {x(x + d)|2} = N
   No word tells the box: מלבן, מספרים, "שטח", "סכום", "מכפלה" each stand in two boxes or more. N is a product of two whole
   numbers that differ by d, as in his 5 · 8 = 40; nothing is solved here. A reason says what the words of the story mean and
   what the chosen equation does with the two numbers. Pure logic, no React. Tests: ./same-numbers.test.mjs */
import { ri, shuffle } from './qs-kit.js';
import { splitBoxes, firstThen, MATCH_NOTE } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'אותם מספרים, סיפור אחר', label: 'לכל סיפור המשוואה שלו',
  ask: 'בכל סיפור [[x]] הוא הקטן מבין השניים. איזו משוואה מתאימה לסיפור?', hint: MATCH_NOTE,
  lesson: 'המספרים זהים, והמילים קובעות מה עושים איתם. כשכופלים את [[x]] בביטוי שיש בו [[x]], מקבלים משוואה ריבועית',
};
export const IDS = ['MUL', 'SUM', 'PER', 'TRI'];
export const eqOf = (b, d, N) => ({ MUL: `x(x + ${d}) = ${N}`, SUM: `x + (x + ${d}) = ${N}`, PER: `2x + 2(x + ${d}) = ${N}`, TRI: `{x(x + ${d})|2} = ${N}` }[b]);
/** the skins of a box: [the story, what its words mean] */
export const skins = (b, d, N) => {
  const D = `[[${d}]]`, n = `[[${N}]]`, nums = `שני מספרים שההפרש ביניהם ${D}`, rect = `מלבן שאורכו גדול מרוחבו ב-${D}`;
  return {
    MUL: [
      [`המכפלה של ${nums} היא ${n}`, 'מכפלה של שני מספרים: כופלים אותם זה בזה'],
      [`השטח של ${rect} הוא ${n}`, 'שטח של מלבן: כופלים את האורך ברוחב'],
      [`השטח של גינה מלבנית, שהאורך שלה גדול מהרוחב ב-${D}, הוא ${n}`, 'שטח של גינה מלבנית: כופלים את האורך ברוחב'],
    ],
    SUM: [
      [`הסכום של ${nums} הוא ${n}`, 'סכום של שני מספרים: מחברים אותם, כל אחד פעם אחת'],
      [`במלבן שאורכו גדול מרוחבו ב-${D}, האורך והרוחב יחד הם ${n}`, 'האורך והרוחב יחד: מחברים שתי צלעות של המלבן, לא ארבע'],
      [`במשולש ישר זווית ניצב אחד ארוך מהשני ב-${D}, ושני הניצבים יחד הם ${n}`, 'שני הניצבים יחד: מחברים אותם, כל אחד פעם אחת'],
    ],
    PER: [
      [`ההיקף של ${rect} הוא ${n}`, 'היקף של מלבן: הסכום של כל ארבע הצלעות'],
      [`אורך הגדר סביב גינה מלבנית הוא ${n}, והאורך של הגינה גדול מהרוחב ב-${D}`, 'גדר סביב גינה: הסכום של כל ארבע הצלעות'],
      [`פעמיים הסכום של ${nums} הוא ${n}`, 'פעמיים הסכום: מחברים את שני המספרים, ואז כופלים ב-[[2]]'],
    ],
    TRI: [
      [`השטח של משולש ישר זווית, שניצב אחד שלו ארוך מהשני ב-${D}, הוא ${n}`, 'שטח של משולש ישר זווית: מכפלת הניצבים חלקי [[2]]'],
      [`חצי מהמכפלה של ${nums} הוא ${n}`, 'חצי מהמכפלה: כופלים את שני המספרים, ואז מחלקים ב-[[2]]'],
      [`חצי מהשטח של ${rect} הוא ${n}`, 'חצי מהשטח: כופלים את האורך ברוחב, ואז מחלקים ב-[[2]]'],
    ],
  }[b];
};
const NOTE = { MUL: 'משוואה ריבועית', TRI: 'משוואה ריבועית', SUM: 'לא ריבועית', PER: 'לא ריבועית' };
const SAID = {
  MUL: 'במשוואה שבחרתם רק כופלים את השניים', SUM: 'במשוואה שבחרתם מחברים את השניים, כל אחד פעם אחת',
  PER: 'במשוואה שבחרתם מחברים כל אחד מהשניים פעמיים', TRI: 'במשוואה שבחרתם כופלים את השניים ומחלקים ב-[[2]]',
};
export const why = (c, said) => `${c.mean}\n${SAID[said]}`;
const card = (b, i, d, N, k) => { const [text, mean] = skins(b, d, N)[i]; return { id: `k${k}`, box: b, skin: i, text, mean, note: NOTE[b] }; };
const round = (d, N, list) => ({ d, N, cards: list.map(([b, i], k) => card(b, i, d, N, k)), sig: `${d}|${N}|${list.map((v) => v.join('')).sort().join()}` });
export function make(r = Math.random) {
  let d, a; do { d = ri(r, 2, 7); a = ri(r, 3, 8); } while (a * (a + d) > 99);
  const n = splitBoxes(r, IDS, 5);
  return round(d, a * (a + d), shuffle(r, IDS.flatMap((b) => shuffle(r, [0, 1, 2]).slice(0, n[b]).map((i) => [b, i]))));
}
/** his four stories, and one more */
export const FIRST = [round(3, 40, [['PER', 0], ['MUL', 0], ['TRI', 0], ['SUM', 0], ['SUM', 1]])];
export const spec = (it) => ({ cards: it.cards, boxes: IDS.map((b) => ({ id: b, title: `[[${eqOf(b, it.d, it.N)}]]` })), why, layout: 'stack' });
export function makeDeck(r = Math.random) {
  let n = 0, last = '';
  return firstThen(FIRST, () => { let it; do { it = make(r); } while (it.sig === last); last = it.sig; return { ...it, key: `c${++n}` }; });
}
