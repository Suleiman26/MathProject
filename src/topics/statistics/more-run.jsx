'use client';
/* The exercise frame shared by the statistics "תרגול נוסף" types of chapters 1, 3 and 4 (qtypes st-1-1-g, st-3-1-g,
   st-3-1-b, st-3-1-c, st-4-1-c; list: ./more.jsx). One card: the type's title (+ "פתרתם …"), its own head (story,
   table, picture) and its STEPS, one after the other (a step shows once the one before it is over):
     { kind: 'num', label, rows, check, solved, intro?, tool?, showAfter?, showText? } → NumStep (./more-ui.jsx): number / fraction boxes, one
       "בדיקה"; `intro` (optional) is drawn just above its card (e.g. the table of sums that comes with step 2);
       `tool` (optional) = a helper of the step's box, inside its card (e.g. "מוסיפים משוואה"); `showAfter` / `showText`
       (optional) = after how many wrong checks the answer button comes (default 3) and what it says.
     { kind: 'choice', label, ask, opts: [{ key, text }], right, why, wrong, intro? } → ChoiceStep below: one tap answers it;
       `intro` (optional) is a node above the question, inside the card (e.g. the two equations it asks about).
     { kind: 'own', Comp, props } → the type's own step (qtypes st-2-3-f: a slider): it renders its own .step-card with
       a fixed .step-label and calls onEnd('done' | 'shown') once, like a num step.
   A choice step with `lines: true` (qtypes "tap the wrong line": qs-4-1-c, pp-5-1-b, ix-2-1-c, ea-4-2-a; made by lineStep of
   ../equations-advanced/more-kit.js): the options are the lines of a solution, drawn as one notebook block, left to right.
   After the tap no line fades (step 2 is worked from them), the line with the mistake gets the tag LINE_TAG, and `why`
   shows after a wrong tap too (its own paragraph, never inside the "fb err"). Without `lines` nothing changes.
   view(it, st) → { title, head, steps, lesson, follow? }; follow: true (cards of three steps or more) = the page follows a new
   step down the card, under the one just finished, and the phone keypad waits for a tap in a step with an intro; st[i] = the state of step i (undefined while open; 'done' | 'shown'
   for a num step; { said, ok } for a choice step), so a head can change once a step is over (e.g. light the cells).
   Every step is a .step-card with a FIXED .step-label (it names every stats row: one row per check / tap).
   All steps right first time (num 'done', choice ok) → the last step turns "done" and the banner comes in the same
   render (one "win"); otherwise an end card (not counted). A choice step that is not the last turns "done" when right.
   Double taps: "תרגיל חדש" / "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener: mp-runtime
   listens on the document in the capture phase); a choice step's buttons are disabled once it is answered.
   Styles: src/styles/qt-st-run.css (classes srn-*) + qt-st-num.css (the number step). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-run.css';
import { Glued, NumStep, bringUp, toPanel, fine, now, AGAIN_MS } from './more-ui';

export const RUN_TEXT = {
  check: 'בדיקה', show: 'הצגת התשובה', next: 'תרגיל חדש', other: 'תרגיל אחר', win: 'כל הכבוד!',
};
export const LINE_TAG = 'כאן הטעות';
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
const over1 = (x) => x !== undefined && x !== null;
const good = (x) => x === 'done' || (!!x && typeof x === 'object' && x.ok);

/** one question, one tap: right → "correct" + why; wrong → "wrong" + a NEW fb err, the right one outlined */
export function ChoiceStep({ step, res, onEnd, last, allGood, stepRef }) {
  const cls = (k) => {
    if (!res) return '';
    if (res.said === k) return res.ok ? ' correct' : ' wrong';
    if (!res.ok && k === step.right) return ' srn-reveal';
    return step.lines ? '' : ' srn-off';
  };
  const done = !!res && res.ok && (!last || allGood);
  const wrongText = res && !res.ok ? (typeof step.wrong === 'function' ? step.wrong(res.said) : step.wrong) : null;
  return (
    <div className={`step-card srn-step${done ? ' done' : ''}`} ref={stepRef}>
      <div className="step-label srn-label">{step.label}</div>
      {step.intro}
      {step.ask && <p className="srn-ask"><Glued text={step.ask} /></p>}
      <div className={`srn-opts${step.lines ? ' srn-lines' : step.opts.length > 2 ? ' is-many' : ''}${step.wide ? ' is-wide' : ''}`} role="group" aria-label={step.label}>
        {step.opts.map((o) => (
          <button key={o.key} type="button" className={`choice-btn srn-opt${cls(o.key)}`} disabled={!!res} onClick={() => onEnd({ said: o.key, ok: o.key === step.right })}>
            {step.lines ? <span className="srn-ln" dir="ltr"><Glued text={o.text} /></span> : <Glued text={o.text} />}
            {step.lines && res && o.key === step.right && <span className="srn-here" dir="rtl">{LINE_TAG}</span>}
          </button>
        ))}
      </div>
      {wrongText && <div key="w" className="fb err srn-fb"><Glued text={wrongText} /></div>}
      {res && !res.ok && step.lines && step.why && <p key="y" className="srn-why is-plain"><Glued text={step.why} /></p>}
      {res && res.ok && step.why && <p className="srn-why"><Glued text={step.why} /></p>}
    </div>
  );
}

