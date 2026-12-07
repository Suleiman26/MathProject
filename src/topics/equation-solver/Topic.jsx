'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/equation-solver.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapter 1, "from words to an algebraic expression" (fixes board #70), lives in ./WordsChapter.jsx + ./words.js.
// Chapter 4's practice solves with the shared equation tool (EqBox, design/eq-tools/eqbox-spec.md).
import EqBox from '../../components/eqbox/EqBox';
import WordsChapter from './WordsChapter';
// Chapter 2's explanation before the practice (fixes board #90) lives in ./EqLesson.jsx.
import EqLesson from './EqLesson';
// Chapters 2, 3 and 5 (fixes board #84, Sulaiman 2026-11-21) come from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/).
import NewChapter from '../new/Mount';
import likeTerms from '../new/chapters/algebra/like-terms.js';
import distributive from '../new/chapters/algebra/distributive.js';
import { wordsLinear } from '../new/chapters/equations/word-problems.js';
// ===== BEGIN ORIGINAL =====

const { useState, useMemo, useEffect, useRef } = React;

/* ── Math ─────────────────────────────────────────────────────────────────── */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){let t=b;b=a%b;a=t;}return a||1}
function simplify(num,den){if(num===0)return[0,1];if(den<0){num=-num;den=-den;}const g=gcd(Math.abs(num),den);return[num/g,den/g]}

/* ── Terms ────────────────────────────────────────────────────────────────── */
let _uid=0;const uid=()=>`t${++_uid}`;
function mkTerm(type,num,den=1){const[n,d]=simplify(num,den);return{id:uid(),type,num:n,den:d}}

function sideStr(terms,v='x'){
  if(!terms.length)return'0';
  return terms.map((t,i)=>{
    const abs=Math.abs(t.num);
    const sign=t.num<0?(i===0?'−':' − '):(i===0?'':' + ');
    const frac=t.den===1?`${abs}`:`${abs}/${t.den}`;
    return t.type==='const'?`${sign}${frac}`:`${sign}${abs===t.den?'':frac}${v}`;
  }).join('');
}
function eqStr(eq,v='x'){return`${sideStr(eq.left,v)} = ${sideStr(eq.right,v)}`}

/* After X_ROUNDS equations solved with x, the unknown gets other letters too (it is only a name).
   Letters that look like a digit or a sign (o, l, i, s, z, b, q, g, t) are left out. */
const X_ROUNDS=3;
const LETTERS=['y','a','m','n','k','p','x'];
const DONE_KEY='mp-equation-solver-solved';
function loadDone(){try{return Math.max(0,parseInt(localStorage.getItem(DONE_KEY),10)||0)}catch(e){return 0}}
function saveDone(n){try{localStorage.setItem(DONE_KEY,String(n))}catch(e){}}
function pickLetter(done,prev){
  if(done<X_ROUNDS)return'x';
  const pool=LETTERS.filter(l=>l!==prev);
  return pool[Math.floor(Math.random()*pool.length)];
}
function genEq(){
  for(let i=0;i<300;i++){
    const n=(Math.floor(Math.random()*9)+1)*(Math.random()<.5?1:-1);
    const a=Math.floor(Math.random()*4)+1;
    const c=Math.floor(Math.random()*a);
    const b=Math.floor(Math.random()*11)-5;
    const d=b+n*(a-c);
    if(Math.abs(d)>18)continue;
    const left=[mkTerm('x',a)];
    if(b!==0)left.push(mkTerm('const',b));
    const right=[];
    if(c!==0)right.push(mkTerm('x',c));
    if(d!==0)right.push(mkTerm('const',d));
    if(!right.length)right.push(mkTerm('const',0));
    if(left.length+right.length<3)continue;
    return{left,right};
  }
  return{left:[mkTerm('x',3),mkTerm('const',-2)],right:[mkTerm('x',1),mkTerm('const',4)]};
}

/* ── App ──────────────────────────────────────────────────────────────────── */
/* Fixes board #70: chapter 1 (the unknown, algebraic expressions, stories) comes before solving.
   A student who already solved equations here comes back to the solver; the last chapter is remembered. */
