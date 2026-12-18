'use client';
/* /dev/geokit, K0b part: the six interaction primitives live (Handle, Slider, TapLayer, NumLine, Bins, Pieces), each
   with every state side by side (idle · focus · dragging · snapped · locked · right · wrong). Samples only, not
   exercises of the site. The live figures come from src/components/geo/live-samples.js (the same builders the tests
   drag over random paths). */
import React, { useMemo, useState } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import Readout from '@/components/geo/Readout';
import Handle, { HandleDot } from '@/components/geo/Handle';
import Slider from '@/components/geo/Slider';
import TapLayer from '@/components/geo/TapLayer';
import NumLine from '@/components/geo/NumLine';
import Bins from '@/components/geo/Bins';
import Pieces from '@/components/geo/Pieces';
import { binsCheck, fitSlot, poseApply } from '@/components/geo/interact-core';
import { LAT, latOk, latFig, ISO_D, isoDFig, isoDRead, FOLD, foldFig, APEX, apexFig } from '@/components/geo/live-samples';

const PAD = 30;
const STATES = [['idle', 'רגיל'], ['focus', 'מוקד (מקלדת)'], ['dragging', 'בגרירה'], ['snapped', 'נצמד'], ['locked', 'נעול'], ['ok', 'נכון'], ['bad', 'שגוי']];

function Check({ onClick, children = 'בדיקה' }) {
  return <button type="button" className="btn gkv-check" onClick={onClick}>{children}</button>;
}
function Msg({ r, ok, bad }) {
  if (!r) return null;
  return <p className={`fb ${r === 'ok' ? 'ok' : 'err'} gkv-fb`}>{r === 'ok' ? ok : bad}</p>;
}
function Strip({ children }) { return <div className="gkv-states">{children}</div>; }
function Tile({ name, children }) { return <figure className="gkv-tile">{children}<figcaption>{name}</figcaption></figure>; }

