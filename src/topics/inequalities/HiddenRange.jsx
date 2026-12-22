'use client';
/* "התחום הנסתר" (qtypes ineq-2-1-e): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   Frame: IQRun (./iq-ui.jsx). The line for trying numbers stands in the head, open until the exercise is over: the shared MarkLine
   (src/components/line) with one point in steps of a half; every number tried leaves a tall violet mark (inside) or a short grey one
   (outside), the last one with its word. No stats rows come from it. Logic: ./hidden-range.js */
import React, { useState } from 'react';
import '@/styles/qt-line.css';
import MarkLine from '@/components/line/MarkLine';
import { cfgOf, tapAt, moveEnd } from '@/components/line/line-core';
import { IQRun, Solved } from './iq-ui';
import { makeDeck, LINE, START, TEXT, inside, rows1, check1, solved1, step2 } from './hidden-range';

const c = cfgOf(LINE);
function Probe({ it, over }) {
  const [v, setV] = useState(START);
  const [tried, setTried] = useState([]);
  const x = v.ends[0].v, last = tried[tried.length - 1], here = tried.length > 0 && last === x;
  const go = () => { if (over || here) return; setTried((t) => [...t.filter((q) => q !== x), x]); };
  const marks = ({ toX, ax }) => (
    <g className="qln-try">
      {tried.map((q) => { const inn = inside(it, q); return <line key={q} className={inn ? 'is-in' : undefined} x1={toX(q)} y1={ax - 3} x2={toX(q)} y2={ax - (inn ? 27 : 11)} />; })}
      {here && !over && <text className={inside(it, x) ? 'is-in' : undefined} x={Math.max(34, Math.min(254, toX(x)))} y="15">{inside(it, x) ? TEXT.inn : TEXT.out}</text>}
    </g>
  );
  return (
    <div className="qln-probe" style={{ '--qln-c': '#7c3aed' }}>
      <MarkLine
        c={c} value={over ? it.truth : v} sel={0} locked={over} scene={marks} room={LINE.room} hint={over ? null : TEXT.hint} label="התחום הנסתר"
        onTap={(q) => setV(tapAt(v, q, c).val)} onMove={(i, q) => setV(moveEnd(v, 0, q, c))} onPick={() => {}} onDrop={() => {}} onDot={() => {}} onAdd={() => {}} onCheck={go}
      />
      {!over && (
        <div className="qln-probe-row" dir="ltr">
          <button type="button" className="qln-b" aria-label="חצי שמאלה" onClick={() => setV(moveEnd(v, 0, x - 0.5, c))}>−</button>
          <button type="button" className="qln-try-go" dir="rtl" disabled={here} onClick={go}>{TEXT.go}</button>
          <button type="button" className="qln-b" aria-label="חצי ימינה" onClick={() => setV(moveEnd(v, 0, x + 0.5, c))}>+</button>
        </div>
      )}
      <p className="qln-try-n" aria-live="polite">{TEXT.count(tried.length)}</p>
    </div>
  );
}

export default function HiddenRange() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it, st) => ({
        title: TEXT.title,
        head: <><p className="srn-story">{TEXT.head}</p><Probe key={it.key} it={it} over={!!st[1]} /></>,
        steps: [
          { kind: 'num', label: TEXT.labels[0], rows: rows1, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          step2(it),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
