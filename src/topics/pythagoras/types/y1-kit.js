/* Shared by the "תרגול נוסף" types of qtypes batch Y1 (py-1-1-b, py-2-1-a, py-2-1-b, py-2-1-e). Pure, no React.
   The same words as in the twin tri-3-3-i (src/topics/triangles/types/side-per-area.js, right.js). */
import { same } from '../../statistics/num-check.js';

export const CM = 'ס"מ', CM2 = 'סמ"ר';
export const NB = '\u2060';                               // his hyphen, and the word never breaks there
export const RIGHT = `ישר-${NB}זווית`, ISO = `שווה-${NB}שוקיים`;
export const D2 = (n) => Math.round((n + 1e-9) * 100) / 100;
/** v is x itself, or x rounded (or cut) to one or two decimals: √69 typed as 8.3, 8.30, 8.31 */
export const roughly = (v, x) => [x, D2(x), Math.floor(x * 100) / 100, Math.round(x * 10) / 10, Math.floor(x * 10) / 10].some((y) => same(v, y));
export const SAY = {
  positive: 'אורך ושטח הם מספרים גדולים מ-[[0]]',
  half: 'זה שטח המלבן השלם, והמשולש הוא חצי ממנו',
  added: 'חיברתם את האורכים. במשפט פיתגורס מחברים את הריבועים שלהם',
  minus: 'חיסרתם את האורכים. במשפט פיתגורס מחסרים את הריבועים שלהם',
};
/** "[[144]] is the square of …": the student worked it out, one step is left */
export const squareOf = (v, what) => `[[${v}]] הוא הריבוע של ${what}. עכשיו מוציאים שורש`;
/** equal messages of two boxes are said once */
export const onceMsgs = (r) => (r.msgs ? { ...r, msgs: [...new Set(r.msgs)] } : r);

const DEG = 180 / Math.PI;
/** points turned by `turn` degrees; flip = mirrored first */
export function placed(points, turn = 0, flip = false) {
  const c = Math.cos(turn / DEG), s = Math.sin(turn / DEG), k = (v) => Math.round(v * 1e9) / 1e9;
  return Object.fromEntries(Object.entries(points).map(([n, [x, y]]) => { const u = flip ? -x : x; return [n, [k(u * c - y * s), k(u * s + y * c)]]; }));
}
/** how large (px per unit) a drawing comes out on a 288 × 200 stage */
export function scaleOf(points) {
  const P = Object.values(points), w = (i) => Math.max(...P.map((p) => p[i])) - Math.min(...P.map((p) => p[i]));
  return Math.min(216 / w(0), 128 / w(1));
}