/* ── Handle ────────────────────────────────────────────────────────────── */
function LatticeDemo() {
  const [P, setP] = useState(LAT.start);
  const [res, setRes] = useState(null);
  const live = useMemo(() => latFig(P), [P]);
  const right = live.angles.right.some(Boolean);
  const check = () => setRes(right ? 'ok' : 'bad');
  const deg = live.angles.deg;
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">גררו קודקוד על הנקודות עד שיהיה במשולש זווית ישרה.</p>
      <GeoFig fig={live.fig} h={240} pad={PAD} paper="dots" label="משולש על נייר נקודות, שלושה קודקודים שאפשר לגרור">
        {(L) => ['A', 'B', 'C'].map((v, i) => (
          <Handle
            key={v} L={L} at={P[v]} c={{ kind: 'lattice', box: LAT.box }} accept={(q) => latOk({ ...P, [v]: q })}
            onMove={(q) => { setRes(null); setP((o) => ({ ...o, [v]: q })); }} onCheck={check} hint={v === 'C'}
            label={`קודקוד ${v}`} valueText={`${v} (${P[v][0]}, ${P[v][1]}), זווית ${deg[i]} מעלות`}
            result={res === 'ok' && live.angles.right[i] ? 'ok' : res === 'bad' ? 'bad' : undefined}
          />
        ))}
      </GeoFig>
      <Readout items={[
        ...['A', 'B', 'C'].map((v, i) => ({ id: `a${v}`, name: `∢${v}`, value: `${deg[i]}°`, tone: live.angles.right[i] ? 'a' : 'ink', ch: 4 })),
        ...live.sides.map((s) => ({ id: s.a + s.b, name: s.a + s.b, value: s.text, tone: 'ink', ch: 4 })),
      ]} />
      <p className="gkv-sum" dir="rtl">סכום הזוויות: <b dir="ltr">{deg.join(' + ')} = {deg.reduce((a, b) => a + b, 0)}°</b></p>
      <Check onClick={check} />
      <Msg r={res} ok="יש זווית ישרה: הסימון ┘ מופיע רק כשהיא בדיוק 90°" bad="עוד אין זווית של בדיוק 90°" />
    </div>
  );
}
function SlideDDemo() {
  const [dx, setDx] = useState(3);
  const [res, setRes] = useState(null);
  const fig = useMemo(() => isoDFig(dx), [dx]);
  const r = isoDRead(dx);
  const check = () => setRes(dx === 6.5 ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">הזיזו את D על BC עד ש-AD יחצה את הזווית A.</p>
      <GeoFig fig={fig} h={240} pad={PAD} label="משולש 13 14 15, הנקודה D זזה על BC">
        {(L) => (
          <Handle
            L={L} at={[dx, 0]} c={ISO_D.line} magnets={ISO_D.magnets} onMove={(q) => { setRes(null); setDx(q[0]); }} onCheck={check}
            label="הנקודה D על BC" valueText={`BD ${r.BD}, DC ${r.DC}`} hintDir={[1, 0]} result={res || undefined}
          />
        )}
      </GeoFig>
      <Readout items={[
        { id: 'bd', name: 'BD', value: r.BD, tone: 'ink', ch: 4 }, { id: 'dc', name: 'DC', value: r.DC, tone: 'ink', ch: 4 },
        { id: 'l', name: '∢BAD', value: `${r.BAD}°`, tone: 'a', ch: 5 }, { id: 'r', name: '∢DAC', value: `${r.DAC}°`, tone: 'a', ch: 5, badge: r.same ? '=' : '≠' },
      ]} />
      <Check onClick={check} />
      <Msg r={res} ok="נכון: הזוויות ב-A שוות, ו-BD : DC = 13 : 15" bad="הזוויות ב-A עוד לא שוות" />
    </div>
  );
}
function FoldDemo() {
  const [bx, setBx] = useState(FOLD.from[0]);
  const [res, setRes] = useState(null);
  const fig = useMemo(() => foldFig(bx), [bx]);
  const check = () => setRes(bx === FOLD.to[0] ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">קפלו לאורך הגובה AM: גררו את B עד שינחת על C.</p>
      <GeoFig fig={fig} h={240} pad={PAD} states={{ flap: res === 'ok' ? 'ok' : 'selected' }} label="משולש שווה שוקיים, מקפלים לאורך הגובה">
        {(L) => (
          <Handle
            L={L} at={[bx, 0]} c={{ kind: 'line', a: FOLD.from, b: FOLD.to, step: 0.25 }} magnets={[{ id: 'C', p: FOLD.to }]}
            onMove={(q) => { setRes(null); setBx(q[0]); }} onCheck={check} label="הקודקוד B" valueText={bx === FOLD.to[0] ? 'B על C' : 'B בדרך'}
            result={res === 'bad' ? 'bad' : undefined} badgeAt={[0, -20]}
          />
        )}
      </GeoFig>
      <Check onClick={check} />
      <Msg r={res} ok="B נחת על C: הקיפול מראה AB = AC ו-∢B = ∢C" bad="B עוד לא על C" />
    </div>
  );
}
function HandleStates() {
  return (
    <Strip>
      {STATES.map(([k, n]) => (
        <Tile key={k} name={n}>
          <svg className="gkv-mini" viewBox="0 0 120 72" role="img" aria-label={`ידית, מצב ${n}`}>
            <line className="gk-ln gk-ln--main" x1="14" y1="54" x2="106" y2="54" />
            <line className="gk-ln gk-ln--helper" x1="60" y1="54" x2="44" y2="16" />
            <g className="gk-hd gkv-hd" transform="translate(60 54)"><HandleDot look={k} hint={k === 'idle'} /></g>
          </svg>
        </Tile>
      ))}
    </Strip>
  );
}

