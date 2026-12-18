'use client';
/* /dev/geokit — the geometry kit's approval sheet (qtypes geometry plan v2, batch K0a). Local + preview links only.
   Shows: every state on one triangle and one quadrilateral, the longest expression of every equation idea, a reflex
   angle, an obtuse triangle with its altitude outside, the new tab row as it will look in triangles / quadrilaterals /
   Pythagoras (what a student sees, once per topic), the four new step kinds live, and one story drawn two ways (clean,
   and with the 3D ladder laid on the hypotenuse). */
import React, { useMemo } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import Readout from '@/components/geo/Readout';
import { GeoHost, MoreBtn, MorePanel } from '@/components/geo/GeoHost';
import { rng, polyAngles, interiorAngles, roundToSum } from '@/components/geo/geo-core';
import GeoKitDemo from './GeoKitDemo';
import GeoKitLive from './GeoKitLive';
import { FAMILIES, EQ_LONGEST, exprFig } from '@/components/geo/geo-samples';
import data from '@/admin/qtypes/data.json';

// drawn FROM its angles (58°, 46°, 76°): what is shown is what is true
const TRI_C = [9 * Math.sin((46 * Math.PI) / 180) / Math.sin((76 * Math.PI) / 180) * Math.cos((58 * Math.PI) / 180), 9 * Math.sin((46 * Math.PI) / 180) / Math.sin((76 * Math.PI) / 180) * Math.sin((58 * Math.PI) / 180)];
const TRI = {
  points: { A: [0, 0], B: [9, 0], C: TRI_C },
  polys: [{ id: 't', pts: ['A', 'B', 'C'] }],
  sides: [{ a: 'A', b: 'B', value: '9' }],
  angles: [{ id: 'aA', v: 'A', a: 'B', b: 'C', value: '58°' }, { id: 'aB', v: 'B', a: 'C', b: 'A', value: '46°' }, { id: 'aC', v: 'C', a: 'A', b: 'B', ask: true }],
};
const QP = { A: [0, 0], B: [6.6, 0], C: [5, 4.4], D: [1.6, 3.8] };
const QV = roundToSum(interiorAngles(Object.values(QP)), 360);   // the true angles, whole, summing to 360
const QUAD = {
  points: QP,
  polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }],
  angles: polyAngles({ points: QP }, ['A', 'B', 'C', 'D']).map((x, i) => ({ ...x, id: `q${x.v}`, ...(i === 3 ? { ask: true } : { value: `${QV[i]}°` }) })),
};
const STATES = [
  { key: 'plain', name: 'רגיל', tri: {}, quad: {} },
  { key: 'focus', name: 'מוקד', tri: { 's:AB': 'focus' }, quad: { 's:BC': 'focus' } },
  { key: 'selected', name: 'נבחר', tri: { aA: 'selected' }, quad: { q: 'selected' } },
  { key: 'ok', name: 'נכון', tri: { aB: 'ok' }, quad: { qB: 'ok' } },
  { key: 'bad', name: 'שגוי', tri: { 's:BC': 'bad' }, quad: { 's:CD': 'bad' } },
  { key: 'dim', name: 'מעומעם', tri: { t: 'dim', 's:AC': 'focus' }, quad: { q: 'dim', 's:BC': 'focus' } },
];

