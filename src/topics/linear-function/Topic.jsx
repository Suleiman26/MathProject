'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/linear-function.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapter 3 (fixes board #84, Sulaiman 2026-11-21) comes from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/).
import NewChapter from '../new/Mount';
import functionsIntro from '../new/chapters/data/functions-intro.js';
// ===== BEGIN ORIGINAL =====

const {useState,useRef,useCallback,useEffect,useMemo}=React;

// ── coordinate system constants ──────────────────────────────────────────────
const GRID_MIN=-8,GRID_MAX=8,GRID_STEPS=16;
const SVG_W=400,SVG_H=400,PAD=30;
const CELL=(SVG_W-2*PAD)/GRID_STEPS; // pixels per unit

function toSvg(x,y){
  return [PAD+(x-GRID_MIN)*CELL, PAD+(GRID_MAX-y)*CELL];
}
function fromSvg(sx,sy){
  return [(sx-PAD)/CELL+GRID_MIN, GRID_MAX-(sy-PAD)/CELL];
}
function snap(v){return Math.round(v);}

// ── SVG coordinate grid ──────────────────────────────────────────────────────
// (fixes board #113) clearer axes: arrows, ticks, bigger numbers beside the axes
// with a real minus sign; every grid sits in a ZoomBox (pinch / ctrl+wheel zoom).
function Grid({children,onClick,onMouseMove,highlight,hideNumbers,axisNames,hideGrid}){
  const lines=[];
  for(let v=GRID_MIN;v<=GRID_MAX;v++){
    if(hideGrid&&v!==0)continue;
    if(v===0)continue;
    const [x1,y1]=toSvg(v,GRID_MIN);
    const [x2,y2]=toSvg(v,GRID_MAX);
    lines.push(<line key={'v'+v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d5dde7" strokeWidth={.8}/>);
    const [hx1,hy1]=toSvg(GRID_MIN,v);
    const [hx2,hy2]=toSvg(GRID_MAX,v);
    lines.push(<line key={'h'+v} x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke="#d5dde7" strokeWidth={.8}/>);
  }
  const [ox,oy]=toSvg(0,0);
  const [xl]=toSvg(GRID_MIN,0),[xr]=toSvg(GRID_MAX,0);
  const [,yt]=toSvg(0,GRID_MAX),[,yb]=toSvg(0,GRID_MIN);
  const labels=[];
  const ltr={direction:'ltr',unicodeBidi:'bidi-override'};
  if(!hideNumbers)for(let v=GRID_MIN;v<=GRID_MAX;v++){
    if(v===0)continue;
    const [lx]=toSvg(v,0);
    labels.push(<line key={'tx'+v} x1={lx} y1={oy-3.5} x2={lx} y2={oy+3.5} stroke="#134e4a" strokeWidth={1.4}/>);
    labels.push(<text key={'lx'+v} x={lx} y={oy+17} textAnchor="middle"
      fontSize="11.5" fontWeight="600" fill="#475569" style={ltr}>{fmtN(v)}</text>);
    const [,ly]=toSvg(0,v);
    labels.push(<line key={'ty'+v} x1={ox-3.5} y1={ly} x2={ox+3.5} y2={ly} stroke="#134e4a" strokeWidth={1.4}/>);
    labels.push(<text key={'ly'+v} x={ox-7} y={ly+4} textAnchor="end"
      fontSize="11.5" fontWeight="600" fill="#475569" style={ltr}>{fmtN(v)}</text>);
  }
  const axLabels=axisNames===undefined?['x','y']:axisNames;
  return(
    <ZoomBox>
    <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{maxWidth:'100%',height:'auto'}} onClick={onClick} onMouseMove={onMouseMove}>
      <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#f0fdfa" rx={8}/>
      {lines}
      {/* the two axes, each with an arrow at its positive end */}
      <line x1={xl} y1={oy} x2={xr+6} y2={oy} stroke="#134e4a" strokeWidth={2}/>
      <line x1={ox} y1={yb} x2={ox} y2={yt-6} stroke="#134e4a" strokeWidth={2}/>
      <path d={`M${xr+14},${oy} L${xr+3},${oy-5.5} L${xr+3},${oy+5.5} Z`} fill="#134e4a"/>
      <path d={`M${ox},${yt-14} L${ox-5.5},${yt-3} L${ox+5.5},${yt-3} Z`} fill="#134e4a"/>
      {labels}
      {/* axis labels */}
      {axLabels&&axLabels[0]&&<text x={xr+6} y={oy-11} textAnchor="middle" fontSize="15" fontStyle="italic" fill="#134e4a" fontWeight="bold" fontFamily="'Times New Roman', Georgia, serif">{axLabels[0]}</text>}
      {axLabels&&axLabels[1]&&<text x={ox+14} y={yt-2} textAnchor="middle" fontSize="15" fontStyle="italic" fill="#134e4a" fontWeight="bold" fontFamily="'Times New Roman', Georgia, serif">{axLabels[1]}</text>}
      {highlight&&<circle cx={highlight[0]} cy={highlight[1]} r={7} fill="#99f6e4" stroke="#0d9488" strokeWidth={2} opacity={.7}/>}
      {children}
    </svg>
    </ZoomBox>
  );
}

// point labels like "(3,-2)" are shown as "(3, −2)", always left-to-right (fixes board #113)
function fmtLbl(s){return String(s).replace(/-(?=\d)/g,'−').replace(/,(?=\S)/g,', ');}
function DotPoint({x,y,color='#0d9488',r=6,label,labelPos='top',badge,side}){
  const [sx,sy]=toSvg(x,y);
  const ly=labelPos==='top'?sy-12:sy+20;
  const right=side?side==="right":(x>=0&&x<4)||x<=-5;   // keep the label inside the drawing and off the y-axis numbers
  return(
    <>
      <circle cx={sx} cy={sy} r={r} fill={color} stroke="#fff" strokeWidth={2}/>
      {badge!=null&&<text x={sx} y={sy+4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#fff" stroke="none" style={{direction:'ltr'}}>{badge}</text>}
      {label&&<text x={right?sx+8:sx-8} y={ly} textAnchor={right?'start':'end'} fontSize="13.5" fill={color} fontWeight="bold"
        stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" paintOrder="stroke" style={{direction:'ltr',unicodeBidi:'bidi-override'}}>{fmtLbl(label)}</text>}
    </>
  );
}

// ── Pinch / drag zoom for every graph (fixes board #109, #113) ───────────────
// Two fingers zoom and pan (1×–3×); one finger pans when zoomed and scrolls the
// page (with a glide) when not; ctrl+wheel / trackpad pinch zooms on a computer.
// A short still tap stays a normal click on the drawing; a click that ends a pinch
// or a drag is swallowed, so it can never count as an answer. One button returns
// to the normal, centred view.
const ZOOM_MIN=1,ZOOM_MAX=3;
function ZoomBox({children,resetLabel='חזרה לגודל רגיל'}){
  const boxRef=useRef(null),inRef=useRef(null);
  const v=useRef({s:1,tx:0,ty:0});
  const ptrs=useRef(new Map());
  const g=useRef(null);
  const swallow=useRef(false);
  const glide=useRef(0);
  const [zoomed,setZoomed]=useState(false);
  function apply(nv,anim){
    const box=boxRef.current;if(!box)return;
    const W=box.clientWidth,H=box.clientHeight;
    const s=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,nv.s));
    const tx=Math.min(0,Math.max(W-s*W,nv.tx)),ty=Math.min(0,Math.max(H-s*H,nv.ty));
    v.current={s,tx,ty};
    const el=inRef.current;
    el.style.transition=anim?'transform .28s cubic-bezier(.2,.8,.2,1)':'none';
    el.style.transform=s===1?'':`translate(${tx}px,${ty}px) scale(${s})`;
    setZoomed(z=>(s>1.01)===z?z:!z);
  }
  function local(e){const r=boxRef.current.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,cx:e.clientX,cy:e.clientY,t:performance.now()};}
  function grab(id){try{boxRef.current.setPointerCapture(id);}catch(_){}}
  function restart(){
    const G=g.current,ps=[...ptrs.current.values()],c=v.current;
    if(ps.length>=2){
      const [a,b]=ps;
      Object.assign(G,{kind:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,m0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},s:c.s,tx:c.tx,ty:c.ty});
    }else if(ps.length===1){
      Object.assign(G,{kind:'one',p0:ps[0],last:ps[0],vy:0,s:c.s,tx:c.tx,ty:c.ty});
    }
  }
  function down(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    cancelAnimationFrame(glide.current);
    const p=local(e);
    if(ptrs.current.size===0){g.current={tap:true,t0:p.t};swallow.current=false;}
    ptrs.current.set(e.pointerId,p);
    if(ptrs.current.size>1){g.current.tap=false;ptrs.current.forEach((_,id)=>grab(id));}   // a second finger: never an answer
    restart();
  }
  function move(e){
    if(!ptrs.current.has(e.pointerId))return;
    const p=local(e);
    ptrs.current.set(e.pointerId,p);
    const G=g.current;if(!G)return;
    if(G.kind==='pinch'){
      const [a,b]=[...ptrs.current.values()];
      const d=Math.hypot(a.x-b.x,a.y-b.y);
      const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      const s=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,G.s*d/G.d0));
      const cx=(G.m0.x-G.tx)/G.s,cy=(G.m0.y-G.ty)/G.s;
      apply({s,tx:m.x-s*cx,ty:m.y-s*cy});
      return;
    }
    if(G.tap&&Math.hypot(p.cx-G.p0.cx,p.cy-G.p0.cy)<=8)return;   // still a possible tap
    if(G.tap){G.tap=false;grab(e.pointerId);}
    if(v.current.s>1.01)apply({s:v.current.s,tx:G.tx+(p.x-G.p0.x),ty:G.ty+(p.y-G.p0.y)});
    else if(e.pointerType!=='mouse'){                            // not zoomed: a finger scrolls the page
      const dy=p.cy-G.last.cy,dt=Math.max(1,p.t-G.last.t);
      window.scrollBy(0,-dy);
      G.vy=0.8*(dy/dt)+0.2*G.vy;
    }
    G.last=p;
  }
  function up(e){
    if(!ptrs.current.has(e.pointerId))return;
    const G=g.current;
    ptrs.current.delete(e.pointerId);
    if(G&&(e.type==='pointercancel'||(e.pointerType!=='mouse'&&performance.now()-G.t0>700)))G.tap=false;
    if(ptrs.current.size>0){restart();return;}   // one finger of a pinch lifted: carry on as a pan
    g.current=null;
    if(G&&!G.tap)swallow.current=true;
    if(G&&G.kind==='one'&&v.current.s<=1.01&&e.pointerType!=='mouse'&&Math.abs(G.vy)>0.25&&performance.now()-G.last.t<80){
      let vel=G.vy;
      const step=()=>{window.scrollBy(0,-vel*16);vel*=0.94;if(Math.abs(vel)>0.03)glide.current=requestAnimationFrame(step);};
      glide.current=requestAnimationFrame(step);
    }
  }
  function onClickCapture(e){if(swallow.current){swallow.current=false;e.stopPropagation();e.preventDefault();}}
  function reset(){apply({s:1,tx:0,ty:0},true);}
  useEffect(()=>{
    const box=boxRef.current;if(!box)return;
    function wheel(e){
      if(!(e.ctrlKey||e.metaKey))return; // a plain wheel keeps scrolling the page
      e.preventDefault();
      const r=box.getBoundingClientRect();
      const m={x:e.clientX-r.left,y:e.clientY-r.top};
      const c=v.current;
      const s=Math.max(ZOOM_MIN,Math.min(ZOOM_MAX,c.s*Math.exp(-e.deltaY*0.01)));
      const cx=(m.x-c.tx)/c.s,cy=(m.y-c.ty)/c.s;
      apply({s,tx:m.x-s*cx,ty:m.y-s*cy});
    }
    // iPhone Safari: two fingers on the graph zoom the graph, never the page
    const many=e=>{if(e.touches&&e.touches.length>1)e.preventDefault();};
    const stop=e=>e.preventDefault();
    box.addEventListener('wheel',wheel,{passive:false});
    box.addEventListener('touchstart',many,{passive:false});
    box.addEventListener('touchmove',many,{passive:false});
    box.addEventListener('gesturestart',stop);
    box.addEventListener('gesturechange',stop);
    return()=>{
      box.removeEventListener('wheel',wheel);
      box.removeEventListener('touchstart',many);
      box.removeEventListener('touchmove',many);
      box.removeEventListener('gesturestart',stop);
      box.removeEventListener('gesturechange',stop);
      cancelAnimationFrame(glide.current);
    };
  },[]);
  return(
    <div className="lf-zoom-wrap">
      <div ref={boxRef} className="lf-zoom" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={onClickCapture}>
        <div ref={inRef} className="lf-zoom-in">{children}</div>
      </div>
      {zoomed?<button type="button" className="lf-zoom-reset" onClick={reset} aria-label={resetLabel}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <span>{resetLabel}</span>
      </button>
      :<span className="lf-zoom-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
      </span>}
    </div>
  );
}