/* ── Slider ────────────────────────────────────────────────────────────── */
function SliderDemo() {
  const [a, setA] = useState(70);
  const [res, setRes] = useState(null);
  const fig = useMemo(() => apexFig(a), [a]);
  const check = () => setRes(a === 92 ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">מה זווית הראש השלמה הקטנה ביותר שבה המשולש כבר קהה זווית?</p>
      <GeoFig fig={fig} h={200} pad={PAD} label={`משולש שווה שוקיים, זווית הראש ${a} מעלות`} />
      <Slider label="זווית הראש" value={a} min={APEX.min} max={APEX.max} step={APEX.step}
        fmt={(v) => `${v}°`} onChange={(v) => { setRes(null); setA(v); }} onCheck={check} result={res || undefined}
      />
      <Check onClick={check} />
      <Msg r={res} ok="נכון: 92° (בצעדים של 2°, כך שזוויות הבסיס שלמות)" bad="עוד לא: בדקו מתי זווית הראש עוברת את 90°" />
    </div>
  );
}
function SliderStates() {
  return (
    <div className="gkv-sl-states">
      {STATES.map(([k, n]) => (
        <Tile key={k} name={n}><Slider label="אורך" value={k === 'snapped' ? 12 : 7} min={0} max={24} magnets={[12]} look={k} fmt={String} ends={false} /></Tile>
      ))}
    </div>
  );
}

/* ── TapLayer ──────────────────────────────────────────────────────────── */
const TAP_FIG = {
  points: { A: [4, 7], B: [0, 0], C: [11, 0], H: [4, 0] },
  polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
  segs: [{ a: 'A', b: 'H', kind: 'helper' }],
  sides: [{ a: 'A', b: 'H', value: '7' }, { a: 'B', b: 'C', value: '11' }],
  angles: [{ id: 'aH', v: 'H', a: 'C', b: 'A', right: true }],
};
const TAP_TARGETS = [
  { id: 's:AB', name: 'AB' }, { id: 's:BC', name: 'BC' }, { id: 's:AC', name: 'AC' }, { id: 's:AH', name: 'AH' },
  { id: 'p:A', name: 'A' }, { id: 'p:B', name: 'B' }, { id: 'p:C', name: 'C' }, { id: 'p:H', name: 'H' },
];
// numbers in the figure are targets too ('t:s:AH'), for the ideas that tap numbers (qd-3-2-f), never mixed with lines
const NUM_TARGETS = [{ id: 't:s:AH', name: '7' }, { id: 't:s:BC', name: '11' }];
function TapDemo() {
  const [pick, setPick] = useState(null);
  const [res, setRes] = useState(null);
  const check = () => setRes(pick === 's:AH' ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">לחצו על הגובה לצלע BC.</p>
      <TapLayer fig={TAP_FIG} h={240} targets={TAP_TARGETS} picked={pick} onPick={(id) => { setRes(null); setPick(id); }}
        states={res && pick ? { [pick]: res } : {}} label="משולש ABC והגובה AH" />
      <Check onClick={check} />
      <Msg r={res} ok="נכון: AH ניצב ל-BC" bad={pick ? 'זה לא הגובה לצלע BC' : 'עוד לא בחרתם'} />
    </div>
  );
}
function TapStates() {
  const L = { s: 's:AB' };
  const looks = [
    ['idle', 'רגיל', {}, null], ['focus', 'מוקד', {}, { focus: L.s }], ['choose', '"איזה?" ליד פינה', {}, { choose: ['p:B', 's:AB', 's:BC'], at: null }],
    ['selected', 'נבחר', { [L.s]: 'selected' }, {}], ['num', 'מספר בציור, נבחר', { 't:s:BC': 'selected' }, {}], ['locked', 'נעול', {}, {}],
    ['ok', 'נכון', { 's:AH': 'ok' }, {}], ['bad', 'שגוי', { [L.s]: 'bad' }, {}],
  ];
  return (
    <div className="gkv-tap-states">
      {looks.map(([k, n, st, look]) => (
        <Tile key={k} name={n}>
          <TapLayer fig={TAP_FIG} h={200} targets={k === 'num' ? NUM_TARGETS : TAP_TARGETS} states={st} look={look || {}} locked={k === 'locked'} label={`הקשה, מצב ${n}`} />
        </Tile>
      ))}
    </div>
  );
}

