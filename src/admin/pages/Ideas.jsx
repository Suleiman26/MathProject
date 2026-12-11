'use client';
/* רעיונות לעתיד (admin, Abed 2026-12-11: "a section where we can add 'future ideas' just as text so we don't lose
   the ideas"). Write an idea → it is kept for the team, newest first. An idea that was built is marked done and
   moves to a folded "בוצע" group. Database: supabase/migrations/20261211173000_admin_ideas.sql
   (admin_ideas / admin_idea_add / admin_idea_set / admin_idea_delete). Styles: src/admin/jot.css (prefix jt-). */
import "../jot.css";
import { useEffect, useState } from "react";
import { Lightbulb, Check, CheckCircle, ArrowCounterClockwise, CaretDown } from "@phosphor-icons/react";
import { useAdmin, PageHead } from "../AdminShell";
import { useToast, ago } from "../ui";
import { useName } from "../people";
import { Composer, Body, EditBox, ConfirmBar, EditDelete, Avatar, WhoPrompt, useDraft, ok, errText } from "../jot";

export default function Ideas() {
  const a = useAdmin();
  const toast = useToast();
  const [name, setName] = useName();
  const [rows, setRows] = useState(null);
  const [draft, setDraft] = useDraft("mp:idea-draft");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState(null);
  const [showDone, setShowDone] = useState(false);

  useEffect(() => {
    let alive = true;
    a.run("admin_ideas", {}).then((r) => alive && setRows(Array.isArray(r) ? r : []))
      .catch((e) => { if (alive) { setRows([]); toast("הרעיונות לא נטענו: " + e.message, true); } });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const put = (row) => setRows((rs) => rs.map((x) => (x.id === row.id ? row : x)));

  async function add() {
    setBusy(true);
    try {
      const row = ok(await a.run("admin_idea_add", { body: draft, author: name || "" }));
      setRows((rs) => [row, ...rs]);
      setFresh(row.id);
      setDraft("");
      toast("הרעיון נשמר");
    } catch (e) { toast(errText(e), true); }
    finally { setBusy(false); }
  }
  async function set(row, patch, msg) {
    try { put(ok(await a.run("admin_idea_set", { idea_id: row.id, body: null, done: null, ...patch }))); if (msg) toast(msg); return true; }
    catch (e) { toast(errText(e), true); return false; }
  }
  async function remove(row) {
    try { ok(await a.run("admin_idea_delete", { idea_id: row.id })); setRows((rs) => rs.filter((x) => x.id !== row.id)); toast("הרעיון נמחק"); }
    catch (e) { toast(errText(e), true); }
  }

  const open = (rows || []).filter((r) => !r.done);
  const done = (rows || []).filter((r) => r.done).sort((x, y) => new Date(y.done_at || y.updated_at) - new Date(x.done_at || x.updated_at));

  return (
    <div className="jt jt-ideas">
      <PageHead tools={rows && rows.length > 0 ? <span className="jt-tally"><b className="num">{open.length}</b> רעיונות פתוחים{done.length > 0 && <> · <b className="num">{done.length}</b> בוצעו</>}</span> : null} />
      {name === "" && <WhoPrompt setName={setName} />}

      <div className="jt-split">
        <div className="jt-side">
          <Composer value={draft} onChange={setDraft} onSubmit={add} busy={busy} name={name} setName={setName}
            icon={<Lightbulb size={20} weight="duotone" />} title="רעיון חדש" hint="כמה מילים מספיקות. אפשר לפרט בכמה שורות."
            placeholder="מה הרעיון?" button="שמירת הרעיון" />
          <p className="jt-tip">הטיוטה נשמרת גם אם עוברים לעמוד אחר.</p>
        </div>

        <section className="jt-feed" aria-label="הרעיונות">
          {rows === null ? <div className="fx-loading"><span /><span /><span /></div> : (
            <>
              {open.length === 0 && (
                <div className="jt-empty card-in">
                  <span className="jt-empty-i"><Lightbulb size={30} weight="duotone" /></span>
                  <b>{done.length ? "כל הרעיונות בוצעו" : "עוד אין רעיונות"}</b>
                  <span>{done.length ? "יפה. רעיון חדש? כתבו אותו בתיבה." : "כל רעיון שעולה לכם, כתבו אותו בתיבה כדי שלא ילך לאיבוד."}</span>
                </div>
              )}
              <ul className="jt-list">
                {open.map((r) => <Idea key={r.id} row={r} fresh={r.id === fresh} onSet={set} onDelete={remove} />)}
              </ul>

              {done.length > 0 && (
                <div className={"jt-done" + (showDone ? " is-open" : "")}>
                  <button type="button" className="jt-done-h" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}>
                    <CheckCircle size={20} weight="fill" /><span>בוצע</span><i className="num">{done.length}</i>
                    <span className="grow" /><CaretDown size={16} weight="bold" className="jt-caret" />
                  </button>
                  <div className="jt-fold"><div>
                    <ul className="jt-list">
                      {done.map((r) => <Idea key={r.id} row={r} onSet={set} onDelete={remove} />)}
                    </ul>
                  </div></div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Idea({ row, fresh, onSet, onDelete }) {
  const [mode, setMode] = useState(null); // null | "edit" | "del"
  const [busy, setBusy] = useState(false);
  const save = async (body) => {
    if (body.trim() === row.body) { setMode(null); return; }
    setBusy(true); if (await onSet(row, { body }, "נשמר")) setMode(null); setBusy(false);
  };
  return (
    <li className={"jt-card" + (row.done ? " is-done" : "") + (fresh ? " jt-fresh" : "")}>
      {mode === "edit" ? <EditBox initial={row.body} busy={busy} onSave={save} onCancel={() => setMode(null)} /> : <Body text={row.body} />}
      {mode !== "edit" && (
        <div className="jt-foot">
          <Avatar who={row.author} />
          <span className="jt-meta"><b>{row.author || "צוות"}</b> · {ago(row.created_at)}{row.done && row.done_at ? <> · <span className="jt-ok">בוצע {ago(row.done_at)}</span></> : null}</span>
          <span className="jt-acts">
            {row.done
              ? <button type="button" className="jt-pill" onClick={() => onSet(row, { done: false }, "הוחזר לרעיונות")}><ArrowCounterClockwise size={15} weight="bold" />החזרה</button>
              : <button type="button" className="jt-pill ok" onClick={() => onSet(row, { done: true }, "סומן כבוצע")}><Check size={15} weight="bold" />בוצע</button>}
            <EditDelete what="הרעיון" onEdit={() => setMode("edit")} onDelete={() => setMode("del")} />
          </span>
        </div>
      )}
      {mode === "del" && <ConfirmBar text="למחוק את הרעיון?" busy={busy} onNo={() => setMode(null)} onYes={async () => { setBusy(true); await onDelete(row); setBusy(false); }} />}
    </li>
  );
}
