'use client';
/* A chapter split into sub-chapters (fixes board #139, Sulaiman 2026-12-05: "split this sub-chapter into 3"),
   drawn like the newest chapters (solids, board #129): numbered sub-chapter tabs, then in each one
   1 the explanation → 2 a worked example → 3 practice, and a "next" button to the following sub-chapter.
   The chapter gives { subs: [ { id, name, lesson, gens, parts }, … ] }; a lesson item { ex } is a worked
   example (section 2), every other item explains (section 1).
   Deep link: ?ch=<chapter>&sub=<sub-chapter name> opens that sub-chapter (the tab text is its name). */
import React, { useRef, useState } from 'react';
import { LessonItem, Parts, Practice } from './Engine';

const isEx = (it) => it && typeof it === 'object' && it.ex != null;

function SubBody({ sub, next, onNext }) {
  const parts = sub.parts || null;
  const [part, setPart] = useState(0);
  const [counts, setCounts] = useState(() => (parts || [null]).map(() => 0));
  const practice = useRef(null);
  const many = sub.lesson.length > 1;
  const exs = sub.lesson.flatMap((c) => c.items.filter(isEx));
  const toPractice = () => { try { practice.current.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} };
  function pick(i) {
    setPart(i);
    toPractice();
  }
  const k = part == null ? 0 : part;
  const win = () => setCounts((c) => c.map((n, i) => (i === k ? n + 1 : n)));
  return (
    <div className="sc-body">
      <div className="nw-jump-row"><button type="button" className="nw-jump" onClick={toPractice}>ישר לתרגול<span aria-hidden="true">↓</span></button></div>
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">1</span>הסבר</h3>
        <div className="sc-explain nw-explain">
          {sub.lesson.map((card, ci) => (
            <div className="nw-explain-part" key={ci}>
              {many && <div className="nw-explain-t">{card.t}</div>}
              {card.items.filter((it) => !isEx(it)).map((it, i) => <LessonItem it={it} key={i} />)}
            </div>
          ))}
        </div>
      </section>
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">2</span>{exs.length > 1 ? 'דוגמאות פתורות' : 'דוגמה פתורה'}</h3>
        <div className="nw-exs">{exs.map((it, i) => <LessonItem it={it} key={i} />)}</div>
      </section>
      <section className="sc-sec nw-practice-sec" ref={practice}>
        <h3 className="sc-h"><span className="sc-n">3</span>עכשיו תורכם — תרגול</h3>
        {parts && <Parts parts={parts} part={part} counts={counts} onPick={pick} />}
        <Practice ch={sub} part={part} count={counts[k]} onWin={win} key={`${sub.id}-${part}`} cardScroll
          onNextPart={parts && part < parts.length - 1 ? () => pick(part + 1) : null} nextName={parts && part < parts.length - 1 ? parts[part + 1].name : ''} />
      </section>
      {next && <div className="sc-next"><button type="button" className="sc-next-btn" onClick={onNext}>הבא: {next.name} ←</button></div>}
    </div>
  );
}

/* extra (board #176): sub-chapters drawn by the host topic itself, after the chapter's own: [{ id, name, render }]
   (equations-advanced ch. 2: factoring by the short-multiplication formulas, and the mixed practice).
   before: '<sub id>' (board #177) puts one ahead of that sub-chapter instead of at the end. */
export default function SubFlow({ ch, extra = [] }) {
  const subs = [...ch.subs.flatMap((s) => [...extra.filter((x) => x.before === s.id), s]), ...extra.filter((x) => !ch.subs.some((s) => s.id === x.before))];
  const key = `mp-new-sub-${ch.id}`;
  const [cur, setCur] = useState(() => {
    try { const v = Number(localStorage.getItem(key)); return Number.isInteger(v) && v >= 0 && v < subs.length ? v : 0; } catch (e) { return 0; }
  });
  const top = useRef(null);
  function go(i, scroll) {
    setCur(i);
    try { localStorage.setItem(key, String(i)); } catch (e) {}
    if (scroll) { try { top.current.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
  }
  return (
    <div className="content nw nw-subflow">
      <div className="card sc-flow" ref={top}>
        <div className="card-t nw-sub-title">{ch.name}</div>
        <div className="sub-tabs sc-tabs" role="tablist" aria-label="תת-פרקים">
          {subs.map((s, i) => (
            <button key={s.id} type="button" role="tab" aria-selected={cur === i} className={`sub-tab ${cur === i ? 'active' : ''}`} onClick={() => go(i, false)}>{s.name}</button>
          ))}
        </div>
        {subs[cur].render
          ? <div className="sc-body sc-extra" key={subs[cur].id}>{subs[cur].render()}
              {subs[cur + 1] && <div className="sc-next"><button type="button" className="sc-next-btn" onClick={() => go(cur + 1, true)}>הבא: {subs[cur + 1].name} ←</button></div>}
            </div>
          : <SubBody sub={subs[cur]} key={subs[cur].id} next={subs[cur + 1]} onNext={() => go(cur + 1, true)} />}
      </div>
    </div>
  );
}
