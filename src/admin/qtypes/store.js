/* סוגי שאלות (admin → סוגי שאלות, Abed 2026-12-11): the team's marks on the suggested question types and their
   own ideas. Database: supabase/migrations/20261211120000_qtypes.sql (admin_qtypes, admin_qtype_decide,
   admin_qtype_idea_add / _set / _delete; change requests: 20261211200000_qtype_requests.sql, admin_qtype_req_set). Until those functions exist (preview mode, or a database without the
   migration) everything is kept in this browser and `shared` says so, so the screen can tell the truth.
   `run` = useAdmin().run (adds the PIN session; an expired one signs out). */

const LS = "mp:qtypes-local";
const missingFn = (e) => /is not a function|Could not find the function|PGRST202|schema cache/i.test(String((e && e.message) || e));
const readLocal = () => { try { return { marks: [], ideas: [], requests: [], ...JSON.parse(localStorage.getItem(LS)) }; } catch { return { marks: [], ideas: [], requests: [] }; } };
const writeLocal = (v) => { try { localStorage.setItem(LS, JSON.stringify(v)); } catch {} };

export let shared = true;
/* the change requests have their own flag: a database with the decisions but without 20261211200000 still shares
   the decisions, and keeps only the requests in this browser */
export let reqShared = true;
const bad = (r) => { if (r && r.error) throw new Error(r.error); return r; };

/** → { marks: [{sid, picked, note, author, updated_at}], ideas: [{id, topic, chapter, sub, body, picked, author, created_at}],
        requests: [{key, action, note, item, author, status, done_note, created_at, updated_at, done_at}] } */
export async function loadAll(run) {
  try {
    const r = await run("admin_qtypes", {});
    shared = true;
    reqShared = !!(r && Array.isArray(r.requests));
    return { marks: (r && r.marks) || [], ideas: (r && r.ideas) || [], requests: reqShared ? r.requests : readLocal().requests };
  } catch (e) {
    if (!missingFn(e)) throw e;
    shared = false; reqShared = false;
    return readLocal();
  }
}

/** one suggestion: decision ("build" | "later" | "no" | null = not decided) and note (an edit or a comment).
    No decision and an empty note = cleared. → the row or null. (admin_qtype_decide, 20261211160000_qtypes_decision.sql) */
export async function setMark(run, { sid, decision, note, author }) {
  const d0 = decision || null;
  if (shared) {
    try {
      const r = bad(await run("admin_qtype_decide", { sid, decision: d0, note: note || "", author }));
      return r && r.cleared ? null : r;
    } catch (e) { throw e; }   /* only loadAll decides local mode: a save never silently falls back */
  }
  const d = readLocal();
  d.marks = d.marks.filter((m) => m.sid !== sid);
  const row = d0 || (note || "").trim() ? { sid, decision: d0, picked: d0 === "build", note: (note || "").trim(), author, updated_at: new Date().toISOString() } : null;
  if (row) d.marks.push(row);
  writeLocal(d);
  return row;
}

/* a mark's decision (rows saved before 2026-12-11 16:00 only have `picked`) */
export const decisionOf = (m) => (m ? m.decision || (m.picked ? "build" : null) : null);

/** a new idea for a sub-chapter → the row */
export async function addIdea(run, { topic, chapter, sub, body, author }) {
  if (shared) {
    try { return bad(await run("admin_qtype_idea_add", { topic, chapter: chapter || "", sub: sub || "", body, author })); }
    catch (e) { throw e; }   /* only loadAll decides local mode: a save never silently falls back */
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
    catch (e) { throw e; }   /* only loadAll decides local mode: a save never silently falls back */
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
    catch (e) { throw e; }   /* only loadAll decides local mode: a save never silently falls back */
  }
  const d = readLocal();
  d.ideas = d.ideas.filter((i) => i.id !== id);
  writeLocal(d);
  return { ok: true };
}

/** a change request on a question type that is on the site (key rule: ../qtypes/keys.js).
    action "edit" | "hide" | "remove", or null = clear it. A new action on a done request opens a fresh one.
    item = a readable label ("topic › chapter › unit › type"). → the row, or null when cleared.
    (admin_qtype_req_set, 20261211200000_qtype_requests.sql; Claude marks it done from the command line) */
export async function setRequest(run, { key, action, note, author, item }) {
  const a0 = action || null;
  if (reqShared) {
    try {
      const r = bad(await run("admin_qtype_req_set", { key, action: a0, note: note || "", author, item: item || "" }));
      return r && r.cleared ? null : r;
    } catch (e) { throw e; }   /* only loadAll decides local mode */
  }
  const d = readLocal();
  const old = d.requests.find((q) => q.key === key);
  d.requests = d.requests.filter((q) => q.key !== key);
  const now = new Date().toISOString();
  const row = a0 ? {
    key, action: a0, note: (note || "").trim(), item: item || (old && old.item) || "", author, status: "open", done_note: "",
    created_at: old && old.status === "open" ? old.created_at : now, updated_at: now, done_at: null,
  } : null;
  if (row) d.requests.push(row);
  writeLocal(d);
  return row;
}

/* the key of a sub-chapter (ideas are filed under it) */
export const subKey = (topic, chapter, sub) => topic + "\u0001" + (chapter || "") + "\u0001" + (sub || "");
