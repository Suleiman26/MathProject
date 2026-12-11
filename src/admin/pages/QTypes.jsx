'use client';
/* סוגי שאלות (admin, Abed 2026-12-11; round 2 the same evening): for every grade → topic → chapter → practice unit,
   the question types the site has today (each proven from the code), 3 classic suggestions and 3 modern, PC-native
   ones. Explanation-only tabs and chapters get no suggestions, only a quiet line. The team decides each card
   (לבנות / לא עכשיו / לא), comments on it, and adds ideas of its own.
   Static map: src/admin/qtypes/data.json (Fable-written, rules in its scratchpad plan; every math run in the text is
   wrapped in backticks and is rendered here as an isolated left-to-right island, so it never scrambles).
   Team marks/ideas: src/admin/qtypes/store.js → supabase 20261211120000_qtypes.sql + 20261211160000_qtypes_decision.sql.
   Change requests (לערוך / להסתיר / להסיר) on every type that is on the site: <Req>, key rule in ../qtypes/keys.js,
   table qtype_requests (20261211200000_qtype_requests.sql; Claude marks one done from the command line, SQL there).
   Styles: src/admin/qtypes.css (prefix qt-). */
import "../qtypes.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X, Clock, Lightbulb, NotePencil, Plus, Trash, Sparkle, ListChecks, PencilSimple, CursorClick, Wrench,
  ArrowSquareOut, SealCheck, Flag, BookOpenText, Eye, EyeSlash, DotsThree, PencilSimpleLine, CaretDown } from "@phosphor-icons/react";
import { useAdmin, PageHead } from "../AdminShell";
import { useToast, ago } from "../ui";
import { PEOPLE, useName } from "../people";
import { loadAll, setMark, addIdea, setIdea, deleteIdea, subKey, decisionOf, setRequest } from "../qtypes/store";
import { lineKey } from "../qtypes/keys";
import * as store from "../qtypes/store";

