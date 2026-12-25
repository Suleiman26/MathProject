// The CSS of the shared chapter engine (board #84): the "חדש" module, "סטטיסטיקה והסתברות",
// "מערכת משוואות", and every chapter of it mounted inside another topic (./Mount.jsx).
// Everything is prefixed nw-; the base page look comes from src/styles/mp.css.

/* the page base of a topic built only from engine chapters (the module pages) */
export const LEGACY = `@layer mp-base, legacy, mp, page;
@layer legacy {
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',Arial,sans-serif;background:#eef2ff;color:#1e293b;min-height:100vh;direction:rtl}
.hdr{background:linear-gradient(135deg,#312e81,#4f46e5);color:#fff;padding:18px 20px;text-align:center}
.hdr h1{margin:0;font-size:1.3rem}
.hdr-sub{display:block;margin-top:4px;font-size:.85rem;color:#c7d2fe}
.content{max-width:640px;margin:20px auto;padding:0 16px 60px}
.card{background:#fff;border-radius:14px;padding:22px 18px;box-shadow:0 2px 10px rgba(49,46,129,.08);margin-bottom:16px}
.sub-tabs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:14px}
.action-row{display:flex;gap:10px;justify-content:center;margin-top:16px}
.center{text-align:center}
.banner{padding:20px;margin-bottom:14px;text-align:center;font-size:1.2rem;font-weight:700}
.choice-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.ch-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:12px}
}
`;

