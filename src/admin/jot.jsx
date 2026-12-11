'use client';
/* Shared pieces of the two free-text team pages (2026-12-11):
   admin → רעיונות לעתיד (pages/Ideas.jsx, table admin_ideas) and admin → הערות לעבודה (pages/Notes.jsx, admin_notes).
   Writing box, text that keeps its line breaks, inline edit, inline delete confirm, author avatar.
   Styles: src/admin/jot.css (prefix jt-). */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PencilSimple, Trash, Check, X } from "@phosphor-icons/react";
import { PEOPLE } from "./people";

export const MAX = 4000;
const ERR = { empty: "כתבו משהו קודם", long: "הטקסט ארוך מדי (עד 4000 תווים)", missing: "הפריט כבר נמחק. רעננו את הדף.", status: "מצב לא מוכר" };
export const errText = (e) => ERR[(e && e.message) || e] || "לא נשמר: " + ((e && e.message) || e);
/** database answers {error} instead of throwing: turn it into a throw */
export const ok = (r) => { if (r && r.error) throw new Error(r.error); return r; };

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** textarea that grows with its text (up to the CSS max-height) */
export function useGrow(ref, value) {
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  }, [ref, value]);
}

/** a draft that survives a reload or a tap on another admin tab */
export function useDraft(key) {
  const [v, setV] = useState("");
  useEffect(() => { try { setV(localStorage.getItem(key) || ""); } catch {} }, [key]);
  const set = (x) => { setV(x); try { if (x) localStorage.setItem(key, x); else localStorage.removeItem(key); } catch {} };
  return [v, set];
}

/** avatar: first letter, a fixed colour per teammate */
export function Avatar({ who }) {
  const i = PEOPLE.indexOf(who);
  return <span className="jt-av" data-p={i < 0 ? "x" : i} aria-hidden="true">{(who || "צ").trim().charAt(0)}</span>;
}

/** "מי אתם?" once per device (same name as the fixes board) */
export function WhoPrompt({ setName }) {
  return (
    <div className="fx-who card-in">
      <b>מי אתם?</b><span>כדי שנדע מי כתב כל דבר.</span>
      <div className="fx-who-b">{PEOPLE.map((p) => <button key={p} type="button" className="abtn" onClick={() => setName(p)}>{p}</button>)}</div>
    </div>
  );
}

/** The writing box. Cmd/Ctrl+Enter adds. */
export function Composer({ value, onChange, onSubmit, busy, name, setName, icon, title, hint, placeholder, button, compact }) {
  const ta = useRef(null);
  useGrow(ta, value);
  const left = MAX - value.length;
  const can = value.trim().length > 0 && left >= 0 && !busy;
  const key = (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (can) onSubmit(); } };
  return (
    <form className={"jt-compose card-in" + (compact ? " is-row" : "")} onSubmit={(e) => { e.preventDefault(); if (can) onSubmit(); }}>
      {!compact && (
        <div className="jt-compose-h">
          <span className="jt-glyph" aria-hidden="true">{icon}</span>
          <div><b>{title}</b><small>{hint}</small></div>
        </div>
      )}
      <div className="jt-compose-b">
        {compact && <span className="jt-glyph" aria-hidden="true">{icon}</span>}
        <textarea ref={ta} className="jt-ta" dir="auto" rows={compact ? 1 : 4} value={value} placeholder={placeholder}
          aria-label={title} onChange={(e) => onChange(e.target.value)} onKeyDown={key} />
      </div>
      <div className="jt-compose-f">
        {name
          ? <button type="button" className="jt-chip" onClick={() => setName("")} title="החלפת שם"><Avatar who={name} /><span>בשם <b>{name}</b></span></button>
          : <span className="jt-chip is-anon">בשם הצוות</span>}
        {left < 300 && <span className={"jt-left num" + (left < 0 ? " over" : "")}>{left}</span>}
        <span className="grow" />
        <span className="jt-kbd" aria-hidden="true"><kbd>{isMac() ? "⌘" : "Ctrl"}</kbd><kbd>↵</kbd></span>
        <button type="submit" className="abtn pri" disabled={!can}>{busy ? "שומר…" : button}</button>
      </div>
    </form>
  );
}

/** the text itself: keeps line breaks; very long texts fold with "להמשך קריאה" */
export function Body({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 520 || text.split("\n").length > 8;
  return (
    <>
      <p className={"jt-body" + (long && !open ? " is-clamp" : "")} dir="auto">{text}</p>
      {long && <button type="button" className="jt-more" onClick={() => setOpen(!open)}>{open ? "פחות" : "להמשך קריאה"}</button>}
    </>
  );
}

/** inline edit of a text */
export function EditBox({ initial, onSave, onCancel, busy }) {
  const [v, setV] = useState(initial);
  const ta = useRef(null);
  useGrow(ta, v);
  useEffect(() => { const el = ta.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, []);
  const can = v.trim().length > 0 && v.length <= MAX && !busy;
  const key = (e) => {
    if (e.key === "Escape") { e.preventDefault(); onCancel(); }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (can) onSave(v); }
  };
  return (
    <div className="jt-edit">
      <textarea ref={ta} className="jt-ta jt-ta-edit" dir="auto" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={key} aria-label="עריכת הטקסט" />
      <div className="jt-edit-f">
        {MAX - v.length < 300 && <span className={"jt-left num" + (v.length > MAX ? " over" : "")}>{MAX - v.length}</span>}
        <span className="grow" />
        <button type="button" className="abtn ghost sm" onClick={onCancel}><X size={15} />ביטול</button>
        <button type="button" className="abtn pri sm" disabled={!can} onClick={() => onSave(v)}><Check size={15} weight="bold" />{busy ? "שומר…" : "שמירה"}</button>
      </div>
    </div>
  );
}

/** "are you sure?" inside the card, not a browser popup */
export function ConfirmBar({ text, onYes, onNo, busy }) {
  const yes = useRef(null);
  useEffect(() => { if (yes.current) yes.current.focus(); }, []);
  return (
    <div className="jt-confirm" role="alertdialog" aria-label={text} onKeyDown={(e) => { if (e.key === "Escape") onNo(); }}>
      <Trash size={18} weight="duotone" />
      <span><b>{text}</b> אי אפשר לבטל את זה.</span>
      <span className="grow" />
      <button type="button" className="abtn ghost sm" onClick={onNo}>ביטול</button>
      <button ref={yes} type="button" className="abtn warn sm" disabled={busy} onClick={onYes}>מחיקה</button>
    </div>
  );
}

/** the quiet edit / delete icons of a card */
export function EditDelete({ onEdit, onDelete, what }) {
  return (
    <>
      <button type="button" className="jt-ib" onClick={onEdit} aria-label={"עריכת " + what} title="עריכה"><PencilSimple size={18} /></button>
      <button type="button" className="jt-ib del" onClick={onDelete} aria-label={"מחיקת " + what} title="מחיקה"><Trash size={18} /></button>
    </>
  );
}
