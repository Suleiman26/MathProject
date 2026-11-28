'use client';
/* Local-only contact sheet of the picture kinds of the mode practice (src/topics/new/figs-pics.jsx,
   src/topics/new/pic-kinds.js; fixes board #110): every kind with every category, at the size a
   phone shows them, then one full picture per kind as in a question. /dev/pics */
import { PIC_KIND_IDS, picCats, picName } from "@/topics/new/pic-kinds";
import { PicItem, Pics } from "@/topics/new/figs-pics";

const card = { background: "#fff", border: "1px solid #e5e2da", borderRadius: 14, padding: "10px 12px" };

export default function PicsLab() {
  return (
    <main dir="rtl" style={{ maxWidth: 1100, margin: "0 auto", padding: 16, fontFamily: "Rubik, system-ui", color: "#1c1b19", background: "#f6f5f2" }}>
      <h1 style={{ fontSize: 20, margin: "4px 0 12px" }}>20 סוגי האיורים בתרגול השכיח</h1>
      <div id="sheet" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 10 }}>
        {PIC_KIND_IDS.map((k, n) => (
          <div key={k} style={card}>
            <div style={{ font: "600 13px/1.3 Rubik, system-ui", color: "#6b675f", marginBottom: 6 }}>{n + 1}. {k}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {picCats(k).map((c) => (
                <figure key={c} style={{ margin: 0, textAlign: "center" }}>
                  <svg viewBox="0 0 40 40" width="40" height="40" style={{ display: "block", direction: "ltr" }}><PicItem kind={k} item={c} /></svg>
                  <figcaption style={{ fontSize: 11, color: "#6b675f" }}>{picName(k, c)}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </div>
      <h2 style={{ fontSize: 17, margin: "20px 0 8px" }}>תמונה מלאה לכל סוג</h2>
      <div id="full" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 10 }}>
        {PIC_KIND_IDS.map((k) => {
          const cats = picCats(k).slice(0, 4);
          const items = Array.from({ length: 14 }, (_, i) => cats[(i * 7 + (i % 3)) % cats.length]);
          return <div key={k} style={card}><Pics fig={{ type: "pics", kind: k, items }} /></div>;
        })}
      </div>
    </main>
  );
}
