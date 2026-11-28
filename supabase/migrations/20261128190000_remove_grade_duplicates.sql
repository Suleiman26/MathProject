-- Abed, 2026-11-28: remove topics that showed twice across grades ("יש כפילויות").
--   grade 7: no longer גופים, סטטיסטיקה והסתברות
--   grade 8: no longer משוואות מתקדמות, פונקציה לינארית, אי־שוויונות
-- The topics stay in their other grades; pages, progress and stats are untouched.
-- Built-in lists: src/home/catalog.js and src/admin/api.js (DEFAULT_CATALOG).
update public.topics set grade_ids = array(select g.id from public.grades g where g.name in ('כיתה ח׳','כיתה ט׳') order by g.position) where page = 'solids3d.html';
update public.topics set grade_ids = array(select g.id from public.grades g where g.name in ('כיתה ח׳') order by g.position) where page = 'statistics.html';
update public.topics set grade_ids = array(select g.id from public.grades g where g.name in ('כיתה ט׳') order by g.position) where page in ('equations-advanced.html','linear-function.html','inequalities.html');
