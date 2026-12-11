'use client';
/* סוגי שאלות (admin, Abed 2026-12-11): for every grade → topic → chapter → sub-chapter, the question types the site
   has today, and 3 suggested NEW types. The team ticks what to build, edits/comments on a suggestion, and adds
   ideas of its own. Static map: src/admin/qtypes/data.json (written by Claude from the code; Fable reviewed the
   suggestions). The team's marks and ideas: src/admin/qtypes/store.js → supabase 20261211120000_qtypes.sql.
   Styles: src/admin/qtypes.css (prefix qt-). */
import "../qtypes.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Lightbulb, NotePencil, Plus, Trash, Sparkle, ListChecks, PencilSimple, X } from "@phosphor-icons/react";
import { useAdmin, PageHead } from "../AdminShell";
import { useToast, ago } from "../ui";
import { PEOPLE, useName } from "../people";
import { loadAll, setMark, addIdea, setIdea, deleteIdea, subKey } from "../qtypes/store";
import * as store from "../qtypes/store";

const GRADES = [["7", "ז׳"], ["8", "ח׳"], ["9", "ט׳"]];
const KIND = {
  understanding: "הבנה", exam: "כמו במבחן", reverse: "שאלה הפוכה", "real-life": "מהחיים",
  error: "מצאו את הטעות", visual: "חזותי", reasoning: "נימוק",
};
const EFFORT = { S: "קל לבנות", M: "בינוני", L: "עבודה גדולה" };
const LEVEL = { low: "גיוון נמוך", mid: "גיוון בינוני", high: "גיוון גבוה" };
const HEB = /[֐-׿]/;
const short = (t) => String(t || "").split(" — ")[0];
const chNum = (name, i) => (String(name).match(/^\s*(\d+)/) || [])[1] || String(i + 1);
const chLabel = (name) => String(name).replace(/^\s*\d+\s*[.—-]*\s*/, "") || name;

/* Mixed Hebrew + maths, e.g. "(2x − 1)(x + 4) = …  ← הטעות: (−1)·4 = −4". The line reads right-to-left (Hebrew);
   every maths run is an isolated left-to-right island, so "−4" or "(x + ?)²" never get scrambled. Punctuation at the
   edges of a maths run stays outside the island, where Hebrew expects it. Two or more spaces (not next to an arrow)
   start a new line. A line with no Hebrew at all is simply left-to-right. */