/* ── NumLine ───────────────────────────────────────────────────────────── */
function NumDemo() {
  const [v, setV] = useState(4);
  const [res, setRes] = useState(null);
  const check = () => setRes(v === 7 ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">הבסיס BC מונח על סרגל. גררו את M לאמצע הבסיס.</p>
      <NumLine min={0} max={14} step={0.5} label={1} value={v} onChange={(x) => { setRes(null); setV(x); }} name="M"
        fixed={[{ v: 2, name: 'B' }, { v: 12, name: 'C' }]} onCheck={check} result={res || undefined} hint aria="סרגל, הבסיס BC" fmt={(x) => String(x)} />
      <Readout items={[{ id: 'bm', name: 'BM', value: String(v - 2), tone: 'ink', ch: 4 }, { id: 'mc', name: 'MC', value: String(12 - v), tone: 'ink', ch: 4 }]} />
      <Check onClick={check} />
      <Msg r={res} ok="נכון: BM = MC = 5" bad="BM ו-MC עוד לא שווים" />
    </div>
  );
}
function NumStates() {
  return (
    <div className="gkv-nl-states">
      {STATES.map(([k, n]) => (
        <Tile key={k} name={n}><NumLine min={0} max={10} value={k === 'snapped' ? 5 : 6.5} step={0.5} magnets={k === 'snapped' ? [5] : []} name="M" fixed={[{ v: 2, name: 'B' }]} look={k} /></Tile>
      ))}
    </div>
  );
}

/* ── Bins ──────────────────────────────────────────────────────────────── */
const TRI_CARDS = [
  { id: 'c1', a: [40, 60, 80], bin: 'acute' }, { id: 'c2', a: [30, 60, 90], bin: 'right' }, { id: 'c3', a: [20, 40, 120], bin: 'obtuse' },
  { id: 'c4', a: [45, 45, 90], bin: 'right' }, { id: 'c5', a: [70, 70, 40], bin: 'acute' }, { id: 'c6', a: [25, 55, 100], bin: 'obtuse' },
].map((c) => ({ ...c, label: `משולש עם הזוויות ${c.a.join(', ')}`, body: c.a.map((x) => `${x}°`).join(' · ') }));
const TRI_BINS = [{ id: 'acute', title: 'חד זווית' }, { id: 'right', title: 'ישר זווית' }, { id: 'obtuse', title: 'קהה זווית' }];
function BinsDemo() {
  const [place, setPlace] = useState(() => Object.fromEntries(TRI_CARDS.map((c) => [c.id, null])));
  const [per, setPer] = useState({});
  const [msg, setMsg] = useState(null);
  const check = () => {
    const r = binsCheck(place, Object.fromEntries(TRI_CARDS.map((c) => [c.id, c.bin])));
    if (!r.done) { setMsg('empty'); setPer({}); return; }
    setPer(Object.fromEntries(Object.entries(r.per).filter(([, s]) => s !== 'empty')));
    setMsg(r.ok ? 'ok' : 'bad');
  };
  return (
    <div className="gkv-demo gkv-wide">
      <p className="gkv-ask">מיינו את המשולשים לפי הזוויות: לחצו על כרטיס ואז על הקבוצה (או גררו).</p>
      <Bins cards={TRI_CARDS} bins={TRI_BINS} place={place} onPlace={(p) => { setPer({}); setMsg(null); setPlace(p); }} per={per} trayTitle="המשולשים" />
      <Check onClick={check} />
      {msg === 'empty' ? <p className="fb err gkv-fb">עוד יש כרטיסים בלי קבוצה</p> : <Msg r={msg} ok="נכון, כל המשולשים במקום" bad="יש כרטיסים בקבוצה הלא נכונה (מסומנים ב-✕)" />}
    </div>
  );
}
function BinsStates() {
  const cards = [['idle', 'רגיל'], ['focus', 'מוקד'], ['lifted', 'נבחר'], ['dragging', 'בגרירה'], ['placed', 'בקבוצה'], ['locked', 'נעול'], ['ok', 'נכון'], ['bad', 'שגוי']];
  return (
    <div className="gkv-bn-states">
      {cards.map(([k, n]) => (
        <Tile key={k} name={n}><button type="button" className={`gk-bn-card is-${k}`} tabIndex={-1} aria-hidden="true">
          <span className="gk-bn-body">50° · 60° · 70°</span>{(k === 'ok' || k === 'bad') && <span className={`gk-bn-badge is-${k}`}>{k === 'ok' ? '✓' : '✕'}</span>}
        </button></Tile>
      ))}
    </div>
  );
}

