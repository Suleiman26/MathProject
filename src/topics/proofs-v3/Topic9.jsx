'use client';
/* Proofs v3, grade 9 ("הוכחות — כיתה ט׳ (גרסה חדשה)"), hidden at /topics/proofs-9. Its chapters are being built: the
   page says so honestly and lists them (בקרוב). The engine already has grade 9's features (the direction tag under
   the צ״ל, stages that fold, two-column shape cards, "מספיק או לא?" with a counter-example); `?demo=1` shows them on
   one sample lesson for review (./Demo9.jsx). */
import React, { useEffect, useState } from 'react';
import Course from './Course.jsx';
import ReviewStrip from './ReviewStrip.jsx';
import Demo9 from './Demo9.jsx';

export default function App() {
  const [demo, setDemo] = useState(false);
  useEffect(() => { try { setDemo(new URLSearchParams(window.location.search).get('demo') === '1'); } catch { /* server */ } }, []);
  return (
    <>
      <ReviewStrip which="new9" />
      {demo ? <Demo9 /> : <Course grade={9} />}
    </>
  );
}