const HEB_RUN = /([\u0590-\u05FF][\u0590-\u05FF"'״׳\-]*(?:\s+[\u0590-\u05FF][\u0590-\u05FF"'״׳\-]*)*)/;
function Mixed({ text }) {
  const lines = String(text || "").split(/\n|(?<![→←])\s{2,}(?![→←\s])/).filter((l) => l.trim());
  return lines.map((l, i) => {
    if (!HEB.test(l)) return <span key={i} className="qt-ln" dir="ltr">{l.trim()}</span>;
    const parts = l.split(HEB_RUN).map((seg, k) => {
      if (k % 2) return seg;                                   // a Hebrew run
      const m = seg.match(/^([\s:,.;!?]*)([\s\S]*?)([\s:,.;!?]*)$/);
      if (!m[2]) return seg;
      return [m[1], <bdi key={k} dir="ltr" className="qt-m">{m[2]}</bdi>, m[3]];
    });
    return <span key={i} className="qt-ln" dir="rtl">{parts}</span>;
  });
}
const Lines = Mixed;

export default function QTypes() {
  const a = useAdmin();
  const toast = useToast();
  const [name, setName] = useName();
  const [data, setData] = useState(null);           // the static map
  const [marks, setMarks] = useState(null);         // sid → row
  const [ideas, setIdeas] = useState([]);
  const [shared, setShared] = useState(true);
  const [grade, setGrade] = useState(() => { try { return localStorage.getItem("mp:qt-grade") || "8"; } catch { return "8"; } });
  const [slug, setSlug] = useState(null);
  const [ch, setCh] = useState(0);
  const [view, setView] = useState("map");          // "map" | "picked"
  const top = useRef(null);

  useEffect(() => { import("../qtypes/data.json").then((m) => setData(m.default || m)); }, []);
  useEffect(() => {
    let alive = true;
    loadAll(a.run).then((r) => {
      if (!alive) return;
      setMarks(Object.fromEntries(r.marks.map((m) => [m.sid, m])));
      setIdeas(r.ideas);
      setShared(store.shared);
    }).catch((e) => { setMarks({}); toast("הסימונים לא נטענו: " + e.message, true); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { try { localStorage.setItem("mp:qt-grade", grade); } catch {} }, [grade]);

  const topics = useMemo(() => (data ? data.topics.filter((t) => t.grades.includes(grade)) : []), [data, grade]);
  const topic = topics.find((t) => t.slug === slug) || topics[0] || null;
  useEffect(() => { setCh(0); }, [slug, grade]);
  const chapter = topic ? topic.chapters[Math.min(ch, topic.chapters.length - 1)] : null;

  /* counts of what the team did, per topic and per chapter */
  const ideaBy = useMemo(() => {
    const m = {};
    for (const i of ideas) (m[subKey(i.topic, i.chapter, i.sub)] ||= []).push(i);
    return m;
  }, [ideas]);
  const countOf = (t, chs) => {
    let picked = 0, notes = 0, own = 0;
    for (const c of chs) for (const s of c.subs) {
      for (const g of s.suggestions) { const m = marks && marks[g.id]; if (m && m.picked) picked++; if (m && m.note) notes++; }
      own += (ideaBy[subKey(t.slug, c.name, s.name)] || []).length;
    }
    return { picked, notes, own };
  };
  const totals = useMemo(() => {
    let subs = 0, ex = 0, sug = 0;
    for (const t of topics) for (const c of t.chapters) for (const s of c.subs) { subs++; ex += s.existing.length; sug += s.suggestions.length; }
    return { subs, ex, sug };
  }, [topics]);

  async function mark(sid, patch) {
    if (!name) return toast("קודם בחרו מי אתם (למעלה)", true);
    const cur = (marks && marks[sid]) || { picked: false, note: "" };
    const next = { ...cur, ...patch };
    setMarks((m) => ({ ...m, [sid]: { ...next, author: name, updated_at: new Date().toISOString() } }));
    try {
      const r = await setMark(a.run, { sid, picked: next.picked, note: next.note, author: name });
      setMarks((m) => { const o = { ...m }; if (r) o[sid] = r; else delete o[sid]; return o; });
      setShared(store.shared);
      return true;
    } catch (e) {
      setMarks((m) => ({ ...m, [sid]: cur }));
      toast("לא נשמר: " + e.message, true);
      return false;
    }
  }
  async function newIdea(t, c, s, body) {
    if (!name) { toast("קודם בחרו מי אתם (למעלה)", true); return false; }
    try { const r = await addIdea(a.run, { topic: t, chapter: c, sub: s, body, author: name }); setIdeas((l) => [...l, r]); setShared(store.shared); return true; }
    catch (e) { toast("לא נשמר: " + e.message, true); return false; }
  }
  async function changeIdea(id, patch) {
    const before = ideas;
    setIdeas((l) => l.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    try { const r = await setIdea(a.run, { id, ...patch }); if (r) setIdeas((l) => l.map((i) => (i.id === id ? r : i))); return true; }
    catch (e) { setIdeas(before); toast("לא נשמר: " + e.message, true); return false; }
  }
  async function dropIdea(id) {
    if (!confirm("למחוק את הרעיון?")) return;
    const before = ideas;
    setIdeas((l) => l.filter((i) => i.id !== id));
    try { await deleteIdea(a.run, id); } catch (e) { setIdeas(before); toast("לא נמחק: " + e.message, true); }
  }

  const sum = useMemo(() => {
    if (!data || !marks) return { picked: 0, notes: 0, own: ideas.length };
    let picked = 0, notes = 0;
    for (const m of Object.values(marks)) { if (m.picked) picked++; if (m.note) notes++; }
    return { picked, notes, own: ideas.length };
  }, [data, marks, ideas]);

  const loading = !data || marks === null;

  return (
    <div className="qt">
      <PageHead tools={
        <div className="seg" role="tablist" aria-label="תצוגה">
          <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>מפת השאלות</button>
          <button type="button" aria-pressed={view === "picked"} onClick={() => setView("picked")}>מה סימנו<span className="qt-pill">{sum.picked + sum.own}</span></button>
        </div>
      } />

      {name === "" && (
        <div className="fx-who card-in">
          <b>מי אתם?</b><span>כדי שנדע מי סימן וכתב כל דבר.</span>
          <div className="fx-who-b">{PEOPLE.map((p) => <button key={p} type="button" className="abtn" onClick={() => setName(p)}>{p}</button>)}</div>
        </div>
      )}
      {!shared && <div className="qt-local card-in"><b>נשמר רק במכשיר הזה.</b> הטבלה במסד הנתונים עוד לא הוקמה, אז הסימונים לא משותפים עדיין.</div>}

      {loading ? <div className="fx-loading"><span /><span /><span /></div> : view === "picked"
        ? <Picked data={data} marks={marks} ideas={ideas} onOpen={(g, s, c) => { setGrade(g); setSlug(s); setView("map"); setTimeout(() => setCh(c), 0); }} />
        : (
        <>
          <section className="qt-bar card-in" ref={top}>
            <div className="qt-grades" role="tablist" aria-label="כיתה">
              {GRADES.map(([g, l]) => (
                <button key={g} type="button" role="tab" aria-selected={grade === g} onClick={() => { setGrade(g); setSlug(null); }}>
                  <small>כיתה</small><b>{l}</b>
                </button>
              ))}
            </div>
            <div className="qt-stats">
              <span><b className="num">{topics.length}</b> נושאים</span>
              <span><b className="num">{totals.subs}</b> תת-פרקים</span>
              <span><b className="num">{totals.ex}</b> סוגי שאלות היום</span>
              <span className="hl"><b className="num">{totals.sug}</b> הצעות חדשות</span>
              {name ? <button type="button" className="fx-me" onClick={() => setName("")} title="החלפת שם">{name} · החלפה</button> : null}
            </div>
          </section>

          {topics.length === 0 ? <div className="empty"><Sparkle size={28} /><b>עוד אין כאן נושאים</b>ההצעות לכיתה הזו עוד בהכנה.</div> : (
            <>
              <nav className="qt-topics" aria-label="נושאים">
                {topics.map((t) => {
                  const n = countOf(t, t.chapters);
                  return (
                    <button key={t.slug} type="button" aria-pressed={t === topic} onClick={() => setSlug(t.slug)}>
                      <span>{short(t.title)}</span>
                      {n.picked + n.own > 0 && <i className="num">{n.picked + n.own}</i>}
                    </button>
                  );
                })}
              </nav>

              {topic && (
                <div className="qt-body">
                  <nav className="qt-chs" aria-label="פרקים">
                    {topic.chapters.map((c, i) => {
                      const n = countOf(topic, [c]);
                      const low = c.subs.some((s) => s.existing.length && s.existing.every((e) => e.level === "low"));
                      return (
                        <button key={i} type="button" aria-pressed={c === chapter} onClick={() => { setCh(i); top.current && top.current.scrollIntoView({ block: "start", behavior: "smooth" }); }}>
                          <em className="num">{chNum(c.name, i)}</em>
                          <span>{c.name ? chLabel(c.name) : short(topic.title)}</span>
                          {low && <s title="רק גיוון נמוך היום" />}
                          {n.picked + n.own > 0 && <i className="num">{n.picked + n.own}</i>}
                        </button>
                      );
                    })}
                  </nav>

                  <div className="qt-main" key={topic.slug + "|" + ch}>
                    <header className="qt-chhead">
                      <small>{short(topic.title)}</small>
                      <h2>{chapter.name || short(topic.title)}</h2>
                    </header>
                    {chapter.subs.map((s, si) => (
                      <Sub key={si} topic={topic} chapter={chapter} sub={s} single={chapter.subs.length === 1}
                        marks={marks} ideas={ideaBy[subKey(topic.slug, chapter.name, s.name)] || []}
                        onMark={mark} onIdea={newIdea} onIdeaSet={changeIdea} onIdeaDel={dropIdea} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

function Sub({ topic, chapter, sub, single, marks, ideas, onMark, onIdea, onIdeaSet, onIdeaDel }) {
  return (
    <section className="qt-sub card-in">
      {!single && <h3 className="qt-subh">{sub.name || "כל הפרק"}</h3>}

      <div className="qt-now">
        <div className="qt-lbl">היום יש כאן<span className="num">{sub.existing.length}</span></div>
        {sub.existing.length === 0 ? <p className="qt-none">אין כאן שאלות היום (רק הסבר).</p> : (
          <ul>
            {sub.existing.map((e, i) => (
              <li key={i} className={"lv-" + (e.level || "mid")}>
                <span className="qt-dot" title={LEVEL[e.level] || ""} />
                <div>
                  <b>{e.type}</b>
                  <p><Mixed text={e.desc} /></p>
                  <div className="qt-tags">
                    <span>{e.source === "fixed" ? `רשימה קבועה${e.count ? ` · ${e.count} שאלות` : ""}` : `מספרים אקראיים${e.count ? ` · כ-${e.count} שונות` : ""}`}</span>
                    {e.answer && <span>{e.answer}</span>}
                    <span className="lv">{LEVEL[e.level] || ""}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="qt-lbl new"><Sparkle size={15} weight="fill" />הצעות לסוגי שאלות חדשים</div>
      <div className="qt-sugs">
        {sub.suggestions.map((g) => <Suggestion key={g.id} g={g} m={marks && marks[g.id]} onMark={onMark} />)}
      </div>

      <Ideas list={ideas} onAdd={(b) => onIdea(topic.slug, chapter.name, sub.name, b)} onSet={onIdeaSet} onDel={onIdeaDel} />
    </section>
  );
}

function Suggestion({ g, m, onMark }) {
  const picked = !!(m && m.picked);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState((m && m.note) || "");
  const [state, setState] = useState("");   // "" | "saving" | "saved"
  const saved = (m && m.note) || "";
  useEffect(() => { if (!open) setNote(saved); }, [saved, open]);
  /* also saves 1.2 s after the typing stops, so closing the page never loses a note */
  useEffect(() => {
    if (!open || note.trim() === saved.trim()) return;
    const t = setTimeout(saveNote, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note, open]);
  async function saveNote() {
    if (note.trim() === saved.trim()) return;
    setState("saving");
    const ok = await onMark(g.id, { note: note.trim() });
    setState(ok ? "saved" : "");
  }
  return (
    <article className={"qt-sug" + (picked ? " on" : "")}>
      <div className="qt-sug-top">
        <span className={"qt-kind k-" + g.kind}>{KIND[g.kind] || g.kind}</span>
        <span className="qt-eff">{EFFORT[g.effort] || ""}</span>
      </div>
      <h4><Mixed text={g.title} /></h4>
      <p className="qt-what"><Mixed text={g.what} /></p>
      {g.example && <div className="qt-ex"><small>דוגמה</small><Lines text={g.example} /></div>}
      {g.why && <p className="qt-why"><Lightbulb size={15} weight="duotone" /><span><Mixed text={g.why} /></span></p>}
      {g.answer && <p className="qt-ans">התלמיד עונה: {g.answer}</p>}

      {(open || saved) && (
        <div className="qt-note">
          <textarea value={note} rows={2} dir="auto" placeholder="שינוי להצעה או הערה לקלוד…"
            onChange={(e) => { setNote(e.target.value); setState(""); }} onFocus={() => setOpen(true)} onBlur={() => { saveNote(); setOpen(false); }} />
          <small>{state === "saving" ? "שומר…" : state === "saved" ? "נשמר ✓" : saved && m ? `${m.author || ""} · ${ago(m.updated_at)}` : "נשמר כשיוצאים מהתיבה"}</small>
        </div>
      )}

      <div className="qt-act">
        <button type="button" className={"qt-pick" + (picked ? " on" : "")} aria-pressed={picked} onClick={() => onMark(g.id, { picked: !picked })}>
          <span className="qt-check"><Check size={14} weight="bold" /></span>{picked ? "נבחר לבנייה" : "לבנות את זה"}
        </button>
        {!open && !saved && <button type="button" className="qt-notebtn" onClick={() => setOpen(true)}><NotePencil size={16} />הערה / שינוי</button>}
        {picked && m && m.author && <span className="qt-by">{m.author}</span>}
      </div>
    </article>
  );
}

function Ideas({ list, onAdd, onSet, onDel }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(null);   // { id, body }
  async function add() {
    if (!text.trim() || busy) return;
    setBusy(true);
    if (await onAdd(text.trim())) setText("");
    setBusy(false);
  }
  return (
    <div className="qt-ideas">
      <div className="qt-lbl own"><PencilSimple size={15} />הרעיונות שלנו<span className="num">{list.length}</span></div>
      {list.map((i) => (
        <div key={i.id} className={"qt-idea" + (i.picked ? " on" : "")}>
          <button type="button" className={"qt-pick mini" + (i.picked ? " on" : "")} aria-pressed={i.picked} aria-label={i.picked ? "בטל בחירה" : "לבנות את זה"} onClick={() => onSet(i.id, { picked: !i.picked })}>
            <span className="qt-check"><Check size={13} weight="bold" /></span>
          </button>
          {edit && edit.id === i.id ? (
            <div className="qt-idea-ed">
              <textarea value={edit.body} dir="auto" rows={2} autoFocus onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
              <span>
                <button type="button" className="abtn sm pri" onClick={async () => { if (edit.body.trim() && await onSet(i.id, { body: edit.body.trim() })) setEdit(null); }}>שמירה</button>
                <button type="button" className="abtn sm ghost" onClick={() => setEdit(null)}><X size={14} />ביטול</button>
              </span>
            </div>
          ) : (
            <div className="qt-idea-b">
              <Lines text={i.body} />
              <small>{i.author} · {ago(i.created_at)}{i.picked ? " · נבחר לבנייה" : ""}</small>
            </div>
          )}
          {!(edit && edit.id === i.id) && (
            <span className="qt-idea-a">
              <button type="button" className="ibtn" aria-label="עריכה" onClick={() => setEdit({ id: i.id, body: i.body })}><PencilSimple size={16} /></button>
              <button type="button" className="ibtn" aria-label="מחיקה" onClick={() => onDel(i.id)}><Trash size={16} /></button>
            </span>
          )}
        </div>
      ))}
      <div className="qt-add">
        <textarea value={text} dir="auto" rows={1} placeholder="יש לכם רעיון לסוג שאלה אחר? כתבו כאן…" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(); }} />
        <button type="button" className="abtn pri" disabled={!text.trim() || busy} onClick={add}><Plus size={16} weight="bold" />הוספה</button>
      </div>
    </div>
  );
}

/* everything the team picked, commented on or added, grouped by topic: what Claude reads on "check" */
function Picked({ data, marks, ideas, onOpen }) {
  const groups = [];
  for (const t of data.topics) {
    const rows = [];
    t.chapters.forEach((c, ci) => c.subs.forEach((s) => {
      for (const g of s.suggestions) { const m = marks[g.id]; if (m && (m.picked || m.note)) rows.push({ ci, c, s, g, m }); }
      for (const i of ideas.filter((x) => x.topic === t.slug && x.chapter === c.name && x.sub === s.name)) rows.push({ ci, c, s, idea: i });
    }));
    if (rows.length) groups.push({ t, rows });
  }
  if (!groups.length) return <div className="empty"><ListChecks size={28} /><b>עוד לא סימנתם כלום</b>במפת השאלות: לחצו "לבנות את זה" על הצעה, או כתבו רעיון משלכם.</div>;
  return (
    <div className="qt-picked">
      {groups.map(({ t, rows }) => (
        <section key={t.slug} className="qt-pg card-in">
          <h3>{short(t.title)} <small>כיתה {t.grades.map((g) => (GRADES.find((x) => x[0] === g) || [, g])[1]).join("–")}</small></h3>
          {rows.map((r, k) => (
            <button key={k} type="button" className={"qt-prow" + ((r.m && r.m.picked) || (r.idea && r.idea.picked) ? " on" : "")} onClick={() => onOpen(t.grades[0], t.slug, r.ci)}>
              <span className="qt-where">{chLabel(r.c.name) || short(t.title)}{r.s.name ? ` · ${r.s.name}` : ""}</span>
              {r.g ? (
                <span className="qt-what2"><b>{r.g.title}</b>{r.m.picked ? <em className="ok">לבנות</em> : <em>רק הערה</em>}{r.m.note && <span className="qt-pnote">„{r.m.note}"</span>}</span>
              ) : (
                <span className="qt-what2"><b>רעיון של {r.idea.author}</b>{r.idea.picked ? <em className="ok">לבנות</em> : <em>רעיון</em>}<span className="qt-pnote">{r.idea.body}</span></span>
              )}
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