/* ── Pieces ────────────────────────────────────────────────────────────── */
// qd-4-2-d: a parallelogram (base 6, height 3, slant 2); cut the triangle at the height, move it to the other side
const PG = { frame: [[0, 0], [11, 4]], rest: [[2, 0], [6, 0], [8, 3], [2, 3]], cut: [[0, 0], [2, 0], [2, 3]], slot: [[6, 0], [8, 0], [8, 3]] };
function PiecesDemo() {
  const [poses, setPoses] = useState({ cut: { d: [0, 0], turn: 0, flip: false } });
  const [res, setRes] = useState(null);
  const inSlot = !!fitSlot(poseApply(PG.cut, poses.cut), [{ id: 's', pts: PG.slot }], 1e-6);
  const check = () => setRes(inSlot ? 'ok' : 'bad');
  return (
    <div className="gkv-demo">
      <p className="gkv-ask">גזרו את המשולש שליד הגובה והעבירו אותו לצד השני, כדי שיתקבל מלבן.</p>
      <Pieces frame={PG.frame} h={200} grid fixed={[{ id: 'rest', pts: PG.rest }]} slots={[{ id: 's', pts: PG.slot }]}
        pieces={[{ id: 'cut', pts: PG.cut, name: 'המשולש הגזור' }]} poses={poses} results={res ? { cut: res } : {}}
        onPose={(id, p) => { setRes(null); setPoses((o) => ({ ...o, [id]: p })); }} label="מקבילית על נייר נקודות ומשולש גזור" />
      <Check onClick={check} />
      <Msg r={res} ok="נכון: התקבל מלבן 6 על 3, השטח 18" bad="המשולש עוד לא במקום (גם סיבוב או היפוך משנים אותו)" />
    </div>
  );
}
function PiecesStates() {
  const looks = [['idle', 'רגיל'], ['focus', 'מוקד'], ['selected', 'נבחר'], ['dragging', 'בגרירה'], ['snapped', 'נצמד'], ['locked', 'נעול'], ['ok', 'נכון'], ['bad', 'שגוי']];
  return (
    <div className="gkv-pc-states">
      {looks.map(([k, n]) => (
        <Tile key={k} name={n}>
          <Pieces frame={[[0, 0], [4, 3]]} h={200} pad={40} slots={k === 'snapped' ? [{ id: 's', pts: [[1, 0], [3, 0], [3, 3]] }] : []}
            pieces={[{ id: 'p', pts: [[1, 0], [3, 0], [3, 3]], name: 'חלק' }]} poses={{ p: { d: [0, 0] } }} look={{ p: k }} label={`חלק, מצב ${n}`} />
        </Tile>
      ))}
    </div>
  );
}

