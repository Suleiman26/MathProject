/* Proofs v3: which runs of a Hebrew sentence are maths (../ui.jsx MathText puts each in a left-to-right island).
   − (U+2212) too: "180° − 40°" stays one island; ≠ ≤ ≥ ("AB ≠ AC" never flips); a decimal point between digits
   ("1.5"); a ":" before a number ("140° : 2"). Tested in fixes2.test.mjs. */
export const MATH = /[A-Z0-9∢△½−](?:(?:[A-Z0-9∢△≅∼∥⊥°½=<>+/·\-− ≠≤≥]|\.(?=\d)|:(?= ?\d))*[A-Z0-9°½])?/g;
/** The maths runs of a string (for tests). */
export const mathRuns = (s) => String(s).match(new RegExp(MATH.source, 'g')) || [];
