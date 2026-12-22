/* The numbers behind TurnStep.jsx (qtypes cir-2-1-d; plan-data-grid.md §1.C + Fable MUST C): the angle between a fixed radius and one
   that turns, always measured from the fixed one against the clock, 0…360 (so 135° and 225° are two different pictures).
   Pure logic, no React. Tests: ./build-angle.test.mjs */
import { norm } from './pick-core.js';

export const MIN = 2, MAX = 358, STEP = 5, OVER = 30;
export const clampA = (a) => Math.max(MIN, Math.min(MAX, Math.round(a)));
/** the angle of the point q, seen from the centre c, measured from the fixed radius (base, in degrees) */
export const angleAt = (q, c, base) => norm((Math.atan2(c[1] - q[1], q[0] - c[0]) * 180) / Math.PI - base);
/** one move of the finger: total = where the radius is (it may run a little past a full turn: the picture waits there, so it does not
    jump from full to empty); more than OVER past the end = a new turn */
export function turnTo(total, dir) {
  let t = total + (norm(dir - total + 180) - 180);
  if (t > 360 + OVER) t -= 360;
  if (t < -OVER) t += 360;
  return t;
}
export const nudge = (a, k) => clampA(a + k * STEP);