export default function GeoKitLive() {
  return (
    <>
      <header className="gkl-hero gkv-hero" id="k0b">
        <p className="gkl-kicker">K0b · כלי האינטראקציה</p>
        <h2 className="gkl-h1 gkv-h1">גוררים, מזיזים, לוחצים וממיינים: שישה כלים, אותם כללים</h2>
        <p className="gkl-lead">כל כלי עובד בעכבר, באצבע ובמקלדת. רק הידית עצמה (44 פיקסלים) תופסת את האצבע, כך שבכל מקום אחר הדף נגלל כרגיל. הצמדה היא ניטרלית (בלי ירוק), ושום גרירה לא נבדקת לבד: רק "בדיקה". המספרים מתחת לציור הם תמיד מה שמצויר.</p>
      </header>

      <section className="gkl-sec" data-topic="sky" id="handle">
        <h2 className="gkl-h2"><span className="gkl-n">10</span>ידית: גוררים נקודה</h2>
        <p className="gkl-sub">על נקודות שלמות, לאורך קו (עם הצמדה לנקודות מיוחדות), או לאורך מסלול של קיפול. מקשי חצים מזיזים צעד, Home / End לקצוות, Enter הוא "בדיקה".</p>
        <div className="gkv-demos">
          <LatticeDemo />
          <SlideDDemo />
          <FoldDemo />
        </div>
        <h3 className="gkv-h3">כל המצבים</h3>
        <HandleStates />
      </section>

      <section className="gkl-sec" data-topic="sky" id="slider">
        <h2 className="gkl-h2"><span className="gkl-n">11</span>מחוון</h2>
        <p className="gkl-sub">מחוון אמיתי של הדפדפן מתחת (מקלדת וקורא מסך), וכפתורי − / + גדולים. החלקה למעלה ולמטה על המחוון גוללת את הדף.</p>
        <div className="gkv-demos gkv-one"><SliderDemo /></div>
        <h3 className="gkv-h3">כל המצבים</h3>
        <SliderStates />
      </section>

      <section className="gkl-sec" data-topic="sky" id="tap">
        <h2 className="gkl-h2"><span className="gkl-n">12</span>לחיצה על חלק בציור</h2>
        <p className="gkl-sub">צלע, זווית, נקודה, אזור או מספר. לכל חלק אזור לחיצה של 44 פיקסלים; לחיצה שיכולה להיות שני דברים פותחת "איזה?" מתחת לציור, אף פעם לא ניחוש. Tab עובר בין החלקים לפי הסדר.</p>
        <div className="gkv-demos gkv-one"><TapDemo /></div>
        <h3 className="gkv-h3">כל המצבים</h3>
        <TapStates />
      </section>

      <section className="gkl-sec" data-topic="sky" id="numline">
        <h2 className="gkl-h2"><span className="gkl-n">13</span>ציר מספרים</h2>
        <p className="gkl-sub">גוררים את הנקודה או לוחצים על הציר. המספרים על הציר אף פעם לא נוגעים זה בזה; האותיות עולות שורה כשהן קרובות.</p>
        <div className="gkv-demos gkv-one"><NumDemo /></div>
        <h3 className="gkv-h3">כל המצבים</h3>
        <NumStates />
      </section>

      <section className="gkl-sec" data-topic="sky" id="bins">
        <h2 className="gkl-h2"><span className="gkl-n">14</span>מיון לקבוצות</h2>
        <p className="gkl-sub">הדרך הראשית: לוחצים על כרטיס ואז על קבוצה. גרירה היא תוספת (באצבע: לוחצים רגע ואז גוררים, כך שגלילה מהירה עדיין גוללת).</p>
        <div className="gkv-demos gkv-one"><BinsDemo /></div>
        <h3 className="gkv-h3">כל המצבים של כרטיס</h3>
        <BinsStates />
      </section>

      <section className="gkl-sec" data-topic="cyan" id="pieces">
        <h2 className="gkl-h2"><span className="gkl-n">15</span>חלקים: מזיזים, מסובבים, הופכים</h2>
        <p className="gkl-sub">חלק נצמד למקום רק כשהפינות שלו הן בדיוק הפינות של המקום (עד 12 פיקסלים). סיבוב והיפוך בכפתורים מתחת לציור.</p>
        <div className="gkv-demos gkv-one"><PiecesDemo /></div>
        <h3 className="gkv-h3">כל המצבים</h3>
        <PiecesStates />
      </section>
    </>
  );
}
