/* The messages of the number line types whose card is written in signs (qtypes ineq-2-2-b, ineq-3-1-c). Every message is built
   from the witness of ../../components/line/line-core.js (one number on which the drawing and the truth disagree), so it is
   true for its card, and it never says what the right drawing is.
     conds  the inequalities of the card, each { text, ends: [{ n, closed }], ok(x) }; op 'and' | 'or' */
import { relStr, holds, isClosed, dblStr, num } from './iq-kit.js';

export const relCond = (rel, n) => ({ text: relStr(rel, n), ends: [{ n, closed: isClosed(rel) }], ok: (x) => holds(rel, n, x) });
export const dblCond = (lo, cl, ch, hi) => ({ text: dblStr(lo, cl, ch, hi), ends: [{ n: lo, closed: cl }, { n: hi, closed: ch }], ok: (x) => (cl ? x >= lo : x > lo) && (ch ? x <= hi : x < hi) });
const sign = (e) => `[[${e.closed ? '<=' : '<'}]]`;

/** how x stands to the card: "הוא מקיים את …" / "הוא לא מקיים …" (always true) */
export function status(conds, op, x) {
  const yes = conds.filter((c) => c.ok(x)), no = conds.filter((c) => !c.ok(x));
  if (conds.length === 1) return `${yes.length ? 'מקיים' : 'לא מקיים'} את [[${conds[0].text}]]`;
  if (op === 'and') return no.length ? `לא מקיים את [[${no[0].text}]]` : 'מקיים את שני אי-השוויונות';
  if (!yes.length) return 'לא מקיים אף אחד משני אי-השוויונות';
  return yes.length === 2 ? 'מקיים את שני אי-השוויונות' : `מקיים את [[${yes[0].text}]], וזה מספיק כשכתוב ״או״`;
}
export function say(conds, op, w, val) {
  const x = `[[${num(w.x)}]]`, st = status(conds, op, w.x);
  if (val.btn) return `בחרתם ״${val.btn === 'all' ? 'כל מספר' : 'אין פתרון'}״, אבל ${x} ${st}`;
  if (w.own) {
    // the end of the card that decides: the inequality that fails (or holds) at x and has x as its end
    const e = conds.filter((c) => c.ok(w.x) === w.fits).flatMap((c) => c.ends).find((q) => q.n === w.x && q.closed === w.fits);
    if (e) return `${x} עצמו ${w.fits ? 'מתאים' : 'לא מתאים'}: הסימן לידו הוא ${sign(e)}`;
    return w.fits ? `${x} ${st}, אבל העיגול עליו ריק` : `העיגול על ${x} מלא, אבל ${x} ${st}`;
  }
  return w.said ? `המספר ${x} צבוע, אבל הוא ${st}` : `המספר ${x} ${st}, אבל הוא לא צבוע`;
}
