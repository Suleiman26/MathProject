'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/linear-function.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// Chapter 3 (fixes board #84, Sulaiman 2026-11-21) comes from the "חדש" module: src/topics/new/ (Mount.jsx, chapters/),
// mounted through ./more.jsx, which adds its "תרגול נוסף" tab (qtypes batch lf-1, 2026-12-19). Chapters 1, 5, 7, 8 and 9 get
// the same tab through GeoHost (a row "תרגול · תרגול נוסף" above the chapter); chapter 6 gets it as a 4th button of its
// own LINE_TABS (LF_TAB6, batch lf-2). Display patches in tools/display-patches.json.
import { NewChapter, LF_MORE, LF_TAB6 } from './more';
import { GeoHost } from '@/components/geo/GeoHost';
import { lfKit } from './lf-kit';
// EqBox phase 2 (2026-12-07): chapters 9–10 isolate y with the shared equation tool (PointSlopeEditor).
import EqBox from '@/components/eqbox/EqBox';
import functionsIntro from '../new/chapters/data/functions-intro.js';
// Improve pass 2026-12-11: "try it" graphs (ch.4, ch.6) and the line after a right answer (ch.7–8).
import LinePlay from './LinePlay';
// Board #149 (Sulaiman 2026-12-10): ch.6 sub-tab "משוואה וגרף" — pick the graph / draw the line.
import LineGraphPractice from './LineGraphPractice';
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
      fontSize="12.5" fontWeight="600" fill="#475569" style={ltr}>{fmtN(v)}</text>);
    const [,ly]=toSvg(0,v);
    labels.push(<line key={'ty'+v} x1={ox-3.5} y1={ly} x2={ox+3.5} y2={ly} stroke="#134e4a" strokeWidth={1.4}/>);
    labels.push(<text key={'ly'+v} x={ox-7} y={ly+4.5} textAnchor="end"
      fontSize="12.5" fontWeight="600" fill="#475569" style={ltr}>{fmtN(v)}</text>);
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
  // (improve2) a label under a point on the row y = −7 would sit on the frame line: it goes above the point;
  // "mid" puts it beside the point, at its height
  const pos=labelPos==='bottom'&&y===GRID_MIN+1?'top':labelPos;
  const ly=pos==='top'?sy-12:pos==='mid'?sy+5:sy+20;
  const right=side?side==="right":(x>=0&&x<4)||x<=-5;   // keep the label inside the drawing and off the y-axis numbers
  return(
    <>
      <circle cx={sx} cy={sy} r={r} fill={color} stroke="#fff" strokeWidth={2}/>
      {badge!=null&&<text x={sx} y={sy+4} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#fff" stroke="none" style={{direction:'ltr'}}>{badge}</text>}
      {label&&<text x={right?sx+(pos==='mid'?12:8):sx-(pos==='mid'?12:8)} y={ly} textAnchor={right?'start':'end'} fontSize="13.5" fill={color} fontWeight="bold"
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
// (improve2 2026-12-11) a solved example the student can fold: open on the first exercise, folded after it
function Worked({open,title='דוגמה פתורה',children}){
  return<details className="lf-ex" open={open}><summary>{title}</summary><div className="lf-ex-body">{children}</div></details>;
}
// one line of a solved example: the equation (left to right), then what we do to get the next line
function ExRow({eq,op,end}){
  return<><div className="lf-ex-eq lf-m" dir="ltr">{eq}</div>{op&&<div className="lf-ex-op">{op}</div>}{end&&<div className="lf-ex-end">{end}</div>}</>;
}
// "-3x+y=4" → "−3x + y = 4"
function prettyEq(s){return String(s).replace(/([^=])([+-])/g,'$1 $2 ').replace('=',' = ').replace(/-/g,'−');}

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
// (improve2 2026-12-11) also "+3", and a subtraction written the way the page itself writes it: "5 − (−1)"
function parseDeltaInput(str){
  const s=String(str).replace(/[−–]/g,'-').replace(/\s+/g,'');
  const N='(?:\\(([+-]?\\d+)\\)|([+-]?\\d+))';
  const m=s.match(new RegExp(`^${N}(?:-${N})?$`));
  if(!m)return NaN;
  const a=parseInt(m[1]??m[2],10);
  return m[3]===undefined&&m[4]===undefined?a:a-parseInt(m[3]??m[4],10);
}
function parseSlopeInput(str){
  const s=String(str).trim().replace(/[−–]/g,'-').replace(',','.').replace(/\s+/g,'');
  if(/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s))return parseFloat(s);
  const m=s.match(/^\(?([+-]?\d+)\)?\/\(?([+-]?\d+)\)?$/);
  if(m&&+m[2]!==0)return parseInt(m[1],10)/parseInt(m[2],10);
  return NaN;
}

// ── Rearrange-equation terms (chapter 8's generator builds its equation from y, x, const terms; since
//    EqBox phase 2, 2026-12-07, the solving itself is the shared EqBox tool, goal 'slope') ──────────────
let _rqUid=0;const rqUid=()=>`rq${++_rqUid}`;
function rqGcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){let t=b;b=a%b;a=t;}return a||1;}
function rqSimpFrac(num,den){if(num===0)return[0,1];if(den<0){num=-num;den=-den;}const g=rqGcd(Math.abs(num),den);return[num/g,den/g];}
function rqMkTerm(type,num,den=1){const[n,d]=rqSimpFrac(num,den);return{id:rqUid(),type,num:n,den:d};}
// the generated equation as EqBox input, in the same order, e.g. "-3x+y=4", "2y=6x+8"
function rqEqInput(eq){
  const side=ts=>ts.map((t,i)=>{
    const a=Math.abs(t.num),s=t.num<0?'-':(i?'+':'');
    return t.type==='const'?`${s}${a}`:`${s}${a===1?'':a}${t.type}`;
  }).join('');
  return`${side(eq.left)}=${side(eq.right)}`;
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
// "m·x" written the way a teacher writes it: x, −x, 3x, −3x (board #117)
function mx(m){return m===1?'x':m===-1?'−x':fmtN(m)+'x';}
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

function RiseRunGuides({x1,y1,x2,y2,color='#0d9488',dxIn}){
  const [sx1,sy1]=toSvg(x1,y1);
  const [sx2,sy2]=toSvg(x2,y2);
  const [scx,scy]=toSvg(x2,y1); // corner point (x2,y1)
  const dxLabelY=scy+((y2>=y1)!==!!dxIn?18:-8);
  const halo={stroke:'#fff',strokeWidth:4,strokeLinejoin:'round',paintOrder:'stroke'};   // improve2: readable over the grid
  const dyAnchor=x2>=x1?'start':'end';
  const dyLabelX=scx+(x2>=x1?8:-8);
  return(
    <>
      <line x1={sx1} y1={sy1} x2={scx} y2={scy} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <line x1={scx} y1={scy} x2={sx2} y2={sy2} stroke={color} strokeWidth={1.5} strokeDasharray="4,3"/>
      <text x={(sx1+scx)/2} y={dxLabelY} textAnchor="middle" fontSize="13" fontWeight="bold" fill={color} {...halo} style={{direction:'ltr',unicodeBidi:'bidi-override'}}>Δx = {fmtN(x2-x1)}</text>
      <text x={dyLabelX} y={(scy+sy2)/2} textAnchor={dyAnchor} dominantBaseline="middle" fontSize="13" fontWeight="bold" fill={color} {...halo} style={{direction:'ltr',unicodeBidi:'bidi-override'}}>Δy = {fmtN(y2-y1)}</text>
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
// a wrong point: name the classic mistake — x and y swapped, or a sign (improve 2026-12-11)
function ptHint(p,t){
  if(p.x===t.y&&p.y===t.x&&t.x!==t.y)return'נראה שהחלפתם בין x ל-y: הערך הראשון בזוג הוא x (ימינה או שמאלה), והשני הוא y (למעלה או למטה).';
  if(p.y===t.y&&p.x===-t.x&&t.x!==0)return t.x>0?'שימו לב לסימן של x: x חיובי — זזים ימינה מראשית הצירים.':'שימו לב לסימן של x: x שלילי — זזים שמאלה מראשית הצירים.';
  if(p.x===t.x&&p.y===-t.y&&t.y!==0)return t.y>0?'שימו לב לסימן של y: y חיובי — זזים למעלה מראשית הצירים.':'שימו לב לסימן של y: y שלילי — זזים למטה מראשית הצירים.';
  if(p.x===-t.x&&p.y===-t.y&&t.x!==0&&t.y!==0)return'שימו לב לסימנים: x חיובי — ימינה, x שלילי — שמאלה; y חיובי — למעלה, y שלילי — למטה.';
  return null;
}
// a whole number typed by the student ("2.5" or "3a" is not one)
function intIn(s){const t=String(s).trim().replace(/[−–]/g,'-');return/^[-+]?\d+$/.test(t)?parseInt(t,10):NaN;}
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
    while(pts.length<2){   // board #150: two points (was three)
      const x=rnd(-6,6),y=rnd(-6,6);
      if(!pts.some(p=>p.x===x&&p.y===y))pts.push({x,y});
    }
    return pts;
  }
  const [targets,setTargets]=useState(genPts);
  const [vals,setVals]=useState([{x:'',y:''},{x:'',y:''}]);
  const [results,setResults]=useState(null);
  const [allOk,setAllOk]=useState(false);
  const [score,setScore]=useState(0);
  const [hint,setHint]=useState(null);

  function setV(i,k,v){
    setVals(prev=>{const n=[...prev];n[i]={...n[i],[k]:v};return n;});
    setResults(null);
  }
  function check(){
    const got=vals.map(v=>({x:intIn(v.x),y:intIn(v.y)}));
    const res=targets.map((t,i)=>got[i].x===t.x&&got[i].y===t.y);
    setResults(res);
    // the first wrong point whose mistake has a name
    let h=null;
    targets.forEach((t,i)=>{if(!h&&!res[i]){const w=ptHint(got[i],t);if(w)h=<>בנקודה <M>{PT_LABELS[i]}</M>: {w}</>;}});
    setHint(h);
    if(res.every(Boolean)){setAllOk(true);setScore(s=>s+1);}
  }
  function next(){setTargets(genPts());setVals([{x:'',y:''},{x:'',y:''}]);setResults(null);setAllOk(false);setHint(null);}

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
      <Task given={<span>הנקודות <M>{PT_LABELS.slice(0,targets.length).map((l,i)=><b key={l} style={{color:PT_COLORS[i]}}>{i?', ':''}{l}</b>)}</M> על הגרף</span>}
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
      {results&&!allOk&&<div className="feedback err">יש טעות — בדקו שוב{hint&&<span className="lf-hint2">{hint}</span>}</div>}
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
      {feedback==='err'&&!reveal&&<div key={tries} className="feedback err">לא מדויק — סימנת <Pt x={placed.x} y={placed.y}/>. נסו שוב.
        {ptHint(placed,target)&&<span className="lf-hint2">{ptHint(placed,target)}</span>}</div>}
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
            <DotPoint x={lineDemo.x1} y={lineDemo.y1} r={7} label={`(${lineDemo.x1}, ${lineDemo.y1})`} labelPos="mid" side="left"/>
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
            <RiseRunGuides x1={slopeDemo.x1} y1={slopeDemo.y1} x2={slopeDemo.x2} y2={slopeDemo.y2} dxIn/>
            <DotPoint x={slopeDemo.x1} y={slopeDemo.y1} r={7} label={`(${slopeDemo.x1}, ${slopeDemo.y1})`} labelPos="bottom" side="right"/>
            <DotPoint x={slopeDemo.x2} y={slopeDemo.y2} r={7} label={`(${slopeDemo.x2}, ${slopeDemo.y2})`} labelPos="top"/>
          </Grid>
        </div>
      </div>

      <div style={{marginBottom:26}}>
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

      <div>
        <div className="sec-title">4. נסו בעצמכם</div>
        <div className="lf-try">גררו את הישר כדי להזיז אותו, או גררו את הנקודות <M>A</M> ו-<M>B</M> כדי לשנות את השיפוע. משוואת הישר והשיפוע משתנים יחד איתו.</div>
        <LinePlay mode="slope" Grid={Grid} toSvg={toSvg} fromSvg={fromSvg} Frac={Frac}/>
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
    // (improve2) "x", "2x", "½"… used to pass (NaN is never "> 0.01"): the slope must be a number
    if(!Number.isFinite(m)){setFb({type:'err',msg:<>השיפוע הוא מספר (בלי <M>x</M>): כותבים למשל <M>2</M>, <M>−3</M> או <M>1.5</M>.</>});return;}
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
          {solved&&<RiseRunGuides x1={A.x} y1={A.y} x2={B.x} y2={B.y}/>}
          <DotPoint x={A.x} y={A.y} color="#0d9488" r={7} label={`A(${A.x},${A.y})`} labelPos={A.y>=B.y?'top':'bottom'}/>
          <DotPoint x={B.x} y={B.y} color="#8b5cf6" r={7} label={`B(${B.x},${B.y})`} labelPos={A.y>=B.y?'bottom':'top'}/>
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

// ── PointSlopeEditor: substitute, open brackets, then EqBox to y = mx + b ────
// (EqBox phase 2, 2026-12-07: the old "drag the marked number" step is now the shared EqBox tool)
function PointSlopeEditor({m, px, py, b, onSolved, learn}){
  // Equation after expansion: y + leftC = m*x + rightC
  // leftC = -py,  rightC = -m*px
  // Goal (EqBox goal 'slope'): y = m*x + (rightC - leftC) = y = m*x + b
  const leftC=-py;
  const rightC=-(m*px);
  const newRightC=rightC-leftC; // = b

  const [phase,setPhase]=useState('sub');
  const [inp,setInp]=useState({y1:'',m:'',x1:''});
  const [subFb,setSubFb]=useState(null);
  const [moved,setMoved]=useState(false);
  const R=useRef({cb:null,t:null});
  R.current.cb=onSolved;
  useEffect(()=>()=>clearTimeout(R.current.t),[]);

  function checkSub(){
    // (improve2) "+3", "3/1" count; "2abc" no longer counts as 2
    const y1v=parseSlopeInput(inp.y1),mv=parseSlopeInput(inp.m),x1v=parseSlopeInput(inp.x1);
    // the classic mistakes get their reason: x₁ and y₁ swapped, or the sign of the point flipped
    // because the formula already has a minus ("y − (−3)" → typed 3)
    if(y1v===px&&x1v===py&&px!==py){setSubFb({type:'err',msg:<>החלפתם בין <M>x₁</M> ל-<M>y₁</M>: בנקודה <M>(x₁, y₁)</M> המספר הראשון הוא <M>x₁</M> והשני הוא <M>y₁</M>.</>});return;}
    const flip=(n,v)=><>שימו לב לסימן: <M>{n}</M> הוא המספר מהנקודה כמו שהוא, <M>{n} = {fmtN(v)}</M>. את המינוס שלפניו כבר כתוב בנוסחה.</>;
    if(y1v!==py){setSubFb({type:'err',msg:py!==0&&y1v===-py?flip('y₁',py):<><M>y₁</M> הוא שיעור ה-y של הנקודה: <M>y₁ = {fmtN(py)}</M></>});return;}
    if(!(Math.abs(mv-m)<=0.01)){setSubFb({type:'err',msg:<><M>m</M> הוא השיפוע: <M>m = {fmtN(m)}</M></>});return;}
    if(x1v!==px){setSubFb({type:'err',msg:px!==0&&x1v===-px?flip('x₁',px):<><M>x₁</M> הוא שיעור ה-x של הנקודה: <M>x₁ = {fmtN(px)}</M></>});return;}
    setSubFb({type:'ok',msg:'הצבה נכונה!'});
    // (improve 2026-12-11) also when y₁ = 0: the opened equation is shown (EqBox finds it already in the form)
    setTimeout(()=>setPhase('solve'),700);
  }
  // EqBox reached y = mx + b: show it a moment, then the page's next step
  function solvedBox(){
    setMoved(true);
    R.current.t=setTimeout(()=>{R.current.cb&&R.current.cb();},900);
  }

  // display helpers (board #117: a real minus "−", and "x" / "−x" instead of "1x" / "-1x")
  function cs(c){
    if(c===0)return '';
    return c>0?' + '+c:' − '+Math.abs(c);
  }
  const mxTxt=mx(m);
  // the expanded equation as EqBox input, e.g. "y-2=3x-6"
  const sg=c=>c===0?'':c>0?'+'+c:'-'+Math.abs(c);
  const eqStr=`y${sg(leftC)}=${m===1?'':m===-1?'-':m}x${sg(rightC)}`;
  function setIn(k,v){setInp(p=>({...p,[k]:v}));setSubFb(null);}
  function cell(k,lbl){
    return<span className="lf-cell">
      <input className="math-input" value={inp[k]} onChange={e=>setIn(k,e.target.value)} dir="ltr" inputMode="text"/>
      <i>{lbl}</i>
    </span>;
  }

  if(phase==='sub'){
    return(<div className="lf-ps">
      <Worked open={learn} title="מאיפה הנוסחה? דוגמה פתורה">
        <div className="lf-ex-say"><M>(x₁, y₁)</M> היא הנקודה הנתונה, <span className="lf-nb">ו-<M>(x, y)</M></span> היא כל נקודה אחרת על הישר. השיפוע בין שתי הנקודות הוא <M>m</M>:</div>
        <div className="lf-formula" dir="ltr"><i>m</i><span className="lf-op">=</span><Frac n={<>y − y₁</>} d={<>x − x₁</>}/></div>
        <div className="lf-ex-say">כופלים את שני האגפים <span className="lf-nb">ב-<M>(x − x₁)</M></span> ומקבלים את הנוסחה <M>y − y₁ = m · (x − x₁)</M>.</div>
        <div className="lf-ex-gap"/>
        <div className="lf-ex-say">לדוגמה, <M>m = 2</M> והישר עובר דרך <Pt x={1} y={3}/>, כלומר <M>x₁ = 1</M> <span className="lf-nb">ו-<M>y₁ = 3</M>:</span></div>
        <ExRow eq="y − 3 = 2 · (x − 1)" op="פותחים סוגריים"/>
        <ExRow eq="y − 3 = 2x − 2" op={<>מוסיפים <M>3</M> לשני האגפים</>}/>
        <ExRow eq="y = 2x + 1" end={<><M>m = 2</M> ו-<M>b = 1</M></>}/>
      </Worked>
      <div className="lf-ps-say">הציבו את הנתונים בנוסחה:</div>
      <div className="lf-formula lf-ps-rule"><M>y − y₁ = m · (x − x₁)</M></div>
      <div className="lf-ansrow lf-ps-row" dir="ltr">
        <span className="lf-side"><span>y −</span>{cell('y1','y₁')}</span>
        <span className="lf-side"><span>=</span>{cell('m','m')}<span>· (x −</span>{cell('x1','x₁')}<span>)</span></span>
      </div>
      {subFb&&<div className={`feedback ${subFb.type}`}>{subFb.msg}</div>}
      {subFb?.type!=='ok'&&<div className="actions lf-center">
        <button className="btn btn-primary" onClick={checkSub}
          disabled={!inp.y1||!inp.m||!inp.x1}>בדוק הצבה</button></div>}
    </div>);
  }

  // solve phase — expanded: y + leftC = m*x + rightC, then EqBox until y = mx + b
  return(<div className="lf-ps lf-ps-solve">
    <div className="lf-ps-say">פתחנו סוגריים:</div>
    <div className="lf-formula lf-ps-rule"><M>y{cs(leftC)} = {mxTxt}{cs(rightC)}</M></div>
    <EqBox key={eqStr} equation={eqStr} goal="slope" chips={['y','x']} bare tone="topic"
      showDone={false} onSolved={solvedBox}/>
    {moved&&<div className="feedback ok"><M>y = {mxTxt}{cs(newRightC)}</M> ✓</div>}
  </div>);
}

// (improve2 2026-12-11) the forms the practice really uses: m written last, −x, no b, x alone
const LINE_FORMS=[
  {eq:'y = 4 − 2x',m:-2,b:4,why:<><M>m</M> כתוב אחרי המספר, ועדיין זה המספר שכופל את <M>x</M>, עם המינוס.</>},
  {eq:'y = −x + 5',m:-1,b:5,why:<><M>−x</M> פירושו <M>−1 · x</M>.</>},
  {eq:'y = 3x',m:3,b:0,why:<>אין מספר שעומד לבד, לכן <M>b = 0</M>: הישר עובר בראשית הצירים.</>},
  {eq:'y = x − 6',m:1,b:-6,why:<><M>x</M> לבד פירושו <M>1 · x</M>, ו-<M>b</M> כולל את המינוס.</>},
];
function LineFormsTable(){
  return(
    <div className="lf-forms" role="table" aria-label="דוגמאות לזיהוי m ו-b">
      {LINE_FORMS.map(f=>(
        <div key={f.eq} className="lf-form" role="row">
          <span className="lf-form-eq lf-m" dir="ltr" role="cell">{f.eq}</span>
          <span className="lf-form-vals" dir="ltr" role="cell"><b className="lf-form-m">m = {fmtN(f.m)}</b><b className="lf-form-b">b = {fmtN(f.b)}</b></span>
          <span className="lf-form-why" role="cell">{f.why}</span>
        </div>
      ))}
    </div>
  );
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
            <DotPoint x={dx0} y={dy0} r={8} color="#f59e0b" label={`(0, ${demo.b})`} labelPos="bottom"/>
          </Grid>
        </div>
      </div>

      <div style={{marginTop:26}}>
        <div className="sec-title">5. איך מזהים את m ואת b?</div>
        <div className="def-box">
          <M>m</M> הוא המספר שכופל את <M>x</M>, יחד עם הסימן שלפניו, ו-<M>b</M> הוא המספר שעומד לבד, יחד עם הסימן שלפניו.
          הסדר במשוואה לא משנה.
        </div>
        <LineFormsTable/>
        <div className="lf-task-note">בפרק 3 כתבנו <M>y = ax + b</M>: ה-<M>a</M> שם הוא ה-<M>m</M> כאן, השיפוע (קצב השינוי).</div>
      </div>

      <div style={{marginTop:26}}>
        <div className="sec-title">6. נסו בעצמכם</div>
        <div className="lf-try">גררו את הנקודה הכתומה על ציר y (היא <M>b</M>) ואת הנקודה הסגולה (היא קובעת את <M>m</M>), או לחצו על − ו-+.</div>
        <LinePlay mode="mb" Grid={Grid} toSvg={toSvg}/>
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
// a wrong m / b: name the classic mistake — m and b swapped, or a sign dropped (improve 2026-12-11)
function mbHint(mv,bv,m,b){
  if(mv===b&&bv===m&&m!==b)return'נראה שהחלפתם בין m ל-b: m הוא המספר שכופל את x, ו-b הוא המספר שעומד לבד.';
  if(mv===-m&&bv===b)return'שימו לב לסימן: m כולל את הסימן שלפני ה-x.';
  if(mv===m&&bv===-b&&b!==0)return'שימו לב לסימן: b כולל את הסימן שלפניו.';
  return null;
}
// (improve2) what the student typed is not a number at all: "2x" in m, "(0, −3)" in b — say what goes in the box
function mbInputHint(vals){
  const t=v=>String(v).replace(/[−–]/g,'-').replace(/\s+/g,'');
  const m=t(vals.m),b=t(vals.b);
  if(/x/i.test(m))return<>כותבים ב-<M>m</M> רק את המספר שכופל את <M>x</M>, בלי <M>x</M>. כש-<M>x</M> עומד לבד, <M>m = 1</M>, וכשכתוב <M>−x</M>, <M>m = −1</M>.</>;
  const pt=b.match(/^\(?([+-]?\d+),([+-]?\d+)\)?$/);
  if(pt)return<>ב-<M>b</M> כותבים מספר אחד: ה-<M>y</M> של נקודת החיתוך <M>(0, b)</M>. למשל, אם הנקודה היא <M>({fmtN(+pt[1])}, {fmtN(+pt[2])})</M>, אז <M>b = {fmtN(+pt[2])}</M>.</>;
  if(/x/i.test(b))return<>ב-<M>b</M> כותבים רק את המספר שעומד לבד, בלי <M>x</M>.</>;
  return null;
}
function ChapterIdEq(){
  // 30% of the lines are written "y = b + mx" (e.g. y = 4 − 2x): m is the number with x, wherever it stands
  function eqStr(m,b,flip){
    const mPart=m===1?'x':m===-1?'-x':`${m}x`;
    if(flip)return`y = ${b} ${m<0?'−':'+'} ${Math.abs(m)===1?'':Math.abs(m)}x`;
    let s=`y = ${mPart}`;
    if(b>0)s+=` + ${b}`;
    else if(b<0)s+=` − ${Math.abs(b)}`;
    return s;
  }
  function genQ(){
    const m=rndNonZero(-5,5),b=rnd(-6,6);
    return{m,b,flip:b!==0&&Math.random()<0.3};
  }
  const [q,setQ]=useState(genQ);
  const [vals,setVals]=useState({m:'',b:''});
  const [feedback,setFeedback]=useState(null);
  function setV(k,v){setVals(p=>({...p,[k]:v}));setFeedback(null);}
  function check(){
    const ih=mbInputHint(vals);
    if(ih){setFeedback({type:'err',msg:ih});return;}
    const mv=parseSlopeInput(vals.m), bv=parseDeltaInput(vals.b);
    const h=mbHint(mv,bv,q.m,q.b);
    if(h){setFeedback({type:'err',msg:h});return;}
    if(mv!==q.m){setFeedback({type:'err',msg:<>השיפוע לא נכון. במשוואה <M>y=mx+b</M>, השיפוע הוא המקדם של x: <M>m = {fmtN(q.m)}</M></>});return;}
    if(bv!==q.b){setFeedback({type:'err',msg:<>נקודת החיתוך לא נכונה. b הוא האיבר החופשי במשוואה: <M>b = {fmtN(q.b)}</M></>});return;}
    setFeedback({type:'ok',msg:'מצוין! זיהית נכון את השיפוע ונקודת החיתוך'});
  }
  function next(){setQ(genQ());setVals({m:'',b:''});setFeedback(null);}
  return(
    <div className="card">
      <div className="task-title">שלב 6 — זיהוי שיפוע וחיתוך ממשוואה</div>
      <Task given={<span>משוואת ישר: <span className="lf-eqbig lf-m" dir="ltr">{eqStr(q.m,q.b,q.flip).replace(/-/g,'−')}</span></span>}
        lbl="זהו" find={<span>את השיפוע <M>m</M> ואת <M>b</M> (הישר חותך את ציר ה-y בנקודה <M>(0, b)</M>)</span>}/>
      <MBFields vals={vals} setV={setV} disabled={feedback?.type==='ok'}/>
      {feedback&&<div className={`feedback ${feedback.type}`}>{feedback.msg}</div>}
      {feedback?.type==='ok'&&<LinePlay mode="view" Grid={Grid} toSvg={toSvg} m={q.m} b={q.b}/>}
      <div className="actions lf-center">
        {feedback?.type!=='ok'&&<button className="btn btn-primary" onClick={check} disabled={!vals.m||!vals.b}>בדוק</button>}
        {feedback?.type==='ok'&&<button className="btn btn-primary" onClick={next}>הבא ›</button>}
      </div>
    </div>
  );
}

// ── Sub-chapter: Rearrange an unsorted equation (same operation on both sides, in the shared
//    EqBox tool since phase 2, 2026-12-07), then identify m and b ────────────────────────────────
function ChapterRearrangeIdEq(){
  function genQ(){
    const m=rndNonZero(-5,5);
    const b=rnd(-6,6);
    function T(type,num){return num===0?null:rqMkTerm(type,num);}
    function ensure(side){return side.length?side:[rqMkTerm('const',0)];}
    // (improve 2026-12-11) "y = b + mx" was already y = mx + b for the tool (1 in 5 exercises): it is now
    // "y + c = (b + c) + mx", with a number on both sides; added "mx − y = −b" and "3y = …"
    const k=pick([2,3]);
    const c=rndNonZero(-5,5);
    const variantBuilders=[
      ()=>({left:ensure([T('y',1),T('x',-m)].filter(Boolean)),right:ensure([T('const',b)].filter(Boolean))}),
      ()=>({left:ensure([T('x',-m),T('y',1)].filter(Boolean)),right:ensure([T('const',b)].filter(Boolean))}),
      ()=>({left:ensure([T('y',1),T('const',c)].filter(Boolean)),right:ensure([T('const',b+c),T('x',m)].filter(Boolean))}),
      ()=>({left:ensure([T('y',-1)].filter(Boolean)),right:ensure([T('x',-m),T('const',-b)].filter(Boolean))}),
      ()=>({left:ensure([T('y',k)].filter(Boolean)),right:ensure([T('x',k*m),T('const',k*b)].filter(Boolean))}),
      ()=>({left:ensure([T('x',m),T('y',-1)].filter(Boolean)),right:ensure([T('const',-b)].filter(Boolean))}),
    ];
    return{m,b,initial:pick(variantBuilders)()};
  }

  const [q,setQ]=useState(genQ);
  const [run,setRun]=useState(0);          // a new exercise starts EqBox over (the same equation can come twice)
  const [solved,setSolved]=useState(false);
  const [vals,setVals]=useState({m:'',b:''});
  const [feedback,setFeedback]=useState(null);
  const eqIn=useMemo(()=>rqEqInput(q.initial),[q]);

  function setV(k,v){setVals(p=>({...p,[k]:v}));setFeedback(null);}
  function check(){
    const ih=mbInputHint(vals);
    if(ih){setFeedback({type:'err',msg:ih});return;}
    const mv=parseSlopeInput(vals.m), bv=parseDeltaInput(vals.b);
    const h=mbHint(mv,bv,q.m,q.b);
    if(h){setFeedback({type:'err',msg:h});return;}
    if(mv!==q.m){setFeedback({type:'err',msg:<>השיפוע לא נכון. <M>m = {fmtN(q.m)}</M></>});return;}
    if(bv!==q.b){setFeedback({type:'err',msg:<>נקודת החיתוך לא נכונה. <M>b = {fmtN(q.b)}</M></>});return;}
    setFeedback({type:'ok',msg:'מצוין! סידרת נכון וזיהית את השיפוע ונקודת החיתוך'});
  }
  function next(){
    setQ(genQ());setRun(r=>r+1);setSolved(false);
    setVals({m:'',b:''});setFeedback(null);
  }

  return(
    <div className="card">
      <div className="task-title">שלב 7 — סידור משוואה וזיהוי שיפוע וחיתוך</div>
      <Task given={<span>המשוואה <span className="lf-eqbig lf-m" dir="ltr">{prettyEq(eqIn)}</span> אינה בצורה <M>y = mx + b</M>.</span>}
        lbl="משימה" find={<span>בצעו את אותה פעולה על שני האגפים (בדיוק כמו בפתרון
        משוואות) עד שתגיעו לצורה הזו, ואז זהו את השיפוע <M>m</M> ואת נקודת החיתוך עם ציר ה-y.</span>}/>
      <Worked open={run===0}>
        <ExRow eq="2x + y = 5" op={<>מחסירים <M>2x</M> משני האגפים</>}/>
        <ExRow eq="y = −2x + 5" end={<>זו הצורה <M>y = mx + b</M>, לכן <M>m = −2</M> ו-<M>b = 5</M></>}/>
        <div className="lf-ex-gap"/>
        <ExRow eq="3y = 6x − 9" op={<>מחלקים את שני האגפים <span className="lf-nb">ב-<M>3</M></span> (כל איבר מתחלק <span className="lf-nb">ב-<M>3</M></span>)</>}/>
        <ExRow eq="y = 2x − 3" end={<><M>m = 2</M> ו-<M>b = −3</M></>}/>
      </Worked>

      <EqBox key={run} equation={eqIn} goal="slope" chips={['y','x']} bare tone="topic"
        showDone={false} onSolved={()=>setSolved(true)}/>

      {solved&&<>
        <div className="feedback ok" style={{marginBottom:6}}>המשוואה מסודרת! עכשיו זהו את השיפוע ואת נקודת החיתוך.</div>
        <MBFields vals={vals} setV={setV} disabled={feedback?.type==='ok'}/>
        {feedback&&<div className={`feedback ${feedback.type}`}>{feedback.msg}</div>}
        {feedback?.type==='ok'&&<LinePlay mode="view" Grid={Grid} toSvg={toSvg} m={q.m} b={q.b}/>}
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
  return<span className="lf-m lf-eqbig" dir="ltr">y = {mx(m)}{c}</span>;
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
  const [round,setRound]=useState(0);   // improve2: the solved example is open on the first exercise only

  function handleClick(e){
    if(ptFb?.type==='ok')return;
    const rect=e.currentTarget.getBoundingClientRect();
    const [rx,ry]=fromSvg((e.clientX-rect.left)*SVG_W/rect.width,(e.clientY-rect.top)*SVG_H/rect.height);
    const cx=snap(rx),cy=snap(ry);
    if(cx<GRID_MIN||cx>GRID_MAX||cy<GRID_MIN||cy>GRID_MAX)return;
    if(cx===q.px&&cy===q.py){setPt(null);setPtFb({type:'info',msg:<>זו הנקודה הנתונה <Pt x={q.px} y={q.py}/>. לחצו על נקודה אחרת על הישר.</>});return;}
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
    else{
      // (improve 2026-12-11) show the check: put x in the equation, the y that comes out is not the point's y
      const yv=q.m_n*pt.x+q.b,bT=q.b===0?'':q.b>0?` + ${q.b}`:` − ${-q.b}`;
      setPtFb({type:'err',msg:<>הנקודה <Pt x={pt.x} y={pt.y}/> לא נמצאת על הישר. מציבים <M>x = {fmtN(pt.x)}</M> במשוואה:
        {' '}<M>y = {fmtN(q.m_n)} · {inSub(pt.x)}{bT} = {fmtN(yv)}</M>, ולא <M>{fmtN(pt.y)}</M>.</>});
    }
  }
  function next(){setQ(genQ());setStep(1);setPt(null);setPtFb(null);setRound(r=>r+1);}

  return(
    <div className="card">
      <div className="task-title">שלב 8 — משוואת ישר לפי שיפוע ונקודה</div>
      {step===1&&<>
        <Task given={<><span>שיפוע: <M>m = {fmtN(q.m_n)}</M></span><span>עובר דרך: <Pt x={q.px} y={q.py}/></span></>}
          lbl="משימה א" find={<span>כתבו את משוואת הישר</span>}/>
        <PointSlopeEditor key={`${q.px},${q.py},${q.m_n}`}
          m={q.m_n} px={q.px} py={q.py} b={q.b} learn={round===0}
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
        {ptFb&&<div className={`feedback ${ptFb.type}`}>{ptFb.msg}{pt&&ptFb.type==='ok'&&<> — <Pt x={pt.x} y={pt.y}/></>}</div>}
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
    let x1,x2;
    do{x1=rnd(-5,4);x2=rnd(-4,5);}while(x2<=x1);   // (improve 2026-12-11) not always A left and B right of the y-axis
    const y1=m_n*x1+b,y2=m_n*x2+b;
    if(y1<GRID_MIN+1||y1>GRID_MAX-1||y2<GRID_MIN+1||y2>GRID_MAX-1)return genQ();
    return{x1,y1,x2,y2,m_n,b};
  }
  const [q,setQ]=useState(genQ);
  const [slopeOk,setSlopeOk]=useState(false);
  const [solved,setSolved]=useState(false);
  const [round,setRound]=useState(0);   // improve2: the solved example is open on the first exercise only

  function next(){setQ(genQ());setSlopeOk(false);setSolved(false);setRound(r=>r+1);}

  return(
    <div className="card">
      <div className="task-title">שלב 9 — משוואת ישר דרך שתי נקודות</div>
      <div className="svg-wrap">
        <Grid>
          <DotPoint x={q.x1} y={q.y1} color="#0d9488" r={8} label={`A(${q.x1},${q.y1})`} labelPos={q.y1>=q.y2?'top':'bottom'}/>
          <DotPoint x={q.x2} y={q.y2} color="#8b5cf6" r={8} label={`B(${q.x2},${q.y2})`} labelPos={q.y1>=q.y2?'bottom':'top'}/>
          {solved&&<LineSeg x1={q.x1} y1={q.y1} x2={q.x2} y2={q.y2} color="#22c55e" width={2.5}/>}
        </Grid>
      </div>
      <Task given={<><Pt name="A" x={q.x1} y={q.y1} cls="lf-c-a"/><Pt name="B" x={q.x2} y={q.y2} cls="lf-c-b"/></>}
        find={<span>משוואת הישר העובר דרך <M>A</M> <span style={{whiteSpace:"nowrap"}}>ו-<M>B</M></span></span>}/>

      <div style={{marginBottom:14}}>
        <div className="lf-part">א. מצאו את השיפוע</div>
        <div className="lf-task-note">אפשר לבחור איזו נקודה תהיה הראשונה, רק לשמור על אותו סדר במונה ובמכנה.</div>
        <SlopeWork key={`${q.x1},${q.y1},${q.x2},${q.y2}`} A={{x:q.x1,y:q.y1}} B={{x:q.x2,y:q.y2}} mN={q.m_n} mD={1}
          okMsg={<>השיפוע: <M>m = {fmtN(q.m_n)}</M></>} onSolved={()=>setSlopeOk(true)}/>
      </div>

      {slopeOk&&<div>
        <div className="lf-part">
          ב. כתבו את משוואת הישר — השתמשו בנקודה <Pt name="A" x={q.x1} y={q.y1}/>
        </div>
        <PointSlopeEditor key={`${q.x1},${q.y1},${q.m_n}`}
          m={q.m_n} px={q.x1} py={q.y1} b={q.b} learn={round===0}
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

// ── Chapter 6 = the old chapters 6 and 7 together (board #149): הסבר / תרגול / משוואה וגרף ─────
const LF_KIT={Grid,toSvg,fromSvg,DotPoint,LineSeg,Task,snap,GRID_MIN,GRID_MAX,SVG_W,SVG_H};
const LINE_TABS=[
  {k:'explain',t:'הסבר',comp:ChapterLineEqIntro},
  {k:'practice',t:'תרגול',comp:ChapterIdEq},
  {k:'graph',t:'משוואה וגרף',comp:()=><LineGraphPractice kit={LF_KIT}/>},
  ...LF_TAB6,
];
function ChapterLineEq(){
  const KEY='mp-lf-ch6-tab';
  const [tab,setTab]=useState(()=>{try{const v=localStorage.getItem(KEY);return LINE_TABS.some(t=>t.k===v)?v:'explain';}catch(e){return'explain';}});
  const top=useRef(null);
  function go(k,scroll){
    setTab(k);
    try{localStorage.setItem(KEY,k);}catch(e){}
    if(scroll){try{top.current.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){}}
  }
  const Comp=LINE_TABS.find(t=>t.k===tab).comp;
  return(
    <div ref={top} className="lf-split">
      <div className="sub-tabs lf-subtabs" role="tablist" aria-label="תת-פרקים">
        {LINE_TABS.map(t=><button key={t.k} type="button" role="tab" aria-selected={tab===t.k}
          className={`sub-tab${tab===t.k?' active':''}`} onClick={()=>go(t.k,false)}>{t.t}</button>)}
      </div>
      <Comp key={tab}/>
      {tab==='explain'&&<div className="actions lf-center"><button className="btn btn-primary" onClick={()=>go('practice',true)}>לתרגול ›</button></div>}
    </div>
  );
}

// ── App shell ─────────────────────────────────────────────────────────────────
const CHAPTERS=[
  {label:'0. מערכת הצירים',comp:Chapter0},
  {label:'1. קריאת נקודות',comp:()=><GeoHost Base={Chapter1} list={LF_MORE[1]}/>},
  {label:'2. סימון נקודות',comp:()=><GeoHost Base={Chapter2} list={LF_MORE[2]}/>},
  {label:'3. מבוא לפונקציות',comp:()=><NewChapter ch={functionsIntro}/>},
  {label:'4. קו ישר ושיפוע',comp:ChapterSlopeIntro},
  {label:'5. חישוב שיפוע',comp:()=><GeoHost Base={Chapter3} list={LF_MORE[5]}/>},
  {label:'6. משוואת y=mx+b',comp:ChapterLineEq},
  {label:'7. סידור וזיהוי',comp:()=><GeoHost Base={ChapterRearrangeIdEq} list={LF_MORE[7]}/>},
  {label:'8. ישר מ-m ונקודה',comp:()=><GeoHost Base={Chapter5} list={LF_MORE[8]}/>},
  {label:'9. ישר מ-2 נקודות',comp:()=><GeoHost Base={Chapter6} list={LF_MORE[9]}/>},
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
lfKit.current = LF_KIT;   // the graph parts for the lazy "תרגול נוסף" types (./lf-kit.js)
export default App;
