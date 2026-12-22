/* Shared tool "number tiles into a template" (qtypes batch pr-tiles: pr-3-3-f "מה היה בסוגריים?", pr-5-1-e
   "מה היה בפנים?"). Pure logic, no React; the screen is ./TileTemplate.jsx.
   A template = a list of tokens drawn left-to-right; some tokens are slots. The tray = a list of tile VALUES (a
   value may repeat: two tiles "2"). Every tile is used at most once: at[i] = the slot of tile i, or null (in the tray).
   Checking is always BY VALUE (the type decides with ok(values)), so every correct filling counts.
   Tests: node --test src/topics/powers-roots/tile-template-core.test.mjs */

/* tokens: tx = plain text ("(", "·", "="), v = a letter (italic), up = a fixed raised exponent, m = a fixed math piece
   (M syntax), slot = an empty place (k = its index, up = raised like an exponent, name = what it is, for screen
   readers), root = a square root over tokens, cap = a short Hebrew caption next to the slots */
export const T = {
  tx: (v) => ({ t: 'tx', v }),
  v: (v) => ({ t: 'v', v }),
  up: (v) => ({ t: 'up', v: String(v) }),
  m: (s) => ({ t: 'm', s }),
  slot: (k, up, name) => ({ t: 'slot', k, up: !!up, name }),
  root: (b) => ({ t: 'root', b }),
  cap: (v) => ({ t: 'cap', v }),
};

/** how many slots the tokens hold (slot k counts as k + 1, so the indices must be 0 … n−1) */
export function slotCount(tokens) {
  let n = 0;
  const walk = (ts) => ts.forEach((x) => { if (x.t === 'slot') n = Math.max(n, x.k + 1); else if (x.t === 'root') walk(x.b); });
  walk(tokens);
  return n;
}

export const emptyAt = (tiles) => tiles.map(() => null);

/** tile i to slot p (null = back to the tray); a tile already in p swaps to i's old place. Returns a new array. */
export function moveTile(at, i, p) {
  const out = at.slice();
  const from = out[i];
  if (p !== null) { const o = out.indexOf(p); if (o >= 0 && o !== i) out[o] = from; }
  out[i] = p;
  return out;
}

/** the value in each slot (null = empty) */
export function values(at, tiles, n) {
  const v = Array(n).fill(null);
  at.forEach((p, i) => { if (p !== null && p >= 0 && p < n) v[p] = tiles[i]; });
  return v;
}
export const isFull = (vals) => vals.every((x) => x !== null);
export const keyOf = (vals) => vals.join(',');

/** every different value list that the tray can put into n slots (each tile at most once) */
export function fillings(tiles, n) {
  const out = new Map();
  const used = tiles.map(() => false);
  const cur = [];
  (function rec() {
    if (cur.length === n) { out.set(keyOf(cur), cur.slice()); return; }
    for (let i = 0; i < tiles.length; i++) {
      if (used[i]) continue;
      used[i] = true; cur.push(tiles[i]); rec(); cur.pop(); used[i] = false;
    }
  })();
  return [...out.values()];
}

/** the fillings that make the template true (ok(values) → boolean) */
export const solutions = (tiles, n, ok) => fillings(tiles, n).filter(ok);

/** place a value list from the tray (for "show the answer"): at for these values, or null if the tray can't */
export function placeValues(tiles, vals) {
  const at = emptyAt(tiles);
  for (let k = 0; k < vals.length; k++) {
    const i = tiles.findIndex((x, j) => x === vals[k] && at[j] === null);
    if (i < 0) return null;
    at[i] = k;
  }
  return at;
}