// ── Math shown inside Hebrew text, always left-to-right (fixes board #113) ───
function Pt({x,y,name,cls}){
  return<span className={`lf-pt${cls?' '+cls:''}`} dir="ltr">{name||''}({fmtN(x)},{' '}{fmtN(y)})</span>;
}
function M({children}){return<span className="lf-m" dir="ltr">{children}</span>;}
function Frac({n,d}){
  return<span className="lf-frac"><span className="lf-fn">{n}</span><span className="lf-fd">{d}</span></span>;
}
// a number inside a subtraction: negative numbers get brackets, "5 − (−2)"
function inSub(v){return v<0?`(${fmtN(v)})`:fmtN(v);}
// the task, read in order: picture → נתון → מצאו → labelled answer boxes
// board #116: the second label fits the task ("סמנו", "זהו", "משימה"); "מצאו" only where something is found
function Task({given,find,note,lbl='מצאו'}){
  return(
    <div className="lf-task">
      {given!=null&&<div className="lf-task-row"><span className="lf-task-lbl">נתון</span><div className="lf-task-vals">{given}</div></div>}
      {find!=null&&<div className="lf-task-row is-find"><span className="lf-task-lbl">{lbl}</span><div className="lf-task-vals">{find}</div></div>}
      {note!=null&&<div className="lf-task-note">{note}</div>}
    </div>
  );
}
function Score({n}){return<span className="lf-score">ניקוד: {n}</span>;}

function LineSeg({x1,y1,x2,y2,color='#ef4444',width=2.5}){
  // extend to grid edges
  if(x1===x2){
    const [sx]=toSvg(x1,GRID_MIN);
    return<line x1={sx} y1={toSvg(x1,GRID_MIN)[1]} x2={sx} y2={toSvg(x1,GRID_MAX)[1]} stroke={color} strokeWidth={width}/>;
  }
  const slope=(y2-y1)/(x2-x1);
  const b=y1-slope*x1;
  let pts=[];
  // intersect with x=GRID_MIN,GRID_MAX,y=GRID_MIN,GRID_MAX
  pts.push([GRID_MIN, slope*GRID_MIN+b]);
  pts.push([GRID_MAX, slope*GRID_MAX+b]);
  pts.push([(GRID_MIN-b)/slope, GRID_MIN]);
  pts.push([(GRID_MAX-b)/slope, GRID_MAX]);
  pts=pts.filter(([px,py])=>px>=GRID_MIN-0.01&&px<=GRID_MAX+0.01&&py>=GRID_MIN-0.01&&py<=GRID_MAX+0.01);
  if(pts.length<2)return null;
  const [sx1,sy1]=toSvg(pts[0][0],pts[0][1]);
  const [sx2,sy2]=toSvg(pts[1][0],pts[1][1]);
  return<line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke={color} strokeWidth={width} strokeLinecap="round"/>;
}

// ── random helpers ────────────────────────────────────────────────────────────
function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function rndNonZero(a,b){let v;do{v=rnd(a,b);}while(v===0);return v;}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}

// ── input parsing helpers (accept a plain number OR a "a-b"/"a/b" expression) ─
function parseDeltaInput(str){
  const s=String(str).trim().replace(/−/g,'-');
  if(/^-?\d+$/.test(s))return parseInt(s,10);
  const m=s.match(/^(-?\d+)\s*-\s*(-?\d+)$/);
  if(m)return parseInt(m[1],10)-parseInt(m[2],10);
  return NaN;
}
function parseSlopeInput(str){
  const s=String(str).trim().replace(/−/g,'-').replace(',','.');
  if(/^-?\d+(\.\d+)?$/.test(s))return parseFloat(s);
  const m=s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if(m)return parseInt(m[1],10)/parseInt(m[2],10);
  return NaN;
}

// ── Rearrange-equation mechanic (ported from equation-solver.html's operation-
//    box method, generalized to 3 term types: y, x, const — apply the same
//    op to both sides to isolate y) ─────────────────────────────────────────
let _rqUid=0;const rqUid=()=>`rq${++_rqUid}`;
function rqGcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){let t=b;b=a%b;a=t;}return a||1;}
function rqSimpFrac(num,den){if(num===0)return[0,1];if(den<0){num=-num;den=-den;}const g=rqGcd(Math.abs(num),den);return[num/g,den/g];}
function rqAddFracs(n1,d1,n2,d2){return rqSimpFrac(n1*d2+n2*d1,d1*d2);}
function rqMkTerm(type,num,den=1){const[n,d]=rqSimpFrac(num,den);return{id:rqUid(),type,num:n,den:d};}
function rqSideStr(terms){
  if(!terms.length)return'0';
  return terms.map((t,i)=>{
    const abs=Math.abs(t.num);
    const sign=t.num<0?(i===0?'−':' − '):(i===0?'':' + ');
    const frac=t.den===1?`${abs}`:`${abs}/${t.den}`;
    return t.type==='const'?`${sign}${frac}`:`${sign}${abs===t.den?'':frac}${t.type}`;
  }).join('');
}
function rqEqStr(eq){return`${rqSideStr(eq.left)} = ${rqSideStr(eq.right)}`;}
function rqDoOperate(eq,opType,k,addType){
  /* Fixes board #75: the inverse operation cancels its term right away on the side where it
     meets its opposite (y − 2x + 2x → y); only the other side is left for the student to simplify. */
  function addTerm(terms,num){
    const i=terms.findIndex(t=>t.type===addType&&t.den===1&&t.num===-num);
    if(i<0)return[...terms,rqMkTerm(addType,num)];
    const rest=terms.filter((_,j)=>j!==i);
    return rest.length?rest:[rqMkTerm('const',0)];
  }
  function applySide(terms){
    if(opType==='+')return addTerm(terms,k);
    if(opType==='−')return addTerm(terms,-k);
    if(opType==='×')return terms.map(t=>rqMkTerm(t.type,t.num*k,t.den));
    if(opType==='÷')return terms.map(t=>{const[n,d]=rqSimpFrac(t.num,t.den*Math.abs(k));return rqMkTerm(t.type,k<0?-n:n,d);});
    return terms;
  }
  return{left:applySide(eq.left),right:applySide(eq.right)};
}
function rqOpDesc(opType,k,addType){
  const q=addType==='x'?`${k}x`:`${k}`;
  const labels={'+':`הוספת ${q}`,'−':`חיסור ${q}`,'×':`כפל ב-${k}`,'÷':`חילוק ב-${k}`};
  return `${labels[opType]} משני האגפים`;
}
function rqDoSimplify(terms){
  let yn=0,yd=1,xn=0,xd=1,cn=0,cd=1;
  for(const t of terms){
    if(t.type==='y')[yn,yd]=rqAddFracs(yn,yd,t.num,t.den);
    else if(t.type==='x')[xn,xd]=rqAddFracs(xn,xd,t.num,t.den);
    else[cn,cd]=rqAddFracs(cn,cd,t.num,t.den);
  }
  const r=[];
  if(yn!==0)r.push(rqMkTerm('y',yn,yd));
  if(xn!==0)r.push(rqMkTerm('x',xn,xd));
  if(cn!==0)r.push(rqMkTerm('const',cn,cd));
  return r.length?r:[rqMkTerm('const',0)];
}
function rqCanSimp(terms){
  return terms.filter(t=>t.type==='y').length>1||terms.filter(t=>t.type==='x').length>1||terms.filter(t=>t.type==='const').length>1;
}
function rqCheckSolved(eq){
  function tryMB(lone,other){
    if(lone.length!==1)return null;
    const t=lone[0];
    if(t.type!=='y'||t.num!==1||t.den!==1)return null;
    if(other.some(o=>o.type==='y'))return null;
    const xs=other.filter(o=>o.type==='x'), cs=other.filter(o=>o.type==='const');
    if(xs.length>1||cs.length>1)return null;
    const m=xs.length?xs[0].num/xs[0].den:0;
    const b=cs.length?cs[0].num/cs[0].den:0;
    return{m,b};
  }
  return tryMB(eq.left,eq.right)||tryMB(eq.right,eq.left);
}
function RqTermPill({term,index}){
  const{type,num,den}=term;
  const isNeg=num<0;const abs=Math.abs(num);
  const body=()=>{
    if(type==='const'){
      if(den===1)return<span className="tv">{abs}</span>;
      return<span className="tf"><span className="fn">{abs}</span><span className="fd">{den}</span></span>;
    }
    const showC=!(abs===den);
    const coef=showC?(den===1?<span className="tv">{abs}</span>:<span className="tf"><span className="fn">{abs}</span><span className="fd">{den}</span></span>):null;
    return<>{coef}<span className="tv-x">{type}</span></>;
  };
  return(
    <span className="tp">
      {index>0&&<span className="ts">{isNeg?'−':'+'}</span>}
      {index===0&&isNeg&&<span className="ts">−</span>}
      {body()}
    </span>
  );
}
const RQ_OPS=['+','−','×','÷'];
function RqOpBox({opType,opVal,opIsX,onOpType,onOpVal,onToggleX}){
  const allowX=opType==='+'||opType==='−';
  return(
    <div className="op-box">
      <div className="op-btns">
        {RQ_OPS.map(op=><button key={op} className={`op-btn ${opType===op?'active':''}`} onClick={()=>onOpType(op)}>{op}</button>)}
      </div>
      <input className="op-input" value={opVal} onChange={e=>onOpVal(e.target.value)} placeholder="מס׳" inputMode="numeric"/>
      {allowX&&<button className={`op-x-btn ${opIsX?'active':''}`} onClick={onToggleX} title="הוספה/חיסור של כפולת x">x</button>}
    </div>
  );
}

