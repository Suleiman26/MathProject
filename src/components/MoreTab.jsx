'use client';
/* Tab "תרגול נוסף": one tab for all the extra question types of a chapter (qtypes).
   A segmented chip row picks the type; that type's exercise is drawn below it.
   types = [{ id, label, Comp, group? }] (the chapter owns the list; a new type = one more entry).
   active / onPick: the chosen id lives in the chapter, so it is kept when the student leaves the tab.
   Groups (2026-12-17, chapters with 20–30 types): when any type carries `group` (the chapter's own
   sub-unit name, e.g. 'א. כפל פשוט'), a quieter row of group pills (.mt-grp, never .mt-chip) sits above
   the chips, and the chip row shows only the chosen group's types. Picking a group opens the type used
   last in it (else its first). Groups appear in the order of their first type. No `group` anywhere =
   exactly the old single chip row.
   Link to one type: ?ch=<chapter>&sub=תרגול נוסף&type=<id> (TopicView opens the chapter and the tab,
   this reads type= once and then removes it from the address); a grouped type opens its group.
   On a narrow screen the chips wrap to a second line (never a hidden sideways scroll); with one type
   the chip row is hidden but stays in the page, so the stats name the type from day one. Switching type mounts the new exercise fresh, so no feedback of the
   other type stays on the page.
   The active chip has the class "mt-chip active"; mp-runtime adds its label to the answer stats
   ("1. ביטוי אלגברי › תרגול נוסף › גפרורים"). Group pills use "mt-grp is-on", so the stats keep naming
   the type. Styles: src/styles/moretab.css (classes mt-*, loaded on every topic page). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

// per type list (each chapter's list is a module constant): group → the type used last in it
const lastInGroup = new WeakMap();

export default function MoreTab({ types, active, onPick }) {
  const current = types.find((t) => t.id === active) || types[0];
  const grouped = types.some((t) => t.group);
  const groups = grouped ? [...new Set(types.map((t) => t.group || ''))] : [];
  const curGroup = grouped ? current.group || '' : '';
  const shown = grouped ? types.filter((t) => (t.group || '') === curGroup) : types;
  const row = useRef(null);
  const grpRow = useRef(null);
  const [thumb, setThumb] = useState(null); // where the sliding white pill sits

  if (grouped) {
    if (!lastInGroup.has(types)) lastInGroup.set(types, {});
    lastInGroup.get(types)[curGroup] = current.id;
  }

  // ?type=<id>: open that chip once, then keep the address clean
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      const want = u.searchParams.get('type');
      if (!want) return;
      if (types.some((t) => t.id === want)) onPick(want);
      u.searchParams.delete('type');
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // the pill slides under the chosen chip (measured, so any label length works). A new group draws a new
  // row: the pill appears in place there (it carries its group, so it never slides from the old row).
  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return undefined;
    const place = () => {
      const b = el.querySelector('.mt-chip.active');
      if (b) setThumb({ g: curGroup, x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    place();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [current.id, curGroup]);

  function choose(id) {
    if (id === current.id) return;
    onPick(id);
  }
  function chooseGroup(g) {
    if (g === curGroup) return;
    const mem = (lastInGroup.get(types) || {})[g];
    const t = types.find((x) => x.id === mem && (x.group || '') === g) || types.find((x) => (x.group || '') === g);
    if (t) onPick(t.id);
  }
  // arrows move inside one row (right/left are reversed in a right-to-left row)
  const stepOf = (e) => (e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0);
  function keys(e) {
    const step = stepOf(e);
    if (!step) return;
    e.preventDefault();
    const i = shown.findIndex((t) => t.id === current.id);
    const next = shown[(i + step + shown.length) % shown.length];
    onPick(next.id);
    setTimeout(() => { const b = row.current && row.current.querySelector('.mt-chip.active'); if (b) b.focus(); }, 0);
  }
  function grpKeys(e) {
    const step = stepOf(e);
    if (!step) return;
    e.preventDefault();
    const i = groups.indexOf(curGroup);
    chooseGroup(groups[(i + step + groups.length) % groups.length]);
    setTimeout(() => { const b = grpRow.current && grpRow.current.querySelector('.mt-grp.is-on'); if (b) b.focus(); }, 0);
  }

  const Comp = current.Comp;
  const one = types.length < 2; // one type only: the row is hidden (kept for the stats label)
  const many = shown.length > 2;
  return (
    <>
      {groups.length > 1 && (
        <div className="mt-grps" role="tablist" aria-label="נושא" ref={grpRow} onKeyDown={grpKeys}>
          {groups.map((g) => (
            <button
              key={g} type="button" role="tab" aria-selected={g === curGroup} tabIndex={g === curGroup ? 0 : -1}
              className={`mt-grp${g === curGroup ? ' is-on' : ''}`}
              onClick={() => chooseGroup(g)}
            >{g}</button>
          ))}
        </div>
      )}
      <div className={`mt-bar${grouped ? ' is-grouped' : ''}`} hidden={one}>
        <div key={curGroup} className={`mt-row${many ? ' is-many' : ''}${shown.length === 1 ? ' is-one' : ''}`} role="tablist" aria-label="סוג התרגיל" ref={row} onKeyDown={keys}>
          {thumb && thumb.g === curGroup && <span className="mt-thumb" aria-hidden="true" style={{ transform: `translate(${thumb.x}px, ${thumb.y}px)`, width: thumb.w, height: thumb.h }} />}
          {shown.map((t) => (
            <button
              key={t.id} type="button" role="tab" id={`mt-${t.id}`}
              aria-selected={t.id === current.id} tabIndex={t.id === current.id ? 0 : -1}
              className={`mt-chip${t.id === current.id ? ' active' : ''}`}
              onClick={() => choose(t.id)}
            >{t.label}</button>
          ))}
        </div>
      </div>
      <div role="tabpanel" aria-labelledby={`mt-${current.id}`}>
        <Comp key={current.id} />
      </div>
    </>
  );
}
