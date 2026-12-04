'use client';
/* Proofs v3: the review strip on the three hidden proofs pages (new grade 8, new grade 9, the OLD /topics/proofs):
   small and calm, says which version this is and links to the other two. Carries its own CSS, because the old page
   loads only the old stylesheet. Shown only on these hidden pages; it goes away when one version is made public. */
import React from 'react';

const PAGES = [
  { id: 'new8', href: '/topics/proofs-8', he: 'חדש · כיתה ח׳' },
  { id: 'new9', href: '/topics/proofs-9', he: 'חדש · כיתה ט׳' },
  { id: 'old', href: '/topics/proofs', he: 'ישן' },
];
const CSS = `
#root .pv3-rs{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;width:calc(100% - 24px);max-width:560px;margin:8px auto 0;padding:6px 12px;border:1px dashed #e2d6c8;border-radius:12px;background:#fffdf9;color:#6b6358;font-size:.8rem;line-height:1.3}
#root .pv3-rs-t{font-weight:600;color:#4f4d48}
#root .pv3-rs-old{display:inline-flex;align-items:center;padding:2px 10px;margin-inline-end:6px;border-radius:999px;background:#fde68a;color:#78350f;font-weight:800}
#root .pv3-rs nav{display:flex;flex-wrap:wrap;gap:6px}
#root .pv3-rs a{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:999px;border:1px solid #e7e0d6;background:#fff;color:#9a3412;text-decoration:none;font-weight:600}
@media (hover:hover){#root .pv3-rs a:hover{background:#fff7ed}}
#root .pv3-rs a[aria-current="page"]{background:#f4efe8;color:#6b6358;border-color:transparent;pointer-events:none}
#root .pv3-rs a:focus-visible{outline:2px solid #ea580c;outline-offset:2px}
html.pv3-focus:not(.pv3-demo) #root .pv3-rs{display:none}
`;

export default function ReviewStrip({ which }) {
  const label = which === 'old' ? 'גרסה ישנה · 24.11 · מוסתרת' : 'גרסה חדשה · מוסתרת · לבדיקה';
  return (
    <div className="pv3-rs" role="note" aria-label="גרסה לבדיקה">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="pv3-rs-t">{which === 'old' && <span className="pv3-rs-old">נדחתה</span>}{label}</span>
      <nav aria-label="הגרסאות">
        {PAGES.map((p) => <a key={p.id} href={p.href} aria-current={p.id === which ? 'page' : undefined}>{p.he}</a>)}
      </nav>
    </div>
  );
}