/* a step that starts with its question and a picture: all of it in view, and when it is taller than the page, from its question on
   (up as well as down: the picture of the step before it has just gone) */
function headUp(el) {
  const r = el.getBoundingClientRect(), up = r.top - 78;
  const d = up < 0 ? up : Math.min(up, Math.max(0, r.bottom - (window.innerHeight - 12)));
  if (Math.abs(d) >= 1) window.scrollBy({ top: d, behavior: fine() ? 'smooth' : 'instant' });
}

export default function StepRun({ makeDeck, view, cls = '' }) {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [it, setIt] = useState(() => deck.current());
  const [st, setSt] = useState([]);
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const stepEls = useRef([]);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  const v = view(it, st);
  const n = v.steps.length;
  let shown = 1;
  while (shown < n && over1(st[shown - 1])) shown += 1;
  const over = over1(st[n - 1]);
  const follow = !!v.follow;
  const allGood = v.steps.every((s, i) => good(st[i]));
  const perfect = over && allGood;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.srn-next, .srn-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const k = now();
      const block = t.classList.contains('srn-next') ? k - endAt.current < AGAIN_MS : k - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // a step is over and the next one came: bring it up (keeping the card's top in view)
  useEffect(() => {
    if (shown < 2 || over) return undefined;
    const t = setTimeout(() => {
      const el = stepEls.current[shown - 1];
      if (follow && el && el.hasAttribute('data-kp-wait')) return headUp(el);
      return bringUp(el, follow ? stepEls.current[shown - 2] : top.current);
    }, 260);
    return () => clearTimeout(t);
  }, [shown, over, follow]);
  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, stepEls.current[n - 1]);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over, n]);

  function finish(i, res) {
    if (over1(st[i])) return;
    const s2 = st.slice(); s2[i] = res;
    setSt(s2);
    if (i === n - 1 && v.steps.every((s, k) => good(s2[k]))) setCount((c) => c + 1);
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setIt(deck.current());
    setSt([]);
    freshAt.current = now();
    setTimeout(() => {
      toPanel(top.current);
      if (!fine() || !top.current) return;
      const b = top.current.querySelector('.stn-in, .srn-opt');
      try { (b || top.current).focus({ preventScroll: true }); } catch (e) {}
    }, 80);
  }

  return (
    <div className={`srn ${cls}`} ref={wrap} onKeyDown={onKey}>
      <div className="card srn-card" ref={top} tabIndex={-1} key={it.key}>
        <div className="srn-top">
          <span className="card-t srn-tag">{v.title}</span>
          {count > 0 && <span className="srn-count">{countLine(count)}</span>}
        </div>
        {v.head}
        {v.steps.slice(0, shown).map((s, i) => (s.kind === 'own' ? (
          <div className="srn-numwrap" key={`${it.key}-${i}`} ref={(el) => { stepEls.current[i] = el; }}>
            <s.Comp {...s.props} onEnd={(x) => finish(i, x)} />
          </div>
        ) : s.kind === 'num' ? (
          <div className="srn-numwrap" key={`${it.key}-${i}`} data-kp-wait={follow && s.intro ? '' : undefined} ref={(el) => { stepEls.current[i] = el; }}>
            {s.intro}
            <NumStep label={s.label} rows={s.rows} check={s.check} solved={s.solved} tool={s.tool} texts={s.showText ? { ...RUN_TEXT, show: s.showText } : RUN_TEXT} showAfter={s.showAfter} onEnd={(x) => finish(i, x)} />
          </div>
        ) : (
          <ChoiceStep key={`${it.key}-${i}`} step={s} res={st[i]} last={i === n - 1} allGood={allGood}
            stepRef={(el) => { stepEls.current[i] = el; }} onEnd={(x) => finish(i, x)} />
        )))}
      </div>

      {perfect && (
        <div className="banner srn-banner" ref={end}>
          <p className="srn-lesson">{RUN_TEXT.win} <Glued text={v.lesson} /></p>
          <button type="button" className="btn bp srn-next" ref={next} onClick={fresh}>{RUN_TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card srn-end" ref={end}>
          <p className="srn-lesson"><Glued text={v.lesson} /></p>
          <div className="center"><button type="button" className="btn bp srn-next" ref={next} onClick={fresh}>{RUN_TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center srn-skip">
          <button type="button" className="btn srn-other" onClick={fresh}>{RUN_TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
