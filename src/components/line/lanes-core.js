/* The logic of two rows on one axis (./LanesStep.jsx). Pure, no React. Tested by src/topics/inequalities/build-system.test.mjs */
import { join, witness } from './line-core.js';

export const LANES_TEXT = {
  note: 'בכל שורה שימו עיגול, בחרו אם הוא ריק או מלא, ובחרו צד', seen: 'כבר בדקתם את הסימון הזה', hint: 'לחיצה על שורה: עיגול · גרירה: הזזה',
  tap: (i) => `לחצו על שורה ${i + 1} בציר`, sides: ['משמאל', 'מימין'],
};
const full = (v) => v.ends.length === 1 && v.ends[0].full !== null && v.on.some(Boolean);
export const setSide = (v, k) => ({ ...v, on: [k === 0, k === 1] });
export function gradeLanes(p, rows) {
  if (!rows.every(full)) return { empty: true, note: LANES_TEXT.note };
  const w = witness(join(rows[0], rows[1], 'and'), p.truth, p);
  return w ? { msg: p.say(w, rows), mark: { x: w.x } } : { ok: true };
}
