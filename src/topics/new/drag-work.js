/* "Drag the parabola to the right place" (fixes board #139, Sulaiman 2026-12-05: "a question where they
   click the parabola and drag it to the right place"). Pure logic, checked by node (new.test.mjs);
   the screen is ./DragWork.jsx.

   A question with { drag: { a, from: [h, k], to: [h, k], axis: 'x' | 'y' | 'both', x: [x0, x1], y: [y0, y1] } }
   shows y = a(x − h)² + k at `from`; the student drags it (whole units) and checks it against `to`.
   axis 'y': only up / down (the vertical-shift sub-chapter), 'x': only sideways, 'both': free. */

const units = (n) => (n === 1 ? 'יחידה אחת' : `${n} יחידות`);
const hWord = (d) => (d > 0 ? 'ימינה' : 'שמאלה');
const vWord = (d) => (d > 0 ? 'למעלה' : 'למטה');

/** one axis: what the student did against what was needed */
function axisState(need, did) {
  if (need === did) return 'ok';
  if (need === 0) return 'extra';          // moved, but this direction should stay
  if (did === 0) return 'missing';         // did not move in a direction that needs it
  return Math.sign(need) !== Math.sign(did) ? 'dir' : 'size';
}

/** where the parabola is now ([h, k], whole numbers) → { code: 'ok' | 'none' | 'err', x, y, need, did } */
export function checkDrag(drag, at) {
  const [h0, k0] = drag.from, [h1, k1] = drag.to, [h, k] = at;
  const need = [h1 - h0, k1 - k0], did = [h - h0, k - k0];
  if (did[0] === 0 && did[1] === 0) return { code: 'none', need, did };
  if (did[0] === need[0] && did[1] === need[1]) return { code: 'ok', need, did };
  return { code: 'err', x: axisState(need[0], did[0]), y: axisState(need[1], did[1]), need, did };
}

/** the feedback line (rich text) for a wrong position: says what is off, never where the answer is */
export function dragMsg(drag, res) {
  if (res.code === 'none') return { warn: 'גררו את הפרבולה הכחולה למקום החדש, ואז לחצו על "בדיקה".' };
  if (res.code !== 'err') return null;
  const [nx, ny] = res.need, [dx, dy] = res.did;
  const out = [];
  const both = drag.axis === 'both';
  const side = (s, need, did, word, name) => {
    if (s === 'dir') out.push(`${both ? `${name}: ` : ''}הזזתם ${word(did)} במקום ${word(need)}.`);
    else if (s === 'size') out.push(`${both ? `${name}: ` : ''}הכיוון נכון (${word(did)}), אבל הזזתם ${units(Math.abs(did))}. בדקו כמה יחידות צריך.`);
    else if (s === 'extra') out.push(`לא צריך להזיז ${name === 'אופקית' ? 'ימינה או שמאלה' : 'למעלה או למטה'}.`);
    else if (s === 'missing') out.push(`צריך להזיז גם ${name === 'אופקית' ? 'ימינה או שמאלה' : 'למעלה או למטה'}.`);
  };
  side(res.x, nx, dx, hWord, 'אופקית');
  side(res.y, ny, dy, vWord, 'אנכית');
  // the classic mistake gets its reminder (the sign inside the brackets)
  if (res.x === 'dir' && drag.formula) out.push('זכרו: הכיוון הפוך לסימן שבסוגריים. [[(x - 3)^2]] מזיז ימינה, [[(x + 3)^2]] מזיז שמאלה.');
  if (res.y === 'dir' && drag.formula) out.push('מספר חיובי שמוסיפים מחוץ לריבוע מזיז למעלה, ומספר שלילי מזיז למטה.');
  return { err: out.join(' ') };
}

/** a position kept inside the grid, with the vertex at least one unit from the edge */
export function clampPos(drag, [h, k]) {
  const [x0, x1] = drag.x, [y0, y1] = drag.y;
  return [Math.max(x0 + 1, Math.min(x1 - 1, h)), Math.max(y0 + 1, Math.min(y1 - 1, k))];
}
