/* TileStep, the pure part (qtypes TL1: pr-3-1-d, pr-4-3-f, st-2-4-f, pr-3-7-f). The screen is ./TileStep.jsx.
   A card (`it`): { key, tokens, tiles: [{ v, math, say, w }], slots, need, … } and one `rules` object per type:
     right(ts, it)   → is this filling true? (exact whole numbers; ts = the tile OBJECTS in slot order)
     same(ids)       → the key of a way: tile numbers with the order removed where it does not matter
     near(ts, it)    → a note when the value is right but a stated condition is missing (null = fine); not counted
     miss(ts, it)    → the message of a wrong filling: the real result of the student's OWN filling
     hit(ts, it)     → the message of a new way
     way(ts, it)     → a way in M syntax (the way-cards)
   Every true filling counts: nothing is compared with a stored list.
   Tests: node --test src/components/tiles/tile-step-core.test.mjs (+ one file per type with ./tile-step-testkit.mjs) */
import { fillings } from '../../topics/powers-roots/tile-template-core.js';

/** the tile number in each slot (null = empty) */
export function slotIds(at, n) {
  const out = Array(n).fill(null);
  at.forEach((p, i) => { if (p !== null && p >= 0 && p < n) out[p] = i; });
  return out;
}
export const full = (ids) => ids.every((x) => x !== null);
export const pick = (it, ids) => ids.map((i) => it.tiles[i]);

/** the order does not matter at all */
export const anyOrder = (ids) => [...ids].sort((a, b) => a - b).join(',');

/** all the ways of this card: [{ key, ids }], each once, in tray order */
export function waysOf(it, rules) {
  const out = new Map();
  for (const ids of fillings(it.tiles.map((_, i) => i), it.slots)) {
    const key = rules.same(ids);
    if (out.has(key)) continue;
    const ts = pick(it, ids);
    if (rules.right(ts, it) && !(rules.near && rules.near(ts, it))) out.set(key, { key, ids });
  }
  return [...out.values()];
}

/** one check of a full template: { kind: 'new' | 'dup' | 'near' | 'bad', key, msg } (dup and near are not counted) */
export function judge(it, rules, ids, foundKeys) {
  const ts = pick(it, ids);
  const key = rules.same(ids);
  if (!rules.right(ts, it)) return { kind: 'bad', key, msg: rules.miss(ts, it) };
  const n = rules.near ? rules.near(ts, it) : null;
  if (n) return { kind: 'near', key, msg: n };
  if (foundKeys.includes(key)) return { kind: 'dup', key, msg: rules.dup };
  return { kind: 'new', key, msg: rules.hit(ts, it) };
}

/** a bag that deals its items in random order, then starts again (keeps the shares exact) */
export function bagOf(items, r) {
  let bag = [];
  return () => {
    if (!bag.length) {
      bag = items.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    return bag.pop();
  };
}
/** a deck: make(kind) → a card with `sig`; no card comes back within the last 8 */
export function deckOf(kinds, make, r) {
  const next = bagOf(kinds, r);
  const last = [];
  let n = 0;
  return () => {
    const kind = next();
    let it;
    for (let t = 0; t < 40; t++) { it = make(r, kind); if (!last.includes(it.sig)) break; }
    last.push(it.sig); if (last.length > 8) last.shift();
    n += 1;
    return { ...it, key: `x${n}` };
  };
}
