'use client';
/* "האות השכיחה" (qtypes st-2-2-f): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "שכיח"
   (list ./more.jsx; link …&type=st-2-2-f). The sentence as letter tiles: a tap counts the letter (tap again = undo)
   and the frequency table under it grows as the student taps (one mini column per letter, א→ת). Step 1: which letter
   is the most frequent (4 options); step 2: how many times (one box). After step 1 the mode's tiles light up.
   Tiles are 34×46, touching (no gap between taps), so even an 8-letter word fits 320px.
   Frame: ./more-run.jsx. Logic: ./letter-mode.js. Styles: src/styles/qt-st-2-2-f.css (slt-*). */
import React, { useState } from 'react';
import '@/styles/qt-st-2-2-f.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { makeDeck, TEXT, counted, ask1, wrong1, why1, ROWS, ask2, check, solvedLine, lesson, abOrder, FINAL } from './letter-mode';

const FIN_OF = Object.fromEntries(Object.entries(FINAL).map(([f, b]) => [b, f]));

function Board({ it, lit }) {
  const [on, setOn] = useState(() => new Set());
  const flip = (i) => setOn((s) => { const t = new Set(s); if (t.has(i)) t.delete(i); else t.add(i); return t; });
  const tally = {}, finals = {};
  for (const w of it.words) for (const t of w) if (on.has(t.i)) { tally[t.b] = (tally[t.b] || 0) + 1; if (t.ch !== t.b) finals[t.b] = 1; }
  const letters = Object.keys(tally).sort(abOrder);
  return (
    <div className="slt-board">
      <p className="srn-story">{TEXT.intro}</p>
      <div className="slt-sentence" dir="rtl" role="group" aria-label="המשפט">
        {it.words.map((w, k) => (
          <span className="slt-word" key={k}>
            {w.map((t) => (
              <button
                key={t.i} type="button" aria-pressed={on.has(t.i)}
                className={`slt-tile${on.has(t.i) ? ' is-on' : ''}${lit && t.b === lit ? ' is-lit' : ''}`}
                onClick={() => flip(t.i)}
              >{t.ch}</button>
            ))}
          </span>
        ))}
      </div>
      <div className="slt-table" aria-live="polite">
        <div className="slt-table-top">
          <span className="slt-table-t">{TEXT.table}</span>
          <span className="slt-table-n"><Glued text={counted(on.size, it.total)} /></span>
        </div>
        {letters.length === 0 ? <p className="slt-empty">{TEXT.empty}</p> : (
          <div className="slt-cols" dir="rtl">
            <div className="slt-col slt-col--head" aria-hidden="true"><span>אות</span><span>פעמים</span></div>
            {letters.map((l) => (
              <div className={`slt-col${lit === l ? ' is-lit' : ''}`} key={l}>
                <span className="slt-l">{l}{finals[l] ? <small className="slt-fin"> {FIN_OF[l]}</small> : null}</span>
                <span className="slt-c">{tally[l]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LetterMode() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="slt"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Board key={it.key} it={it} lit={st[0] ? it.mode : null} />,
        steps: [
          {
            kind: 'choice', label: TEXT.label1, ask: ask1, right: it.mode, wide: false,
            opts: it.opts.map((l) => ({ key: l, text: l })), why: why1(it), wrong: (said) => wrong1(it, said),
          },
          {
            kind: 'num', label: TEXT.label2, rows: ROWS, check: (v) => check(it, v),
            intro: <p className="srn-q"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solvedLine(it)} /></p>,
          },
        ],
        lesson,
      })}
    />
  );
}
