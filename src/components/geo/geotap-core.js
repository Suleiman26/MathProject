/* The rules of geoTap (./GeoTap.jsx), pure. An answer = a list of part ids; ['none'] = "there is no such part". */
export const NONE = 'none';
export const keyOfTap = (ids) => [...(ids || [])].sort().join('|');
/** right in any of its forms → a list of right sets */
export function rightSets(right) {
  if (right === undefined || right === null) return [];
  if (!Array.isArray(right)) return [[right]];
  return Array.isArray(right[0]) ? right : [right];
}
/** a tap on a part: need 1 = the choice moves (the same part again keeps it); need 2+ = marks / unmarks, the oldest goes */
export function tapNext(ids, id, need = 1) {
  const old = (ids || []).filter((x) => x !== NONE);
  if (need === 1) return [id];
  if (old.includes(id)) return old.filter((x) => x !== id);
  return [...old, id].slice(-need);
}
/** what "בדיקה" says → FigStep's { ok, msg } | { empty, note } */
export function tapCheck(ids, { need = 1, right, check, msg, empty = '' }) {
  const v = ids || [];
  if (!v.length) return { empty: true, note: empty };
  if (v[0] !== NONE && v.length < need) return { empty: true, note: `צריך לסמן ${need === 2 ? 'שני' : need === 3 ? 'שלושה' : need} חלקים, סימנתם ${v.length === 1 ? 'רק אחד' : `רק ${v.length}`}` };
  const r = check ? check(v) : rightSets(right).some((s) => keyOfTap(s) === keyOfTap(v));
  const o = typeof r === 'object' && r ? r : { ok: !!r };
  if (o.ok || o.empty) return o;
  return { ok: false, msg: o.msg || (typeof msg === 'function' ? msg(v) : msg) };
}
