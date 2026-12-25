/* qtype tri-3-6-c "זווית הבסיס שנשכחה": a student's solution that forgot the second base angle. Tap the wrong line, then
   type the right angle. Two directions: base angle → apex, apex → base angle; the wrong line is 1, 2, 3 or 4, equally often (lineDeck;
   line 4 since 2026-12-25: both base angles are there, and one is forgotten in the last calculation). */
import { lineDeck, pick, LINE_TEXT } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { BASES, isoFig, deg, notAngle } from './iso.js';

export const TEXT = {
  title: 'זווית הבסיס שנשכחה',
  lesson: 'במשולש שווה שוקיים יש שתי זוויות בסיס שוות, ושתיהן נכנסות לסכום [[180°]]',
};
const SUM = '∢A + ∢B + ∢C = 180°';
// s = the student's (wrong) answer
// always 4 lines, so the number of lines says nothing about the place of the mistake
const STYLES = {
  apex: {
    1: (b, s) => [['∢A + ∢B = 180°', `∢A + ${b}° = 180°`, `∢A = 180° - ${b}°`, `∢A = ${s}°`], ['∢A + ∢B = 180°', '∢A = 180° - ∢B', `∢A = 180° - ${b}°`, `∢A = ${s}°`]],
    2: (b, s) => [[SUM, `∢A + ${b}° = 180°`, `∢A = 180° - ${b}°`, `∢A = ${s}°`], ['∢B = ∢C', '∢A + ∢B = 180°', `∢A + ${b}° = 180°`, `∢A = ${s}°`]],
    3: (b, s) => [[`∢B = ∢C = ${b}°`, SUM, `∢A + ${b}° = 180°`, `∢A = ${s}°`], [SUM, `∢B = ∢C = ${b}°`, `∢A = 180° - ${b}°`, `∢A = ${s}°`]],
    4: (b, s) => [[`∢B = ∢C = ${b}°`, SUM, `∢A + ${b}° + ${b}° = 180°`, `∢A = ${s}°`], [SUM, `∢B = ∢C = ${b}°`, `∢A + ${b}° + ${b}° = 180°`, `∢A = ${s}°`]],
  },
  base: {
    1: (a, s) => [['∢A + ∢B = 180°', `${a}° + ∢B = 180°`, `∢B = 180° - ${a}°`, `∢B = ${s}°`], ['∢A + ∢B = 180°', '∢B = 180° - ∢A', `∢B = 180° - ${a}°`, `∢B = ${s}°`]],
    2: (a, s) => [[SUM, `${a}° + ∢B = 180°`, `∢B = 180° - ${a}°`, `∢B = ${s}°`], ['∢B = ∢C', '∢A + ∢B = 180°', `${a}° + ∢B = 180°`, `∢B = ${s}°`]],
    3: (a, s) => [['∢B = ∢C', SUM, `${a}° + ∢B = 180°`, `∢B = ${s}°`], [SUM, `∢B + ∢C = 180° - ${a}°`, `∢B = 180° - ${a}°`, `∢B = ${s}°`]],
    4: (a, s) => [[SUM, `∢B + ∢C = 180° - ${a}°`, `∢B + ∢C = ${s}°`, `∢B = ${s}°`], ['∢B = ∢C', SUM, `${a}° + ∢B + ∢B = 180°`, `∢B = ${s}°`]],
  },
};
export const LINES = Object.fromEntries([1, 2, 3, 4].map((k) => [k, { [`apex${k}`]: 1, [`base${k}`]: 1 }]));

export function figOf(base) {
  const v = (x) => ({ value: deg(x) });
  return isoFig({ base, angles: [{ v: 'A', a: 'B', b: 'C', id: 'a:A', ...v(180 - 2 * base) }, { v: 'B', a: 'A', b: 'C', id: 'a:B', ...v(base) }, { v: 'C', a: 'B', b: 'A', id: 'a:C', ...v(base) }] });
}
/** a wrong v for the asked angle: always the sum it really gives; never the right number */
export function msgFor(c, v) {
  const no = notAngle(v);
  if (no) return no;
  const sum = c.dir === 'apex' ? v + 2 * c.base : 2 * v + c.apex, s = Math.round(sum * 100) / 100;
  const line = `עם [[${deg(v)}]] סכום שלוש הזוויות במשולש יוצא [[${deg(s)}]]`;
  if (v === c.said) return `${LINE_TEXT.same}: ${line}`;
  if (c.dir === 'apex' && v === 2 * c.base) return 'זה הסכום של שתי זוויות הבסיס. זווית הראש משלימה אותו ל-[[180°]]';
  if (c.dir === 'apex' && v === c.base) return `[[${deg(v)}]] היא זווית הבסיס, ומחפשים את זווית הראש`;
  if (c.dir === 'base' && v === c.apex) return `[[${deg(v)}]] היא זווית הראש, ומחפשים את זווית הבסיס`;
  return `${line} ולא [[180°]]`;
}
export function makeCard(r, kind, key) {
  const dir = kind.slice(0, 4), bad = Number(kind[4]), base = pick(r, BASES), apex = 180 - 2 * base;
  const given = dir === 'apex' ? base : apex, said = 180 - given, answer = dir === 'apex' ? apex : base;
  const lines = pick(r, STYLES[dir][bad](given, said));
  const name = dir === 'apex' ? 'זווית הראש' : 'זווית הבסיס', ang = dir === 'apex' ? '∢A' : '∢B', known = dir === 'apex' ? '∢B' : '∢A';
  const c = { key, kind, dir, bad, base, apex, given, said, answer, lines, name, fig: figOf(base), sig: `${kind}${base}${lines[0]}` };
  c.text = `במשולש שווה שוקיים ([[AB = AC]]) נתון: [[${known} = ${deg(given)}]], ותלמיד חישב את [[${ang}]] כך. בדיוק באחת השורות יש טעות, והשורות שאחריה ממשיכות ממנה`;
  c.why = bad === 4 && dir === 'apex' ? 'בשורה שמעל יש שתי זוויות בסיס, וכאן החסירו רק אחת מהן'
    : bad === 4 && /∢B \+ ∢B/.test(lines[2]) ? 'בשורה שמעל [[∢B]] מופיעה פעמיים, ולכן אחרי החיסור מחלקים גם ב-[[2]]'
    : /∢B \+ ∢C/.test(lines[bad - 2] || '') && /^∢B = \d/.test(lines[bad - 1])
    ? 'זה הסכום של שתי זוויות הבסיס יחד, לא זווית אחת'
    : 'כאן נשכחה זווית בסיס אחת: גם [[∢B]] וגם [[∢C]] נכנסות לסכום הזוויות';
  c.check = (vals) => checkBoxes([answer], vals.map((x) => String(x).replace('°', '')), (i, v) => msgFor(c, v), ['תשובה']);
  c.solved = `${name}: [[${ang} = ${deg(answer)}]], כי [[${apex}° + ${base}° + ${base}°]] שווה [[180°]]`;
  c.figLabel = `משולש שווה שוקיים ABC. ${dir === 'apex' ? 'זווית הבסיס B' : 'זווית הראש A'} היא ${given} מעלות, ומחפשים את ${name}`;
  c.veil = (over) => ({ [dir === 'apex' ? 'a:A' : 'a:B']: over ? 'found' : 'ask', 'a:C': over ? 'found' : 'hide' });
  return c;
}
export const makeDeck = (r = Math.random) => lineDeck(r, LINES, makeCard, 'fb');
