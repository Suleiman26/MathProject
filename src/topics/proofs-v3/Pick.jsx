'use client';
/* Proofs v3: one multiple-choice question — "איזה משפט מתאים?", "מספיק או לא?" (with a counter-example drawing after the
   answer), the order of the vertices, and the memory questions ("שאלת זיכרון 1 מתוך 2").
   `once` (memory): one answer counts; a wrong one shows the right choice and why. Otherwise a wrong answer gets one calm
   sentence and another try; the second wrong try shows the answer.

   Question: { id, kind?, title?, q, choices:[2–4 strings], answer:<index>, why, fig?, marks?:[claims],
               marksAfter?:[claims] (drawn once answered: "mark the given on the drawing"), counter?:{ fig, marks, note },
               wrongText?: 'one sentence' | { <choice index>: 'its own sentence' }, order?: 'fixed' }.
   A `val` mark (val(ang('A'), 50, '°')) writes its number on the drawing.
   The choices are shown in a stable shuffled order per question (the right one is not always first); `answer` and
   `wrongText` keys stay the AUTHORED indices. A yes/no pair ("כן" / "לא…") keeps its order (`order: 'fixed'` forces it). */
import React, { useState } from 'react';
import Figure, { marksOfClaims } from './Figure.jsx';
import { valuesOfCalc } from './model/calc.js';
import { MathText, IcNext } from './ui.jsx';
import { choiceOrder, pickStep } from './model/pick.js';

export default function Pick({ q, label, once = false, onDone, doneLabel = 'הבא' }) {
  const [picked, setPicked] = useState([]);           // wrong picks so far, then the right one
  const [end, setEnd] = useState(null);               // { right }
  const order = choiceOrder(q);
  function choose(i) {
    // model/pick.js: a nervous double tap on the same wrong choice counts once
    const st = pickStep({ picked, end }, i, q, once);
    if (st.picked !== picked) setPicked(st.picked);
    if (st.end !== end) setEnd(st.end);
  }
  const marks = q.fig ? marksOfClaims(q.fig, [...(q.marks || []), ...(end && q.marksAfter ? q.marksAfter : [])]) : [];
  const values = q.fig ? valuesOfCalc({ marks: [...(q.marks || []), ...(end && q.marksAfter ? q.marksAfter : [])] }, q.fig) : [];
  const wrongNow = !end && picked.length > 0;
  const lastWrong = picked[picked.length - 1];
  const wrongSay = q.wrongText && typeof q.wrongText === 'object' ? q.wrongText[lastWrong] : q.wrongText;
  return (
    <div className={`pv3-pick${q.fig ? '' : ' is-nofig'}`}>
      {label && <p className="pv3-pill-label">{label}</p>}
      <section className="pv3-given is-q">
        {q.title && <h2 className="pv3-q-title">{q.title}</h2>}
        <p className="pv3-q-text"><MathText s={q.q} /></p>
      </section>
      {q.fig && <div className="pv3-stage"><Figure fig={q.fig} marks={marks} values={values} label="ציור לשאלה" /></div>}
      {end && q.counter && (
        <div className="pv3-counter">
          <p className="pv3-counter-t"><b>דוגמה נגדית: </b><MathText s={q.counter.note} /></p>
          <div className="pv3-stage is-small"><Figure fig={q.counter.fig} marks={marksOfClaims(q.counter.fig, q.counter.marks || [])} values={valuesOfCalc({ marks: q.counter.marks || [] }, q.counter.fig)} label="דוגמה נגדית" compact /></div>
        </div>
      )}
      <div className="pv3-thumb">
        {wrongNow && <div className="pv3-fb is-warn" role="alert"><p>{wrongSay ? <MathText s={wrongSay} /> : (marks.length ? 'לא בדיוק. הסתכלו שוב על מה שמסומן, ונסו שוב.' : q.fig ? 'לא בדיוק. הסתכלו שוב בציור, ונסו שוב.' : 'לא בדיוק. קראו שוב את השאלה, ונסו שוב.')}</p></div>}
        {end && (
          <div className={`pv3-fb ${end.right || end.second ? 'is-ok' : 'is-info'}`} role="status">
            <p>{end.right ? <b>נכון! </b> : end.second ? <b>נכון (בניסיון השני). </b> : <><b>התשובה: </b><MathText s={q.choices[q.answer]} />. </>}<MathText s={q.why} /></p>
          </div>
        )}
        <div className="pv3-opts" role="group" aria-label="תשובות">
          {order.map((i) => { const c = q.choices[i];
            const st = end && i === q.answer ? ' is-right' : picked.includes(i) && i !== q.answer ? ' is-wrong' : '';
            return <button key={i} type="button" className={`pv3-opt${st}`} onClick={() => choose(i)} disabled={!!end && i !== q.answer} aria-pressed={picked.includes(i)}><b><MathText s={c} /></b></button>;
          })}
        </div>
        {end && <div className="pv3-foot"><button type="button" className="pv3-main" onClick={() => onDone && onDone(end.right)}><span>{doneLabel}</span><IcNext /></button></div>}
      </div>
    </div>
  );
}
