/* סוגי שאלות (admin → סוגי שאלות, Abed 2026-12-11): the team's marks on the suggested question types and their
   own ideas. Database: supabase/migrations/20261211120000_qtypes.sql (admin_qtypes, admin_qtype_mark,
   admin_qtype_idea_add / _set / _delete). Until those functions exist (preview mode, or a database without the
   migration) everything is kept in this browser and `shared` says so, so the screen can tell the truth.
   `run` = useAdmin().run (adds the PIN session; an expired one signs out). */

const LS = "mp:qtypes-local";
const missingFn = (e) => /is not a function|Could not find the function|PGRST202|schema cache/i.test(String((e && e.message) || e));
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LS)) || { marks: [], ideas: [] }; } catch { return { marks: [], ideas: [] }; } };
const writeLocal = (v) => { try { localStorage.setItem(LS, JSON.stringify(v)); } catch {} };

export let shared = true;
const bad = (r) => { if (r && r.error) throw new Error(r.error); return r; };

/** → { marks: [{sid, picked, note, author, updated_at}], ideas: [{id, topic, chapter, sub, body, picked, author, created_at}] } */
export async function loadAll(run) {
  try {
    const r = await run("admin_qtypes", {});
    shared = true;
    return { marks: (r && r.marks) || [], ideas: (r && r.ideas) || [] };
  } catch (e) {
    if (!missingFn(e)) throw e;
    shared = false;
    return readLocal();
  }
}

/** one suggestion: picked ✓ and note (an edit or a comment). Both empty = cleared. → the row or null */
export async function setMark(run, { sid, picked, note, author }) {
  if (shared) {
    try {
      const r = bad(await run("admin_qtype_mark", { sid, picked: !!picked, note: note || "", author }));
      return r && r.cleared ? null : r;
    } catch (e) { if (!missingFn(e)) throw e; shared = false; }
  }
  const d = readLocal();
  d.marks = d.marks.filter((m) => m.sid !== sid);
  const row = picked || (note || "").trim() ? { sid, picked: !!picked, note: (note || "").trim(), author, updated_at: new Date().toISOString() } : null;
  if (row) d.marks.push(row);
  writeLocal(d);
  return row;
}

/** a new idea for a sub-chapter → the row */
export async function addIdea(run, { topic, chapter, sub, body, author }) {
  if (shared) {
    try { return bad(await run("admin_qtype_idea_add", { topic, chapter: chapter || "", sub: sub || "", body, author })); }
    catch (e) { if (!missingFn(e)) throw e; shared = false; }
  }
  const d = readLocal();
  const now = new Date().toISOString();
  const row = { id: Date.now(), topic, chapter: chapter || "", sub: sub || "", body: body.trim(), picked: false, author, created_at: now, updated_at: now };
  d.ideas.push(row);
  writeLocal(d);
  return row;
}

/** change an idea: picked and/or body (undefined = keep) → the row */
export async function setIdea(run, { id, picked, body }) {
  if (shared) {
    try { return bad(await run("admin_qtype_idea_set", { idea_id: id, picked: picked === undefined ? null : !!picked, body: body === undefined ? null : body })); }
    catch (e) { if (!missingFn(e)) throw e; shared = false; }
  }
  const d = readLocal();
  const row = d.ideas.find((i) => i.id === id);
  if (row) { if (picked !== undefined) row.picked = !!picked; if (body !== undefined && body.trim()) row.body = body.trim(); row.updated_at = new Date().toISOString(); }
  writeLocal(d);
  return row;
}

export async function deleteIdea(run, id) {
  if (shared) {
    try { return bad(await run("admin_qtype_idea_delete", { idea_id: id })); }
    catch (e) { if (!missingFn(e)) throw e; shared = false; }
  }
  const d = readLocal();
  d.ideas = d.ideas.filter((i) => i.id !== id);
  writeLocal(d);
  return { ok: true };
}

/* the key of a sub-chapter (ideas are filed under it) */
export const subKey = (topic, chapter, sub) => topic + "\u0001" + (chapter || "") + "\u0001" + (sub || "");
