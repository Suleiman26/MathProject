'use client';
/* Local-only preview of EqBox (src/components/eqbox/EqBox.jsx): one live demo per config row of the
   spec (design/eq-tools/eqbox-spec.md), each with a few equations and the callbacks it sends. /dev/eqbox */
import { useState } from 'react';
import EqBox from '@/components/eqbox/EqBox';

const DEMOS = [
  { id: 'value', title: 'x = מספר', used: 'equation-solver · intersection 1 · equations-advanced · quadrilaterals · similar-triangles · circle',
    props: {}, list: ['2x+3=5x-1', '3x-4=x+6', '0.5x+1=2.25'], code: '<EqBox equation="2x+3=5x-1" onSolved={…} />' },
  { id: 'letter', title: 'נעלם בכל אות', used: 'equation-solver (אחרי 3 סבבים) · quadrilaterals',
    props: {}, list: ['4m-1=3m+6', '3a+7=a-5', '10=2k-4'], code: '<EqBox equation="4m-1=3m+6" />' },
  { id: 'slope', title: 'שתי אותיות: y = mx + b', used: 'linear-function 9–10',
    props: { goal: 'slope', chips: ['y', 'x'] }, list: ['2y-4x=6', 'y-2=3x-6', '3y+6x=9'], code: '<EqBox equation="2y-4x=6" goal="slope" chips={["y","x"]} />' },
  { id: 'zero', title: 'איברי x²: … = 0', used: 'quadratic-solver שלב 1 · intersection 2 · equations-advanced 5',
    props: { goal: 'zero', chips: ['x²', 'x'] }, list: ['3x²-6x-4=2x²-2x-4', 'x²+5=3x+1', '2x²+3x=x²+10'], code: '<EqBox equation="3x²-6x-4=2x²-2x-4" goal="zero" chips={["x²","x"]} />' },
  { id: 'square', title: 'x² = מספר', used: 'quadratic-solver בידוד x² · circle (r² = 25)',
    props: { goal: 'square' }, list: ['2x²-8=42', 'πr²=25π', '3x²+1=x²+19'], code: '<EqBox equation="2x²-8=42" goal="square" />' },
  { id: 'frac', title: 'שברים במשוואה', used: 'equations-advanced 4–7',
    props: {}, list: ['(x+1)/3 + x/2 = 4', '(x-2)/4 = (x+1)/6', 'x/2 + x/3 = 5'], code: '<EqBox equation="(x+1)/3 + x/2 = 4" />' },
  { id: 'pi', title: 'π כגורם', used: 'circle',
    props: { pi: true }, list: ['2πr=14π', '2πr+4π=20π', 'πr=9π'], code: '<EqBox equation="2πr=14π" pi />' },
  { id: 'cross', title: 'פרופורציה: הכפלה בהצלבה', used: 'similar-triangles',
    props: { cross: true }, list: ['2/4=6/x', '3/x=9/12', '(x+2)/5=3/4'], code: '<EqBox equation="2/4=6/x" cross />' },
  { id: 'den', title: 'נעלם במכנה: כפל במכנה', used: 'equations-advanced 4 (רמה 3) · 5 · 7',
    props: { cross: false }, list: ['6/(x+2) + 1 = 3', 'x + 6/x = 5', '2/(x-1) + 3/(x+2) = 1', '(x+1)/(x+3) = -2/(x+3) + 2'], code: '<EqBox equation="6/(x+2) + 1 = 3" cross={false} />' },
  { id: 'clear', title: 'עד שאין נעלם במכנה', used: 'equations-advanced 7 (רמה 2, שלב 1)',
    props: { goal: 'clear', cross: false }, list: ['(x+3)²/x = 16', '(x+4)(x-4)/x = 6'], code: '<EqBox equation="(x+3)²/x = 16" goal="clear" cross={false} />' },
  { id: 'whole', title: 'מקדמים שלמים בלבד', used: 'quadratic-solver שלב 1 · intersection 2',
    props: { goal: 'zero', chips: ['x²', 'x'], whole: true }, list: ['3x²+4x=2x²+1', '4x²+2x=2x²+8'], code: '<EqBox equation="3x²+4x=2x²+1" goal="zero" whole />' },
  { id: 'greek', title: 'אות יוונית', used: 'circle (θ)',
    props: { pi: true }, list: ['2θ + 10 = 70', '12πθ/360 = 3π'], code: '<EqBox equation="12πθ/360 = 3π" />' },
  { id: 'special', title: 'אין פתרון / אינסוף פתרונות', used: 'intersection 1 · equations-advanced',
    props: {}, list: ['2x+3=2x+5', '3(x+1)=3x+3', '4x-1=2(2x+3)'], code: '<EqBox equation="2x+3=2x+5" /> // special="ask"' },
];

