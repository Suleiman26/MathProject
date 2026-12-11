/* Stable keys for the change requests on סוגי שאלות (table qtype_requests.key,
   supabase/migrations/20261211200000_qtype_requests.sql).

   THE KEY RULE
   - A built idea (an entry in built.json): its suggestion id from data.json, e.g. "es-1-2-b". The idea card and the
     "נוסף עכשיו" line it adds to "היום יש כאן" share this key, so they show the same request.
   - A type that already existed before (a line in "היום יש כאן" with no built_from):
       "ex:" + topic slug + ":" + cyrb53( chapter name WITHOUT its number ␁ unit name ␁ type title )  in base 36
     every part NFC-normalised, inner spaces collapsed, trimmed; ␁ = "\u0001". Example: "ex:equation-solver:2k4j1x9q0aa".
   The key survives a regeneration of data.json and a chapter renumbering as long as the topic slug, the chapter's name
   (without its number), unit name and type title stay the same. When Claude MOVES or renames a type, it also runs
   update qtype_requests set key = '<new>' where key = '<old>'. Renaming one of them gives a new key; the old request then shows in "מה סימנו" as "no longer on the map",
   with the label saved with it (qtype_requests.item). Suggestion ids never start with "ex:", so the two never collide;
   53 bits over ~300 types per regeneration makes a hash collision practically impossible (checked: none today). */

/* cyrb53: a small, well-known 53-bit string hash (public domain, bryc). Same input → same output, in every browser. */
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

const clean = (s) => String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, " ").trim();
/* the chapter's number is left out, so renumbering ("7 — הכל יחד" → "6 — הכל יחד") keeps the key (same rule as chLabel) */
const chapterName = (s) => clean(s).replace(/^\s*\d+\s*[.—-]*\s*/, "");

/** the key of a type that existed before */
export function exKey(slug, chapter, sub, type) {
  return "ex:" + clean(slug) + ":" + cyrb53([chapterName(chapter), clean(sub), clean(type)].join("\u0001")).toString(36);
}

/** the key of any line in "היום יש כאן": a built one keeps its idea id */
export const lineKey = (slug, chapter, sub, e) => (e && e.built_from) || exKey(slug, chapter, sub, e && e.type);
