'use client';
/* הערות לעבודה (admin, Abed 2026-12-11: "notes from me and Sulaiman… different from future plans, more notes to work
   on"). Actionable notes, each with a status פתוח → בעבודה → בוצע; filter by who wrote it; done notes fold away.
   Not the fixes board (admin → תיקונים): no topic, no review thread. Database:
   supabase/migrations/20261211174000_admin_notes.sql (admin_notes / admin_note_add / admin_note_set /
   admin_note_delete). Styles: src/admin/jot.css (prefix jt-). */
import "../jot.css";
import { useEffect, useState } from "react";
import { NotePencil, CheckCircle, CaretDown, Coffee } from "@phosphor-icons/react";
import { useAdmin, PageHead } from "../AdminShell";
import { useToast, ago } from "../ui";
import { PEOPLE, useName } from "../people";
import { Composer, Body, EditBox, ConfirmBar, EditDelete, Avatar, WhoPrompt, useDraft, ok, errText } from "../jot";

const STATUS = [["open", "פתוח"], ["doing", "בעבודה"], ["done", "בוצע"]];
const MSG = { open: "חזר לפתוח", doing: "עבר לבעבודה", done: "סומן כבוצע" };

export default function Notes() {
  const a = useAdmin();
  const toast = useToast();
  const [name, setName] = useName();
  const [rows, setRows] = useState(null);
  const [draft, setDraft] = useDraft("mp:note-draft");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState(null);
  const [who, setWho] = useState("all");
  const [showDone, setShowDone] = useState(false);

  useEffect(() => {
    let alive = true;
    a.run("admin_notes", {}).then((r) => alive && setRows(Array.isArray(r) ? r : []))
      .catch((e) => { if (alive) { setRows([]); toast("ההערות לא נטענו: " + e.message, true); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const put = (row) => setRows((rs) => rs.map((x) => (x.id === row.id ? row : x)));
  async function add() {
    setBusy(true);
    try {
      const row = ok(await a.run("admin_note_add", { body: draft, author: name || "" }));
      setRows((rs) => [row, ...rs]); setFresh(row.id); setDraft("");
      if (who !== "all" && who !== row.author) setWho("all");
      toast("ההערה נוספה");
    } catch (e) { toast(errText(e), true); }
    finally { setBusy(false); }
  }
  async function set(row, patch, msg) {
    const before = row;
    if (patch.status) put({ ...row, status: patch.status }); // the switch answers at once
    try { put(ok(await a.run("admin_note_set", { note_id: row.id, body: null, status: null, ...patch }))); if (msg) toast(msg); return true; }
    catch (e) { put(before); toast(errText(e), true); return false; }
  }
  async function remove(row) {
    try { ok(await a.run("admin_note_delete", { note_id: row.id })); setRows((rs) => rs.filter((x) => x.id !== row.id)); toast("ההערה נמחקה"); }
    catch (e) { toast(errText(e), true); }
  }

  const all = rows || [];
  const mine = all.filter((r) => who === "all" || r.author === who);
  const doing = mine.filter((r) => r.status === "doing");
  const open = mine.filter((r) => r.status === "open");
  const done = mine.filter((r) => r.status === "done").sort((x, y) => new Date(y.done_at || y.updated_at) - new Date(x.done_at || x.updated_at));
  const active = (p) => all.filter((r) => r.status !== "done" && (p === "all" || r.author === p)).length;
  const row = (r) => <Note key={r.id} row={r} fresh={r.id === fresh} onSet={set} onDelete={remove} />;

  return (
    <div className="jt jt-notes">
      <PageHead />
      {name === "" && <WhoPrompt setName={setName} />}

      <Composer compact value={draft} onChange={setDraft} onSubmit={add} busy={busy} name={name} setName={setName}
        icon={<NotePencil size={20} weight="duotone" />} title="הערה חדשה לעבודה"
        placeholder="מה צריך לעשות, לבדוק או לזכור?" button="הוספה" />

      {rows === null ? <div className="fx-loading"><span /><span /></div> : (
        <>
          <div className="jt-bar">
            <div className="seg jt-who" role="group" aria-label="מי כתב">
              {[["all", "כולם"], ...PEOPLE.map((p) => [p, p])].map(([v, l]) => (
                <button key={v} type="button" aria-pressed={who === v} onClick={() => setWho(v)}>{l}<i className="num">{active(v)}</i></button>
              ))}
            </div>
            <span className="jt-tally"><b className="num">{open.length}</b> פתוחות · <b className="num">{doing.length}</b> בעבודה</span>
          </div>

          {doing.length + open.length === 0 ? (
            <div className="jt-empty card-in">
              <span className="jt-empty-i"><Coffee size={30} weight="duotone" /></span>
              <b>{all.length === 0 ? "עוד אין הערות" : "אין הערות פתוחות" + (who !== "all" ? " של " + who : "")}</b>
              <span>{all.length === 0 ? "משהו שצריך לעשות או לבדוק? כתבו אותו למעלה, וסמנו אותו כשהוא בעבודה ואחרי שהוא בוצע." : "הכול בוצע. הערה חדשה? כתבו אותה למעלה."}</span>
            </div>
          ) : (
            <>
              {doing.length > 0 && <Group st="doing" title="בעבודה" n={doing.length}>{doing.map(row)}</Group>}
              {open.length > 0 && <Group st="open" title="פתוח" n={open.length}>{open.map(row)}</Group>}
            </>
          )}

          {done.length > 0 && (
            <div className={"jt-done" + (showDone ? " is-open" : "")}>
              <button type="button" className="jt-done-h" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}>
                <CheckCircle size={20} weight="fill" /><span>בוצע</span><i className="num">{done.length}</i>
                <span className="grow" /><CaretDown size={16} weight="bold" className="jt-caret" />
              </button>
              <div className="jt-fold"><div><ul className="jt-notelist">{done.map(row)}</ul></div></div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Group({ st, title, n, children }) {
  return (
    <section className={"jt-group st-" + st}>
      <h2 className="jt-gh"><i aria-hidden="true" />{title}<span className="num">{n}</span></h2>
      <ul className="jt-notelist">{children}</ul>
    </section>
  );
}

function Note({ row, fresh, onSet, onDelete }) {
  const [mode, setMode] = useState(null); // null | "edit" | "del"
  const [busy, setBusy] = useState(false);
  const save = async (body) => {
    if (body.trim() === row.body) { setMode(null); return; }
    setBusy(true); if (await onSet(row, { body }, "נשמר")) setMode(null); setBusy(false);
  };
  return (
    <li className={"jt-note st-" + row.status + (fresh ? " jt-fresh" : "")}>
      <div className="jt-note-main">
        {mode === "edit" ? <EditBox initial={row.body} busy={busy} onSave={save} onCancel={() => setMode(null)} /> : <Body text={row.body} />}
        {mode !== "edit" && (
          <div className="jt-foot">
            <Avatar who={row.author} />
            <span className="jt-meta"><b>{row.author || "צוות"}</b> · {ago(row.created_at)}{row.status === "done" && row.done_at ? <> · <span className="jt-ok">בוצע {ago(row.done_at)}</span></> : null}</span>
            <span className="jt-acts"><EditDelete what="ההערה" onEdit={() => setMode("edit")} onDelete={() => setMode("del")} /></span>
          </div>
        )}
      </div>
      <div className="jt-st" role="radiogroup" aria-label="מצב ההערה">
        {STATUS.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={row.status === v} data-s={v}
            onClick={() => { if (row.status !== v) onSet(row, { status: v }, MSG[v]); }}><i aria-hidden="true" />{l}</button>
        ))}
      </div>
      {mode === "del" && <ConfirmBar text="למחוק את ההערה?" busy={busy} onNo={() => setMode(null)} onYes={async () => { setBusy(true); await onDelete(row); setBusy(false); }} />}
    </li>
  );
}
