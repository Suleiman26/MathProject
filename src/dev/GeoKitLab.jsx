'use client';
/* /dev/geokit — the geometry kit's approval sheet (qtypes geometry plan v2, batch K0a). Local + preview links only.
   Shows: every state on one triangle and one quadrilateral, the longest expression of every equation idea, a reflex
   angle, an obtuse triangle with its altitude outside, the new tab row as it will look in triangles / quadrilaterals /
   Pythagoras, the new step kinds live, and one story drawn two ways (clean, and with one small 3D prop). */
import React, { useMemo } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import Readout from '@/components/geo/Readout';
import { GeoHost, MoreBtn, MorePanel, lazyType } from '@/components/geo/GeoHost';
import { rng, polyAngles, interiorAngles, roundToSum, honestyIssues } from '@/components/geo/geo-core';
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
  segs: [{ a: 'A', b: 'C', kind: 'helper' }],
  regions: [{ id: 'rABC', pts: ['A', 'B', 'C'] }],
  angles: polyAngles({ points: QP }, ['A', 'B', 'C', 'D']).map((x, i) => ({ ...x, id: `q${x.v}`, ...(i === 3 ? { ask: true } : { value: `${QV[i]}°` }) })),
};
const STATES = [
  { key: 'plain', name: 'רגיל', tri: {}, quad: {} },
  { key: 'focus', name: 'מוקד', tri: { 's:AB': 'focus' }, quad: { 's:BC': 'focus' } },
  { key: 'selected', name: 'נבחר', tri: { aA: 'selected' }, quad: { rABC: 'selected' } },
  { key: 'ok', name: 'נכון', tri: { aB: 'ok' }, quad: { qB: 'ok' } },
  { key: 'bad', name: 'שגוי', tri: { 's:BC': 'bad' }, quad: { 's:CD': 'bad' } },
  { key: 'dim', name: 'מעומעם', tri: { t: 'dim', 's:AC': 'focus' }, quad: { q: 'dim', 's:AC': 'focus' } },
];