const S = {
  main: { maxWidth: 680, margin: '0 auto', padding: '18px 16px 80px', fontFamily: 'var(--font, Rubik, system-ui)', color: '#1c1b19' },
  sec: { margin: '30px 0 0' },
  h2: { fontSize: 19, fontWeight: 700, margin: '0 0 2px' },
  used: { fontSize: 13, color: '#7d7a72', margin: '0 0 8px', lineHeight: 1.5 },
  code: { direction: 'ltr', textAlign: 'left', fontSize: 12, color: '#4f4d48', background: '#efede8', borderRadius: 10, padding: '6px 10px', margin: '0 0 10px', overflowX: 'auto', whiteSpace: 'nowrap' },
  row: { display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 10px' },
  log: { fontSize: 12.5, color: '#4f4d48', margin: '8px 2px 0', lineHeight: 1.6, minHeight: 20 },
};
const chip = (on) => ({ minHeight: 36, padding: '0 12px', borderRadius: 999, border: `1px solid ${on ? '#0d9488' : '#d6d3cc'}`, background: on ? '#0d9488' : '#fff', color: on ? '#fff' : '#4f4d48', fontSize: 13.5, fontWeight: 600, direction: 'ltr', cursor: 'pointer', fontFamily: 'inherit' });

function Demo({ d }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [log, setLog] = useState('');
  const eq = d.list[i];
  return (
    <section style={S.sec} id={`d-${d.id}`} data-demo={d.id}>
      <h2 style={S.h2}>{d.title}</h2>
      <p style={S.used}>{d.used}</p>
      <div style={S.code}>{d.code}</div>
      <div style={S.row}>
        {d.list.map((s, j) => <button type="button" key={s} style={chip(j === i)} onClick={() => { setI(j); setN((x) => x + 1); setLog(''); }}>{s}</button>)}
        <button type="button" style={chip(false)} onClick={() => { setN((x) => x + 1); setLog(''); }}>↺</button>
      </div>
      <EqBox key={`${eq}#${n}`} equation={eq} {...d.props}
        onStep={(s, all) => setLog(`onStep #${all.length - 1} (${s.kind}): ${s.eq}`)}
        onSolved={(r, steps) => setLog(`onSolved: ${JSON.stringify({ ...r, exact: undefined })} · ${steps.length} שורות`)} />
      <p style={S.log} dir="ltr" data-log="">{log}</p>
    </section>
  );
}

function Playground() {
  const [src, setSrc] = useState('3(x-2) = x + 4');
  const [goal, setGoal] = useState('value');
  const [eq, setEq] = useState(src);
  const [n, setN] = useState(0);
  return (
    <section style={S.sec} id="d-play">
      <h2 style={S.h2}>משוואה מכל מחרוזת</h2>
      <p style={S.used}>הקלידו משוואה (המפרש הבטוח, בלי eval) ובחרו מטרה</p>
      <div style={{ ...S.row, alignItems: 'center' }}>
        <input value={src} onChange={(e) => setSrc(e.target.value)} dir="ltr" aria-label="משוואה"
          style={{ flex: '1 1 220px', minHeight: 44, borderRadius: 12, border: '1.5px solid #d6d3cc', padding: '0 12px', fontSize: 17, fontFamily: 'inherit' }} />
        {['value', 'square', 'zero', 'slope'].map((g) => <button type="button" key={g} style={chip(goal === g)} onClick={() => setGoal(g)}>{g}</button>)}
        <button type="button" style={{ ...chip(true), minHeight: 44 }} onClick={() => { setEq(src); setN((x) => x + 1); }}>טען</button>
      </div>
      <EqBox key={`${eq}#${n}#${goal}`} equation={eq} goal={goal} />
    </section>
  );
}

export default function EqBoxLab() {
  return (
    <main dir="rtl" style={S.main}>
      <h1 style={{ fontSize: 22, margin: '6px 0 4px' }}>EqBox — כלי המשוואות המשותף</h1>
      <p style={{ ...S.used, fontSize: 14 }}>אותה פעולה על שני האגפים. דמו חי לכל שורה בטבלת ההגדרות (design/eq-tools/eqbox-spec.md).</p>
      <nav style={{ ...S.row, marginTop: 10 }}>
        {DEMOS.map((d) => <a key={d.id} href={`#d-${d.id}`} style={{ ...chip(false), display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>{d.title}</a>)}
      </nav>
      {DEMOS.map((d) => <Demo key={d.id} d={d} />)}
      <Playground />
    </main>
  );
}
