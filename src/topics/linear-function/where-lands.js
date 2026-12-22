/* "לאן תגיע הנקודה?" (qtypes lf-1-1-f), tab "תרגול נוסף" of chapter "1. קריאת נקודות". Three moves, two of them opposite (right / left with one
   up / down between them, or the other way round): step 1 types where the point lands, and only then the path is drawn; step 2 the same moves
   backwards, "where did we start?". Pure logic, no React. Tests: node --test src/topics/linear-function/where-lands.test.mjs
   Card: every stop in ±1..±5 (never on an axis, so no move lies on one), window ±6; the two opposite moves differ; step 2 has another end, its two
   points in ±1..±9. */
import { withFixed } from '../equations-advanced/more-kit.js';
import { xy } from '../../components/graph/graph-core.js';
import { ri, pick, makeDeck, checkNums } from './more-kit.js';

export const TEXT = {
  title: 'לאן תגיע הנקודה?',
  label1: 'לאן הגענו?',
  label2: 'מאיפה התחלנו?',
  path: 'המסלול: מהעיגול הריק אל העיגול המלא',
  lesson: 'ימינה ושמאלה משנים רק את [[x]], ולמעלה ולמטה משנים רק את [[y]], ובדרך חזרה עושים את התנועות ההפוכות',
};
export const WIN = [[-6, 6], [-6, 6]];
export const DIR = { R: { a: 0, s: 1, t: 'ימינה' }, L: { a: 0, s: -1, t: 'שמאלה' }, U: { a: 1, s: 1, t: 'למעלה' }, D: { a: 1, s: -1, t: 'למטה' } };
const BACK = { R: 'L', L: 'R', U: 'D', D: 'U' };
const go = (p, [d, k]) => p.map((v, i) => (i === DIR[d].a ? v + DIR[d].s * k : v));
export function card(start, moves, end2) {
  const stops = moves.reduce((l, m) => [...l, go(l[l.length - 1], m)], [start]), end = stops[3], net = [end[0] - start[0], end[1] - start[1]];
  return { start, moves, stops, end, net, main: DIR[moves[0][0]].a, end2, start2: [end2[0] - net[0], end2[1] - net[1]], sig: `${start}|${moves.join()}|${end2}` };
}
export function make(r = Math.random) {
  const [a, b] = r() < 0.5 ? ['RL', 'UD'] : ['UD', 'RL'], d = pick(r, [...a]), one = (m) => ri(r, 1, m) * pick(r, [-1, 1]);
  for (;;) {
    const moves = [[d, ri(r, 2, 8)], [pick(r, [...b]), ri(r, 1, 7)], [BACK[d], ri(r, 2, 8)]];
    if (moves[0][1] === moves[2][1]) continue;
    const it = card([one(5), one(5)], moves, [one(6), one(6)]);
    if (it.stops.some((p) => p.some((v) => !v || Math.abs(v) > 5)) || it.start2.some((v) => !v || Math.abs(v) > 9) || xy(it.end2) === xy(it.end)) continue;
    return it;
  }
}
export const FIXED = card([-2, 1], [['R', 3], ['U', 4], ['L', 5]], [3, 1]);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

export const movesText = (it) => it.moves.map(([d, k]) => `[[${k}]] ${DIR[d].t}`).join(', ');
export const head = (it) => [`מתחילים ב-[[${xy(it.start)}]] וזזים:`, movesText(it)];
export const rows = () => [{ name: 'x =', unit: '' }, { name: 'y =', unit: '' }];
/** the still picture: a ring, three arrows, a full point */
export const pathItems = (it) => [
  ...it.moves.map((_, i) => ({ kind: 'poly', pts: [it.stops[i], it.stops[i + 1]], arrow: i === 2 ? 'dot' : true, step: i, key: `m${i}` })),
  { kind: 'point', at: it.start, tone: 'start' }, { kind: 'point', at: it.end, tone: 'ok is-late' },
];

const L = ['x', 'y'], UP = ['ימינה', 'למעלה'], DOWN = ['שמאלה', 'למטה'];
const signLine = (a) => `תנועה ${UP[a]} מגדילה את [[${L[a]}]], ותנועה ${DOWN[a]} מקטינה אותו`;
const SWAP = 'החלפתם בין [[x]] ל-[[y]]: המספר הראשון בזוג הוא [[x]], והשני הוא [[y]]';
/** box a (0 = x, 1 = y) of step 1 */
export function msg1(it, a, v) {
  const s = it.start[a], mine = it.moves.filter(([d]) => DIR[d].a === a).map(([d, k]) => DIR[d].s * k), sum = mine.reduce((t, k) => t + k, 0);
  if (v === s - sum) return signLine(a);
  if (mine.length === 2) {
    const all = Math.abs(mine[0]) + Math.abs(mine[1]);
    if (v === s + all || v === s - all) return `${UP[a]} ו${DOWN[a]} הן תנועות בכיוונים הפוכים: אחת מגדילה את [[${L[a]}]] והשנייה מקטינה אותו`;
    if (v === s + mine[0] || v === s + mine[1]) return `שתי תנועות משנות את [[${L[a]}]]: גם ${UP[a]} וגם ${DOWN[a]}`;
    return `רק ${UP[a]} ו${DOWN[a]} משנים את [[${L[a]}]], ומתחילים מהמספר [[${s}]]`;
  }
  return `רק התנועה ${mine[0] > 0 ? UP[a] : DOWN[a]} משנה את [[${L[a]}]], ומתחילים מהמספר [[${s}]]`;
}
export function msg2(it, a, v) {
  if (v === it.end2[a] + it.net[a]) return 'הלכתם שוב קדימה. כדי לחזור להתחלה הולכים בכיוונים ההפוכים';
  return `בדקו את ה-[[${L[a]}]] שלכם: עשו ממנו את התנועות, וצריך להגיע למספר [[${it.end2[a]}]]`;
}
const run = (right, vals, say) => {
  const r = checkNums(right, vals, (i, v) => say(i, v), ['[[x]]', '[[y]]']);
  if (!r.ok) return r;
  return { ...r, msgs: right[0] !== right[1] && r.read[0] === right[1] && r.read[1] === right[0] ? [SWAP] : [...new Set(r.msgs)] };
};
export const check1 = (it, vals) => run(it.end, vals, (i, v) => msg1(it, i, v));
export const check2 = (it, vals) => run(it.start2, vals, (i, v) => msg2(it, i, v));
const line = (from, moves, a, to) => `[[${from[a]}${moves.filter(([d]) => DIR[d].a === a).map(([d, k]) => ` ${DIR[d].s > 0 ? '+' : '-'} ${k}`).join('')} = ${to[a]}]]`;
export const solved1 = (it) => [0, 1].map((a) => `ה-[[${L[a]}]] עכשיו הוא ${line(it.start, it.moves, a, it.end)}`);
export const intro2 = (it) => `אותן תנועות בדיוק: ${movesText(it)}. מאיפה התחלנו, אם הפעם הגענו ל-[[${xy(it.end2)}]]?`;
export const solved2 = (it) => { const back = it.moves.slice().reverse().map(([d, k]) => [BACK[d], k]); return [0, 1].map((a) => `ה-[[${L[a]}]] בהתחלה היה ${line(it.end2, back, a, it.start2)}`); };