// ── Quadrant helpers ──────────────────────────────────────────────────────────
const QUAD_INFO=[
  {id:1,roman:'I',sx:'+',sy:'+',desc:'שיעור ה-x חיובי, שיעור ה-y חיובי'},
  {id:2,roman:'II',sx:'−',sy:'+',desc:'שיעור ה-x שלילי, שיעור ה-y חיובי'},
  {id:3,roman:'III',sx:'−',sy:'−',desc:'שיעור ה-x שלילי, שיעור ה-y שלילי'},
  {id:4,roman:'IV',sx:'+',sy:'−',desc:'שיעור ה-x חיובי, שיעור ה-y שלילי'},
];
// x and y keep one colour each across this chapter (fixes board #107)
const AX_X='#2563eb',AX_Y='#c2410c';
// a sign/number pair shown left-to-right, with x and y written above each part
function XYPair({vx,vy,big}){
  return(
    <span className={`lf-pair${big?' lf-big':''}`} dir="ltr">
      <span className="lf-par">(</span>
      <span className="lf-c"><i style={{color:AX_X}}>x</i><b style={{color:AX_X}}>{vx}</b></span>
      <span className="lf-par">,</span>
      <span className="lf-c"><i style={{color:AX_Y}}>y</i><b style={{color:AX_Y}}>{vy}</b></span>
      <span className="lf-par">)</span>
    </span>
  );
}
function fmtN(v){return v<0?'−'+(-v):String(v);}
function quadRect(qid){
  const [ox,oy]=toSvg(0,0);
  const left=PAD, right=SVG_W-PAD, top=PAD, bottom=SVG_H-PAD;
  if(qid===1)return{x:ox,y:top,w:right-ox,h:oy-top};
  if(qid===2)return{x:left,y:top,w:ox-left,h:oy-top};
  if(qid===3)return{x:left,y:oy,w:ox-left,h:bottom-oy};
  return{x:ox,y:oy,w:right-ox,h:bottom-oy};
}
function QuadrantsOverlay({active,onClick}){
  return QUAD_INFO.map(q=>{
    const r=quadRect(q.id);
    const isActive=active===q.id;
    const cx=r.x+r.w/2, cy=r.y+r.h/2;
    return(
      <g key={q.id} onClick={()=>onClick&&onClick(q.id)} style={{cursor:onClick?'pointer':'default'}}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h}
          fill={isActive?'#0d9488':'transparent'} fillOpacity={isActive?0.13:0}
          stroke={isActive?'#0d9488':'none'} strokeWidth={2}/>
        <text x={cx} y={cy} textAnchor="middle" fontSize="22" fontWeight="700"
          fill={isActive?'#0d9488':'#cbd5e1'}>{q.roman}</text>
        {isActive&&<g fontWeight="700" textAnchor="middle" pointerEvents="none" style={{direction:'ltr',unicodeBidi:'isolate'}}>
          <text x={cx-12} y={cy+22} fontSize="12" fontStyle="italic" fill={AX_X}>x</text>
          <text x={cx+12} y={cy+22} fontSize="12" fontStyle="italic" fill={AX_Y}>y</text>
          <text x={cx-24} y={cy+42} fontSize="20" fill="#134e4a">(</text>
          <text x={cx-12} y={cy+42} fontSize="20" fill={AX_X}>{q.sx}</text>
          <text x={cx} y={cy+42} fontSize="20" fill="#134e4a">,</text>
          <text x={cx+12} y={cy+42} fontSize="20" fill={AX_Y}>{q.sy}</text>
          <text x={cx+24} y={cy+42} fontSize="20" fill="#134e4a">)</text>
        </g>}
      </g>
    );
  });
}
function PointGuides({x,y,color='#0d9488'}){
  const [sx,sy]=toSvg(x,y);
  const [gx1,gy1]=toSvg(x,0);
  const [gx2,gy2]=toSvg(0,y);
  return(
    <>
      <line x1={sx} y1={sy} x2={gx1} y2={gy1} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <line x1={sx} y1={sy} x2={gx2} y2={gy2} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <circle cx={gx1} cy={gy1} r={3} fill={color}/>
      <circle cx={gx2} cy={gy2} r={3} fill={color}/>
    </>
  );
}

function RiseRunGuides({x1,y1,x2,y2,color='#0d9488'}){
  const [sx1,sy1]=toSvg(x1,y1);
  const [sx2,sy2]=toSvg(x2,y2);
  const [scx,scy]=toSvg(x2,y1); // corner point (x2,y1)
  const dxLabelY=scy+(y2>=y1?16:-8);
  const dyAnchor=x2>=x1?'start':'end';
  const dyLabelX=scx+(x2>=x1?8:-8);
  return(
    <>
      <line x1={sx1} y1={sy1} x2={scx} y2={scy} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <line x1={scx} y1={scy} x2={sx2} y2={sy2} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <text x={(sx1+scx)/2} y={dxLabelY} textAnchor="middle" fontSize="11" fontWeight="bold" fill={color} style={{direction:'ltr'}}>Δx = {x2-x1}</text>
      <text x={dyLabelX} y={(scy+sy2)/2} textAnchor={dyAnchor} dominantBaseline="middle" fontSize="11" fontWeight="bold" fill={color} style={{direction:'ltr'}}>Δy = {y2-y1}</text>
    </>
  );
}

// ── Sub-chapter 0: What is a coordinate system (pure explanation) ────────────
// x axis and y axis drawn in their own colours, with their letters (fixes board #107)
function ColoredAxes(){
  const [ox,oy]=toSvg(0,0);
  const [xl]=toSvg(GRID_MIN,0),[xr]=toSvg(GRID_MAX,0);
  const [,yt]=toSvg(0,GRID_MAX),[,yb]=toSvg(0,GRID_MIN);
  return(
    <g pointerEvents="none">
      <line x1={xl} y1={oy} x2={xr+6} y2={oy} stroke={AX_X} strokeWidth={2.5}/><path d={`M${xr+14},${oy} L${xr+3},${oy-5.5} L${xr+3},${oy+5.5} Z`} fill={AX_X}/>
      <line x1={ox} y1={yb} x2={ox} y2={yt-6} stroke={AX_Y} strokeWidth={2.5}/><path d={`M${ox},${yt-14} L${ox-5.5},${yt-3} L${ox+5.5},${yt-3} Z`} fill={AX_Y}/>
      <text x={xr+6} y={oy-11} fontSize="15" fontFamily="'Times New Roman', Georgia, serif" fontStyle="italic" fontWeight="700" fill={AX_X} textAnchor="middle">x</text>
      <text x={ox+14} y={yt-2} fontSize="15" fontFamily="'Times New Roman', Georgia, serif" fontStyle="italic" fontWeight="700" fill={AX_Y} textAnchor="middle">y</text>
    </g>
  );
}
function quadOf(x,y){
  if(x===0&&y===0)return'הנקודה היא ראשית הצירים';
  if(y===0)return'הנקודה על ציר x';
  if(x===0)return'הנקודה על ציר y';
  return'הנקודה ברביע '+(x>0?(y>0?'I':'IV'):(y>0?'II':'III'));
}
// the ordered pair, live: drag the point (mouse/touch), tap the grid, or use the arrow keys
function DragPointPlay(){
  const [pt,setPt]=useState({x:4,y:3});
  const [drag,setDrag]=useState(false);
  const [focus,setFocus]=useState(false);
  const handleRef=useRef(null);
  const clamp=v=>Math.max(GRID_MIN,Math.min(GRID_MAX,v));
  function unitsAt(e){
    const svg=e.currentTarget.ownerSVGElement;
    if(!svg)return null;
    const r=svg.getBoundingClientRect();   // includes the zoom of the ZoomBox around it
    const [ux,uy]=fromSvg((e.clientX-r.left)*SVG_W/r.width,(e.clientY-r.top)*SVG_H/r.height);
    return{x:clamp(snap(ux)),y:clamp(snap(uy))};
  }
  function moveTo(n){if(n)setPt(o=>(o.x===n.x&&o.y===n.y)?o:n);}
  // iOS: stop the page from scrolling only when the finger starts on the point
  useEffect(()=>{
    const el=handleRef.current;if(!el)return;
    const stop=e=>e.preventDefault();
    el.addEventListener('touchstart',stop,{passive:false});
    return()=>el.removeEventListener('touchstart',stop);
  },[]);
  function startDrag(e){
    e.stopPropagation();
    if(e.currentTarget.setPointerCapture)e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);moveTo(unitsAt(e));
  }
  function onMove(e){if(drag)moveTo(unitsAt(e));}
  function endDrag(){setDrag(false);}
  // the grid itself: a mouse drags from anywhere; a finger taps (a tap is a click;
  // the ZoomBox around the grid swallows the click that ends a pinch or a scroll)
  function gridDown(e){if(e.pointerType==='mouse')startDrag(e);}
  function gridClick(e){if(!drag)moveTo(unitsAt(e));}
  function onKey(e){
    const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(!d)return;setFocus(true);
    e.preventDefault();
    setPt(o=>({x:clamp(o.x+d[0]),y:clamp(o.y+d[1])}));
  }
  const [sx,sy]=toSvg(pt.x,pt.y);
  const [ox,oy]=toSvg(0,0);
  const size=SVG_W-2*PAD;
  const label=`(${fmtN(pt.x)}, ${fmtN(pt.y)})`;
  const lblX=pt.x<=3?sx+42:sx-42;          // keep the point's label inside the drawing
  const lblY=pt.y>=7?sy+28:sy-16;
  const ltr={direction:'ltr',unicodeBidi:'bidi-override'};
  return(
    <>
      <div className="svg-wrap lf-drag" style={{marginTop:10}}>
        <Grid axisNames={[null,null]}>
          <ColoredAxes/>
          <rect x={PAD} y={PAD} width={size} height={size} fill="transparent" style={{cursor:drag?'grabbing':'pointer'}}
            onPointerDown={gridDown} onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag} onClick={gridClick}/>
          <g pointerEvents="none">
            {pt.x!==0&&<line x1={sx} y1={sy} x2={sx} y2={oy} stroke={AX_X} strokeWidth={2} strokeDasharray="5,4"/>}
            {pt.y!==0&&<line x1={sx} y1={sy} x2={ox} y2={sy} stroke={AX_Y} strokeWidth={2} strokeDasharray="5,4"/>}
            {pt.x!==0&&<>
              <rect x={sx-14} y={oy+(pt.y<0?-26:6)} width={28} height={19} rx={6} fill={AX_X}/>
              <text x={sx} y={oy+(pt.y<0?-12:20)} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" stroke="none" style={ltr}>{fmtN(pt.x)}</text>
            </>}
            {pt.y!==0&&<>
              <rect x={ox+(pt.x<0?6:-34)} y={sy-9.5} width={28} height={19} rx={6} fill={AX_Y}/>
              <text x={ox+(pt.x<0?20:-20)} y={sy+4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" stroke="none" style={ltr}>{fmtN(pt.y)}</text>
            </>}
            <text x={lblX} y={lblY} textAnchor="middle" fontSize="15" fontWeight="700" fill="#134e4a"
              stroke="#fff" strokeWidth={4} paintOrder="stroke" style={ltr}>{label}</text>
          </g>
          <g ref={handleRef} tabIndex={0} role="application" aria-label={`נקודה שאפשר להזיז: ${label}. מזיזים בחיצים.`}
            onPointerDown={startDrag} onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag}
            onKeyDown={onKey} onFocus={e=>{let v=true;try{v=e.currentTarget.matches(':focus-visible');}catch(_){}setFocus(v);}} onBlur={()=>setFocus(false)}
            className="lf-handle" style={{cursor:drag?'grabbing':'grab',touchAction:'none',outline:'none'}}>
            <circle cx={sx} cy={sy} r={26} fill="#0d9488" fillOpacity={drag?0.16:0.001}/>
            {!drag&&<circle className="lf-ring" cx={sx} cy={sy} r={14} fill="none" stroke="#0d9488" strokeWidth={2}/>}
            {focus&&<circle cx={sx} cy={sy} r={18} fill="none" stroke="#134e4a" strokeWidth={2} strokeDasharray="3,3"/>}
            <circle cx={sx} cy={sy} r={drag?11:9} fill="#0d9488" stroke="#fff" strokeWidth={3}/>
          </g>
        </Grid>
      </div>
      <div className="lf-readout" aria-live="polite">
        <div className="lf-eq" dir="ltr">
          <span className="lf-par">(</span><i style={{color:AX_X}}>x</i><span className="lf-par">,</span><i style={{color:AX_Y}}>y</i><span className="lf-par">)</span>
          <span className="lf-op">=</span>
          <span className="lf-par">(</span><b style={{color:AX_X}}>{fmtN(pt.x)}</b><span className="lf-par">,</span><b style={{color:AX_Y}}>{fmtN(pt.y)}</b><span className="lf-par">)</span>
        </div>
        <div className="lf-where">{quadOf(pt.x,pt.y)}</div>
      </div>
    </>
  );
}

