'use client';
/* The shared data step (qtypes plan-data-grid.md A + fable-plan-data-grid.md): the student sets a list of whole numbers. A StepRun
   "own" step on the geometry kit's FigStep (../geo/steps.jsx): the question and the picture above, − / + and one "בדיקה" in the
   step card.
     dataStep({ label, ask, look: 'bars',
       cols      [{ name, short? (under the column), tex? (the name is maths), v, free?, lo? }]: a given column is grey and carries its number, a free one
                 is the student's (its own height is printed: it is a choice, not the answer)
       max, xName, yName      the top of the axis (data-core topFor: always at least 2 over the answer) · the names of the axes
       check(list) → { ok } | { msg, marks: [columns with an ✕] }     msg = what the student's OWN picture gives
       notes { start, empty(i) }   yellow, no row: nothing moved yet · a column still at 0
       tool (optional; board #211): (box) => a helper inside the card, above − / +: box.fill(v) sets the chosen column, box.locked = the step is over
       after (optional): ({ helped }) => a node under the solved line; helped = the tool's own number is the one that was checked
       first (the column chosen at the start, default the first free one) · answer, solved (a text, or (list, shown) → text), stairs (true: once over, the steps between the columns, without numbers) })
     dataStep({ …, look: 'dots', dots: [places], min, max, facts(list) → { range, mean } (drawn once the step is over) })
   Never on the screen before a check: a percent, a total, a mean, a range, the size of a step.
   Hands on a column: tap its track = that height (a tap on a built column that is not chosen, or on its name, only chooses) ·
   drag the grip of the chosen one · − / + · arrows, PageUp / PageDown, Home / End, Enter = בדיקה. On dots a tap only chooses.
   The page scrolls from anywhere but the grip / a dot.
   A check: as in the line step: wrong = one `fb err` + ✕, the first move takes the ✕ away and the message stays; the same list
   again is not a new try; 3 wrong = הצגת התשובה.
   The third look, cubes that move from column to column, cannot go wrong, so it is not a question: ./CubeStep.jsx.
   Drawing: ./BarsPic.jsx, ./DotsPic.jsx. Styles: src/styles/qt-data.css (qd-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-data.css';
import { FigStep } from '../geo/steps';
import { Glued } from '../../topics/statistics/more-ui';
import BarsPic from './BarsPic';
import DotsPic from './DotsPic';
import { startOf, firstFree, setAt, tapAt, missing, setDot, sameList } from './data-core';

export const DATA_TEXT = { seen: 'כבר בדקתם את זה', less: 'פחות', more: 'יותר', left: 'צעד אחד שמאלה', right: 'צעד אחד ימינה', moveFirst: 'הזיזו קודם נתון אחד לפחות' };
const Sign = ({ plus }) => <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d={plus ? 'M3 9h12M9 3v12' : 'M3 9h12'} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>;

/** → { ok } | { empty, note } | { msg, marks } */
export function grade(p, list) {
  if (p.look === 'dots') return sameList(list, p.dots) ? { empty: true, note: DATA_TEXT.moveFirst } : p.check(list);
  const m = missing(p.cols, list);
  return m === null ? p.check(list) : { empty: true, note: m === 'start' ? p.notes.start : p.notes.empty(m) };
}

function DataStep(p) {
  const { label, ask, look = 'bars', cols, dots, min = 0, max, answer, solved, onEnd, tool, after } = p;
  const isDots = look === 'dots', start = isDots ? dots : startOf(cols);
  const [sel, pick] = useState(isDots ? 0 : p.first ?? firstFree(cols));
  /* "בדיקה" again on the list just marked wrong: mp-runtime would count the message that still stands as one more wrong try, so the
     click stops here (window, before its document listener) and only the ✕ comes back */
  const wrap = useRef(null), now = useRef(null), filled = useRef(null);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = now.current;
      if (!t || !s || s.locked || !s.tested || !wrap.current.contains(t) || !sameList(s.tested, s.value)) return;
      e.stopPropagation(); e.preventDefault(); s.check();
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  const put = (s, next) => { if (next !== s.value) s.set(next); };
  const moved = (list, i, v) => (isDots ? setDot(list, i, v, min, max) : setAt(cols, list, i, v, max));
  const change = (s, i, v) => put(s, moved(s.value, i, v));
  const pic = (s) => {
    const marks = s.bad ? grade(p, s.value).marks || [] : [];
    const same = { list: s.value, sel, marks, locked: s.locked, tone: s.ok ? 'ok' : s.shown ? 'shown' : null, onPick: pick, onSet: (i, v) => change(s, i, v), onCheck: s.check, max };
    if (isDots) return <DotsPic {...same} min={min} from={dots} facts={s.locked && p.facts ? p.facts(s.value) : null} />;
    return <BarsPic {...same} cols={cols} xName={p.xName} yName={p.yName} stairs={p.stairs && s.locked} onTap={(i, v) => { pick(i); put(s, tapAt(cols, s.value, i, v, max, sel)); }} />;
  };
  const nudge = (s) => {
    const v = s.value[sel], c = !isDots && cols[sel], stuck = (x) => moved(s.value, sel, x) === s.value;
    const who = isDots ? '' : c.tex ? `[[${c.name}]]` : c.name;
    return (
      <div className="qd-nudge" dir="ltr">
        <button type="button" className="qd-b" aria-label={isDots ? DATA_TEXT.left : DATA_TEXT.less} disabled={stuck(v - 1)} onClick={() => change(s, sel, v - 1)}><Sign /></button>
        <span className="qd-now" dir="rtl" aria-live="polite">{who && <span className="qd-who"><Glued text={who} /></span>}<b>{v}</b></span>
        <button type="button" className="qd-b" aria-label={isDots ? DATA_TEXT.right : DATA_TEXT.more} disabled={stuck(v + 1)} onClick={() => change(s, sel, v + 1)}><Sign plus /></button>
      </div>
    );
  };
  const fill = (s) => (v) => { const next = moved(s.value, sel, Number(v)); filled.current = next; put(s, next); };
  const line = (s) => (typeof solved === 'function' ? solved(s.value, s.shown) : solved);
  return (
    <div className="qd" ref={wrap}>
      <FigStep
        label={label} init={start} answer={answer} onEnd={onEnd}
        check={(v) => grade(p, v)} sameNote={(v) => `${DATA_TEXT.seen}. ${grade(p, v).msg}`}
        stage={(s) => { now.current = s; return <>{ask && <p className="qd-ask"><Glued text={ask} /></p>}{pic(s)}</>; }}
        render={(s) => (
          <>
            {tool && tool({ fill: fill(s), locked: s.locked })}
            {!s.locked ? nudge(s) : solved && (
              <p className="gk-solved" dir="rtl">{s.ok && <span className="gk-tick" aria-hidden="true">✓</span>}<span><Glued text={line(s)} /></span></p>
            )}
            {s.locked && after && after({ helped: s.ok && !!filled.current && sameList(filled.current, s.value) })}
          </>
        )}
      />
    </div>
  );
}
export const dataStep = (props) => ({ kind: 'own', Comp: DataStep, props });
export default DataStep;