/* the engine's own look (explanation, practice, drawings) */
export const NW_CSS = `/* ── math ── */
#root .nw-m{display:inline-block;direction:ltr;unicode-bidi:isolate;white-space:nowrap;font-weight:700;color:var(--a-900);font-variant-numeric:tabular-nums}
#root .nw-v{font-style:italic;color:var(--a-600);padding-inline-end:.04em}
#root .nw-m sup{font-size:.68em;line-height:0;vertical-align:.55em;margin-left:.04em}
#root .nw-m sub{font-size:.68em;line-height:0;vertical-align:-.3em}
#root .nw-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.86em;line-height:1.2;margin:0 .14em}
#root .nw-fr>span{padding:0 .3em;align-self:stretch;text-align:center}
#root .nw-fr>span:first-child{border-bottom:2px solid currentColor;padding-bottom:1px}
#root .nw-fr>span:last-child{padding-top:1px}
#root .nw-slot{display:inline-block;width:1.5em;height:1.35em;vertical-align:-.3em;margin:0 .12em;border-radius:7px;border:1.5px dashed var(--a-300);background:var(--a-50)}

/* ── note for the team: where this chapter belongs ── */
#root .nw-place{display:grid;gap:2px;margin:0 0 14px;padding:10px 14px;border-radius:14px;border:1px dashed var(--line-strong);background:var(--surface-2);font-size:.88rem;line-height:1.6;color:var(--ink-2)}
#root .nw-place-t{font-size:.76rem;font-weight:700;color:var(--ink-3)}
#root .nw-place-b b{color:var(--ink);font-weight:700}

/* ── explanation ── */
#root .nw-lesson .nw-p{font-size:1.02rem;line-height:1.8;color:var(--ink-2);margin:0}
#root .nw-lesson>*+*{margin-top:12px}
#root .nw-lesson>.card-t{margin-bottom:0}
#root .nw-formula{direction:ltr;text-align:center;padding:14px 10px;border-radius:14px;background:color-mix(in srgb,var(--a-50) 75%,#fff);font-size:clamp(1.1rem,4.6vw,1.45rem);overflow-x:auto}
#root .nw-formula .nw-m{white-space:normal;line-height:1.9}
/* board #159: the rule with curved arrows (src/components/DistributeArrows.jsx) brings its own room above/below */
#root .nw-formula--da{padding:4px 10px;overflow:visible}
#root .nw-ex-da{direction:ltr;text-align:center;margin:10px 0 2px;padding:2px 8px 6px;border-radius:12px;background:#fff;font-size:clamp(1.05rem,4.4vw,1.3rem)}
/* on a phone the result wraps under the brackets anyway, so the brackets and their arrows can be bigger */
@media (max-width:480px){#root .nw-formula--da{font-size:1.32rem;padding:2px 8px 10px}#root .nw-ex-da{font-size:1.24rem;padding-bottom:10px}}
#root .nw-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#root .nw-list li{position:relative;padding-inline-start:18px;font-size:1.02rem;line-height:1.7;color:var(--ink)}
#root .nw-list li::before{content:"";position:absolute;inset-inline-start:2px;top:.72em;width:7px;height:7px;border-radius:50%;background:var(--a-500)}
#root .nw-note{font-size:.92rem;line-height:1.7;color:var(--ink-2);padding:10px 14px;border-radius:12px;background:var(--warn-50);border:1px solid var(--warn-200)}
#root .nw-ex{padding:12px 14px 14px;border-radius:14px;background:color-mix(in srgb,var(--a-50) 75%,#fff)}
#root .nw-ex-t{display:block;font-size:.82rem;font-weight:700;color:var(--a-700);margin-bottom:2px}
#root .nw-ex-q{font-size:1.02rem;line-height:1.8;color:var(--ink);font-weight:600;margin:0}
#root .nw-steps{list-style:none;counter-reset:nw;margin:12px 0 0;padding:0;display:grid;gap:10px;text-align:start}
#root .nw-steps li{counter-increment:nw;position:relative;padding-inline-start:36px;min-height:28px;font-size:1rem;line-height:1.75;color:var(--ink);font-weight:500}
/* a long calculation in a step (a sum of big numbers, board #105) wraps inside itself instead of widening the
   whole list past the card; math that fits on one line is drawn exactly as before */
#root .nw-steps .nw-m{white-space:normal}
#root .nw-steps li::before{content:counter(nw);position:absolute;inset-inline-start:0;top:2px;width:26px;height:26px;border-radius:50%;background:var(--a-100);color:var(--a-800);font-size:.85rem;font-weight:700;display:flex;align-items:center;justify-content:center}
#root .nw-go{display:flex;justify-content:center;margin:4px 0 28px}
#root .nw-go .btn{min-height:52px;width:min(100%,340px);font-size:1.02rem}

/* ── practice ── */
/* practice parts (board #105): one segmented track of numbered steps under the tabs; the open step is a
   white tile with the accent number, a part with solved exercises shows ✓ */
#root .nw-parts{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;margin:0 0 14px;padding:4px;border-radius:18px;background:color-mix(in srgb,var(--a-50) 80%,#fff);border:1px solid var(--a-100)}
#root .nw-part{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;padding:6px 6px;border:0;border-radius:14px;background:transparent;color:var(--a-800);font:inherit;font-size:.95rem;font-weight:600;line-height:1.2;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color 160ms ease-out,box-shadow 160ms ease-out,color 160ms ease-out,transform 100ms ease-out}
#root .nw-part:active{transform:scale(.97)}
#root .nw-part.on{background:#fff;color:var(--a-900);font-weight:700;box-shadow:0 1px 2px rgb(28 27 25 / .06),0 4px 12px rgb(28 27 25 / .07)}
#root .nw-part-n{flex:none;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--a-100);color:var(--a-800);font-size:.8rem;font-weight:700;font-variant-numeric:tabular-nums}
#root .nw-part.on .nw-part-n{background:var(--a-600);color:#fff}
#root .nw-part-n.done{background:var(--ok-100);color:var(--ok-800)}
#root .nw-part.on .nw-part-n.done{background:var(--ok-600);color:#fff}
@media (hover:hover) and (pointer:fine){#root .nw-part:not(.on):hover{background:rgb(255 255 255 / .6)}}
@media (max-width:400px){#root .nw-part{flex-direction:column;gap:3px;min-height:56px;font-size:.88rem}}
/* sub-chapters (board #132): the same track, on top of the chapter; its buttons are also .sub-tab (for ?sub=
   links and the answer tracker), so the site's pill look of .sub-tab is switched off here */
#root .nw-subs .nw-part.sub-tab{border:0;box-shadow:none;border-radius:14px;padding:6px;min-width:0}
#root .nw-subs .nw-part.sub-tab:not(.on){background:transparent;color:var(--a-800);font-weight:600}
#root .nw-subs .nw-part.sub-tab.on{background:#fff;color:var(--a-900);font-weight:700;box-shadow:0 1px 2px rgb(28 27 25 / .06),0 4px 12px rgb(28 27 25 / .07)}
@media (hover:hover) and (pointer:fine){#root .nw-subs .nw-part.sub-tab:not(.on):hover{background:rgb(255 255 255 / .6);color:var(--a-800)}}
#root .nw-subs{margin-bottom:12px}
#root .nw-subs .nw-part-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
#root .nw-mode{margin-bottom:14px}
#root .nw-subs .nw-more-tab .nw-part-t{white-space:normal;overflow:visible;text-align:center;line-height:1.1}
#root .nw-more-n{font-size:1rem;line-height:1}
#root .nw-subs:has(.nw-more-tab){gap:2px;grid-auto-columns:minmax(44px,1fr)}
#root .nw-subs:has(.nw-more-tab) .nw-part.sub-tab{padding:6px 2px}
@media (max-width:400px){#root .nw-subs:has(.nw-more-tab) .nw-part{font-size:.84rem}}
#root .nw-topart-row{display:flex;justify-content:flex-end;margin-top:16px}
#root .nw-topart{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border-radius:var(--r-pill);border:1.5px solid var(--a-200);background:#fff;color:var(--a-800);font:inherit;font-size:.92rem;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color 140ms ease-out,border-color 140ms ease-out,transform 100ms ease-out}
#root .nw-topart:active{transform:scale(.97)}
@media (hover:hover) and (pointer:fine){#root .nw-topart:hover{background:var(--a-50);border-color:var(--a-300)}}
#root .nw-banner .nw-nextpart{display:block;margin:10px auto 0;min-height:44px;border:0;background:transparent;box-shadow:none;color:var(--ok-800);font-size:.95rem;font-weight:700;text-decoration:underline;text-underline-offset:4px}
#root .nw-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
#root .nw-tag{margin:0;padding:5px 12px;border-radius:var(--r-pill);background:var(--a-50);color:var(--a-800);font-size:.85rem;font-weight:700;line-height:1.3}
#root .nw-count{font-size:.82rem;color:var(--ink-3)}
#root .nw-ask{font-size:var(--q-ask);line-height:1.85;color:var(--ink);font-weight:500;margin:0;white-space:pre-line}
#root .nw-rows{display:grid;gap:14px;margin-top:18px}
#root .nw-row{display:grid;gap:6px;justify-items:center}
#root .nw-lbl{font-size:.95rem;font-weight:700;color:var(--ink);justify-self:start}
/* answer rows drawn as a table to fill in (q.tableHead, board #94) */
#root .nw-rows--table{grid-template-columns:minmax(120px,max-content) minmax(110px,max-content);gap:0;justify-content:center;width:max-content;max-width:100%;margin-inline:auto;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
#root .nw-rows--table .nw-row{display:contents}
#root .nw-rows--table :is(.nw-th,.nw-lbl,.nw-line){display:flex;align-items:center;justify-content:center;padding:6px 14px;border-bottom:1px solid var(--line);min-height:52px}
#root .nw-rows--table :is(.nw-th,.nw-lbl){border-inline-end:1px solid var(--line)}
#root .nw-rows--table .nw-th:nth-child(2){border-inline-end:0}
#root .nw-rows--table .nw-th{background:var(--a-50);color:var(--a-900);font-weight:700;min-height:44px}
#root .nw-rows--table .nw-lbl{justify-self:stretch;font-weight:600}
#root .nw-rows--table .nw-row:last-child :is(.nw-lbl,.nw-line){border-bottom:0;background:var(--a-50)}
#root .nw-rows--table .nw-row:last-child .nw-lbl{font-weight:700}
#root .nw-rows--table .nw-line{border-radius:0;background:transparent;box-shadow:none;margin:0;width:auto}
#root .nw-rows--table .nw-row:last-child .nw-line{background:var(--a-50)}
#root .nw-line{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;direction:rtl;font-size:clamp(1.2rem,5.4vw,1.5rem);max-width:100%;padding:12px 10px;border-radius:14px;background:color-mix(in srgb,var(--a-50) 75%,#fff);width:100%}
#root .nw-grp{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 6px;direction:ltr;max-width:100%}
#root .nw-unit{font-size:1rem;font-weight:600;color:var(--ink-2)}
#root .nw-in{width:4.2ch;min-width:64px;height:48px;padding:0 6px;text-align:center;direction:ltr;font:inherit;font-weight:700;font-size:1.2rem;color:var(--ink);background:#fff;border:1.5px solid var(--line-strong);border-radius:12px;outline:0;transition:border-color var(--t),box-shadow var(--t)}
#root .nw-in:focus{border-color:var(--a-500);box-shadow:var(--ring)}
#root .nw-in.ok{border-color:var(--ok-500);background:var(--ok-50);color:var(--ok-800)}
#root .nw-frin{display:inline-flex;flex-direction:column;align-items:center;gap:5px;vertical-align:middle;position:relative}
#root .nw-frin::after{content:"";position:absolute;left:-3px;right:-3px;top:50%;height:2px;margin-top:-1px;background:var(--a-900);border-radius:2px}
/* a row that must stay on one line, also on a narrow phone (board #179): the boxes are a little smaller, the type follows the width */
#root .nw-row--one :is(.nw-line,.nw-grp){flex-wrap:nowrap}
#root .nw-row--one .nw-grp .nw-m{white-space:nowrap}
@media (max-width:480px){
#root .nw-row--one{grid-template-columns:minmax(0,1fr)}
#root .nw-row--one .nw-line{width:auto;max-width:none;margin-inline:-10px;padding-inline:4px;justify-self:stretch;font-size:4.05vw}
#root .nw-row--one .nw-grp{max-width:none}
#root .nw-row--one .nw-grp .nw-m{flex:none}
#root .nw-row--one .nw-grp{gap:0 4px}
#root .nw-row--one .nw-in{width:46px;min-width:0;flex:none;height:44px;padding:0 2px;font-size:1.05rem;border-radius:10px}
}
@media (max-width:350px){#root .nw-row--one .nw-in{width:38px}#root .nw-row--one .nw-grp{gap:0 3px}}
#root .nw-in--fr{height:40px;min-width:60px;width:60px;font-size:1.1rem}
#root .nw-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}
#root .nw-choice{min-height:56px;padding:8px 10px;border-radius:14px;font-size:1.05rem;line-height:1.5;white-space:normal}
#root .nw-choice:disabled{opacity:1;cursor:default}
/* several multiple-choice questions on one card (board #102): each under its own question line */
#root .nw-pick{margin-top:22px}
#root .nw-pick-q{margin:0;font-size:1.05rem;font-weight:700;line-height:1.6;color:var(--a-900)}
#root .nw-pick .nw-choices{margin-top:10px}
#root .nw-pick.done .nw-pick-q{color:var(--ok-800)}
#root .nw-card :is(.fb,.nw-warn){margin-top:14px}
#root .nw-warn{text-align:center;border-radius:14px;font-weight:600;line-height:1.5}
#root .nw-card .fb :is(.nw-m,.nw-v){color:inherit}
#root .nw-actions{flex-wrap:wrap}
#root .nw-actions .btn{min-height:52px}
#root .nw-actions .bp{flex:1 1 200px;max-width:340px}
#root .nw-sol{margin-top:16px;padding:12px 14px 14px;border-radius:14px;background:color-mix(in srgb,var(--a-50) 75%,#fff);text-align:start}
#root .nw-sol-t{font-size:.82rem;font-weight:700;color:var(--a-700)}
#root .nw-banner .nw-sol{background:rgb(255 255 255 / .72);margin:14px auto 2px;max-width:520px}
#root .nw-banner .nw-sol-t{color:var(--ok-700)}
#root .nw-banner .nw-steps li{font-size:.98rem;color:var(--ok-900)}
#root .nw-banner .nw-steps li::before{background:var(--ok-100);color:var(--ok-800)}
#root .nw-banner :is(.nw-m,.nw-v){color:var(--ok-800)}
#root .nw-banner .btn{margin-top:16px;min-height:48px;min-width:160px}
#root .nw-skip{display:flex;justify-content:center;margin:-4px 0 24px}
#root .nw-other{min-height:44px;padding:8px 16px;border:0;background:transparent;box-shadow:none;color:var(--ink-3);font-size:.9rem;font-weight:500;text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--line-strong)}

/* ── word problems: the student's own work before the final answer (board #93) ── */
#root .nw-wk{margin-top:18px;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--a-50) 60%,#fff);border:1px solid var(--a-100);transition:background-color 180ms ease-out,border-color 180ms ease-out}
#root .nw-wk.is-open{background:#fff;border-color:var(--a-200);box-shadow:var(--sh-1)}
#root .nw-wk-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
#root .nw-wk-t{font-size:.92rem;font-weight:700;color:var(--a-900)}
#root .nw-wk-pick{display:flex;flex-wrap:wrap;gap:8px}
#root .nw-wk-chip{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:6px 14px 6px 16px;border-radius:var(--r-pill);border:1.5px solid var(--a-200);background:#fff;color:var(--a-800);font:inherit;font-size:.95rem;font-weight:700;white-space:nowrap;cursor:pointer;transition:transform 100ms ease-out,background-color 140ms ease-out,border-color 140ms ease-out,color 140ms ease-out;-webkit-tap-highlight-color:transparent}
#root .nw-wk-chip:active{transform:scale(.97)}
#root .nw-wk-chip.on{background:var(--a-600);border-color:var(--a-600);color:#fff}

#root .nw-wk-ico{display:inline-grid;place-items:center;min-width:22px;font-size:.9rem}
#root .nw-wk-x{font-family:Georgia,'Times New Roman',serif;font-size:1.15rem;font-weight:700;line-height:1}
#root .nw-wk-body{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:14px;animation:nw-wk-in 220ms cubic-bezier(.2,.8,.2,1)}
@keyframes nw-wk-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
#root .nw-wk-lbl{display:block;margin:0;font-size:.95rem;line-height:1.6;font-weight:600;color:var(--ink-2)}
#root .nw-wk-eqrow{display:flex;gap:8px;align-items:stretch;min-width:0;max-width:100%}
#root .nw-wk-in{flex:1 1 0;width:0;min-width:0;height:52px;padding:0 14px;direction:ltr;text-align:left;font:inherit;font-size:1.2rem;font-weight:700;color:var(--ink);background:#fff;border:1.5px solid var(--line-strong);border-radius:12px;outline:0;transition:border-color var(--t),box-shadow var(--t)}
#root .nw-wk-in::placeholder{color:var(--ink-3);font-weight:500;font-size:1rem}
#root .nw-wk-in:focus{border-color:var(--a-500);box-shadow:var(--ring)}
#root .nw-wk-in.ok{border-color:var(--ok-500);background:var(--ok-50);color:var(--ok-800)}
#root .nw-wk-go{flex:none;min-height:52px;min-width:96px;padding:0 18px;border-radius:12px;border:1.5px solid var(--a-600);background:#fff;color:var(--a-700);font-weight:700}
#root .nw-wk-next{min-height:48px;padding:0 18px;border-radius:12px}
#root .nw-wk-show{text-align:center;font-size:clamp(1.15rem,5vw,1.4rem);padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--a-50) 75%,#fff);overflow-x:auto}
#root .nw-wk-msg{padding:10px 14px;border-radius:12px;font-size:.95rem;line-height:1.6;font-weight:600;text-align:center}
#root .nw-wk-msg.is-ok{background:var(--ok-50);color:var(--ok-800);border:1px solid var(--ok-200)}
#root .nw-wk-msg.is-err{background:var(--bad-50);color:var(--bad-700);border:1px solid var(--bad-200)}
#root .nw-wk-msg.is-warn{background:var(--warn-50);color:var(--warn-800);border:1px solid var(--warn-200)}
#root .nw-wk-msg :is(.nw-m,.nw-v){color:inherit}
#root .nw-wk-solve{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:4px;padding-top:14px;border-top:1px dashed var(--a-200);animation:nw-wk-in 220ms cubic-bezier(.2,.8,.2,1)}
#root .nw-wk-lines{list-style:none;margin:0;padding:0;display:grid;gap:6px}
#root .nw-wk-lines li{direction:ltr;text-align:center;font-size:clamp(1.1rem,4.6vw,1.3rem);padding:6px 10px;border-radius:10px;background:color-mix(in srgb,var(--a-50) 55%,#fff);overflow-x:auto}
#root .nw-wk-lines li.is-done{background:var(--ok-50);color:var(--ok-800);border:1px solid var(--ok-200);font-weight:700}
#root .nw-wk-lines li.is-done :is(.nw-m,.nw-v){color:inherit}
#root .nw-steps .nw-step-ln{display:block;margin-top:4px}
#root .nw-steps .nw-step-ln:first-of-type{margin-top:6px}
#root .nw-wk-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#root .nw-wk-tablewrap{max-width:100%;overflow-x:auto}
#root .nw-wk-table{width:100%;border-collapse:separate;border-spacing:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;table-layout:fixed}
#root .nw-wk-table :is(th,td){padding:6px;text-align:center;border-bottom:1px solid var(--line);border-inline-start:1px solid var(--line);vertical-align:middle}
#root .nw-wk-table :is(th,td):first-child{border-inline-start:0}
#root .nw-wk-table tbody tr:last-child :is(th,td){border-bottom:0}
#root .nw-wk-table thead th{background:var(--a-50);color:var(--a-900);font-size:.92rem;font-weight:700;line-height:1.3}
#root .nw-wk-table thead th:first-child{width:26%}
#root .nw-wk-table thead small{display:block;font-size:.75rem;font-weight:500;color:var(--ink-3)}
#root .nw-wk-table tbody th{font-size:.9rem;font-weight:700;color:var(--ink);line-height:1.35;background:color-mix(in srgb,var(--a-50) 40%,#fff)}
#root .nw-wk-table tr.ok :is(th,td){background:var(--ok-50)}
#root .nw-wk-table tr.bad :is(th,td){background:var(--bad-50)}
#root .nw-wk-cell{width:100%;min-width:0;height:44px;padding:0 4px;text-align:center;direction:ltr;font:inherit;font-weight:700;font-size:1.05rem;color:var(--ink);background:#fff;border:1.5px solid var(--line-strong);border-radius:10px;outline:0}
#root .nw-wk-cell:focus{border-color:var(--a-500);box-shadow:var(--ring)}
#root .nw-final-t{margin:22px 0 -4px;font-size:.92rem;font-weight:700;color:var(--a-900)}
/* quadratic inequality step by step (board #118): roots → shape → mark on the graph → write */
#root .nw-qi{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:14px}
#root .nw-qi-step{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:14px;border-radius:14px;border:1.5px solid var(--a-200);background:color-mix(in srgb,var(--a-50) 40%,#fff);animation:nw-wk-in 220ms cubic-bezier(.2,.8,.2,1)}
#root .nw-qi-step.is-past{border-color:var(--line);background:#fff}
#root .nw-qi-t{display:flex;gap:10px;align-items:flex-start;font-weight:700;line-height:1.6;color:var(--ink)}
#root .nw-qi-tt{flex:1 1 auto;min-width:0}
#root .nw-qi-num{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;margin-top:1px;border-radius:50%;background:var(--a-600);color:#fff;font-size:.85rem;font-weight:800}
#root .nw-qi-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;direction:ltr}
#root .nw-qi-root{display:inline-flex;align-items:center;gap:6px;font-size:1.15rem}
#root .nw-qi-done{display:flex;gap:8px;align-items:baseline;padding:8px 14px;border-radius:12px;background:var(--ok-50);color:var(--ok-800);border:1px solid var(--ok-200);font-weight:700;line-height:1.6}
#root .nw-qi-done :is(.nw-m,.nw-v){color:inherit}
#root .nw-qi-shape{display:inline-flex;align-items:center;gap:8px}
#root .nw-qi-ico{width:28px;height:20px;flex:none}
#root .nw-qi-graph{max-width:400px;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#root .nw-qi-hit{fill:#000;fill-opacity:0;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
#root .nw-qi-hit:focus-visible{stroke:var(--a-500);stroke-width:2;stroke-dasharray:4 3}
#root .nw-qi-help{margin:-2px 0 0;font-size:.88rem;line-height:1.6;color:var(--ink-3);text-align:center}
#root .nw-qi-act{display:flex;justify-content:center}
#root .nw-qi-go{min-height:46px;min-width:120px}
#root .nw-qi-modes{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#root .nw-qi-mode{font-size:1rem}
#root .nw-qi-mode.on :is(.nw-m,.nw-v){color:#fff}
#root .nw-qi-ans{gap:6px;flex-wrap:nowrap}
#root .nw-qi-n{width:60px;min-width:0;padding:0 2px}
#root .nw-qi-signs{flex:none;display:grid;gap:4px}
#root .nw-qi-s{width:40px;height:34px;min-width:0;min-height:0;padding:0;border-radius:10px;border:1.5px solid var(--a-200);background:#fff;color:var(--a-800);font:inherit;font-size:19px;font-weight:700;line-height:1;cursor:pointer;transition:transform 100ms ease-out,background-color 120ms ease-out;-webkit-tap-highlight-color:transparent}
#root .nw-qi-s:active{transform:scale(.94)}
#root .nw-qi-s.on{background:var(--a-600);border-color:var(--a-600);color:#fff}
#root .nw-qi-x{flex:none;width:22px;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;font-style:italic;color:var(--a-800)}
#root .nw-qi-or{display:grid;justify-items:center;gap:6px}
#root .nw-qi-orw{font-weight:800;color:var(--a-900)}
@media (min-width:560px){#root .nw-qi-or{display:flex;align-items:center;justify-content:center;gap:12px}}
@media (prefers-reduced-motion:reduce){#root .nw-qi-step{animation:none}}
/* ── opening brackets in two written steps (board #175, ./ExpandWork.jsx): a notebook derivation, one line per step ── */
#root .nw-xp{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:14px}
#root .nw-xp-step{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:14px;border-radius:14px;border:1.5px solid var(--a-200);background:color-mix(in srgb,var(--a-50) 40%,#fff);animation:nw-wk-in 220ms cubic-bezier(.2,.8,.2,1)}
#root .nw-xp-step.is-past{border-color:var(--ok-200);background:#fff;gap:8px}
#root .nw-xp-step.is-past .nw-qi-t{color:var(--ink-2,#475569);font-weight:600}
#root .nw-qi-num.nw-xp-ok{background:var(--ok-500)}
#root .nw-xp-line{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;direction:ltr}
#root .nw-xp-lhs{flex:none;max-width:100%;overflow-x:auto;font-size:clamp(1.15rem,4.8vw,1.35rem);font-weight:700;color:var(--ink);white-space:nowrap}
#root .nw-xp-in{flex:1 1 210px;width:auto;min-width:0}
#root .nw-xp-done{flex:1 1 auto;min-width:0;padding:8px 14px;font-size:clamp(1.1rem,4.6vw,1.3rem);font-weight:700;line-height:1.5;white-space:nowrap;overflow-x:auto}
#root .nw-xp-done :is(.nw-m,.nw-v){color:inherit}
#root .nw-xp-show{text-align:center;font-size:clamp(1.1rem,4.6vw,1.3rem);padding:6px 10px;border-radius:12px;background:color-mix(in srgb,var(--a-50) 75%,#fff);overflow-x:auto}
#root .nw-xp-help{margin:-2px 0 0;font-size:.88rem;line-height:1.6;color:var(--ink-3)}
#root .nw-xp-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.85em;padding:1px 6px;border-radius:6px;background:var(--a-50);color:var(--a-800);white-space:nowrap}
@media (prefers-reduced-motion:reduce){#root .nw-xp-step{animation:none}}
@media (max-width:480px){
  #root .nw-wk{padding:12px 10px}
  #root .nw-wk-pick{width:100%}
  #root .nw-wk-chip{flex:1 1 0;justify-content:center;gap:5px;padding-inline:8px;font-size:.88rem}
  #root .nw-wk-go{min-width:84px;padding:0 12px}
  #root .nw-wk-table :is(th,td){padding:5px 3px}
  #root .nw-wk-table thead th{font-size:.82rem}
  #root .nw-wk-table tbody th{font-size:.8rem}
}
@media (prefers-reduced-motion:reduce){#root :is(.nw-wk-body,.nw-wk-solve){animation:none}}

/* ── drawings ── */
#root .nw-figbox{margin:14px auto 0;display:grid;justify-items:center;gap:6px;max-width:100%}
#root .nw-fig{direction:ltr;display:block;width:100%;max-width:380px;height:auto;font-family:var(--font)}
#root .nw-cap{font-size:.85rem;color:var(--ink-3);text-align:center}
#root .nw-tablewrap{max-width:100%;overflow-x:auto}
#root .nw-table{border-collapse:separate;border-spacing:0;font-size:1rem;margin:0 auto;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
#root .nw-table :is(th,td){padding:8px 14px;text-align:center;border-bottom:1px solid var(--line);border-inline-start:1px solid var(--line);font-variant-numeric:tabular-nums}
#root .nw-table :is(th,td):first-child{border-inline-start:0}
#root .nw-table tr:last-child :is(th,td){border-bottom:0}
#root .nw-table th{background:var(--a-50);color:var(--a-900);font-weight:700}
#root .nw-table td{color:var(--ink);font-weight:500}


/* ── coin-flip lab (probability lesson, board #96) ── */
#root .nw-figbox--coinSim{width:100%;justify-items:stretch}
#root .nw-coin{display:grid;gap:12px;width:100%;padding:16px;border-radius:16px;background:var(--a-50);border:1px solid var(--a-100)}
#root .nw-coin-t{font-weight:700;color:var(--a-900);text-align:center;font-size:1rem;text-wrap:balance}
#root .nw-coin-in{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
#root .nw-coin-l{font-weight:600;color:var(--ink-2)}
#root .nw-coin-n{width:130px;height:46px;text-align:center;font-size:1.1rem;font-weight:700;border-radius:12px;font-variant-numeric:tabular-nums}
#root .nw-coin-go{min-height:46px;min-width:96px}
#root .nw-coin-quick{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
#root .nw-coin-q{min-height:36px;padding:4px 12px;border-radius:999px;border:1px solid var(--a-200);background:#fff;color:var(--a-800);font-size:.9rem;cursor:pointer;transition:transform 100ms ease-out,background-color 120ms ease-out}
#root .nw-coin-q:active{transform:scale(.95)}
#root .nw-coin-q .nw-m{color:inherit;font-weight:600}
#root .nw-coin-err{color:var(--err-700,#b91c1c);font-weight:600;text-align:center;font-size:.92rem}
#root .nw-coin-res{display:grid;gap:8px;padding:14px 12px;border-radius:14px;background:#fff;animation:nw-coin-in 260ms cubic-bezier(.2,.8,.2,1)}
@keyframes nw-coin-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#root .nw-coin-big{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}
#root .nw-coin-side{display:grid;justify-items:center;gap:2px}
#root .nw-coin-side>.nw-m{font-size:1.5rem}
#root .nw-coin-side small .nw-m{font-size:.95rem;color:var(--ink-3)}
#root .nw-coin-side b{font-size:.9rem;color:var(--ink-2)}
#root .nw-coin-face{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;font-weight:800;color:#fff;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.12)}
#root .nw-coin-side.h .nw-coin-face{background:var(--a-600)}
#root .nw-coin-side.t .nw-coin-face{background:#2563eb}
#root .nw-coin-side.h>.nw-m{color:var(--a-800)}
#root .nw-coin-side.t>.nw-m{color:#1d4ed8}
#root .nw-coin-of{font-size:.85rem;color:var(--ink-3);text-align:center}
#root .nw-coin-bar{position:relative;height:16px;border-radius:999px;background:#2563eb;overflow:hidden}
#root .nw-coin-fill{position:absolute;top:0;bottom:0;inset-inline-start:0;background:var(--a-600);transition:width 420ms cubic-bezier(.2,.8,.2,1)}
#root .nw-coin-mid{position:absolute;top:-2px;bottom:-2px;left:50%;width:2px;margin-left:-1px;background:#fff}
#root .nw-coin-scale{display:flex;justify-content:space-between;font-size:.8rem;color:var(--ink-3)}
#root .nw-coin-scale .nw-m{color:var(--ink-3);font-weight:600}
#root .nw-coin-seq{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}
#root .nw-coin-seq span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font-size:.8rem;font-weight:800;color:#fff}
#root .nw-coin-seq .h{background:var(--a-600)}
#root .nw-coin-seq .t{background:#2563eb}
#root .nw-coin-hist{font-size:.92rem}
#root .nw-coin-tip{text-align:center;color:var(--ink-3);font-size:.9rem}
@media (prefers-reduced-motion:reduce){#root .nw-coin-res{animation:none}#root .nw-coin-fill{transition:none}}
@media (max-width:480px){#root .nw-coin{padding:12px 10px}#root .nw-coin-side>.nw-m{font-size:1.25rem}#root .nw-coin-hist :is(th,td){padding:6px 6px;font-size:.85rem}}

/* ── sub-chapters (board #139, ./SubFlow.jsx): the solids layout (sc-tabs, sc-sec, sc-next in topic-fixes.css) ── */
#root .nw-subflow>.sc-flow{padding:22px 18px 26px}
#root .nw-sub-title{margin-bottom:14px}
#root .nw-subflow .sc-tabs{margin-bottom:14px}
#root .nw-jump-row{display:flex;justify-content:flex-end;margin:-6px 0 8px}
#root .nw-jump{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 12px;border:0;border-radius:999px;background:transparent;color:var(--a-700);font:inherit;font-size:.92rem;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color 160ms ease-out}
#root .nw-jump:active{background:var(--a-50)}
@media (hover:hover) and (pointer:fine){#root .nw-jump:hover{background:var(--a-50)}}
#root .nw-explain{display:grid;gap:12px}
#root .nw-explain-part{display:grid;gap:12px}
#root .nw-explain-part+.nw-explain-part{margin-top:8px;padding-top:16px;border-top:1px solid color-mix(in srgb,var(--a-200) 70%,transparent)}
#root .nw-explain-t{font-weight:800;font-size:1.02rem;color:var(--a-900)}
#root .nw-explain .nw-p{font-size:1.02rem;line-height:1.8;color:var(--ink-2);margin:0}
#root .nw-explain .nw-formula{background:#fff;box-shadow:inset 0 0 0 1px var(--a-100)}
#root .nw-explain .nw-figbox{background:#fff;border-radius:14px;padding:8px 6px 10px}
#root .nw-exs{display:grid;gap:14px}
#root .nw-subflow .nw-ex{background:var(--surface,#fff);box-shadow:inset 0 0 0 1px var(--line);padding:14px 14px 16px;border-radius:16px}
#root .nw-subflow .nw-ex .nw-figbox{margin:10px 0 2px}
#root .nw-subflow .nw-practice-sec{scroll-margin-top:84px}
#root .nw-subflow .nw-practice-sec .nw-card{scroll-margin-top:84px;box-shadow:inset 0 0 0 1.5px var(--a-200);border-radius:18px;padding:18px 14px 16px;margin-bottom:12px}
#root .nw-subflow .nw-practice-sec .nw-parts{margin-bottom:12px}
@media (min-width:700px){#root .nw-subflow .nw-exs,#root .nw-subflow .nw-explain{max-width:none}}
@media (max-width:480px){#root .nw-subflow>.sc-flow{padding:18px 12px 22px}#root .nw-subflow .nw-practice-sec .nw-card{padding:16px 10px 14px}}

/* ── drag the parabola (board #139, ./DragWork.jsx) ── */
#root .nw-dg{display:grid;gap:12px;margin-top:14px}
#root .nw-dg-stage{width:100%;max-width:440px;margin-inline:auto;padding:6px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px var(--line);transition:box-shadow 160ms ease-out}
#root .nw-dg-stage.is-drag{box-shadow:inset 0 0 0 2px var(--a-300),0 10px 24px -18px var(--a-700)}
#root .nw-dg-svg{display:block;width:100%;height:auto;max-width:none;margin:0;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#root .nw-dg-hit{cursor:grab;touch-action:none;pointer-events:stroke}
#root .nw-dg-handle{pointer-events:all;outline:none}
#root .nw-dg-handle:focus-visible{stroke:var(--a-500);stroke-width:2;stroke-opacity:1;stroke-dasharray:4 3}
#root .nw-dg-stage.is-drag .nw-dg-hit{cursor:grabbing}
#root .nw-dg-stage:not(.is-drag) .nw-dg-move,#root .nw-dg-stage:not(.is-drag) .nw-dg-tag{transition:transform 240ms cubic-bezier(.2,.9,.25,1.15)}
#root .nw-dg-curve{transition:stroke-width 120ms ease-out,stroke 220ms ease-out}
#root .nw-dg-rail{stroke:var(--a-300);stroke-width:2.5;stroke-dasharray:1 7;stroke-linecap:round}
#root .nw-dg-pulse{transform-box:fill-box;transform-origin:center;animation:nw-dg-pulse 1.7s ease-out infinite;pointer-events:none}
@keyframes nw-dg-pulse{0%{transform:scale(.45);opacity:.32}100%{transform:scale(1.5);opacity:0}}
#root .nw-dg-help{display:flex;align-items:center;justify-content:center;gap:8px;margin:-2px 0 0;font-size:.9rem;line-height:1.5;color:var(--ink-3);text-align:center}
#root .nw-dg-ico{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--a-50);color:var(--a-700);font-size:.95rem;font-weight:700;flex:none}
#root .nw-dg-tag{pointer-events:none}
#root .nw-dg-act{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
#root .nw-dg-go{min-height:48px;min-width:132px}
#root .nw-dg-reset{min-height:48px}
#root .nw-dg-reset:disabled{opacity:.45}
@media (prefers-reduced-motion:reduce){#root .nw-dg-pulse{animation:none}#root .nw-dg-stage .nw-dg-move,#root .nw-dg-stage .nw-dg-tag{transition:none!important}}

@media (max-width:480px){
  #root .nw-choices{grid-template-columns:1fr}
  #root .nw-table :is(th,td){padding:7px 9px;font-size:.95rem}
}
/* a word that must not be missed: "מחזירים" / "לא מחזירים" (board #219), written **so** in the text */
#root .nw-key{font-weight:800;color:var(--a-800);background:var(--a-100);padding:1px 6px 2px;border-radius:7px;white-space:nowrap;-webkit-box-decoration-break:clone;box-decoration-break:clone}
/* words with their meaning (board #217) */
#root .nw-terms{display:grid;gap:8px;margin:0}
#root .nw-term{padding:10px 14px 12px;border-radius:14px;background:color-mix(in srgb,var(--a-50) 75%,#fff);border-inline-start:4px solid var(--a-500)}
#root .nw-term dt{font-size:1.08rem;font-weight:800;color:var(--a-800)}
#root .nw-term dd{margin:0}
#root .nw-term dd p{margin:0;font-size:1rem;line-height:1.65;color:var(--ink);text-wrap:pretty}
#root .nw-term-tiles{display:flex;justify-content:center;gap:6px;margin-top:8px}
#root .nw-term-tiles span{display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:#fff;border:1px solid var(--line-strong);color:var(--ink-3);font-weight:700;font-variant-numeric:lining-nums}
#root .nw-term-tiles span.on{border:2.5px solid var(--a-700);background:var(--a-100);color:var(--a-900);font-weight:800}
#root .nw-term-calc{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 20px;margin-top:8px}
#root .nw-term-frac{display:inline-grid;text-align:center;font-weight:700;color:var(--ink);font-size:.96rem;line-height:1.5}
#root .nw-term-frac>span:first-child{border-bottom:2px solid currentColor;padding:0 6px 2px}
#root .nw-term-frac>span:last-child{padding:2px 6px 0}
#root .nw-term-res{font-weight:700;color:var(--ink)}
`;

/* a chapter mounted inside another topic (Mount.jsx): the few base classes it relies on, scoped to
   the chapter, so it looks the same whatever the host topic's own CSS says */
export const MOUNT_CSS = `@layer mp-base, legacy, mp, page;
@layer legacy {
.nw.content{max-width:640px;margin:20px auto;padding:0 16px 60px}
.nw .card{background:#fff;border-radius:14px;padding:22px 18px;box-shadow:0 2px 10px rgba(49,46,129,.08);margin-bottom:16px}
.nw .sub-tabs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:14px}
.nw .action-row{display:flex;gap:10px;justify-content:center;margin-top:16px}
.nw .center{text-align:center}
.nw .banner{padding:20px;margin-bottom:14px;text-align:center;font-size:1.2rem;font-weight:700}
.nw .choice-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
}
/* a host whose chapters sit inside its own page box (.app: linear-function, quadratic-solver): that box
   already sets the page width and side padding, so the chapter fills it like the host's own chapters */
#root .app > .nw.content{max-width:none;margin:8px 0 0;padding:0 0 60px}
` + NW_CSS;
