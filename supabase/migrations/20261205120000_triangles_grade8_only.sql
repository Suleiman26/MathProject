-- Sulaiman, fixes board #137 (2026-12-05): משולשים showed in grades 7 and 8 — remove it from grade 7.
-- The topic stays in grade 8; pages, progress and stats are untouched.
-- Built-in lists: src/home/catalog.js and src/admin/api.js (DEFAULT_CATALOG).
update public.topics set grade_ids = array(select g.id from public.grades g where g.name in ('כיתה ח׳') order by g.position) where page = 'triangles.html';