function titleOf(id) {
  let t = null;
  const walk = (o) => { if (t || !o || typeof o !== 'object') return; if (o.id === id && o.title) { t = o.title; return; } Object.values(o).forEach(walk); };
  walk(data);
  return (t || id).replace(/`/g, '');
}

/* what a student sees in each topic once the first types are built: real idea titles from the plan, a one-line stub
   where the exercise itself loads (the live steps are in section 7) */
function stub(title) {
  function Stub() { return <div className="card gkl-stub"><b>{title}</b><span>כאן נטען התרגיל עצמו</span></div>; }
  return Stub;
}
const TYPES = (pairs) => pairs.map(([id, label]) => ({ id, label, Comp: stub(label) }));
const TRI_RIGHT = TYPES([['tri-3-1-c', 'מי היתר בסיפור?'], ['tri-3-2-a', 'הגובה ליתר']]);
const QD_0 = TYPES([['qd-0-1-a', 'זוויות כביטויים'], ['qd-0-1-g', 'מרובע משני משולשים'], ['qd-0-1-d', 'מרובע לפי הזמנה']]);   // chapter 0's three
const PY_1 = TYPES([['py-1-1-b', 'האם המשולש ישר-זווית?'], ['py-1-1-d', 'מאזנים את הריבועים'], ['py-1-1-f', 'הסולם והחלון']]);   // chapter 1's three: two even columns on a phone
function Base() { return null; }
function Row({ labels, list }) {
  return (
    <div className="content gkl-rowwrap"><div className="sub-tabs">
      {labels.map((l) => <button key={l} type="button" className="sub-tab-btn">{l}</button>)}
      <MoreBtn list={list} on pick={() => {}} />
    </div></div>
  );
}

const STORY = {
  points: { W: [0, 0], T: [0, 8], F: [6, 0], G: [8.4, 0], U: [0, 9.4] },
  hide: ['W', 'T', 'F', 'G', 'U'],
  polys: [{ id: 'ladder', pts: ['W', 'T', 'F'] }],
  segs: [{ a: 'F', b: 'G', kind: 'ext' }, { a: 'T', b: 'U', kind: 'ext' }],
  sides: [{ a: 'T', b: 'F', value: '10' }, { a: 'W', b: 'T', value: '8' }, { a: 'W', b: 'F', ask: true }],
  angles: [{ v: 'W', a: 'F', b: 'T', right: true }],
};
// way B: the same drawing, the 3D ladder laid ON the hypotenuse (it is the ladder); it carries no measure
const STORY_B = { ...STORY, props: [{ src: '/dev/geokit-ladder.webp', along: ['T', 'F'], w: 30, tilt: 0.371, shift: -6 }] };

export default function GeoKitLab() {
  const reflex = useMemo(() => FAMILIES.reflexQuad(rng(11)), []);
  const obtuse = useMemo(() => FAMILIES.obtuseOutside(rng(5)), []);
  const exprs = useMemo(() => Object.keys(EQ_LONGEST).map((id) => ({ id, fig: exprFig(id, rng(2)) })), []);
  const rv = reflex.angles.map((a) => a.value || `${reflex.reflexDeg}°`);
  const ro = [0, 1, 3, 2];                                         // A B D, then the asked C last
  return (
    <main className="gkl" dir="rtl" id="root">
      <header className="gkl-hero">
        <p className="gkl-kicker">ערכת הגאומטריה · K0a · דף אישור</p>
        <h1 className="gkl-h1">כך ייראו כל התרגילים החדשים במשולשים, מרובעים ופיתגורס</h1>
        <p className="gkl-lead">ציור אחד, כללים קבועים: האותיות והמספרים אף פעם לא על קו, מה שמסומן הוא מה שנבדק, והכול נשאר חד גם בטלפון של 320 פיקסלים. שני דברים מחכים לאישור: <b>שורת הלשוניות</b> ו<b>הציור של סיפור</b>.</p>
      </header>

      <section className="gkl-sec" data-topic="sky" id="states">
        <h2 className="gkl-h2"><span className="gkl-n">1</span>מצבים: משולש</h2>
        <p className="gkl-sub">רגיל · מוקד · נבחר · נכון (✓) · שגוי (✕ ורעידה אחת) · מעומעם. ירוק ואדום רק לתוצאה, אף פעם לא לסימונים.</p>
        <div className="gkl-grid">
          {STATES.map((s) => (
            <figure key={s.key} className="gkl-tile"><GeoFig fig={TRI} h={200} states={s.tri} label={`משולש, מצב ${s.name}`} /><figcaption>{s.name}</figcaption></figure>
          ))}
        </div>
      </section>

      <section className="gkl-sec" data-topic="cyan">
        <h2 className="gkl-h2"><span className="gkl-n">2</span>מצבים: מרובע</h2>
        <div className="gkl-grid">
          {STATES.map((s) => (
            <figure key={s.key} className="gkl-tile"><GeoFig fig={QUAD} h={200} states={s.quad} label={`מרובע, מצב ${s.name}`} /><figcaption>{s.name}</figcaption></figure>
          ))}
        </div>
      </section>

      <section className="gkl-sec" data-topic="sky" id="expr">
        <h2 className="gkl-h2"><span className="gkl-n">3</span>הביטוי הארוך ביותר של כל רעיון משוואה</h2>
        <p className="gkl-sub">ביטוי כמו <span dir="ltr" className="gkl-m">12x + 40°</span> רחב פי 4 ממספר. אותו מסדר אחד מניח אותיות, מספרים, "?" וביטויים, ונבדק על 300 ציורים אקראיים לכל רעיון. אלה בדיקות רוחב, לא התרגילים עצמם: לכל אחד יש פתרון שלם (x בכיתוב), והציור מצויר לפי הערכים.</p>
        <div className="gkl-grid">
          {exprs.map(({ id, fig }) => (
            <figure key={id} className="gkl-tile"><GeoFig fig={fig} h="auto" label={titleOf(id)} /><figcaption><b>{titleOf(id)}</b> <span className="gkl-id">{id} · <span dir="ltr">x = {fig.x}</span></span></figcaption></figure>
          ))}
        </div>
      </section>

      <section className="gkl-sec gkl-two" data-topic="cyan" id="reflex">
        <div>
          <h2 className="gkl-h2"><span className="gkl-n">4</span>זווית גדולה מ-180°</h2>
          <p className="gkl-sub">מרובע קעור: הקשת הגדולה, והשאלה בתוך הזווית. הערכים שלמים ותמיד מסתכמים ב-360°.</p>
          <GeoFig fig={reflex} h="auto" label="מרובע קעור עם זווית גדולה מ-180 מעלות" />
          <Readout items={ro.map((i) => ({ id: 'ABCD'[i], name: `∢${'ABCD'[i]}`, value: i === 2 ? '?' : rv[i], tone: i === 2 ? 'a' : 'ink', ch: 4 }))} />
        </div>
        <div data-topic="sky">
          <h2 className="gkl-h2"><span className="gkl-n">5</span>גובה מחוץ למשולש</h2>
          <p className="gkl-sub">משולש קהה זווית: המשך הצלע והגובה מקווקווים (מחוץ לצורה), וריבוע הזווית הישרה בחוץ.</p>
          <GeoFig fig={obtuse} h="auto" label="משולש קהה זווית והגובה מחוץ לו" />
        </div>
      </section>

      <section className="gkl-sec" id="tabs">
        <h2 className="gkl-h2"><span className="gkl-n">6</span>מה התלמיד יראה בכל נושא</h2>
        <p className="gkl-sub">הכפתור "תרגול נוסף" מוסתר עד שיש לפרק סוג ראשון. "תרגול" הוא התרגול של היום, בלי שינוי (גם בסטטיסטיקה). כאן כל פרק פתוח על "תרגול נוסף".</p>
        <div className="gkl-tabs">
          <figure className="gkl-topic" data-topic="sky">
            <figcaption className="gkl-tname">משולשים · ישר זווית: הכפתור נכנס בסוף השורה הקיימת</figcaption>
            <div className="gkl-frame"><Row labels={['ניצב או יתר?', 'שטח המשולש', 'משפט פיתגורס']} list={TRI_RIGHT} /><div className="content"><MorePanel list={TRI_RIGHT} /></div></div>
          </figure>
          <figure className="gkl-topic" data-topic="cyan">
            <figcaption className="gkl-tname">מרובעים · מהו מרובע: פרק בלי שורה מקבל שורה קטנה משלו</figcaption>
            <div className="gkl-frame"><GeoHost Base={Base} list={QD_0} start="more" /></div>
          </figure>
          <figure className="gkl-topic" data-topic="indigo">
            <figcaption className="gkl-tname">פיתגורס · פרק 1: אותה שורה, ההסבר נשאר מעליה</figcaption>
            <div className="gkl-frame"><GeoHost Base={Base} list={PY_1} start="more" /></div>
          </figure>
        </div>
        <p className="gkl-note gkl-q">ההצעה שלי (Q9/Q10): בלי שורת קבוצות מתחת לכפתור כשלפרק יש עד 4 סוגים, כמו כאן.</p>
      </section>

      <section className="gkl-sec" data-topic="sky" id="steps">
        <h2 className="gkl-h2"><span className="gkl-n">7</span>ארבעת סוגי הצעדים החדשים (חיים, אפשר לנסות)</h2>
        <p className="gkl-sub">בדיקה אחת לכל צעד, הסבר קצר כשטועים, ואחרי 3 טעויות "הצגת התשובה". המדידות מתחת לציור, והתשובות מתחתיהן.</p>
        <GeoKitDemo />
      </section>

      <section className="gkl-sec gkl-two" data-topic="indigo" id="story">
        <h2 className="gkl-h2 gkl-span"><span className="gkl-n">8</span>סיפור אחד, שתי דרכים לצייר</h2>
        <p className="gkl-story gkl-span">סולם באורך 10 מ׳ נשען על קיר, וראשו מגיע לחלון בגובה 8 מ׳. כמה רחוקה רגל הסולם מהקיר?</p>
        <figure className="gkl-tile">
          <figcaption className="gkl-tname">דרך א׳: ציור נקי <span className="gkl-tag">ההצעה שלי</span></figcaption>
          <GeoFig fig={STORY} h="auto" label="סולם נשען על קיר: יתר 10, גובה 8, המרחק מהקיר שואלים" />
        </figure>
        <figure className="gkl-tile">
          <figcaption className="gkl-tname">דרך ב׳: אותו ציור, והסולם עצמו על היתר</figcaption>
          <GeoFig fig={STORY_B} h="auto" label="סולם נשען על קיר, הסולם מצויר על היתר" />
        </figure>
        <p className="gkl-note gkl-span">בשתי הדרכים המידות רק על הציור המדויק. ההחלטה שלך (Q14).</p>
      </section>

      <section className="gkl-sec" id="tokens">
        <h2 className="gkl-h2"><span className="gkl-n">9</span>הערכים הנעולים</h2>
        <ul className="gkl-tokens">
          <li>במה: רוחב 288 (ציור ב-288 עד 400 פיקסלים, אף פעם לא קטן מ-1:1), גבהים 200 / 240 / 288 בלבד</li>
          <li>קווים: ראשי 2.4 · עזר (גובה, תיכון, אלכסון) 1.6 רציף · מקווקו 5 4 רק להמשכים ולמה שמחוץ לצורה</li>
          <li>טקסט: אות 15 / 800 · מספר 14 / 700 · ביטוי 13 לפחות · "?" 16 / 800 בצבע הנושא · הילה לבנה 3</li>
          <li>סימונים בצבע הנושא 700: קווקווים 12 באורך 2.2 · קשתות 18 ועוד 4 · ריבוע 9 · חצים 7</li>
          <li>תנועה: מצב 160ms · הצמדה 240ms · חשיפה 450ms · נכון: פעימה אחת 500ms, בלי קונפטי</li>
        </ul>
      </section>

      <GeoKitLive />
    </main>
  );
}