const CH_KEY='mp-equation-solver-ch';
const EQ_SEEN='mp-equation-solve-seen';
function loadCh(done){try{const c=parseInt(localStorage.getItem(CH_KEY),10);if(c>=1&&c<=5)return c}catch(e){}return done>0?2:1}
function App(){
  const[done,setDone]=useState(loadDone);
  const[ch,setChState]=useState(()=>loadCh(done));
  function setCh(c){setChState(c);try{localStorage.setItem(CH_KEY,String(c))}catch(e){}}
  /* Fixes board #90: chapter 2 opens with an explanation (what an equation is, the balance, inverse operations, a worked example) until the student goes to practice once */
  const[eqTab,setEqTabState]=useState(()=>{try{if(localStorage.getItem(EQ_SEEN))return'practice'}catch(e){}return'learn'});
  function setEqTab(t){setEqTabState(t);if(t==='practice'){try{localStorage.setItem(EQ_SEEN,'1')}catch(e){}}try{window.scrollTo({top:0,behavior:'instant'})}catch(e){}}
  const introSeen=useRef(done>=X_ROUNDS);
  /* The solving tool is the shared EqBox (Abed + Sulaiman 2026-12-07, design/eq-tools/eqbox-spec.md):
     this chapter's own op box, made shared, so later improvements show here too.
     run: a new EqBox (new equation or "התחל מחדש"); val: the solved value (banner + counter). */
  const[app,setApp]=useState(()=>{const eq=genEq();return{initial:eq,v:pickLetter(done,null),counted:false,intro:false,val:null,run:0}});

  const{initial:init,v}=app;
  const solved=app.val;
  const eqText=useMemo(()=>eqStr(init,v),[init,v]);

  useEffect(()=>{
    if(solved===null||app.counted)return;
    setApp(s=>({...s,counted:true}));
    setDone(n=>{saveDone(n+1);return n+1});
  },[solved,app.counted]);

  function newEq(){
    const eq=genEq();
    const intro=done>=X_ROUNDS&&!introSeen.current;
    if(intro)introSeen.current=true;
    setApp(s=>({initial:eq,v:pickLetter(done,s.v),counted:false,intro,val:null,run:s.run+1}));
  }
  function resetEq(){setApp(s=>({...s,val:null,run:s.run+1}))}

  // phones: while the on-screen keypad is open, keep the equation and its buttons (and the message) in sight above it
  function keepActionsVisible(){
    const go=()=>{
      const row=document.querySelector('.eqb-actions'),kp=document.querySelector('.kp:not(.kp-ghost)');
      if(!row||!kp)return;
      const over=row.getBoundingClientRect().bottom+12-kp.getBoundingClientRect().top;
      if(over>0)window.scrollBy({top:over,behavior:'smooth'});
    };
    requestAnimationFrame(go);setTimeout(go,350);
  }

  return(
    <div>
      <div className="hdr">
        <h1>משוואות ליניאריות</h1>
        <span className="hdr-sub">כיתה ז׳</span>
        <div className="ch-nav">
          <button className={`ch-btn ${ch===1?'active':''}`} onClick={()=>setCh(1)}>1. ביטוי אלגברי</button>
          <button className={`ch-btn ${ch===3?'active':''}`} onClick={()=>setCh(3)}>2. כינוס איברים דומים</button>
          <button className={`ch-btn ${ch===4?'active':''}`} onClick={()=>setCh(4)}>3. חוק הפילוג</button>
          <button className={`ch-btn ${ch===2?'active':''}`} onClick={()=>setCh(2)}>4. פתרון משוואות</button>
          <button className={`ch-btn ${ch===5?'active':''}`} onClick={()=>setCh(5)}>5. שאלות מילוליות</button>
        </div>
      </div>
      {ch===1&&<WordsChapter/>}
      {ch===3&&<NewChapter ch={likeTerms}/>}
      {ch===4&&<NewChapter ch={distributive}/>}
      {ch===5&&<NewChapter ch={wordsLinear}/>}
      {ch===2&&<div className="content wx">
        <div className="sub-tabs">
          <button className={`sub-tab ${eqTab==='learn'?'active':''}`} onClick={()=>setEqTab('learn')}>הסבר ודוגמה</button>
          <button className={`sub-tab ${eqTab==='practice'?'active':''}`} onClick={()=>setEqTab('practice')}>תרגול</button>
        </div>
        {eqTab==='learn'?<EqLesson onStart={()=>setEqTab('practice')}/>:<>

        {solved!==null&&(
          <div className="banner">
            🎉 כל הכבוד! פתרת את המשוואה
            <div className="s-val">{v} = {solved}</div>
          </div>
        )}

        {app.intro&&(
          <div className="info-box var-note">
            <b>שימו לב: מעכשיו הנעלם לא תמיד יהיה x</b>
            <p>האות היא רק סימון למספר שמחפשים. במשוואה הזו הנעלם הוא <span dir="ltr" className="var-letter">{v}</span> — פותרים בדיוק באותה דרך.</p>
          </div>
        )}

        <div className="card" onFocus={keepActionsVisible} onClick={keepActionsVisible}>
          {!app.intro&&v!=='x'&&<div className="var-line">הנעלם במשוואה הזו הוא <span dir="ltr" className="var-letter">{v}</span> — האות היא רק סימון, פותרים בדיוק כמו עם x</div>}
          <EqBox key={app.run} equation={eqText} bare showDone={false}
            hint={`בצעו את אותה פעולה על שני אגפי המשוואה — בחיבור/חיסור ניתן גם להוסיף כפולת ${v} (כפתור ${v})`}
            onSolved={r=>setApp(s=>({...s,val:r.value}))}/>
        </div>

        <div className="bottom">
          <button className="btn bp" onClick={newEq}>משוואה חדשה 🎲</button>
          <button className="btn" onClick={resetEq}>התחל מחדש ↺</button>
        </div>
        </>}
      </div>}
    </div>
  );
}


// ===== END ORIGINAL =====
export default App;
