/* The cards with four angles of a quadrilateral (qtypes qd-3-1-e, qd-5-1-f): what they share. v = [A, B, C, D]. Pure.
   On the card every angle stands in the corner of its letter, as in the small drawing over the tray: D A / C B (Sulaiman's order of the letters).
   Drawing: AngleCard and Corners of ./w1-ui.jsx */
export const deg = (x) => `[[${x}°]]`;
/** the shown text as one line (tests, and what is read aloud) */
export const shown = (v) => v.map((x) => `${x}°`).join(', ');
export const say = (v) => ['A', 'B', 'C', 'D'].map((n, i) => `זווית ${n} ${v[i]} מעלות`).join(', ');
export const card = (v, box, extra = {}) => ({ v, box, say: say(v), ...extra });
/** the angles of whole fives and a few others, so a rule about round numbers says nothing */
export const SHARP = [45, 50, 55, 60, 65, 70, 75, 80, 48, 56, 62, 68, 72, 78, 84];