const GRADES = [["7", "ז׳"], ["8", "ח׳"], ["9", "ט׳"]];
const KIND = {
  understanding: "הבנה", exam: "כמו במבחן", reverse: "שאלה הפוכה", "real-life": "מהחיים", error: "מצאו את הטעות",
  visual: "חזותי", reasoning: "נימוק", discover: "גילוי", build: "בנייה",
};
const EFFORT = { S: "קל לבנות", M: "בינוני", L: "עבודה גדולה" };
const LEVEL = { low: "גיוון נמוך", mid: "גיוון בינוני", high: "גיוון גבוה" };
const STATUS = { fixed: "תוקן", replaced: "הוחלף", new: "חדש" };
const ANSWER = {
  "type-number": "מקלידים מספר", "type-numbers": "מקלידים כמה מספרים", "type-fraction": "מקלידים שבר", "type-expr": "מקלידים ביטוי",
  choice: "בוחרים תשובה", "multi-choice": "בוחרים כמה תשובות", "true-false": "נכון או לא נכון", eqbox: "פותרים במאזן המשוואה",
  "tap-figure": "מקישים על השרטוט", "tap-line": "מקישים על שורה בפתרון", "drag-point": "גוררים נקודה", "drag-sort": "ממיינים בגרירה",
  "drag-match": "מתאימים בגרירה", slider: "מזיזים מחוון", build: "בונים",
};
const TOOL = {
  eqbox: "מאזן המשוואה", numline: "ציר מספרים", "graph-point": "נקודה על גרף", "graph-line": "גרירת ישר על גרף",
  "parabola-drag": "גרירת פרבולה", slider: "מחוון", solid3d: "גוף תלת-ממדי", "fig-tap": "הקשה על השרטוט",
  "sort-drag": "מיון בגרירה", "match-drag": "התאמה בגרירה", "tap-line": "הקשה על שורה בפתרון", tiles: "בנייה מאריחים",
  "grid-build": "בנייה על משבצות", "shape-drag": "גרירת קודקוד", net3d: "קיפול פריסה", balance: "מאזניים",
  "bar-model": "מודל פסים", "data-drag": "גרירת נתונים", "prob-sim": "הדמיית ניסוי",
  counters: "אסימוני פלוס ומינוס", sprint: "סבב מהיר עם שעון", expand: "פתיחה לכפל חוזר",
};
const DECIDE = [["build", "לבנות", Check], ["later", "לא עכשיו", Clock], ["no", "לא", X]];
const DLABEL = { build: "לבנות", later: "לא עכשיו", no: "לא" };
/* change requests on a type that is on the site: [key, label, icon, what happens] */
const REQ = [
  ["edit", "לערוך", PencilSimpleLine, "קלוד ישנה את סוג השאלה לפי מה שכתבתם."],
  ["hide", "להסתיר", EyeSlash, "קלוד יסתיר אותו מהתלמידים. הקוד נשאר, ואפשר להחזיר."],
  ["remove", "להסיר", Trash, "קלוד יוריד אותו מהאתר."],
];
const RLABEL = { edit: "לערוך", hide: "להסתיר", remove: "להסיר" };
const RICON = { edit: PencilSimpleLine, hide: EyeSlash, remove: Trash };
const short = (t) => String(t || "").split(" — ")[0];
const chNum = (name, i) => (String(name).match(/^\s*(\d+)/) || [])[1] || String(i + 1);
const chLabel = (name) => String(name).replace(/^\s*\d+\s*[.—-]*\s*/, "") || name;
const toolName = (k, tools) => TOOL[k] || (tools && tools[k] && String(tools[k]).split(/[.:]/)[0]) || k;
const fmtDate = (d) => { const m = String(d || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${+m[3]}.${+m[2]}` : ""; };
const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);

/* Hebrew prose with math in backticks: "מה המקדם של `x` בביטוי `7 − x + 4`?". The line reads right-to-left; each
   backtick run is an isolated left-to-right island in the math font, so signs and brackets never move. */
function M({ t }) {
  const parts = String(t ?? "").split("`");
  return parts.map((p, i) => (i % 2 ? <bdi key={i} dir="ltr" className="qt-m">{p}</bdi> : p));
}

export default function QTypes() {
  const a = useAdmin();
  const toast = useToast();
  const [name, setName] = useName();
  const [data, setData] = useState(null);
  const [marks, setMarks] = useState(null);         // sid → row
  const [ideas, setIdeas] = useState([]);
  const [reqs, setReqs] = useState({});            // key → change request
  const reqSeq = useRef({});                         // key → number of the latest save (older answers are ignored)
  const [shared, setShared] = useState(true);
  const [grade, setGrade] = useState(() => { try { return localStorage.getItem("mp:qt-grade") || "8"; } catch { return "8"; } });
  const [slug, setSlug] = useState(null);
  const [ch, setCh] = useState(0);
  const [view, setView] = useState("map");          // "map" | "tools" | "picked"
  const [openOnly, setOpenOnly] = useState(false);  // hide cards already decided
  const top = useRef(null);

  useEffect(() => {
    Promise.all([import("../qtypes/data.json"), import("../qtypes/built.json")])
      .then(([m, b]) => setData(withBuilt(m.default || m, (b.default || b).built || [])));
  }, []);
  useEffect(() => {
    let alive = true;
    loadAll(a.run).then((r) => {
      if (!alive) return;
      setMarks(Object.fromEntries(r.marks.map((m) => [m.sid, m])));
      setIdeas(r.ideas);
      setReqs(Object.fromEntries((r.requests || []).map((q) => [q.key, q])));
      setShared(store.shared && store.reqShared);
    }).catch((e) => { setMarks({}); toast("הסימונים לא נטענו: " + e.message, true); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { try { localStorage.setItem("mp:qt-grade", grade); } catch {} }, [grade]);

  const topics = useMemo(() => (data ? data.topics.filter((t) => t.grades.includes(grade)) : []), [data, grade]);
  const topic = topics.find((t) => t.slug === slug) || topics[0] || null;
  useEffect(() => { setCh(0); }, [slug, grade]);
  const chapter = topic ? topic.chapters[Math.min(ch, topic.chapters.length - 1)] : null;

  const ideaBy = useMemo(() => {
    const m = {};
    for (const i of ideas) (m[subKey(i.topic, i.chapter, i.sub)] ||= []).push(i);
    return m;
  }, [ideas]);
  /* how far the team got: decided cards out of all cards */
  const progress = (chs) => {
    let all = 0, done = 0;
    for (const c of chs) for (const s of c.subs || []) for (const g of s.suggestions) { all++; if (decisionOf(marks && marks[g.id])) done++; }
    return { all, done };
  };
  const totals = useMemo(() => {
    let units = 0, ex = 0, classic = 0, modern = 0, built = 0;
    for (const t of topics) for (const c of t.chapters) for (const s of c.subs || []) {
      units++; ex += s.existing.length;
      for (const g of s.suggestions) { (g.group === "modern" ? modern++ : classic++); if (g.built) built++; }
    }
    return { units, ex, classic, modern, built };
  }, [topics]);

  async function mark(sid, patch) {
    if (!name) { toast("קודם בחרו מי אתם (למעלה)", true); return false; }
    const cur = (marks && marks[sid]) || { decision: null, note: "" };
    const next = { decision: decisionOf(cur), note: cur.note || "", ...patch };
    setMarks((m) => ({ ...m, [sid]: { ...cur, ...next, picked: next.decision === "build", author: name, updated_at: new Date().toISOString() } }));
    try {
      const r = await setMark(a.run, { sid, decision: next.decision, note: next.note, author: name });
      setMarks((m) => { const o = { ...m }; if (r) o[sid] = r; else delete o[sid]; return o; });
      setShared(store.shared && store.reqShared);
      return true;
    } catch (e) {
      setMarks((m) => ({ ...m, [sid]: cur }));
      toast("לא נשמר: " + e.message, true);
      return false;
    }
  }
  /* ask for a change on a type that is on the site; action null = clear the request */
  async function request(key, item, { action, note }) {
    if (!name) { toast("קודם בחרו מי אתם (למעלה)", true); return false; }
    const cur = reqs[key];
    const n = (reqSeq.current[key] = (reqSeq.current[key] || 0) + 1);
    const latest = () => reqSeq.current[key] === n;
    const now = new Date().toISOString();
    setReqs((m) => {
      const o = { ...m };
      if (!action) delete o[key];
      else o[key] = { key, item, done_note: "", done_at: null, created_at: cur && cur.status === "open" ? cur.created_at : now,
        ...(cur && cur.status === "open" ? cur : {}), action, note: note || "", author: name, status: "open", updated_at: now };
      return o;
    });
    try {
      const r = await setRequest(a.run, { key, action: action || null, note, author: name, item });
      if (latest()) setReqs((m) => { const o = { ...m }; if (r) o[key] = r; else delete o[key]; return o; });
      setShared(store.shared && store.reqShared);
      return true;
    } catch (e) {
      if (latest()) setReqs((m) => { const o = { ...m }; if (cur) o[key] = cur; else delete o[key]; return o; });
      toast("לא נשמר: " + e.message, true);
      return false;
    }
  }
  async function newIdea(t, c, s, body) {
    if (!name) { toast("קודם בחרו מי אתם (למעלה)", true); return false; }
    try { const r = await addIdea(a.run, { topic: t, chapter: c, sub: s, body, author: name }); setIdeas((l) => [...l, r]); setShared(store.shared && store.reqShared); return true; }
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

  const marked = useMemo(() => (marks ? Object.values(marks).filter((m) => decisionOf(m) || m.note).length : 0) + ideas.length, [marks, ideas]);
  const openReqs = useMemo(() => Object.values(reqs).filter((q) => q.status === "open").length, [reqs]);
  const loading = !data || marks === null;
  const open = (g, s, c) => { setGrade(g); setSlug(s); setView("map"); setTimeout(() => setCh(c), 0); };

  return (
    <div className="qt">
      <PageHead tools={
        <div className="seg" role="tablist" aria-label="תצוגה">
          <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>מפת השאלות</button>
          <button type="button" aria-pressed={view === "tools"} onClick={() => setView("tools")}>כלים</button>
          <button type="button" aria-pressed={view === "picked"} onClick={() => setView("picked")}>מה סימנו<span className="qt-pill" title="החלטות והערות">{marked}</span>
            {openReqs > 0 && <span className="qt-pill rq" title={`${openReqs} בקשות לשינוי שעוד לא בוצעו`}>{openReqs}</span>}</button>
        </div>
      } />

      {name === "" && (
        <div className="fx-who card-in">
          <b>מי אתם?</b><span>כדי שנדע מי החליט וכתב כל דבר.</span>
          <div className="fx-who-b">{PEOPLE.map((p) => <button key={p} type="button" className="abtn" onClick={() => setName(p)}>{p}</button>)}</div>
        </div>
      )}
      {!shared && <div className="qt-local card-in"><b>חלק מהסימונים נשמרים רק במכשיר הזה.</b> מסד הנתונים לא זמין כרגע, אז הם עוד לא משותפים.</div>}

      {loading ? <div className="fx-loading"><span /><span /><span /></div>
        : view === "picked" ? <Picked data={data} marks={marks} ideas={ideas} reqs={reqs} onOpen={open} onReq={request} />
        : view === "tools" ? <Tools data={data} marks={marks} onOpen={open} />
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
              <span><b className="num">{totals.units}</b> יחידות תרגול</span>
              <span><b className="num">{totals.ex}</b> סוגי שאלות היום</span>
              <span><b className="num">{totals.classic}</b> הצעות קלאסיות</span>
              <span className="hl"><b className="num">{totals.modern}</b> הצעות למחשב</span>
              {totals.built > 0 && <span className="ok"><b className="num">{totals.built}</b> כבר נבנו</span>}
              {name ? <button type="button" className="fx-me" onClick={() => setName("")} title="החלפת שם">{name} · החלפה</button> : null}
            </div>
          </section>

          {topics.length === 0 ? <div className="empty"><Sparkle size={28} /><b>עוד אין כאן נושאים</b>ההצעות לכיתה הזו עוד בהכנה.</div> : (
            <>
              <nav className="qt-topics" aria-label="נושאים">
                {topics.map((t) => {
                  const p = progress(t.chapters);
                  return (
                    <button key={t.slug} type="button" aria-pressed={t === topic} onClick={() => setSlug(t.slug)}>
                      <span>{short(t.title)}</span>
                      {p.done > 0 && <i className="num" title={`הוחלט על ${p.done} מתוך ${p.all}`}>{p.done}/{p.all}</i>}
                    </button>
                  );
                })}
              </nav>

              {topic && (
                <div className="qt-body">
                  <nav className="qt-chs" aria-label="פרקים">
                    {topic.chapters.map((c, i) => {
                      const p = progress([c]);
                      const explain = c.kind === "explain";
                      const low = (c.subs || []).some((s) => s.existing.length && s.existing.every((e) => e.level === "low"));
                      return (
                        <button key={i} type="button" aria-pressed={c === chapter} className={explain ? "ex" : ""}
                          onClick={() => { setCh(i); top.current && top.current.scrollIntoView({ block: "start", behavior: "smooth" }); }}>
                          <em className="num">{chNum(c.name, i)}</em>
                          <span>{c.name ? chLabel(c.name) : short(topic.title)}{explain && <small>הסבר בלבד</small>}</span>
                          {low && !explain && <s title="היום רק גיוון נמוך" />}
                          {p.all > 0 && <b className={"num" + (p.done === p.all ? " full" : "")} title={`הוחלט על ${p.done} מתוך ${p.all}`}>{p.done}/{p.all}</b>}
                        </button>
                      );
                    })}
                  </nav>

                  <div className="qt-main" key={topic.slug + "|" + ch}>
                    <header className="qt-chhead">
                      <div>
                        <small>{short(topic.title)}</small>
                        <h2>{chapter.name || short(topic.title)}</h2>
                      </div>
                      {chapter.kind !== "explain" && (
                        <button type="button" className={"qt-filter" + (openOnly ? " on" : "")} aria-pressed={openOnly} onClick={() => setOpenOnly((v) => !v)}>
                          {openOnly ? <EyeSlash size={16} /> : <Eye size={16} />}{openOnly ? "רק מה שעוד לא הוחלט" : "הכול מוצג"}
                        </button>
                      )}
                    </header>

                    {chapter.kind === "explain" ? (
                      <section className="qt-sub qt-explain card-in">
                        <p className="qt-quiet"><BookOpenText size={18} />פרק הסבר בלבד. אין בו תרגול, לכן אין כאן הצעות.</p>
                        {chapter.note && <p className="qt-quiet sm"><M t={chapter.note} /></p>}
                        <Ideas list={ideaBy[subKey(topic.slug, chapter.name, "")] || []} onAdd={(b) => newIdea(topic.slug, chapter.name, "", b)} onSet={changeIdea} onDel={dropIdea} />
                      </section>
                    ) : chapter.subs.map((s, si) => (
                      <Sub key={si} topic={topic} chapter={chapter} sub={s} single={chapter.subs.length === 1} tools={data.tools}
                        marks={marks} openOnly={openOnly} ideas={ideaBy[subKey(topic.slug, chapter.name, s.name)] || []}
                        reqs={reqs} onReq={request} onMark={mark} onIdea={newIdea} onIdeaSet={changeIdea} onIdeaDel={dropIdea} />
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

function Sub({ topic, chapter, sub, single, tools, marks, openOnly, ideas, reqs, onReq, onMark, onIdea, onIdeaSet, onIdeaDel }) {
  const classic = sub.suggestions.filter((g) => g.group !== "modern");
  const modern = sub.suggestions.filter((g) => g.group === "modern");
  const shown = (list) => (openOnly ? list.filter((g) => !decisionOf(marks && marks[g.id])) : list);
  const tabs = asList(sub.tabs).filter((x) => x && x !== sub.name);
  const href = `/topics/${topic.slug}${chapter.name ? `?ch=${encodeURIComponent(chapter.name)}` : ""}`;
  /* a readable label saved with a request, so the row makes sense on its own in the database */
  const label = (type) => [short(topic.title), chapter.name, sub.name, type].filter(Boolean).join(" › ");
  return (
    <section className="qt-sub card-in">
      <header className="qt-subhd">
        {!single || sub.name ? <h3 className="qt-subh">{sub.name || "כל הפרק"}</h3> : <span />}
        <span className="qt-subm">
          {sub.checked && <span className="qt-stamp"><SealCheck size={15} weight="fill" />נבדק מול הקוד · {fmtDate(sub.checked)}</span>}
          <a className="qt-open" href={href} target="_blank" rel="noreferrer">לפרק באתר<ArrowSquareOut size={14} /></a>
        </span>
      </header>
      {tabs.length > 0 && <p className="qt-tabs">כולל את הלשוניות: {tabs.join(" · ")}</p>}
      {asList(sub.skipped).length > 0 && <p className="qt-quiet sm"><BookOpenText size={15} />{asList(sub.skipped).join(" · ")}: הסבר בלבד, בלי שאלות.</p>}

      <div className="qt-now">
        <div className="qt-lbl">היום יש כאן<span className="num">{sub.existing.length}</span></div>
        <ul>
          {sub.existing.map((e, i) => {
            const k = lineKey(topic.slug, chapter.name, sub.name, e);
            const q = reqs[k];
            return (
            <li key={i} className={"lv-" + (e.level || "mid") + (q && q.status === "open" ? " rq rq-" + q.action : q ? " rq-done" : "")}>
              <span className="qt-dot" title={LEVEL[e.level] || ""} />
              <div className="qt-line">
                <b><M t={e.type} />{e.built_from && <span className="qt-newchip">נוסף עכשיו</span>}</b>
                {e.desc && <p><M t={e.desc} /></p>}
                <div className="qt-tags">
                  <span>{e.source === "fixed" ? `רשימה קבועה${e.count ? ` · ${e.count} שאלות` : ""}` : `מספרים אקראיים${e.templates ? ` · ${e.templates} תבניות` : ""}${e.count ? ` · כ-${e.count} שונות` : ""}`}</span>
                  {asList(e.answer).map((x) => <span key={x}>{ANSWER[x] || x}</span>)}
                  <span className="lv">{LEVEL[e.level] || ""}</span>
                </div>
              </div>
              <Req k={k} item={label(e.type)} q={q} onReq={onReq} />
            </li>
            );
          })}
        </ul>
        {asList(sub.hidden).length > 0 && <p className="qt-hidden">כבר בנוי במודול הנסתר: {asList(sub.hidden).join(" · ")}</p>}
        {asList(sub.fixes).length > 0 && (
          <div className="qt-fixes">
            <div className="qt-lbl"><Wrench size={14} />תיקוני מאגר (לא סוג חדש, שיפור של הקיים)</div>
            <ul>{asList(sub.fixes).map((f, i) => <li key={i}><M t={f} /></li>)}</ul>
          </div>
        )}
      </div>

      <Group kind="classic" title="רעיונות קלאסיים" sub="אפשר לתת גם על דף: סוגרות פער מהמבחן או טעות נפוצה"
        all={classic} list={shown(classic)} marks={marks} tools={tools} onMark={onMark} reqs={reqs} onReq={onReq} label={label} />
      <Group kind="modern" title="חדש: רעיונות למחשב" sub="משתמשים במה שרק מחשב יודע: גרירה, מחוונים, גילוי, משוב מיידי"
        all={modern} list={shown(modern)} marks={marks} tools={tools} onMark={onMark} reqs={reqs} onReq={onReq} label={label} />

      <Ideas list={ideas} onAdd={(b) => onIdea(topic.slug, chapter.name, sub.name, b)} onSet={onIdeaSet} onDel={onIdeaDel} />
    </section>
  );
}

function Group({ kind, title, sub, all, list, marks, tools, onMark, reqs, onReq, label }) {
  if (!all.length) return null;
  return (
    <div className={"qt-grp g-" + kind}>
      <div className="qt-grph">
        {kind === "modern" ? <CursorClick size={17} weight="duotone" /> : <Sparkle size={16} weight="fill" />}
        <b>{title}</b><span>{sub}</span>
      </div>
      {list.length > 0
        ? <div className="qt-sugs">{list.map((g) => <Suggestion key={g.id} g={g} m={marks && marks[g.id]} tools={tools} onMark={onMark}
          q={reqs[g.id]} onReq={onReq} label={label} />)}</div>
        : <p className="qt-quiet sm">כל ההצעות כאן כבר הוחלטו.</p>}
    </div>
  );
}

function Suggestion({ g, m, tools, onMark, q, onReq, label }) {
  const d = decisionOf(m);
  const modern = g.group === "modern";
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
  const ex = g.example && typeof g.example === "object" && !Array.isArray(g.example) ? g.example : { q: asList(g.example), a: [] };
  return (
    <article className={"qt-sug" + (modern ? " mod" : "") + (d ? " d-" + d : "") + (g.built ? " built" : "")}>
      {g.built && (
        <a className="qt-built" href={g.built.href} target="_blank" rel="noreferrer">
          <span className="qt-built-ic"><Check size={13} weight="bold" /></span>
          <span><b>נבנה ונמצא באתר</b><small>{g.built.tab ? `לשונית "${g.built.tab}" · ` : ""}{g.built.date}</small></span>
          <span className="qt-built-go">לנסות<ArrowSquareOut size={13} /></span>
        </a>
      )}
      {g.built && <div className="qt-rq-card"><Req k={g.id} item={label((g.built && g.built.type) || g.title)} q={q} onReq={onReq} card /></div>}
      <div className="qt-sug-top">
        <span className={"qt-kind k-" + g.kind}>{KIND[g.kind] || g.kind}</span>
        {STATUS[g.status] && <span className={"qt-st s-" + g.status}>{STATUS[g.status]}</span>}
        <span className="qt-eff">{EFFORT[g.effort] || ""}</span>
      </div>
      {modern && g.interaction && (
        <div className="qt-int"><CursorClick size={15} weight="bold" /><span><M t={g.interaction} /></span></div>
      )}
      <h4><M t={g.title} /></h4>
      <p className="qt-what"><M t={g.what} /></p>
      {(asList(ex.q).length > 0 || asList(ex.a).length > 0) && (
        <div className="qt-ex">
          {asList(ex.q).length > 0 && <div><small>השאלה</small>{asList(ex.q).map((l, i) => <span key={i} className="qt-ln"><M t={l} /></span>)}</div>}
          {asList(ex.a).length > 0 && <div className="a"><small>התשובה</small>{asList(ex.a).map((l, i) => <span key={i} className="qt-ln"><M t={l} /></span>)}</div>}
        </div>
      )}
      {g.why && <p className="qt-why"><Lightbulb size={15} weight="duotone" /><span><M t={g.why} /></span></p>}
      <div className="qt-meta">
        {asList(g.answer).map((x) => <span key={x}>{ANSWER[x] || x}</span>)}
        {g.tool && <span className={"tool" + (g.tool_exists ? " has" : "")} title={g.tool_exists ? "הכלי כבר קיים באתר" : "צריך לבנות את הכלי"}>
          <Wrench size={12} />{toolName(g.tool, tools)} · {g.tool_exists ? "קיים" : "לבנות"}</span>}
      </div>
      {g.flag && <p className="qt-flag"><Flag size={14} weight="fill" /><span><b>לסולימאן:</b> <M t={g.flag} /></span></p>}

      {(open || saved) && (
        <div className="qt-note">
          <textarea value={note} rows={2} dir="auto" maxLength={2000} placeholder="שינוי להצעה או הערה לקלוד…"
            onChange={(e) => { setNote(e.target.value); setState(""); }} onFocus={() => setOpen(true)} onBlur={() => { saveNote(); setOpen(false); }} />
          <small>{state === "saving" ? "שומר…" : state === "saved" ? "נשמר ✓" : saved && m ? `${m.author || ""} · ${ago(m.updated_at)}` : "נשמר לבד בזמן הכתיבה"}</small>
        </div>
      )}

      <div className="qt-act">
        <div className="qt-dec" role="group" aria-label="החלטה">
          {DECIDE.map(([k, l, Icon]) => (
            <button key={k} type="button" className={"dk-" + k} aria-pressed={d === k} onClick={() => onMark(g.id, { decision: d === k ? null : k })}>
              <Icon size={14} weight="bold" />{l}
            </button>
          ))}
        </div>
        {!open && !saved && <button type="button" className="qt-notebtn" onClick={() => setOpen(true)}><NotePencil size={16} />הערה</button>}
        {d && m && m.author && <span className="qt-by">{m.author}</span>}
      </div>
    </article>
  );
}

/* A change request on a type that is on the site (a line in "היום יש כאן", or a built idea's card).
   Closed: a small "⋯ בקשה" button, or a pill in the request's colour (לערוך amber, להסתיר slate, להסיר red, בוצע green)
   with the note, who asked and when under the line. Open: the three requests, a note, and the last done one.
   Tapping the active request again clears it. "לערוך" needs a note: it is saved only once there is text. */
function Req({ k, item, q, onReq, card }) {
  const live = q && q.status === "open" ? q : null;
  const done = q && q.status === "done" ? q : null;
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(null);   // "edit" picked, waiting for its note
  const [note, setNote] = useState((live && live.note) || "");
  const [typing, setTyping] = useState(false);
  const [state, setState] = useState("");         // "" | "saving" | "saved"
  const ta = useRef(null);
  const act = pending || (live && live.action) || null;
  const saved = (live && live.note) || "";
  useEffect(() => { if (!typing) setNote(saved); }, [saved, typing]);
  /* also saves 1.2 s after the typing stops, so closing the page never loses a note */
  useEffect(() => {
    if (!typing || !act || note.trim() === saved.trim()) return;
    const t = setTimeout(saveNote, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note, typing, act]);
  async function save(action, n) {
    setState("saving");
    const ok = await onReq(k, item, { action, note: n });
    setState(ok ? "saved" : "");
    return ok;
  }
  async function saveNote() {
    const n = note.trim();
    if (!act || (n === saved.trim() && !pending)) return;
    if (act === "edit" && !n) return;                // an edit needs its note; the hint says so
    if (await save(act, n)) setPending(null);
  }
  function pick(a) {
    if (pending === a) { setPending(null); return; }  // unsaved "לערוך" tapped again: never mind
    if (live && live.action === a && !pending) { setPending(null); setNote(""); save(null, ""); return; }
    if (a === "edit" && !note.trim()) { setPending("edit"); setTimeout(() => ta.current && ta.current.focus(), 30); return; }
    setPending(null);
    save(a, note.trim());
  }
  const needNote = act === "edit" && !note.trim();
  const Icon = live ? RICON[live.action] : null;
  return (
    <>
      <button type="button" className={"qt-rq-trig" + (live ? " a-" + live.action : done ? " a-done" : "") + (open ? " on" : "")}
        aria-expanded={open} onClick={() => setOpen((v) => !v)}
        title={live ? `בקשה: ${RLABEL[live.action]}` : done ? "הבקשה בוצעה" : "בקשה לשינוי: לערוך, להסתיר או להסיר"}>
        {live ? <><Icon size={14} weight="bold" /><span>{RLABEL[live.action]}</span></>
          : done ? <><Check size={13} weight="bold" /><span>בוצע · {fmtDate(done.done_at)}</span></>
          : <><DotsThree size={18} weight="bold" /><span className="qt-rq-word">{card ? "בקשה לשינוי" : "בקשה"}</span></>}
        <CaretDown size={11} weight="bold" className="qt-rq-caret" />
      </button>

      {!open && q && (
        <div className={"qt-rq-sum a-" + (live ? live.action : "done")}>
          {live ? (
            <>{live.note ? <span className="qt-rq-q" dir="auto">„{live.note}"</span> : null}
              <span className="qt-rq-by">בקשה של {live.author} · {ago(live.created_at)}</span></>
          ) : (
            <>{done.done_note ? <span className="qt-rq-q" dir="auto">{done.done_note}</span> : null}
              <span className="qt-rq-by">בוצע {ago(done.done_at)} · הבקשה: {RLABEL[done.action]}, של {done.author}</span></>
          )}
        </div>
      )}

      {open && (
        <div className={"qt-rq-panel" + (act ? " a-" + act : "")}>
          <div className="qt-rq-seg" role="group" aria-label="בקשה לשינוי">
            {REQ.map(([key, l, I]) => (
              <button key={key} type="button" className={"r-" + key} aria-pressed={act === key} onClick={() => pick(key)}>
                <I size={15} weight={act === key ? "bold" : "regular"} />{l}
              </button>
            ))}
          </div>
          <p className="qt-rq-hint">{act ? REQ.find((r) => r[0] === act)[3] : done ? "הבקשה הקודמת בוצעה. רוצים שינוי נוסף? בחרו בקשה חדשה." : "מה לעשות בסוג השאלה הזה? קלוד מבצע את הבקשה ומסמן כאן \"בוצע\". לחיצה נוספת על בקשה מבטלת אותה."}</p>
          {act && (
            <div className="qt-rq-note">
              <textarea ref={ta} value={note} rows={2} dir="auto" maxLength={2000}
                placeholder={act === "edit" ? "מה לשנות? למשל: מספרים קטנים יותר, בלי שברים…" : "למה? (לא חובה)"}
                onChange={(e) => { setNote(e.target.value); setState(""); }}
                onFocus={() => setTyping(true)} onBlur={() => { saveNote(); setTyping(false); }} />
              <small className={needNote ? "warn" : ""}>
                {needNote ? "כתבו מה לשנות, והבקשה תישמר."
                  : state === "saving" ? "שומר…" : state === "saved" ? "נשמר ✓"
                  : live ? `בקשה של ${live.author} · ${ago(live.created_at)}${live.updated_at !== live.created_at ? ` · עודכן ${ago(live.updated_at)}` : ""}`
                  : "נשמר לבד בזמן הכתיבה"}
              </small>
            </div>
          )}
          {done && (
            <div className="qt-rq-done">
              <span className="qt-rq-doneic"><Check size={12} weight="bold" /></span>
              <span><b>בוצע · {fmtDate(done.done_at)}</b>{done.done_note && <span dir="auto">{done.done_note}</span>}
                <small>הבקשה הייתה: {RLABEL[done.action]}{done.note ? ` („${done.note}")` : ""} · {done.author}</small></span>
            </div>
          )}
        </div>
      )}
    </>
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
              <p dir="auto">{i.body}</p>
              <small>{i.author} · {ago(i.created_at)}{i.picked ? " · לבנות" : ""}</small>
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

/* every tool the suggestions need, with how many suggestions it unlocks: build 3–4 tools, not 1,000 cards */
function Tools({ data, marks, onOpen }) {
  const rows = useMemo(() => {
    const m = {};
    for (const t of data.topics) t.chapters.forEach((c, ci) => (c.subs || []).forEach((s) => s.suggestions.forEach((g) => {
      if (!g.tool) return;
      const r = (m[g.tool] ||= { key: g.tool, exists: false, n: 0, build: 0, topics: {} });
      r.n++; if (g.tool_exists) r.exists = true;
      if (decisionOf(marks[g.id]) === "build") r.build++;
      const tt = (r.topics[t.slug] ||= { t, ci, n: 0 }); tt.n++;
    })));
    return Object.values(m).sort((a, b) => (a.exists - b.exists) || (b.n - a.n));
  }, [data, marks]);
  if (!rows.length) return <div className="empty"><Wrench size={28} /><b>אין עוד כלים במפה</b></div>;
  return (
    <div className="qt-tools">
      <p className="qt-rule"><b>כלל פשוט:</b> בונים כלי אחד, ונפתחות לבנייה כל ההצעות שמשתמשות בו. הכלים שצריך לבנות מופיעים קודם, מהכלי שפותח הכי הרבה הצעות.</p>
      {rows.map((r) => (
        <section key={r.key} className={"qt-tool card-in" + (r.exists ? " has" : "")}>
          <div className="qt-tool-h">
            <b>{toolName(r.key, data.tools)}</b>
            <span className={"qt-st " + (r.exists ? "s-has" : "s-new")}>{r.exists ? "קיים באתר" : "צריך לבנות"}</span>
            <span className="qt-tool-n">{r.n === 1 ? "הצעה אחת" : <><b className="num">{r.n}</b> הצעות</>}{r.build ? ` · ${r.build} סומנו לבנייה` : ""}</span>
          </div>
          {data.tools && data.tools[r.key] && <p className="qt-tool-d"><M t={data.tools[r.key]} /></p>}
          <div className="qt-tool-t">
            {Object.values(r.topics).sort((a, b) => b.n - a.n).map(({ t, ci, n }) => (
              <button key={t.slug} type="button" onClick={() => onOpen(t.grades[0], t.slug, ci)}>{short(t.title)}<i className="num">{n}</i></button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* everything the team decided, commented on or added, grouped by topic: what Claude reads on "check" */
function Picked({ data, marks, ideas, reqs, onOpen, onReq }) {
  const rank = (r) => (r.d ? { build: 0, later: 1, no: 2 }[r.d] : r.idea ? (r.idea.picked ? 0 : 1.5) : 3);
  const seen = new Set();
  const groups = [];
  for (const t of data.topics) {
    const rows = [];
    t.chapters.forEach((c, ci) => {
      for (const i of ideas.filter((x) => x.topic === t.slug && x.chapter === c.name && !x.sub)) rows.push({ ci, c, s: { name: "" }, idea: i });
      (c.subs || []).forEach((s) => {
        for (const g of s.suggestions) {
          seen.add(g.id);
          const m = marks[g.id]; const d = decisionOf(m);
          if (m && (d || m.note)) rows.push({ ci, c, s, g, m, d });
        }
        if (s.name) for (const i of ideas.filter((x) => x.topic === t.slug && x.chapter === c.name && x.sub === s.name)) rows.push({ ci, c, s, idea: i });
      });
    });
    rows.sort((x, y) => rank(x) - rank(y));
    if (rows.length) groups.push({ t, rows });
  }
  const orphans = Object.values(marks).filter((m) => !seen.has(m.sid) && (decisionOf(m) || m.note));
  const hasReqs = Object.keys(reqs).length > 0;
  if (!groups.length && !orphans.length && !hasReqs) return <div className="empty"><ListChecks size={28} /><b>עוד לא החלטתם כלום</b>במפת השאלות: לחצו "לבנות", "לא עכשיו" או "לא" על הצעה, או כתבו רעיון משלכם.</div>;
  return (
    <div className="qt-picked">
      {hasReqs && <Requests data={data} reqs={reqs} onOpen={onOpen} onReq={onReq} />}
      {groups.map(({ t, rows }) => (
        <section key={t.slug} className="qt-pg card-in">
          <h3>{short(t.title)} <small>כיתה {t.grades.map((g) => (GRADES.find((x) => x[0] === g) || [, g])[1]).join("–")}</small></h3>
          {rows.map((r, k) => (
            <button key={k} type="button" className={"qt-prow" + (r.d ? " d-" + r.d : r.idea && r.idea.picked ? " d-build" : "")} onClick={() => onOpen(t.grades[0], t.slug, r.ci)}>
              <span className="qt-where">{chLabel(r.c.name) || short(t.title)}{r.s.name ? ` · ${r.s.name}` : ""}{r.g ? ` · ${r.g.group === "modern" ? "למחשב" : "קלאסי"}` : ""}</span>
              {r.g ? (
                <span className="qt-what2"><b><M t={r.g.title} /></b><em className={r.g.built ? "d-built" : r.d ? "d-" + r.d : ""}>{r.g.built ? "נבנה ✓" : r.d ? DLABEL[r.d] : "רק הערה"}</em>{r.m.note && <span className="qt-pnote" dir="auto">„{r.m.note}"</span>}</span>
              ) : (
                <span className="qt-what2"><b>רעיון של {r.idea.author}</b><em className={r.idea.picked ? "d-build" : ""}>{r.idea.picked ? "לבנות" : "רעיון"}</em><span className="qt-pnote" dir="auto">{r.idea.body}</span></span>
              )}
            </button>
          ))}
        </section>
      ))}
      {orphans.length > 0 && (
        <section className="qt-pg card-in">
          <h3>החלטות על הצעות שהוחלפו <small>ההצעה כבר לא במפה, ההחלטה נשמרה</small></h3>
          {orphans.map((m) => (
            <div key={m.sid} className={"qt-prow" + (decisionOf(m) ? " d-" + decisionOf(m) : "")}>
              <span className="qt-where">{m.sid}</span>
              <span className="qt-what2"><em className={decisionOf(m) ? "d-" + decisionOf(m) : ""}>{DLABEL[decisionOf(m)] || "רק הערה"}</em>{m.note && <span className="qt-pnote" dir="auto">„{m.note}"</span>}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

/* built.json = the ideas already live on the site (kept apart from data.json, which is regenerated).
   Each entry: { id, date, tab, href, type, desc, answer[], level, ref }. The idea card gets a "built" banner,
   and the unit's "היום יש כאן" list gets the new type with a "נוסף עכשיו" chip. */
function withBuilt(data, built) {
  if (!built.length) return data;
  const by = Object.fromEntries(built.map((b) => [b.id, b]));
  return { ...data, topics: data.topics.map((t) => ({ ...t, chapters: t.chapters.map((c) => ({ ...c, subs: (c.subs || []).map((s) => {
    const here = s.suggestions.filter((g) => by[g.id]);
    if (!here.length) return s;
    return {
      ...s,
      suggestions: s.suggestions.map((g) => (by[g.id] ? { ...g, built: by[g.id] } : g)),
      existing: [...s.existing, ...here.map((g) => { const b = by[g.id];
        return { type: b.type || g.title, desc: b.desc || "", source: "gen", answer: b.answer || g.answer, level: b.level || "mid", ref: b.ref || "", built_from: g.id }; })],
    };
  }) })) })) };
}

/* "בקשות לשינוי" at the top of מה סימנו: open requests first (oldest first, the order Claude works in), done ones
   folded. A row opens its unit in the map; a request whose item left the map shows its saved label. */
function Requests({ data, reqs, onOpen, onReq }) {
  const where = useMemo(() => {
    const m = {};
    for (const t of data.topics) t.chapters.forEach((c, ci) => (c.subs || []).forEach((s) => {
      for (const e of s.existing) m[lineKey(t.slug, c.name, s.name, e)] = { t, ci, c, s, title: e.type, built: !!e.built_from };
    }));
    return m;
  }, [data]);
  const all = Object.values(reqs);
  const open = all.filter((q) => q.status === "open").sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)));
  const done = all.filter((q) => q.status === "done").sort((x, y) => String(y.done_at).localeCompare(String(x.done_at)));
  const row = (q) => {
    const w = where[q.key];
    const Icon = q.status === "done" ? Check : RICON[q.action];
    const body = (
      <>
        <span className={"qt-rq-chip a-" + (q.status === "done" ? "done" : q.action)}><Icon size={13} weight="bold" />
          {q.status === "done" ? `בוצע · ${fmtDate(q.done_at)}` : RLABEL[q.action]}</span>
        <span className="qt-rq-main">
          <b>{w ? <M t={w.title} /> : (q.item || q.key).split(" › ").pop()}{w && w.built && <span className="qt-newchip">נבנה מרעיון</span>}</b>
          <span className="qt-where">{w ? [short(w.t.title), chLabel(w.c.name) || "", w.s.name].filter(Boolean).join(" · ")
            : <>{(q.item || q.key).split(" › ").slice(0, -1).join(" · ")} <em className="qt-rq-gone">כבר לא במפה</em></>}</span>
          {q.status === "done" && q.done_note && <span className="qt-rq-q" dir="auto">{q.done_note}</span>}
          {q.note && <span className="qt-rq-q sub" dir="auto">„{q.note}"</span>}
          <span className="qt-rq-by">{q.status === "done" ? `${RLABEL[q.action]} · ` : ""}{q.author} · {ago(q.created_at)}</span>
        </span>
      </>
    );
    return w
      ? <button key={q.key} type="button" className={"qt-rqrow a-" + (q.status === "done" ? "done" : q.action)} onClick={() => onOpen(w.t.grades[0], w.t.slug, w.ci)}>{body}</button>
      : <div key={q.key} className={"qt-rqrow a-" + (q.status === "done" ? "done" : q.action)}>{body}
          {q.status === "open" && <button type="button" className="qt-rq-cancel" onClick={() => onReq(q.key, q.item, { action: null })}>ביטול הבקשה</button>}</div>;
  };
  return (
    <section className="qt-pg qt-rqs card-in">
      <h3>בקשות לשינוי <small>{open.length ? `${open.length} מחכות לקלוד` : "הכול בוצע"}{done.length ? ` · ${done.length} בוצעו` : ""}</small></h3>
      {open.length > 0 ? open.map(row) : <p className="qt-quiet sm"><Check size={15} weight="bold" />אין בקשות פתוחות.</p>}
      {done.length > 0 && (
        <details className="qt-rq-fold">
          <summary><CaretDown size={13} weight="bold" />בוצעו<span className="num">{done.length}</span></summary>
          <div className="qt-rq-foldb">{done.map(row)}</div>
        </details>
      )}
    </section>
  );
}
