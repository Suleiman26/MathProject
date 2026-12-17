'use client';
/* A topic page built only from engine chapters (board #84): the "חדש" module, "סטטיסטיקה
   והסתברות" and "מערכת משוואות". Header + one chapter button per chapter (none when the topic is a
   single chapter) + the open chapter. Chapters: ./chapters/ · screen: ./Engine.jsx
   extra (optional): more tabs per chapter id, { <chapter id>: [{ id, name, render }] } (see Engine.jsx TabsChapter).
   more (optional, qtypes 2026-12-17): a chapter's "תרגול נוסף" tab, { <chapter id>: Component } (a component that
   draws src/components/MoreTab.jsx, e.g. statistics/more.jsx); see Engine.jsx Chapter. Chapters without it: unchanged. */
import React, { useEffect, useRef, useState } from 'react';
import Chapter from './Engine';

export default function ModuleApp({ title, sub, chapters, staff = false, extra = {}, more = {} }) {
  const [ch, setCh] = useState(0);
  // phones: the chapters are one swipe row, so the open chapter is brought into view
  const row = useRef(null);
  useEffect(() => {
    const el = row.current && row.current.querySelector('.ch-btn.active');
    if (!el || row.current.scrollWidth <= row.current.clientWidth) return;
    try { el.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' }); } catch (e) {}
  }, [ch]);
  return (
    <div>
      <div className="hdr">
        <h1>{title}</h1>
        {sub && <span className="hdr-sub">{sub}</span>}
        {chapters.length > 1 && (
          <div className="ch-btns" ref={row}>
            {chapters.map((c, i) => (
              <button key={c.id} className={`ch-btn ${ch === i ? 'active' : ''}`} onClick={() => { setCh(i); try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) {} }}>{i + 1}. {c.name}</button>
            ))}
          </div>
        )}
      </div>
      <Chapter ch={chapters[ch]} staff={staff} extra={extra[chapters[ch].id] || []} more={more[chapters[ch].id] || null} key={chapters[ch].id} />
    </div>
  );
}