function titleOf(id) {
  let t = null;
  const walk = (o) => { if (t || !o || typeof o !== 'object') return; if (o.id === id && o.title) { t = o.title; return; } Object.values(o).forEach(walk); };
  walk(data);
  return (t || id).replace(/`/g, '');
}

const DEMO = [
  { id: 'gk-demo-1', label: 'סוג לדוגמה', Comp: lazyType(() => import('./GeoKitDemo')) },
  { id: 'gk-demo-2', label: 'עוד סוג', Comp: lazyType(() => import('./GeoKitDemo')) },
  { id: 'gk-demo-3', label: 'סוג שלישי', Comp: lazyType(() => import('./GeoKitDemo')) },
];
const DEMO_GROUPED = [
  { id: 'gk-demo-g1', label: 'זהו את היתר', group: 'ניצב או יתר?', Comp: lazyType(() => import('./GeoKitDemo')) },
  { id: 'gk-demo-g2', label: 'גובה ליתר', group: 'שטח המשולש', Comp: lazyType(() => import('./GeoKitDemo')) },
  { id: 'gk-demo-g3', label: 'צלע, היקף ושטח', group: 'משפט פיתגורס', Comp: lazyType(() => import('./GeoKitDemo')) },
];
function BasePlaceholder({ what }) {
  return <div className="card gkl-base"><div className="card-t">{what}</div><p className="gkl-note">כאן נשאר התרגול של הפרק בדיוק כמו היום.</p></div>;
}
function Row({ labels, on, more, cls = 'sub-tab-btn' }) {
  return (
    <div className="content gkl-rowwrap"><div className="sub-tabs">
      {labels.map((l, i) => <button key={l} type="button" className={`${cls} ${on === i ? 'active' : ''}`}>{l}</button>)}
      <MoreBtn cls={cls} list={DEMO} on={more} pick={() => {}} />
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

export default function GeoKitLab() {
  const reflex = useMemo(() => FAMILIES.reflexQuad(rng(11)), []);
  const obtuse = useMemo(() => FAMILIES.obtuseOutside(rng(5)), []);
  const exprs = useMemo(() => Object.keys(EQ_LONGEST).map((id) => ({ id, fig: exprFig(id, rng(2)) })), []);
  const rv = reflex.angles.map((a) => a.value || `${reflex.reflexDeg}°`);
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
        <p className="gkl-sub">ביטוי כמו <span dir="ltr" className="gkl-m">12x + 30°</span> רחב פי 4 ממספר. אותו מסדר אחד מניח אותיות, מספרים, "?" וביטויים, ונבדק על 300 ציורים אקראיים לכל רעיון.</p>
        <div className="gkl-grid">
          {exprs.map(({ id, fig }) => (
            <figure key={id} className="gkl-tile"><GeoFig fig={fig} h={240} label={titleOf(id)} /><figcaption><b>{titleOf(id)}</b> <span className="gkl-id">{id}</span></figcaption></figure>
          ))}
        </div>
      </section>

      <section className="gkl-sec gkl-two" data-topic="cyan" id="reflex">
        <div>
          <h2 className="gkl-h2"><span className="gkl-n">4</span>זווית גדולה מ-180°</h2>
          <p className="gkl-sub">מרובע קעור: הקשת הגדולה, והשאלה בתוך הזווית. הערכים שלמים ותמיד מסתכמים ב-360°.</p>
          <GeoFig fig={reflex} h={240} label="מרובע קעור עם זווית גדולה מ-180 מעלות" />
          <Readout items={['A', 'B', 'C', 'D'].map((n, i) => ({ id: n, name: `∢${n}`, value: i === 2 ? '?' : rv[i], tone: i === 2 ? 'a' : 'ink', ch: 4 }))} />
        </div>
        <div data-topic="sky">
          <h2 className="gkl-h2"><span className="gkl-n">5</span>גובה מחוץ למשולש</h2>
          <p className="gkl-sub">משולש קהה זווית: המשך הצלע והגובה מקווקווים (מחוץ לצורה), וריבוע הזווית הישרה בחוץ.</p>
          <GeoFig fig={obtuse} h={240} label="משולש קהה זווית והגובה מחוץ לו" />
        </div>
      </section>

      <section className="gkl-sec" id="tabs">
        <h2 className="gkl-h2"><span className="gkl-n">6</span>שורת הלשוניות, כמו שתיראה בשלושת הנושאים</h2>
        <p className="gkl-sub">מוסתרת עד שיש לפרק סוג ראשון. "תרגול" הוא התרגול של היום, ללא שינוי (גם בסטטיסטיקה). בפרקים שכבר יש להם שורה, הכפתור "תרגול נוסף" נכנס בסוף השורה הקיימת.</p>

        <div className="gkl-topic" data-topic="sky">
          <p className="gkl-tname">משולשים · פרק 1 (אין שורה משלו)</p>
          <div className="gkl-frame"><GeoHost Base={BasePlaceholder} baseProps={{ what: '1. זוויות' }} list={DEMO} /></div>
          <p className="gkl-tname">משולשים · משולשים מיוחדים › ישר זווית (שורה קיימת + כפתור)</p>
          <div className="gkl-frame"><Row labels={['ניצב או יתר?', 'שטח המשולש', 'משפט פיתגורס']} on={-1} more /><div className="content"><MorePanel list={DEMO_GROUPED} /></div></div>
        </div>

        <div className="gkl-topic" data-topic="cyan">
          <p className="gkl-tname">מרובעים · מעוין (אחרי "סיכום נוסחאות")</p>
          <div className="gkl-frame"><div className="content"><div className="card gkl-sc"><Row cls="sub-tab" labels={['שטח', 'היקף', 'צלע', 'זווית', 'סיכום נוסחאות']} on={-1} more /><MorePanel list={DEMO} /></div></div></div>
          <p className="gkl-tname">מרובעים · פרק 0 מהו מרובע</p>
          <div className="gkl-frame"><GeoHost Base={BasePlaceholder} baseProps={{ what: 'מהו מרובע?' }} list={DEMO} /></div>
        </div>

        <div className="gkl-topic" data-topic="indigo">
          <p className="gkl-tname">פיתגורס · פרק 1 (ההסבר נשאר מעל)</p>
          <div className="gkl-frame"><GeoHost Base={BasePlaceholder} baseProps={{ what: 'פרק 1 — משולשים' }} list={DEMO} /></div>
        </div>
      </section>

      <section className="gkl-sec" data-topic="sky" id="steps">
        <h2 className="gkl-h2"><span className="gkl-n">7</span>סוגי הצעדים החדשים (חיים, אפשר לנסות)</h2>
        <p className="gkl-sub">משימה על הציור · סימון כמה תשובות · כל הערכים האפשריים · בחירת משוואה ופתרון בכלי המשוואות של האתר. בדיקה אחת, ואחרי 3 טעויות "הצגת התשובה".</p>
        <div className="gkl-live">{React.createElement(DEMO[0].Comp)}</div>
      </section>

      <section className="gkl-sec gkl-two" data-topic="indigo" id="story">
        <div>
          <h2 className="gkl-h2"><span className="gkl-n">8</span>סיפור, דרך א׳: ציור נקי</h2>
          <p className="gkl-story">סולם באורך 10 מ׳ נשען על קיר, וראשו מגיע לחלון בגובה 8 מ׳. כמה רחוקה רגל הסולם מהקיר?</p>
          <GeoFig fig={STORY} h={240} label="סולם נשען על קיר: יתר 10, גובה 8, המרחק מהקיר שואלים" />
        </div>
        <div>
          <h2 className="gkl-h2"><span className="gkl-n">8</span>סיפור, דרך ב׳: אותו ציור + חפץ תלת-ממדי קטן</h2>
          <p className="gkl-story">אותו סיפור. החפץ רק מספר במה מדובר: הוא לא נושא אף מידה, והמידות כולן על הציור המדויק.</p>
          <GeoFig fig={STORY} h={240} label="סולם נשען על קיר, עם איור סולם" prop={{ src: '/dev/geokit-ladder.webp', w: 34, h: 66, at: [236, 12] }} />
        </div>
        <p className="gkl-rec">ההמלצה: <b>דרך א׳</b> בכל עשרת רעיונות הסיפור, וחפץ רק כשאין שום סיכוי שיתבלבל עם מידה. מחכה להחלטה שלך (Q14).</p>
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
    </main>
  );
}