function Chapter0(){
  const [activeQuad,setActiveQuad]=useState(null);
  const quadInfo=QUAD_INFO.find(q=>q.id===activeQuad);
  const [ox,oy]=toSvg(0,0);

  return(
    <div className="card">
      <div className="task-title">מערכת הצירים — מושגי יסוד</div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">1. מה זו מערכת צירים?</div>
        <div className="def-box">
          מערכת צירים נבנית משני ישרי מספרים המאונכים זה לזה (נפגשים בזווית ישרה),
          הנחתכים בנקודה אחת משותפת הנקראת <strong>ראשית הצירים</strong>.
          נקודת המפגש מסומנת באפס על שני הישרים.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid axisNames={[null,null]} hideNumbers hideGrid/>
        </div>
      </div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">2. הצירים המקובלים — x ו-y</div>
        <div className="def-box">
          במתמטיקה נהוג לתת לשני הצירים הכלליים שמות קבועים:
          הציר האופקי נקרא <strong dir="ltr" style={{color:AX_X}}>ציר x</strong>, והציר האנכי נקרא <strong dir="ltr" style={{color:AX_Y}}>ציר y</strong>.
          שני הצירים נפגשים ב<strong>ראשית הצירים</strong>.
          מכאן ואילך נשתמש תמיד בשמות אלה.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid axisNames={[null,null]}>
            <ColoredAxes/>
            <circle cx={ox} cy={oy} r={6} fill="#134e4a" stroke="#fff" strokeWidth={2}/>
            <text x={ox-52} y={oy+36} textAnchor="middle" fontSize="13" fontWeight="700" fill="#134e4a"
              stroke="#f0fdfa" strokeWidth={4} paintOrder="stroke">ראשית הצירים</text>
          </Grid>
        </div>
      </div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">3. הרביעים ומספורם</div>
        <div className="def-box">
          שני הצירים מחלקים את המישור לארבעה אזורים, הנקראים <strong>רביעים</strong>.
          ממספרים אותם בספרות רומיות I–IV, תוך התקדמות נגד כיוון השעון החל מהרביע הימני-העליון.
          לחצו על רביע כדי לראות את סימני הערכים בו.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid axisNames={[null,null]} hideNumbers>
            <ColoredAxes/>
            <QuadrantsOverlay active={activeQuad} onClick={setActiveQuad}/>
          </Grid>
        </div>
        <div className="def-box lf-quad-info" style={{marginTop:8}}>
          {quadInfo?<>
            <div><strong>רביע <span dir="ltr">{quadInfo.roman}</span></strong> — סימני הערכים: <XYPair vx={quadInfo.sx} vy={quadInfo.sy}/></div>
            <div>{quadInfo.desc}</div>
          </>:'לחצו על רביע באיור'}
        </div>
      </div>

      <div>
        <div className="sec-title">4. נקודה — זוג סדור</div>
        <div className="def-box">
          כל נקודה במערכת הצירים מתוארת על ידי <strong>זוג סדור</strong> של שני ערכים <span className="lf-m" dir="ltr">(<i style={{color:AX_X}}>x</i>, <i style={{color:AX_Y}}>y</i>)</span>:
          הערך הראשון הוא <strong style={{color:AX_X}}>שיעור ה-x</strong> — המיקום לאורך ציר x,
          והערך השני הוא <strong style={{color:AX_Y}}>שיעור ה-y</strong> — המיקום לאורך ציר y.
          הסדר חשוב — <span className="lf-m" dir="ltr">(a, b)</span> הוא בדרך כלל שונה מ-<span className="lf-m" dir="ltr">(b, a)</span>.
        </div>
        <div className="lf-try">גררו את הנקודה (או לחצו על מקום בשריג) וראו את הזוג הסדור שלה משתנה.</div>
        <DragPointPlay/>
      </div>
    </div>
  );
}

// ── Sub-chapter 1: Read point from graph ─────────────────────────────────────
const PT_LABELS=['A','B','C'];
const PT_COLORS=['#0d9488','#8b5cf6','#f59e0b'];

