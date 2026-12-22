/* MoveStep, the pure part (qtypes TL2a: ea-2-1-f, pr-4-2-f). The screen is ./MoveStep.jsx.
   One `rules` object per step, pure functions of (state, it); a state is plain data (JSON):
     start(it)            → the first state
     view(state, it)      → DATA, never JSX: { lead ('' = its place stays empty, none = no such line), line: [piece], tray: [piece] }
                            piece = { id, math, look?, tap?, say? } or a group: { id, root: [piece] } (under one root sign),
                            { id, frac: [[top pieces], [bottom pieces]] };
                            long (optional): true / false = the smaller line on a phone (default: more than 5 pieces;
                            a type with wide pieces says it itself);
                            look: 'op' (a sign) | 'out' (already taken out) | 'live' (what is worked on now) | 'body' (the bracket)
                            | 'par' (a bracket sign) | 'hole' (math '?': a row of a fraction with no factor left)
                            tap: the student can press it (say = its spoken name)
     move(state, ids, it) → { state } (a right move) | { err } (its true message; nothing changes). The message must NAME the pieces
                            that were pressed: each wrong set of pieces is its own try
     picks                → 1 (one tap is a move, default) | 2 (tap a piece, then its partner)
     done(state, it)      → is nothing left to do?
     early(state, it)     → the message when the finish button is pressed too early. No `early` = no button: the step
                            ends by itself
     fin(state, it)       → the end written in one fixed way (the test proves that every order gets there)
   Tests: node --test src/components/tiles/move-core.test.mjs (+ one file per type with ./move-testkit.mjs) */

const flat = (ps) => ps.flatMap((p) => (p.root ? flat(p.root) : p.frac ? flat(p.frac.flat()) : [p]));
export const piecesOf = (view) => [...flat(view.line), ...(view.tray || [])];
/** the ids the student can press now */
export const tapsOf = (view) => piecesOf(view).filter((p) => p.tap).map((p) => p.id);
/** every move that can be tried now: [[id], …] or [[id, id], …] (each pair once) */
export function movesOf(rules, state, it) {
  const ids = tapsOf(rules.view(state, it));
  if (rules.picks !== 2) return ids.map((x) => [x]);
  return ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]));
}
/** the end state reached from here, always by the first right move (for "הצגת התשובה") */
export function endOf(rules, state, it) {
  let s = state;
  for (let n = 0; n < 60 && !rules.done(s, it); n++) {
    const r = movesOf(rules, s, it).map((m) => rules.move(s, m, it)).find((x) => x.state);
    if (!r) break;
    s = r.state;
  }
  return s;
}
/** one wrong try is counted once: the same pieces (in any order) on the same state. The tool and the test kit both use it.
    ids = [] for the finish button */
export const tryKey = (state, ids, msg) => `${JSON.stringify(state)}|${[...ids].sort().join()}|${msg}`;
/** pieces joined by a sign: [a, ·, b, ·, c] */
export const joined = (ps, sign = '·') => ps.flatMap((p, i) => (i ? [{ id: `${p.id}~`, math: sign, look: 'op' }, p] : [p]));
