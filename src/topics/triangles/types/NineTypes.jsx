'use client';
/* qtype tri-2-1-d "טבלת תשעת הצירופים" (chapter 2): nine small triangles and a 3 × 3 table; a row a round, one "בדיקה" each. Logic: ./nine-types.js.
   Styles: src/styles/qt-tri-b6.css (tb6-). The table stays in one place while the steps change under it. */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import '@/styles/qt-tri-b6.css';
import StepRun from '../../statistics/more-run';
import { fine } from '../../statistics/more-ui';
import { FigStep } from '@/components/geo/steps';
import { COLS, NONE, ROWS, TEXT, checkRow, makeDeck, small } from './nine-types';
import { pts, r1 } from './b6-kit';
import { lastChoice } from './b2-kit';

function Mini({ t }) {
  const { L } = small(t.kind, t.shape, t.turn);
  return (
    <svg className="tb6-mini" viewBox="0 0 96 81" width="64" height="54" aria-hidden="true" focusable="false" direction="ltr">
      {L.polys.map((p) => <polygon key={p.id} points={pts(p.pts)} />)}
      {L.marks.squares.map((q) => <path key={q.id} d={q.d} />)}
      {L.marks.ticks.map((q, i) => <path key={i} d={`M${r1(q.x1)} ${r1(q.y1)}L${r1(q.x2)} ${r1(q.y2)}`} />)}
    </svg>
  );
}
const bare = (cells) => JSON.stringify(COLS.map((c) => cells[c.id] ?? null));

/** the table and the triangles. now = the row that is filled; done = the rows that are over */
function Board({ it, s, now, done }) {
  const { cells, hand } = s.value, over = s.locked, all = [...done, { row: ROWS[now].id, cells, how: over ? (s.ok ? 'done' : 'shown') : null }];
  const used = new Set(all.flatMap((x) => Object.values(x.cells))), bad = s.bad && s.tested ? checkRow(it.tris, ROWS[now].id, s.tested.cells).col : null, end = over && now === ROWS.length - 1;
  const take = (id) => { if (!over) s.set({ cells, hand: hand === id ? null : id }); };
  const tap = (col) => {
    if (over) return;
    const x = cells[col] ?? null;
    s.set({ cells: { ...cells, [col]: hand || (x === null ? NONE : null) }, hand: null });
  };
  const inside = (x) => (x === NONE ? <span className="tb6-no">{TEXT.no}</span> : x ? <Mini t={it.tris.find((t) => t.id === x)} /> : null);
  const sayOf = (x) => (x === NONE ? TEXT.no : x ? it.tris.find((t) => t.id === x).say : 'ריקה');
  return (
    <div className="tb6-board">
      <div className="tb6-table" role="table" aria-label={TEXT.title}>
        <div className="tb6-row is-head" role="row"><span role="columnheader" aria-label="לפי זוויות" />{COLS.map((c) => <b key={c.id} role="columnheader">{c.name}</b>)}</div>
        {ROWS.map((row, i) => {
          const at = all.find((x) => x.row === row.id), open = i === now && !over;
          return (
            <div key={row.id} role="row" className={`tb6-row${open ? ' is-now' : at && at.how ? ` is-${at.how}` : ''}`}>
              <b role="rowheader">{row.name}</b>
              {COLS.map((c) => {
                const x = (at && at.cells[c.id]) ?? null, name = `${row.name}, ${c.name}: ${sayOf(x)}`;
                return (
                  <span key={c.id} role="cell">
                    {open ? <button type="button" className={`tb6-cell${bad === c.id ? ' is-bad' : ''}${hand && !x ? ' is-armed' : ''}`} aria-label={hand ? `${name}. הניחו כאן` : name} onClick={() => tap(c.id)}>{inside(x)}{bad === c.id && <i className="tb6-x" aria-hidden="true">✕</i>}</button>
                      : <span className="tb6-cell" role="img" aria-label={at ? name : `${row.name}, ${c.name}`}>{inside(x)}</span>}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className={`tb6-tray-t${end ? ' is-end' : ''}`}>{end ? TEXT.left : TEXT.tray}</p>
      <div className="tb6-tray">
        {it.tris.map((t) => (used.has(t.id) ? <span key={t.id} className="tb6-hole" aria-hidden="true" />
          : <button key={t.id} type="button" className={`tb6-card${hand === t.id ? ' is-on' : ''}`} aria-pressed={hand === t.id} aria-label={t.say} disabled={over} onClick={() => take(t.id)}><Mini t={t} /></button>))}
      </div>
    </div>
  );
}
function Table({ it, onEnd }) {
  const [host, setHost] = useState(null), [ends, setEnds] = useState([]);           // ends: [{ row, cells, how }]
  const now = Math.min(ends.length, ROWS.length - 1);
  // keyboard: the "בדיקה" that was pressed is gone, so the next row starts at the first triangle of the tray (mouse and keyboard only; a button, so no keypad)
  useEffect(() => {
    const a = document.activeElement;
    if (now && ends.length < ROWS.length && host && fine() && (!a || a === document.body)) host.querySelector('.tb6-card:not([disabled])')?.focus({ preventScroll: true });
  }, [now, host]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="tb6-nine">
      <div ref={setHost} className="tb6-host" />
      {it.rounds.slice(0, now + 1).map((q, i) => (
        <FigStep
          key={q.row} label={q.label} init={{ cells: {}, hand: null }} answer={{ cells: q.answer, hand: null }} check={(v) => checkRow(it.tris, q.row, v.cells)}
          keyOf={(v) => bare(v.cells)} once clearNote="all" slot={(s) => (s.value.hand ? TEXT.inHand : TEXT.hint)} solved={q.solved}
          render={(s) => (i === now && host ? createPortal(<Board it={it} s={s} now={i} done={ends.slice(0, i)} />, host) : null)}
          onValue={(v, shown) => setEnds((e) => [...e.slice(0, i), { row: q.row, cells: v.cells, how: shown ? 'shown' : 'done' }])}
          onEnd={(how) => { if (i === ROWS.length - 1) onEnd(ends.slice(0, i).every((x) => x.how === 'done') ? how : 'shown'); }}
        />
      ))}
    </div>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb6-note">{TEXT.given}</p>,
  steps: [{ kind: 'own', Comp: Table, props: { it } }, lastChoice(it.last, st, 1)],
});
export default function NineTypes() { return <StepRun makeDeck={makeDeck} view={view} cls="tb6 tb6-kinds" />; }