function Chapter1(){
  function genPts(){
    const pts=[];
    while(pts.length<3){
      const x=rnd(-6,6),y=rnd(-6,6);
      if(!pts.some(p=>p.x===x&&p.y===y))pts.push({x,y});
    }
    return pts;
  }
  const [targets,setTargets]=useState(genPts);
  const [vals,setVals]=useState([{x:'',y:''},{x:'',y:''},{x:'',y:''}]);
  const [results,setResults]=useState(null);
  const [allOk,setAllOk]=useState(false);
  const [score,setScore]=useState(0);

  function setV(i,k,v){
    setVals(prev=>{const n=[...prev];n[i]={...n[i],[k]:v};return n;});
    setResults(null);
  }
  function check(){
    const res=targets.map((t,i)=>{
      const xi=parseInt(vals[i].x),yi=parseInt(vals[i].y);
      return xi===t.x&&yi===t.y;
    });
    setResults(res);
    if(res.every(Boolean)){setAllOk(true);setScore(s=>s+1);}
  }
  function next(){setTargets(genPts());setVals([{x:'',y:''},{x:'',y:''},{x:'',y:''}]);setResults(null);setAllOk(false);}

  return(
    <div className="card">
      <div className="task-title">שלב 1 — קריאת נקודות מהגרף <Score n={score}/></div>
      <div className="svg-wrap">
        <Grid>
          {targets.map((t,i)=>(
            <DotPoint key={i} x={t.x} y={t.y} color={allOk?'#22c55e':PT_COLORS[i]} r={8} label={PT_LABELS[i]}/>
          ))}
        </Grid>
      </div>
      <Task given={<span>הנקודות <M>{PT_LABELS.map((l,i)=><b key={l} style={{color:PT_COLORS[i]}}>{i?', ':''}{l}</b>)}</M> על הגרף</span>}
        lbl="זהו" find={<span>את ערך ה-x וערך ה-y של כל נקודה</span>}/>
      <div className="lf-answers">
        {targets.map((t,i)=>{
          const st=results?(results[i]?' is-ok':' is-bad'):'';
          return(
            <div key={i} className={`lf-ptrow${st}`} dir="ltr">
              <span className="lf-ptname" style={{color:PT_COLORS[i]}}>{PT_LABELS[i]}</span>
              <span className="lf-par">(</span>
              <label className="lf-cell"><input className="math-input" value={vals[i].x} onChange={e=>setV(i,'x',e.target.value)} disabled={allOk} aria-label={`x של ${PT_LABELS[i]}`}/><i style={{color:AX_X}}>x</i></label>
              <span className="lf-par">,</span>
              <label className="lf-cell"><input className="math-input" value={vals[i].y} onChange={e=>setV(i,'y',e.target.value)} disabled={allOk} aria-label={`y של ${PT_LABELS[i]}`}/><i style={{color:AX_Y}}>y</i></label>
              <span className="lf-par">)</span>
              {results&&<span className="lf-mark">{results[i]?'✓':'✗'}</span>}
            </div>
          );
        })}
      </div>
      {allOk&&<div className="feedback ok">מצוין! זיהית את כל הנקודות נכון</div>}
      {results&&!allOk&&<div className="feedback err">יש טעות — בדוק שוב</div>}
      <div className="actions">
        {!allOk&&<button className="btn btn-primary" onClick={check}
          disabled={vals.some(v=>v.x===''||v.y==='')}>בדוק</button>}
        {allOk&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
        {!allOk&&<button className="btn btn-outline" onClick={next}>דלג</button>}
      </div>
    </div>
  );
}

// ── Sub-chapter 2: Plot a point ───────────────────────────────────────────────
function Chapter2(){
  const [target,setTarget]=useState(()=>({x:rnd(-6,6),y:rnd(-6,6)}));
  const [placed,setPlaced]=useState(null);
  const [feedback,setFeedback]=useState(null);
  const [tries,setTries]=useState(0);
  const [reveal,setReveal]=useState(false);
  const [score,setScore]=useState(0);
  const [hover,setHover]=useState(null);
  const done=feedback==='ok'||reveal;

  // a tap checks the answer right away (fixes board #109: no separate confirm step)
  function handleClick(e){
    if(done)return;
    const rect=e.currentTarget.getBoundingClientRect();
    const [rx,ry]=fromSvg((e.clientX-rect.left)*SVG_W/rect.width,(e.clientY-rect.top)*SVG_H/rect.height);
    const cx=snap(rx),cy=snap(ry);
    if(cx<GRID_MIN||cx>GRID_MAX||cy<GRID_MIN||cy>GRID_MAX)return;
    setPlaced({x:cx,y:cy});setTries(t=>t+1);setHover(null);
    if(cx===target.x&&cy===target.y){setFeedback('ok');setScore(s=>s+1);}
    else setFeedback('err');
  }
  function handleMove(e){
    if(done)return;
    const rect=e.currentTarget.getBoundingClientRect();
    const [rx,ry]=fromSvg((e.clientX-rect.left)*SVG_W/rect.width,(e.clientY-rect.top)*SVG_H/rect.height);
    const cx=snap(rx),cy=snap(ry);
    if(cx>=GRID_MIN&&cx<=GRID_MAX&&cy>=GRID_MIN&&cy<=GRID_MAX)setHover(toSvg(cx,cy));
    else setHover(null);
  }
  function next(){
    let nx,ny;
    do{nx=rnd(-6,6);ny=rnd(-6,6);}while(nx===target.x&&ny===target.y);
    setTarget({x:nx,y:ny});setPlaced(null);setFeedback(null);setTries(0);setReveal(false);
  }

  return(
    <div className="card">
      <div className="task-title">שלב 2 — סימון נקודה על הגרף <Score n={score}/></div>
      <Task given={<span>הנקודה <Pt x={target.x} y={target.y}/></span>} lbl="סמנו" find={<span>את הנקודה על הגרף</span>}/>
      <div className="svg-wrap">
        <Grid onClick={handleClick} onMouseMove={handleMove} highlight={!done?hover:null}>
          {placed&&!(reveal&&feedback!=='ok')&&<DotPoint x={placed.x} y={placed.y} color={feedback==='ok'?'#22c55e':'#ef4444'} r={7} label={`(${placed.x},${placed.y})`}/>}
          {reveal&&feedback!=='ok'&&placed&&<DotPoint x={placed.x} y={placed.y} color="#ef4444" r={6}/>}
          {(feedback==='ok'||reveal)&&<DotPoint x={target.x} y={target.y} color="#22c55e" r={8} label={reveal&&feedback!=='ok'?`(${target.x},${target.y})`:undefined}/>}
        </Grid>
      </div>
      {!placed&&<div className="hint" style={{textAlign:'center'}}>לחצו על המקום הנכון בגרף — התשובה נבדקת מיד.</div>}
      {feedback==='ok'&&<div className="feedback ok">מצוין! סימנת נכון את <Pt x={target.x} y={target.y}/></div>}
      {feedback==='err'&&!reveal&&<div key={tries} className="feedback err">לא מדויק — סימנת <Pt x={placed.x} y={placed.y}/>. נסו שוב.</div>}
      {feedback==='err'&&reveal&&<div className="feedback info">הנקודה הנכונה היא <Pt x={target.x} y={target.y}/></div>}
      <div className="actions">
        {feedback==='err'&&!reveal&&<button className="btn btn-outline" onClick={()=>setReveal(true)}>הראה תשובה</button>}
        {done&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
      </div>
    </div>
  );
}

// ── Sub-chapter: What is a line, and what is slope (pure explanation) ────────
function ChapterSlopeIntro(){
  const lineDemo={x1:-3,y1:-2,x2:4,y2:3};
  const slopeDemo={x1:1,y1:2,x2:4,y2:8};

  return(
    <div className="card">
      <div className="task-title">קו ישר ושיפוע — מושגי יסוד</div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">1. קו ישר</div>
        <div className="def-box">
          כל שתי נקודות שונות במערכת הצירים מגדירות <strong>קו ישר אחד ויחיד</strong> העובר
          דרכן. אם נדע את מיקומן של שתי נקודות על ישר מסוים, נוכל לשרטט את כל הישר.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid>
            <LineSeg x1={lineDemo.x1} y1={lineDemo.y1} x2={lineDemo.x2} y2={lineDemo.y2} color="#0d9488" width={2}/>
            <DotPoint x={lineDemo.x1} y={lineDemo.y1} r={7} label={`(${lineDemo.x1}, ${lineDemo.y1})`}/>
            <DotPoint x={lineDemo.x2} y={lineDemo.y2} r={7} label={`(${lineDemo.x2}, ${lineDemo.y2})`} labelPos="top" side="left"/>
          </Grid>
        </div>
      </div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">2. מהו שיפוע?</div>
        <div className="def-box">
          <strong>השיפוע</strong> מתאר עד כמה הישר "תלול": כמה מתקדמים (או יורדים) בציר ה-y
          כתוצאה מהתקדמות של יחידה אחת בציר ה-x. שיפוע חיובי — הישר עולה; שיפוע שלילי — הישר יורד.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid>
            <LineSeg x1={slopeDemo.x1} y1={slopeDemo.y1} x2={slopeDemo.x2} y2={slopeDemo.y2} color="#94a3b8" width={1.5}/>
            <RiseRunGuides x1={slopeDemo.x1} y1={slopeDemo.y1} x2={slopeDemo.x2} y2={slopeDemo.y2}/>
            <DotPoint x={slopeDemo.x1} y={slopeDemo.y1} r={7} label={`(${slopeDemo.x1}, ${slopeDemo.y1})`} labelPos="top" side="left"/>
            <DotPoint x={slopeDemo.x2} y={slopeDemo.y2} r={7} label={`(${slopeDemo.x2}, ${slopeDemo.y2})`} labelPos="top"/>
          </Grid>
        </div>
      </div>

      <div>
        <div className="sec-title">3. נוסחת השיפוע</div>
        <div className="def-box">
          את השיפוע (מסומן באות <M>m</M>) מחשבים כך: ההפרש בין ערכי ה-y
          של שתי נקודות על הישר, חלקי ההפרש בין ערכי ה-x שלהן.
        </div>
        <div className="lf-formula" dir="ltr">
          <i>m</i><span className="lf-op">=</span><Frac n={<>y₂ − y₁</>} d={<>x₂ − x₁</>}/>
        </div>
        <div className="def-box" style={{marginTop:8}}>
          לדוגמה, עבור הנקודות <Pt x={slopeDemo.x1} y={slopeDemo.y1}/> ו-<Pt x={slopeDemo.x2} y={slopeDemo.y2}/>:
        </div>
        <div className="lf-formula" dir="ltr">
          <i>m</i><span className="lf-op">=</span>
          <Frac n={<>{slopeDemo.y2} − {inSub(slopeDemo.y1)}</>} d={<>{slopeDemo.x2} − {inSub(slopeDemo.x1)}</>}/>
          <span className="lf-op">=</span>
          <Frac n={fmtN(slopeDemo.y2-slopeDemo.y1)} d={fmtN(slopeDemo.x2-slopeDemo.x1)}/>
          <span className="lf-op">=</span>
          <b>{fmtN((slopeDemo.y2-slopeDemo.y1)/(slopeDemo.x2-slopeDemo.x1))}</b>
        </div>
      </div>
    </div>
  );
}

// ── Slope from two points A, B (fixes board #112): either point may be "first",
//    as long as the same order is kept in the numerator and the denominator ─────
function SlopeWork({A,B,mN,mD,okMsg,onSolved}){
  const [vals,setVals]=useState({dy:'',dx:'',m:''});
  const [fb,setFb]=useState(null);
  const done=fb?.type==='ok';
  function setV(k,v){setVals(p=>({...p,[k]:v}));setFb(null);}
  const sub=(n,a,b)=><M>{n}<sub>{a}</sub> − {n}<sub>{b}</sub></M>;
  function calc(n,P,Q,a,b){return<>{sub(n,a,b)} <M>= {fmtN(P)} − {inSub(Q)} = {fmtN(P-Q)}</M></>;}
  function check(){
    const dy=parseDeltaInput(vals.dy),dx=parseDeltaInput(vals.dx);
    const m=parseSlopeInput(vals.m);
    const dyAB=dy===B.y-A.y, dyBA=dy===A.y-B.y, dxAB=dx===B.x-A.x, dxBA=dx===A.x-B.x;
    // the order the student seems to use (A→B when nothing tells)
    const ba=(dyBA&&!dyAB)||(!dyAB&&!dyBA&&dxBA&&!dxAB);
    const [P,Q,p,q]=ba?[A,B,'A','B']:[B,A,'B','A'];
    if(!dyAB&&!dyBA){setFb({type:'err',msg:<>הפרש ה-y לא נכון. {calc('y',P.y,Q.y,p,q)}</>});return;}
    if(!dxAB&&!dxBA){setFb({type:'err',msg:<>הפרש ה-x לא נכון. {calc('x',P.x,Q.x,p,q)}</>});return;}
    if((dyAB&&dxBA&&!dxAB)||(dyBA&&dxAB&&!dyAB)){
      const [a1,a2]=dyAB?['B','A']:['A','B'];
      setFb({type:'err',msg:<>שימו לב לעקביות: במונה חישבתם {sub('y',a1,a2)}, לכן גם במכנה צריך לחסר באותו סדר: {sub('x',a1,a2)}.</>});
      return;
    }
    const correctM=mN/mD;
    if(Math.abs(m-correctM)>0.01){
      const [sn,sd]=rqSimpFrac(mN,mD);   // the right slope, in lowest terms
      const mDisp=sd===1?<b>{fmtN(sn)}</b>:<Frac n={fmtN(sn)} d={sd}/>;
      setFb({type:'err',msg:<>השיפוע לא נכון. <span className="lf-m" dir="ltr">m = <Frac n={fmtN(dy)} d={fmtN(dx)}/> = {mDisp}</span></>});return;
    }
    setFb({type:'ok',msg:okMsg});
    onSolved&&onSolved();
  }
  return(
    <div className="lf-slope">
      <div className="lf-formula" dir="ltr">
        <i>m</i><span className="lf-op">=</span><Frac n={<>y₂ − y₁</>} d={<>x₂ − x₁</>}/>
      </div>
      <div className="lf-ansrow" dir="ltr">
        <i className="lf-v">m</i><span className="lf-op">=</span>
        <span className="lf-frac lf-frac-in">
          <span className="lf-fn"><input className="math-input" value={vals.dy} onChange={e=>setV('dy',e.target.value)} placeholder="Δy" aria-label="הפרש ה-y" disabled={done}/></span>
          <span className="lf-fd"><input className="math-input" value={vals.dx} onChange={e=>setV('dx',e.target.value)} placeholder="Δx" aria-label="הפרש ה-x" disabled={done}/></span>
        </span>
        <span className="lf-op">=</span>
        <input className="math-input lf-m-in" value={vals.m} onChange={e=>setV('m',e.target.value)} placeholder="m" aria-label="השיפוע m" disabled={done}/>
      </div>
      {fb&&<div className={`feedback ${fb.type}`}>{fb.msg}</div>}
      {!done&&<div className="actions lf-center">
        <button className="btn btn-primary" onClick={check} disabled={!vals.dy||!vals.dx||!vals.m}>בדוק</button>
      </div>}
    </div>
  );
}

// ── Sub-chapter 3: Calculate slope from two pairs ────────────────────────────
function Chapter3(){
  function genQ(){
    const x1=rnd(-5,2),x2=x1+rnd(1,4);
    const m_num=rndNonZero(-4,4); // slope numerator, keep integer or half
    const m_den=Math.random()<0.4?2:1;
    const y1=rnd(-4,4);
    // y2 = y1 + slope*(x2-x1)
    const dy=m_num*(x2-x1);
    if(dy%m_den!==0)return genQ(); // ensure integer coords
    const y2=y1+dy/m_den;
    if(y2<GRID_MIN||y2>GRID_MAX)return genQ();
    const slope_n=m_num, slope_d=m_den;
    return{pts:[{x:x1,y:y1},{x:x2,y:y2}],slope_n,slope_d};
  }
  const [q,setQ]=useState(genQ);
  const [solved,setSolved]=useState(false);
  const [A,B]=q.pts;
  function next(){setQ(genQ());setSolved(false);}

  return(
    <div className="card">
      <div className="task-title">שלב 5 — חישוב שיפוע משתי נקודות</div>
      <div className="svg-wrap">
        <Grid>
          {solved&&<LineSeg x1={A.x} y1={A.y} x2={B.x} y2={B.y} color="#22c55e" width={2}/>}
          <DotPoint x={A.x} y={A.y} color="#0d9488" r={7} label={`A(${A.x},${A.y})`} labelPos="top"/>
          <DotPoint x={B.x} y={B.y} color="#8b5cf6" r={7} label={`B(${B.x},${B.y})`} labelPos="bottom"/>
        </Grid>
      </div>
      <Task given={<><Pt name="A" x={A.x} y={A.y} cls="lf-c-a"/><Pt name="B" x={B.x} y={B.y} cls="lf-c-b"/></>}
        find={<span>את השיפוע <M>m</M> של הישר העובר דרכן</span>}
        note="אפשר לבחור איזו נקודה תהיה הראשונה, רק לשמור על אותו סדר במונה ובמכנה."/>
      <SlopeWork key={`${A.x},${A.y},${B.x},${B.y}`} A={A} B={B} mN={q.slope_n} mD={q.slope_d}
        okMsg="מצוין! חישבת נכון את השיפוע" onSolved={()=>setSolved(true)}/>
      {solved&&<div className="actions lf-center"><button className="btn btn-primary" onClick={next}>הבא ›</button></div>}
    </div>
  );
}

// ── PointSlopeEditor: substitute + drag to get y = mx + b ───────────────────
function PointSlopeEditor({m, px, py, b, onSolved}){
  // Equation after expansion: y + leftC = m*x + rightC
  // leftC = -py,  rightC = -m*px
  // Goal: drag leftC chip from left to right → y = m*x + (rightC - leftC) = y = m*x + b
  const leftC=-py;
  const rightC=-(m*px);
  const newRightC=rightC-leftC; // = b

  const [phase,setPhase]=useState('sub');
  const [inp,setInp]=useState({y1:'',m:'',x1:''});
  const [subFb,setSubFb]=useState(null);
  const [moved,setMoved]=useState(false);
  const [isDrag,setIsDrag]=useState(false);
  const [ghostPos,setGhostPos]=useState({x:0,y:0});
  const dropRef=useRef(null);
  const R=useRef({dragging:false,cb:null});
  R.current.cb=onSolved;

  useEffect(()=>{
    function onMove(e){
      if(!R.current.dragging)return;
      setGhostPos({x:e.clientX,y:e.clientY});
    }
    function onUp(e){
      if(!R.current.dragging)return;
      R.current.dragging=false;
      setIsDrag(false);
      if(!dropRef.current)return;
      const rect=dropRef.current.getBoundingClientRect();
      if(e.clientX>=rect.left&&e.clientX<=rect.right&&
         e.clientY>=rect.top&&e.clientY<=rect.bottom){
        setMoved(true);
        R.current.cb&&R.current.cb();
      }
    }
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    return()=>{
      window.removeEventListener('pointermove',onMove);
      window.removeEventListener('pointerup',onUp);
    };
  },[]);

  function checkSub(){
    const y1v=parseInt(inp.y1),mv=parseFloat(inp.m.replace(',','.')),x1v=parseInt(inp.x1);
    if(y1v!==py){setSubFb({type:'err',msg:<><M>y₁</M> אמור להיות <M>{fmtN(py)}</M></>});return;}
    if(Math.abs(mv-m)>0.01){setSubFb({type:'err',msg:<><M>m</M> אמור להיות <M>{fmtN(m)}</M></>});return;}
    if(x1v!==px){setSubFb({type:'err',msg:<><M>x₁</M> אמור להיות <M>{fmtN(px)}</M></>});return;}
    setSubFb({type:'ok',msg:'הצבה נכונה!'});
    setTimeout(()=>{
      if(leftC===0){setMoved(true);R.current.cb&&R.current.cb();}
      else setPhase('drag');
    },700);
  }

  function startDrag(e){
    if(moved)return;
    R.current.dragging=true;
    setIsDrag(true);
    setGhostPos({x:e.clientX,y:e.clientY});
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  // display helpers
  function cs(c){
    if(c===0)return '';
    return c>0?' + '+c:' − '+Math.abs(c);
  }
  const chipLabel=leftC>0?'+ '+leftC:'− '+Math.abs(leftC);

  if(phase==='sub'){
    return(<div>
      <div className="hint" style={{marginBottom:8}}>
        הצב את הנתונים בנוסחה:{' '}
        <M>y − y₁ = m · (x − x₁)</M>
      </div>
      {/* dir="ltr" as HTML attr forces LTR regardless of RTL context */}
      <div className="formula-box" dir="ltr" style={{direction:'ltr',flexWrap:'wrap',gap:6,alignItems:'center'}}>
        <span className="lf-side"><span>y &minus;</span>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
          <input className="math-input" value={inp.y1}
            onChange={e=>{setInp(p=>({...p,y1:e.target.value}));setSubFb(null);}}
            style={{width:52}} dir="ltr"/>
          <span style={{fontSize:'0.7rem',color:'#6b7280'}}>y₁</span>
        </div></span>
        <span className="lf-side"><span>=</span>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
          <input className="math-input" value={inp.m}
            onChange={e=>{setInp(p=>({...p,m:e.target.value}));setSubFb(null);}}
            style={{width:52}} dir="ltr"/>
          <span style={{fontSize:'0.7rem',color:'#6b7280'}}>m</span>
        </div>
        <span>&middot; (x &minus;</span>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
          <input className="math-input" value={inp.x1}
            onChange={e=>{setInp(p=>({...p,x1:e.target.value}));setSubFb(null);}}
            style={{width:52}} dir="ltr"/>
          <span style={{fontSize:'0.7rem',color:'#6b7280'}}>x₁</span>
        </div>
        <span>)</span></span>
      </div>
      {subFb&&<div className={`feedback ${subFb.type}`}>{subFb.msg}</div>}
      {subFb?.type!=='ok'&&
        <button className="btn btn-primary" style={{marginTop:8}} onClick={checkSub}
          disabled={!inp.y1||!inp.m||!inp.x1}>בדוק הצבה</button>}
    </div>);
  }

  // drag phase — expanded: y + leftC = m*x + rightC
  return(<div>
    <div className="hint" style={{marginBottom:10}}>
      פתחנו סוגריים:{' '}
      <span dir="ltr" style={{display:'inline-block',fontWeight:700}}>
        y{cs(leftC)} = {m}x{cs(rightC)}
      </span>
      <br/>גרור את האיבר הכחול לצד הימין כדי לבודד את y:
    </div>
    {/* direction:ltr is critical — without it RTL reverses the sides */}
    <div dir="ltr" style={{
      display:'flex',alignItems:'center',justifyContent:'center',
      direction:'ltr',gap:16,padding:'14px',background:'#f0fdfa',
      borderRadius:10,border:'1px solid #99f6e4',flexWrap:'wrap'
    }}>
      {/* Left side: y + draggable chip */}
      <div style={{display:'flex',gap:6,alignItems:'center',
        padding:'8px 14px',background:'#f0fdfa',borderRadius:8,minHeight:46}}>
        <span style={{fontSize:'1.2rem',fontWeight:700}}>y</span>
        {!moved&&
          <span onPointerDown={startDrag} style={{
            padding:'4px 12px',borderRadius:6,fontSize:'1rem',fontWeight:700,
            background:isDrag?'#5eead4':'#ccfbf1',
            border:'2px solid #0d9488',cursor:'grab',
            userSelect:'none',touchAction:'none',
            opacity:isDrag?0.4:1,whiteSpace:'nowrap'
          }}>{chipLabel}</span>}
      </div>

      <span style={{fontSize:'1.5rem',fontWeight:700,color:'#134e4a'}}>=</span>

      {/* Right side — drop zone */}
      <div ref={dropRef} style={{
        display:'flex',gap:6,alignItems:'center',
        padding:'8px 14px',minHeight:46,
        background:'#f0fdf4',borderRadius:8,minWidth:90,
        justifyContent:'center',
        border:`2px dashed ${isDrag?'#22c55e':'#bbf7d0'}`
      }}>
        <span style={{fontSize:'1.2rem',fontWeight:700,whiteSpace:'nowrap'}}>
          {m}x{cs(moved?newRightC:rightC)}
        </span>
        {moved&&<span style={{color:'#22c55e',fontSize:'1.1rem'}}>✓</span>}
      </div>
    </div>

    {isDrag&&<div style={{
      position:'fixed',left:ghostPos.x,top:ghostPos.y,
      transform:'translate(-50%,-50%)',
      padding:'4px 12px',borderRadius:6,
      background:'#0d9488',color:'#fff',
      fontWeight:700,fontSize:'1rem',
      pointerEvents:'none',zIndex:9999,whiteSpace:'nowrap'
    }}>{chipLabel}</div>}

    {!moved&&<div className="hint" style={{marginTop:8,color:'#0d9488'}}>
      גרור את האיבר הכחול לצד הירוק (ימין)
    </div>}
    {moved&&<div className="feedback ok" style={{marginTop:8,direction:'ltr'}}>
      y = {m}x{cs(newRightC)} ✓
    </div>}
  </div>);
}

// ── Sub-chapter: The line equation y = mx + b (pure explanation) ─────────────
function ChapterLineEqIntro(){
  const demo={m:2,b:-3};
  const dx0=0,dy0=demo.b;
  const dx1=3,dy1=demo.m*3+demo.b;

  return(
    <div className="card">
      <div className="task-title">משוואת הישר y = mx + b — מושגי יסוד</div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">1. משוואת הישר</div>
        <div className="def-box">
          ראינו שקו ישר נקבע לגמרי על ידי שתי נקודות, וגם שיש לו שיפוע קבוע.
          מתברר שאפשר לתאר כל קו ישר כזה במשוואה אחת קבועה, בצורה:
        </div>
        <div className="formula-box" style={{direction:'ltr',justifyContent:'center',fontSize:'1.3rem',fontWeight:700}}>
          y = mx + b
        </div>
        <div className="def-box" style={{marginTop:8}}>
          כאשר <strong className="lf-m" dir="ltr">m</strong> ו-<strong className="lf-m" dir="ltr">b</strong> הם שני קבועים (מספרים) הייחודיים לאותו ישר —
          בדיוק כפי ששתי נקודות קובעות ישר, שני הקבועים האלה קובעים את משוואתו.
        </div>
      </div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">2. m — השיפוע</div>
        <div className="def-box">
          כפי שלמדנו, <strong className="lf-m" dir="ltr">m</strong> הוא השיפוע של הישר — הוא מתאר את תלילות הישר,
          כמה מתקדמים ב-y עבור כל יחידת התקדמות ב-x.
        </div>
      </div>

      <div style={{marginBottom:26}}>
        <div className="sec-title">3. b — נקודת החיתוך עם ציר ה-y</div>
        <div className="def-box">
          <strong className="lf-m" dir="ltr">b</strong> הוא הערך של y בנקודה שבה הישר חותך את ציר ה-y (כלומר, כאשר <M>x = 0</M>).
          הנקודה הזו היא <strong className="lf-m" dir="ltr">(0, b)</strong>, ונקראת <strong>נקודת החיתוך עם ציר ה-y</strong>.
        </div>
      </div>

      <div>
        <div className="sec-title">4. דוגמה</div>
        <div className="def-box">
          עבור הישר <strong className="lf-m" dir="ltr">y = {demo.m}x {demo.b<0?'−':'+'} {Math.abs(demo.b)}</strong>:
          השיפוע הוא <strong className="lf-m" dir="ltr">m = {demo.m}</strong>, ונקודת החיתוך עם ציר ה-y היא
          {" "}<Pt x={0} y={demo.b}/>.
        </div>
        <div className="svg-wrap" style={{marginTop:10}}>
          <Grid>
            <LineSeg x1={dx0} y1={dy0} x2={dx1} y2={dy1} color="#0d9488" width={2.2}/>
            <DotPoint x={dx0} y={dy0} r={8} color="#f59e0b" label={`b = (0, ${demo.b})`} labelPos="bottom"/>
          </Grid>
        </div>
      </div>
    </div>
  );
}

// ── Sub-chapter: Identify slope & y-intercept from a sorted equation ─────────
// labelled answer boxes "m = [ ]  b = [ ]", read left to right (fixes board #113)
function MBFields({vals,setV,disabled}){
  return(
    <div className="lf-fields" dir="ltr">
      <label className="lf-field"><i className="lf-v">m</i><span className="lf-op">=</span>
        <input className="math-input" value={vals.m} onChange={e=>setV('m',e.target.value)} aria-label="השיפוע m" disabled={disabled}/></label>
      <label className="lf-field"><i className="lf-v">b</i><span className="lf-op">=</span>
        <input className="math-input" value={vals.b} onChange={e=>setV('b',e.target.value)} aria-label="b" disabled={disabled}/></label>
    </div>
  );
}
function ChapterIdEq(){
  function eqStr(m,b){
    const mPart=m===1?'x':m===-1?'-x':`${m}x`;
    let s=`y = ${mPart}`;
    if(b>0)s+=` + ${b}`;
    else if(b<0)s+=` − ${Math.abs(b)}`;
    return s;
  }
  function genQ(){
    return{m:rndNonZero(-5,5),b:rnd(-6,6)};
  }
  const [q,setQ]=useState(genQ);
  const [vals,setVals]=useState({m:'',b:''});
  const [feedback,setFeedback]=useState(null);
  function setV(k,v){setVals(p=>({...p,[k]:v}));setFeedback(null);}
  function check(){
    const mv=parseSlopeInput(vals.m), bv=parseDeltaInput(vals.b);
    if(mv!==q.m){setFeedback({type:'err',msg:<>השיפוע לא נכון. במשוואה <M>y=mx+b</M>, השיפוע הוא המקדם של x: <M>m = {fmtN(q.m)}</M></>});return;}
    if(bv!==q.b){setFeedback({type:'err',msg:<>נקודת החיתוך לא נכונה. b הוא האיבר החופשי במשוואה: <M>b = {fmtN(q.b)}</M></>});return;}
    setFeedback({type:'ok',msg:'מצוין! זיהית נכון את השיפוע ונקודת החיתוך'});
  }
  function next(){setQ(genQ());setVals({m:'',b:''});setFeedback(null);}
  return(
    <div className="card">
      <div className="task-title">שלב 7 — זיהוי שיפוע וחיתוך ממשוואה</div>
      <Task given={<span>משוואת ישר: <span className="lf-eqbig lf-m" dir="ltr">{eqStr(q.m,q.b).replace(/-/g,'−')}</span></span>}
        lbl="זהו" find={<span>את השיפוע <M>m</M> ואת נקודת החיתוך עם ציר ה-y</span>}/>
      <MBFields vals={vals} setV={setV} disabled={feedback?.type==='ok'}/>
      {feedback&&<div className={`feedback ${feedback.type}`}>{feedback.msg}</div>}
      <div className="actions lf-center">
        {feedback?.type!=='ok'&&<button className="btn btn-primary" onClick={check} disabled={!vals.m||!vals.b}>בדוק</button>}
        {feedback?.type==='ok'&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
      </div>
    </div>
  );
}

// ── Sub-chapter: Rearrange an unsorted equation (operation-box method, ported
//    from equation-solver.html), then identify m and b ──────────────────────
function ChapterRearrangeIdEq(){
  function genQ(){
    const m=rndNonZero(-5,5);
    const b=rnd(-6,6);
    function T(type,num){return num===0?null:rqMkTerm(type,num);}
    function ensure(side){return side.length?side:[rqMkTerm('const',0)];}
    const variantBuilders=[
      ()=>({left:ensure([T('y',1),T('x',-m)].filter(Boolean)),right:ensure([T('const',b)].filter(Boolean))}),
      ()=>({left:ensure([T('x',-m),T('y',1)].filter(Boolean)),right:ensure([T('const',b)].filter(Boolean))}),
      ()=>({left:ensure([T('y',1)].filter(Boolean)),right:ensure([T('const',b),T('x',m)].filter(Boolean))}),
      ()=>({left:ensure([T('y',-1)].filter(Boolean)),right:ensure([T('x',-m),T('const',-b)].filter(Boolean))}),
      ()=>({left:ensure([T('y',2)].filter(Boolean)),right:ensure([T('x',2*m),T('const',2*b)].filter(Boolean))}),
    ];
    return{m,b,initial:pick(variantBuilders)()};
  }

  const [q,setQ]=useState(genQ);
  const [cur,setCur]=useState(q.initial);
  const [hist,setHist]=useState([]);
  const [opType,setOpType]=useState('+');
  const [opVal,setOpVal]=useState('');
  const [opIsX,setOpIsX]=useState(false);
  const [opErr,setOpErr]=useState('');
  const [vals,setVals]=useState({m:'',b:''});
  const [feedback,setFeedback]=useState(null);

  const solved=useMemo(()=>rqCheckSolved(cur),[cur]);
  const canSimpAny=rqCanSimp(cur.left)||rqCanSimp(cur.right);

  function setOpValClean(v){setOpVal(v);setOpErr('');}
  function setOpTypeClean(t){setOpType(t);setOpErr('');if(t==='×'||t==='÷')setOpIsX(false);}
  function toggleOpIsX(){setOpIsX(v=>!v);setOpErr('');}

  function applyOp(){
    const v=opVal.trim();
    if(!/^-?\d+$/.test(v)){setOpErr('הזינו מספר שלם');return;}
    const k=parseInt(v,10);
    if(k===0){setOpErr('בחרו מספר שאינו אפס');return;}
    const addType=opIsX&&(opType==='+'||opType==='−')?'x':'const';
    setHist(h=>[...h,{eq:cur,desc:rqOpDesc(opType,k,addType)}]);
    setCur(c=>rqDoOperate(c,opType,k,addType));
    setOpVal('');setOpErr('');setOpIsX(false);
  }
  function handleSimplify(){
    setHist(h=>[...h,{eq:cur,desc:'פישוט'}]);
    setCur(c=>({
      left:rqCanSimp(c.left)?rqDoSimplify(c.left):c.left,
      right:rqCanSimp(c.right)?rqDoSimplify(c.right):c.right,
    }));
  }
  function resetEq(){setCur(q.initial);setHist([]);setOpVal('');setOpErr('');setOpType('+');setOpIsX(false);}

  function setV(k,v){setVals(p=>({...p,[k]:v}));setFeedback(null);}
  function check(){
    const mv=parseSlopeInput(vals.m), bv=parseDeltaInput(vals.b);
    if(mv!==q.m){setFeedback({type:'err',msg:<>השיפוע לא נכון. <M>m = {fmtN(q.m)}</M></>});return;}
    if(bv!==q.b){setFeedback({type:'err',msg:<>נקודת החיתוך לא נכונה. <M>b = {fmtN(q.b)}</M></>});return;}
    setFeedback({type:'ok',msg:'מצוין! סידרת נכון וזיהית את השיפוע ונקודת החיתוך'});
  }
  function next(){
    const nq=genQ();
    setQ(nq);setCur(nq.initial);setHist([]);
    setOpVal('');setOpErr('');setOpType('+');setOpIsX(false);
    setVals({m:'',b:''});setFeedback(null);
  }

  const renderTerms=(terms)=>terms.map((t,i)=><RqTermPill key={t.id} term={t} index={i}/>);

  return(
    <div className="card">
      <div className="task-title">שלב 8 — סידור משוואה וזיהוי שיפוע וחיתוך</div>
      <Task given={<span>המשוואה הבאה אינה בצורה <M>y = mx + b</M>.</span>}
        lbl="משימה" find={<span>בצעו את אותה פעולה על שני האגפים (בדיוק כמו בפתרון
        משוואות) עד שתגיעו לצורה הזו, ואז זהו את השיפוע <M>m</M> ואת נקודת החיתוך עם ציר ה-y.</span>}/>

      <div className="solve-grid">
        {solved===null&&<>
          <div className="g-left"><RqOpBox opType={opType} opVal={opVal} opIsX={opIsX} onOpType={setOpTypeClean} onOpVal={setOpValClean} onToggleX={toggleOpIsX}/></div>
          <div className="g-mid"></div>
          <div className="g-right"><RqOpBox opType={opType} opVal={opVal} opIsX={opIsX} onOpType={setOpTypeClean} onOpVal={setOpValClean} onToggleX={toggleOpIsX}/></div>
        </>}
        <div className="g-left side-zone">{renderTerms(cur.left)}</div>
        <span className="g-mid eq-sign">=</span>
        <div className="g-right side-zone">{renderTerms(cur.right)}</div>
      </div>

      {opErr&&<div className="feedback err">{opErr}</div>}

      {solved===null&&
        <div className="actions">
          <button className="btn btn-primary" onClick={applyOp}>✓ אישור</button>
          <button className="btn btn-outline" disabled={!canSimpAny} onClick={handleSimplify}>פשט ≡</button>
          <button className="btn btn-outline" onClick={resetEq}>התחל מחדש ↺</button>
        </div>
      }

      {hist.length>0&&
        <div style={{marginTop:14}}>
          <div className="hist-label">שלבי הסידור</div>
          {[{eq:q.initial,desc:'משוואה מקורית'},...hist].map((s,i)=>(
            <div className="h-row" key={i}>
              <span className="h-num">{i+1}</span>
              <span className="h-eq">{rqEqStr(s.eq)}</span>
              <span className="h-desc">{s.desc}</span>
            </div>
          ))}
        </div>
      }

      {solved!==null&&<>
        <div className="feedback ok" style={{marginBottom:6}}>המשוואה מסודרת! עכשיו זהו את השיפוע ואת נקודת החיתוך.</div>
        <MBFields vals={vals} setV={setV} disabled={feedback?.type==='ok'}/>
        {feedback&&<div className={`feedback ${feedback.type}`}>{feedback.msg}</div>}
        <div className="actions lf-center">
          {feedback?.type!=='ok'&&<button className="btn btn-primary" onClick={check} disabled={!vals.m||!vals.b}>בדוק</button>}
          {feedback?.type==='ok'&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
        </div>
      </>}
    </div>
  );
}

// ── Sub-chapter 8: Line equation from slope + point ──────────────────────────
// "y = 2x − 3" written once, left to right, with a real minus (fixes board #113)
function LineEq({m,b}){
  const c=b===0?'':b>0?` + ${b}`:` − ${Math.abs(b)}`;
  return<span className="lf-m lf-eqbig" dir="ltr">y = {fmtN(m)}x{c}</span>;
}
function Chapter5(){
  function genQ(){
    const m_n=rndNonZero(-4,4); // integer slope for clean expansion
    const b=rnd(-5,5);
    const px=rnd(-4,4);
    const py=m_n*px+b;
    if(py<GRID_MIN+1||py>GRID_MAX-1)return genQ();
    return{px,py,m_n,b};
  }
  const [q,setQ]=useState(genQ);
  const [step,setStep]=useState(1);
  const [pt,setPt]=useState(null);
  const [ptFb,setPtFb]=useState(null);
  const [hover,setHover]=useState(null);

  function handleClick(e){
    if(ptFb?.type==='ok')return;
    const rect=e.currentTarget.getBoundingClientRect();
    const [rx,ry]=fromSvg((e.clientX-rect.left)*SVG_W/rect.width,(e.clientY-rect.top)*SVG_H/rect.height);
    const cx=snap(rx),cy=snap(ry);
    if(cx<GRID_MIN||cx>GRID_MAX||cy<GRID_MIN||cy>GRID_MAX)return;
    if(cx===q.px&&cy===q.py)return;
    setPt({x:cx,y:cy});setPtFb(null);
  }
  function handleMove(e){
    if(ptFb?.type==='ok')return;
    const rect=e.currentTarget.getBoundingClientRect();
    const [rx,ry]=fromSvg((e.clientX-rect.left)*SVG_W/rect.width,(e.clientY-rect.top)*SVG_H/rect.height);
    const cx=snap(rx),cy=snap(ry);
    if(cx>=GRID_MIN&&cx<=GRID_MAX&&cy>=GRID_MIN&&cy<=GRID_MAX)setHover(toSvg(cx,cy));
    else setHover(null);
  }
  function checkPt(){
    if(!pt)return;
    const onLine=Math.abs(pt.y-(q.m_n*pt.x+q.b))<0.01;
    if(onLine)setPtFb({type:'ok',msg:`נכון! הנקודה על הישר`});
    else setPtFb({type:'err',msg:`הנקודה לא נמצאת על הישר`});
  }
  function next(){setQ(genQ());setStep(1);setPt(null);setPtFb(null);}

  return(
    <div className="card">
      <div className="task-title">שלב 9 — משוואת ישר לפי שיפוע ונקודה</div>
      {step===1&&<>
        <Task given={<><span>שיפוע: <M>m = {fmtN(q.m_n)}</M></span><span>עובר דרך: <Pt x={q.px} y={q.py}/></span></>}
          lbl="משימה א" find={<span>כתבו את משוואת הישר</span>}/>
        <PointSlopeEditor key={`${q.px},${q.py},${q.m_n}`}
          m={q.m_n} px={q.px} py={q.py} b={q.b}
          onSolved={()=>setStep(2)}/>
      </>}
      {step===2&&<>
        <Task given={<span>משוואת הישר: <LineEq m={q.m_n} b={q.b}/></span>}
          lbl="משימה ב" find={<span>לחצו על נקודה נוספת שנמצאת על הישר.</span>}/>
        <div className="svg-wrap">
          <Grid onClick={handleClick} onMouseMove={handleMove} highlight={ptFb?.type!=='ok'?hover:null}>
            <DotPoint x={q.px} y={q.py} color="#f59e0b" r={8} label={`(${q.px},${q.py})`}/>
            {ptFb?.type==='ok'&&pt&&<LineSeg x1={q.px} y1={q.py} x2={pt.x} y2={pt.y} color="#22c55e"/>}
            {pt&&<DotPoint x={pt.x} y={pt.y} color={ptFb?.type==='ok'?'#22c55e':'#0d9488'} r={6}
              label={`(${pt.x},${pt.y})`} labelPos="bottom"/>}
          </Grid>
        </div>
        {pt&&!ptFb&&<div className="hint" style={{textAlign:'center'}}>בחרת <Pt x={pt.x} y={pt.y}/></div>}
        {ptFb&&<div className={`feedback ${ptFb.type}`}>{ptFb.msg}{pt&&<> — <Pt x={pt.x} y={pt.y}/></>}</div>}
        <div className="actions lf-center">
          {ptFb?.type!=='ok'&&<button className="btn btn-primary" onClick={checkPt} disabled={!pt}>בדוק</button>}
          {ptFb?.type!=='ok'&&<button className="btn btn-outline" onClick={()=>{setPt(null);setPtFb(null);}}>נקה</button>}
          {ptFb?.type==='ok'&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
        </div>
      </>}
    </div>
  );
}

// ── Sub-chapter 6: Line equation through two points ──────────────────────────
function Chapter6(){
  function genQ(){
    const m_n=rndNonZero(-4,4);
    const b=rnd(-5,5);
    const x1=rnd(-5,-1),x2=rnd(1,5);
    const y1=m_n*x1+b,y2=m_n*x2+b;
    if(y1<GRID_MIN+1||y1>GRID_MAX-1||y2<GRID_MIN+1||y2>GRID_MAX-1)return genQ();
    return{x1,y1,x2,y2,m_n,b};
  }
  const [q,setQ]=useState(genQ);
  const [slopeOk,setSlopeOk]=useState(false);
  const [solved,setSolved]=useState(false);

  function next(){setQ(genQ());setSlopeOk(false);setSolved(false);}

  return(
    <div className="card">
      <div className="task-title">שלב 10 — משוואת ישר דרך שתי נקודות</div>
      <div className="svg-wrap">
        <Grid>
          <DotPoint x={q.x1} y={q.y1} color="#0d9488" r={8} label={`A(${q.x1},${q.y1})`}/>
          <DotPoint x={q.x2} y={q.y2} color="#8b5cf6" r={8} label={`B(${q.x2},${q.y2})`} labelPos="bottom"/>
          {solved&&<LineSeg x1={q.x1} y1={q.y1} x2={q.x2} y2={q.y2} color="#22c55e" width={2.5}/>}
        </Grid>
      </div>
      <Task given={<><Pt name="A" x={q.x1} y={q.y1} cls="lf-c-a"/><Pt name="B" x={q.x2} y={q.y2} cls="lf-c-b"/></>}
        find={<span>משוואת הישר העובר דרך <M>A</M> <span style={{whiteSpace:"nowrap"}}>ו-<M>B</M></span></span>}/>

      <div style={{marginBottom:14}}>
        <div className="lf-part">א. מצא את השיפוע</div>
        <div className="lf-task-note">אפשר לבחור איזו נקודה תהיה הראשונה, רק לשמור על אותו סדר במונה ובמכנה.</div>
        <SlopeWork key={`${q.x1},${q.y1},${q.x2},${q.y2}`} A={{x:q.x1,y:q.y1}} B={{x:q.x2,y:q.y2}} mN={q.m_n} mD={1}
          okMsg={<>השיפוע: <M>m = {fmtN(q.m_n)}</M></>} onSolved={()=>setSlopeOk(true)}/>
      </div>

      {slopeOk&&<div>
        <div className="lf-part">
          ב. כתוב את משוואת הישר — השתמש בנקודה <Pt name="A" x={q.x1} y={q.y1}/>
        </div>
        <PointSlopeEditor key={`${q.x1},${q.y1},${q.m_n}`}
          m={q.m_n} px={q.x1} py={q.y1} b={q.b}
          onSolved={()=>setSolved(true)}/>
        {solved&&<>
          <div className="feedback ok" style={{marginTop:8}}>
            מצוין! משוואת הישר: <LineEq m={q.m_n} b={q.b}/>
          </div>
          <div className="actions lf-center" style={{marginTop:8}}>
            <button className="btn btn-primary" onClick={next}>הבא ›</button>
          </div>
        </>}
      </div>}
    </div>
  );
}

// ── App shell ─────────────────────────────────────────────────────────────────
const CHAPTERS=[
  {label:'0. מערכת הצירים',comp:Chapter0},
  {label:'1. קריאת נקודות',comp:Chapter1},
  {label:'2. סימון נקודות',comp:Chapter2},
  {label:'3. מבוא לפונקציות',comp:()=><NewChapter ch={functionsIntro}/>},
  {label:'4. קו ישר ושיפוע',comp:ChapterSlopeIntro},
  {label:'5. חישוב שיפוע',comp:Chapter3},
  {label:'6. משוואת y=mx+b',comp:ChapterLineEqIntro},
  {label:'7. זיהוי שיפוע וחיתוך',comp:ChapterIdEq},
  {label:'8. סידור וזיהוי',comp:ChapterRearrangeIdEq},
  {label:'9. ישר מ-m ונקודה',comp:Chapter5},
  {label:'10. ישר מ-2 נקודות',comp:Chapter6},
];

function App(){
  const [ch,setCh]=useState(0);
  const Comp=CHAPTERS[ch].comp;
  return(
    <div>
      <div className="hdr">
        <h1>פונקציה קווית — תרגול</h1>
        <div className="ch-nav">
          {CHAPTERS.map((c,i)=>(
            <button key={i} className={`ch-btn${ch===i?' active':''}`} onClick={()=>setCh(i)}>{c.label}</button>
          ))}
        </div>
      </div>
      <div className="app">
        <Comp key={ch}/>
      </div>
    </div>
  );
}


// ===== END ORIGINAL =====
export default App;
