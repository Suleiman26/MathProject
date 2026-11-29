'use client';
/* Fixes board #104 (Abed: "vary the shape of the exercises ... show several ways of presenting them").
   The practice decks of the angles-parallel topic. Consecutive exercises never look alike: the figure
   turns (any rotation, slanted / vertical parallels, transversal leaning either way, drawn to scale)
   and the presentation changes:
   - "num":   numbered angles (as before): ∢3 = 65°, find ∢5;
   - "named": the classroom style with letters: AB ∥ CD, transversal EF through G and H, ∢AGE = 65°;
   - "all":   one angle given, fill several angles of the figure;
   - "tf":    true or false: a claim with its reason ("∢5 = 65°, because ∢3 and ∢5 are alternate").
   Every kind reads in the same order: picture → נתון → מצאו → answer boxes labelled with their angle.
   Checking and feedback use the same markup as the rest of the topic (.fb ok/err, the banner), so the
   site's sounds and answer stats keep working. Geometry and generators: figs.js. */
import React, { useState } from 'react';
import Fig from './Fig';
import { Ang, Mx, Task, ParallelOf } from './kit';
import { genNumeric, genFindAll, genRelationAll, genIdentify, genTrueFalse, REL_LABEL, KIND_OF } from './figs';

function Fb({ fb }) {
  if (!fb) return null;
  return fb === 'ok' ? <div className="fb ok">✓ נכון!</div> : <div className="fb err">✗ לא נכון, נסו שוב</div>;
}
function Done({ onNext, children }) {
  return <div className="banner">✅ כל הכבוד!{children}<button className="btn bg" onClick={onNext}>תרגיל חדש ↺</button></div>;
}
const isPar = (it) => it.kind === 'par' || (it.fig && it.fig.kind === 'par');
const parGiven = (it) => (it.style === 'named' && isPar(it) ? [<ParallelOf key="p"/>] : []);

/* one deck: a list of kinds played in turn, each new exercise avoiding the last figure's orientation */
function useDeck(kinds, make) {
  const [st, setSt] = useState(() => ({ n: 0, item: make(kinds[0], undefined) }));
  const next = () => setSt((s) => { const n = s.n + 1; return { n, item: make(kinds[n % kinds.length], s.item.cls) }; });
  return [st.item, next, st.n];
}

/* ───────── one angle given, its partner asked ───────── */
function NumericCard({ it, onNext }) {
  const [val, setVal] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const g = it.name(it.givenIdx), a = it.name(it.askIdx);
  function check() {
    if (parseInt(val, 10) === it.askVal) { setFb('ok'); setDone(true); } else setFb('err');
  }
  return (
    <div className="step-card">
      <div className="svg-wrap"><Fig lay={it.lay} /></div>
      <Task given={[...parGiven(it), <Mx key="g"><Ang n={g} /> = {it.givenVal}°</Mx>]} find={<Mx><Ang n={a} /> = <b className="ap-q">?</b></Mx>} />
      {!done && <div className="ans-row ap-ans">
        <span className="ap-ans-field" dir="ltr"><span className="ap-m"><Ang n={a} /> =</span>
          <input value={val} onChange={(e) => { setVal(e.target.value); setFb(null); }} onKeyDown={(e) => e.key === 'Enter' && check()} style={{ width: 70 }} inputMode="numeric" aria-label="גודל הזווית" />
          <span>°</span></span>
        <button className="btn bp" onClick={check}>✓ בדוק</button>
      </div>}
      {fb === 'err' && <Fb fb={fb} />}
      {done && <Done onNext={onNext} />}
    </div>
  );
}

