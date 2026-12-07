/* The equation a student wrote with "?" (quadrilaterals, similar-triangles: "88=11*?", "4/6=10/?"),
   turned into the equation the shared EqBox solves, with x in place of the "?".
   Uses the student's own equation when EqBox can work on it; otherwise the page's clean one (fallback):
   - it does not read (e.g. "((5+?)*8)/2", nested brackets), or
   - it is already solved ("?=88/11" → x = 8: nothing left to do), or
   - it is true for every x ("88=88+0*?").
   Call it only after the page's own check accepted the text (one "?", one "=", true for the answer). */
import { parseEquation, checkGoal } from '@/components/eqbox/eq-core';

function holdsAt(text, v) {
  const parts = text.replace('?', `(${v})`).split('=');
  if (parts.length !== 2 || parts.some((p) => !/^[0-9+\-*/().\s]+$/.test(p))) return false;
  try {
    // eslint-disable-next-line no-new-func
    const [l, r] = parts.map((p) => Function(`"use strict";return (${p})`)());
    return Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) < 1e-9;
  } catch { return false; }
}

/** text: the accepted "?" equation; answer: its value; fallback: the clean equation with x.
    opt.keep: keep fractions as written (proportions, EqBox `cross`). */
export function eqFromQ(text, answer, fallback, opt = {}) {
  const s = String(text || '').trim().replace(/\s+/g, '');
  if ((s.match(/\?/g) || []).length !== 1 || (s.match(/=/g) || []).length !== 1) return fallback;
  if (holdsAt(s, answer + 1)) return fallback;
  const eq = s.replace('?', 'x').replace(/=/, ' = ');
  const p = parseEquation(eq, { keep: !!opt.keep });
  if (!p.ok || checkGoal(p.eq, 'value')) return fallback;
  // "?=10*12/8" kept as x = 120/8 is only arithmetic left: solve the page's proportion instead
  const flat = parseEquation(eq);
  if (!flat.ok || checkGoal(flat.eq, 'value')) return fallback;
  return eq;
}

/** the line above EqBox on these pages: the "?" became x */
export const EQX_HINT = 'x במקום ה־?. בצעו את אותה פעולה על שני אגפי המשוואה';