/* ───────── one angle given, fill several ───────── */
function FindAllCard({ it, onNext }) {
  const [vals, setVals] = useState(() => it.asked.map(() => ''));
  const [marks, setMarks] = useState(() => it.asked.map(() => null));
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  function set(k, v) {
    setVals((a) => a.map((x, j) => (j === k ? v : x)));
    setMarks((m) => m.map((x, j) => (j === k ? null : x)));
    setFb(null);
  }
  function check() {
    const res = it.asked.map((_, k) => (String(vals[k]).trim() === '' ? null : parseInt(vals[k], 10) === it.answers[k]));
    setMarks(res);
    if (res.every((r) => r === true)) { setFb('ok'); setDone(true); } else setFb('err');
  }
  const all = it.asked.length === 7;
  const find = all ? <>את כל שאר הזוויות</> : <>{it.asked.map((i, k) => <React.Fragment key={i}>{k > 0 && ', '}<Ang n={i + 1} /></React.Fragment>)}</>;
  return (
    <div className="step-card">
      <div className="svg-wrap"><Fig lay={it.lay} /></div>
      <Task given={(it.givens || [{ idx: it.givenIdx, val: it.givenVal }]).map((g) => <Mx key={g.idx}><Ang n={g.idx + 1} /> = {g.val}°</Mx>)} find={all ? find : <Mx>{find}</Mx>} />
      <div className={`ap-grid${it.asked.length > 4 ? ' is-many' : ''}`}>
        {it.asked.map((i, k) => (
          <span key={i} className="ap-ans-field" dir="ltr">
            <span className="ap-m"><Ang n={i + 1} /> =</span>
            <input value={vals[k]} disabled={done} className={marks[k] === true ? 'ok' : marks[k] === false ? 'bad' : ''}
              onChange={(e) => set(k, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()} style={{ width: 62 }} inputMode="numeric" aria-label={`גודל הזווית ${i + 1}`} />
            <span>°</span>
          </span>
        ))}
      </div>
      {!done && <div className="ap-ans"><button className="btn bp" onClick={check}>✓ בדוק</button></div>}
      {fb === 'err' && <Fb fb={fb} />}
      {done && <Done onNext={onNext} />}
    </div>
  );
}

/* ───────── which relation is the marked pair? ───────── */
const REL_CHOICES = ['מתאימות', 'מתחלפות', 'חד-צדדיות', 'צמודות', 'קודקודיות'];
function IdentifyCard({ it, onNext }) {
  const [choice, setChoice] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const want = REL_LABEL[it.rel];
  const a = it.name(it.pair[0]), b = it.name(it.pair[1]);
  function check() { if (choice === want) { setFb('ok'); setDone(true); } else setFb('err'); }
  return (
    <div className="step-card">
      <div className="svg-wrap"><Fig lay={it.lay} /></div>
      {it.style === 'named'
        ? <Task given={<ParallelOf />} find={<>הקשר בין <Mx><Ang n={a} /></Mx> <span className="ap-nw">ל-<Mx><Ang n={b} /></Mx></span></>} />
        : <div className="hint">מה הקשר בין <Ang n={a} /> <span className="ap-nw">ל-<Ang n={b} />?</span></div>}
      {!done && <>
        <div className="choice-row">
          {REL_CHOICES.map((c) => <button key={c} className={`choice-btn ${choice === c ? 'active' : ''}`} onClick={() => { setChoice(c); setFb(null); }}>{c}</button>)}
        </div>
        <div style={{ textAlign: 'center' }}><button className="btn bg" disabled={!choice} onClick={check}>✓ בדוק</button></div>
        <Fb fb={fb} />
      </>}
      {done && <Done onNext={onNext}> זוויות {want}</Done>}
    </div>
  );
}

/* ───────── true or false: a claim and its reason ───────── */
function TrueFalseCard({ it, onNext }) {
  const [choice, setChoice] = useState('');
  const [fb, setFb] = useState(null);
  const [done, setDone] = useState(false);
  const g = it.givenIdx + 1, a = it.askIdx + 1;
  const want = it.truth ? 'נכון' : 'לא נכון';
  function check() { if (choice === want) { setFb('ok'); setDone(true); } else setFb('err'); }
  const claim = <><Mx><Ang n={a} /> = {it.claimVal}°</Mx>, כי <Mx><Ang n={g} /></Mx> ו-<Mx><Ang n={a} /></Mx> הן זוויות {REL_LABEL[it.claimRel]}</>;
  return (
    <div className="step-card">
      <div className="svg-wrap"><Fig lay={it.lay} /></div>
      <Task given={<Mx><Ang n={g} /> = {it.givenVal}°</Mx>} claim={claim} find={<>האם הטענה נכונה?</>} />
      {!done && <>
        <div className="choice-row">
          {['נכון', 'לא נכון'].map((c) => <button key={c} className={`choice-btn ap-tf ${choice === c ? 'active' : ''}`} onClick={() => { setChoice(c); setFb(null); }}>{c}</button>)}
        </div>
        <div style={{ textAlign: 'center' }}><button className="btn bg" disabled={!choice} onClick={check}>✓ בדוק</button></div>
        <Fb fb={fb} />
      </>}
      {done && <Done onNext={onNext}>
        <span className="ap-why">{it.truth
          ? <>הטענה נכונה: <Mx><Ang n={g} /></Mx> ו-<Mx><Ang n={a} /></Mx> הן זוויות {REL_LABEL[it.rel]}.</>
          : <>הטענה לא נכונה: <Mx><Ang n={g} /></Mx> ו-<Mx><Ang n={a} /></Mx> הן זוויות {REL_LABEL[it.rel]}, ולכן <Mx><Ang n={a} /> = {it.actualVal}°</Mx>.</>}</span>
      </Done>}
    </div>
  );
}

/* ───────── the decks ───────── */
/** Chapters 1–5, tab "תרגיל מספרי": numbered → letters → fill several, in turn; every asked angle comes from the chapter's own relation (board #115). */
export function NumericDeck({ config }) {
  const kind = KIND_OF[config.key];
  const [it, next, n] = useDeck(['num', 'named', 'all'], (k, avoid) => (k === 'all' ? genRelationAll(config.key, Math.random, avoid) : genNumeric(config.key, k, Math.random, avoid)));
  return it.type === 'findall' ? <FindAllCard key={n} it={it} onNext={next} /> : <NumericCard key={n} it={it} onNext={next} />;
}
/** Chapter 6, "זיהוי זוויות מסומנות": numbered → letters → true/false, in turn. */
export function IdentifyDeck({ keys }) {
  const [it, next, n] = useDeck(['num', 'named', 'tf'], (k, avoid) => (k === 'tf' ? genTrueFalse(Math.random, avoid, keys) : genIdentify(k, Math.random, avoid, keys)));
  return it.type === 'truefalse' ? <TrueFalseCard key={n} it={it} onNext={next} /> : <IdentifyCard key={n} it={it} onNext={next} />;
}
/** Chapter 6, "כל הזוויות": one angle given, the other seven asked. */
export function FindAllDeck() {
  const [it, next, n] = useDeck(['all'], (k, avoid) => genFindAll('par', Math.random, avoid, true));
  return <FindAllCard key={n} it={it} onNext={next} />;
}
