-- סוגי שאלות → change requests (Abed, 2026-12-11). After a question type is on the site (one that existed before, or
-- an idea Claude built), the team can ask to change it: 'edit' (לערוך, the note says what), 'hide' (להסתיר: students
-- don't see it, the code stays) or 'remove' (להסיר). Claude carries it out, then marks it done.
-- One row per item. key = the item's stable key (rule in src/admin/qtypes/keys.js):
--   a built idea → its suggestion id, e.g. 'es-1-2-b'; a type that existed before → 'ex:<topic slug>:<hash>'.
-- item = a readable label saved with the request ("topic › chapter › unit › type"), so the row makes sense on its own.
--
-- HOW CLAUDE MARKS A REQUEST DONE (from the command line, in this folder):
--   usually a plain update:
--     supabase db query --linked "update qtype_requests set status = 'done', done_note = 'what was done',
--       done_at = now(), updated_at = now() where key = 'es-1-2-b'"
--   or the admin function (needs a live PIN session token):
--     select admin_qtype_req_done('<token>', 'es-1-2-b', 'what was done');
--   open requests: supabase db query --linked "select key, action, item, note, author, created_at
--     from qtype_requests where status = 'open' order by created_at"
--
-- Admin only (PIN session), nothing public: RLS on, no table rights for the public roles,
-- every function starts with admin_guard(tok).

create table if not exists public.qtype_requests (
  key        text primary key check (length(key) between 1 and 120),
  action     text not null check (action in ('edit', 'hide', 'remove')),
  note       text not null default '' check (length(note) <= 2000),
  item       text not null default '' check (length(item) <= 400),
  author     text not null default '',
  status     text not null default 'open' check (status in ('open', 'done')),
  done_note  text not null default '' check (length(done_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  done_at    timestamptz
);
alter table public.qtype_requests enable row level security;
revoke all on public.qtype_requests from anon, authenticated;

-- ask (or change the open ask) for one item. action null = clear the request (row removed).
-- A new action on a request that is already done starts a fresh open request.
-- The site insists on a note for 'edit'; the database allows an empty one. → the row, or {ok, cleared}
create or replace function public.admin_qtype_req_set(tok uuid, key text, action text, note text, author text, item text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare k text := trim(coalesce(admin_qtype_req_set.key, ''));
        a text := nullif(trim(coalesce(admin_qtype_req_set.action, '')), '');
        n text := trim(coalesce(admin_qtype_req_set.note, ''));
        l text := left(trim(coalesce(admin_qtype_req_set.item, '')), 400);
        w text := left(coalesce(nullif(trim(admin_qtype_req_set.author), ''), 'צוות'), 40);
        r qtype_requests;
begin
  perform admin_guard(tok);
  if k = '' then return json_build_object('error', 'empty'); end if;
  if length(k) > 120 or length(n) > 2000 then return json_build_object('error', 'long'); end if;
  if a is null then
    delete from qtype_requests x where x.key = k;
    return json_build_object('ok', true, 'cleared', true);
  end if;
  if a not in ('edit', 'hide', 'remove') then return json_build_object('error', 'action'); end if;
  insert into qtype_requests as x (key, action, note, item, author, status, done_note, created_at, updated_at, done_at)
  values (k, a, n, l, w, 'open', '', now(), now(), null)
  on conflict (key) do update set
    action = excluded.action, note = excluded.note, author = excluded.author,
    item = case when excluded.item = '' then x.item else excluded.item end,
    created_at = case when x.status = 'done' then now() else x.created_at end,
    status = 'open', done_note = '', done_at = null, updated_at = now()
  returning * into r;
  return row_to_json(r);
end $$;

-- Claude: the request was carried out → the row (or {error: 'missing'})
create or replace function public.admin_qtype_req_done(tok uuid, key text, done_note text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare r qtype_requests;
begin
  perform admin_guard(tok);
  if length(coalesce(admin_qtype_req_done.done_note, '')) > 2000 then return json_build_object('error', 'long'); end if;
  update qtype_requests x set status = 'done', done_note = trim(coalesce(admin_qtype_req_done.done_note, '')),
    done_at = now(), updated_at = now()
  where x.key = trim(coalesce(admin_qtype_req_done.key, '')) returning * into r;
  if r.key is null then return json_build_object('error', 'missing'); end if;
  return row_to_json(r);
end $$;

-- the page's loader now also returns the requests (marks and ideas unchanged from 20261211160000_qtypes_decision.sql)
create or replace function public.admin_qtypes(tok uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  perform admin_guard(tok);
  return json_build_object(
    'marks', coalesce((select json_agg(json_build_object('sid', m.sid, 'picked', m.picked, 'decision', m.decision,
      'note', m.note, 'author', m.author, 'updated_at', m.updated_at) order by m.updated_at) from qtype_marks m), '[]'::json),
    'ideas', coalesce((select json_agg(json_build_object('id', i.id, 'topic', i.topic, 'chapter', i.chapter, 'sub', i.sub,
      'body', i.body, 'picked', i.picked, 'author', i.author, 'created_at', i.created_at, 'updated_at', i.updated_at)
      order by i.created_at) from qtype_ideas i), '[]'::json),
    'requests', coalesce((select json_agg(row_to_json(q) order by q.created_at) from qtype_requests q), '[]'::json));
end $$;

revoke execute on function public.admin_qtype_req_set(uuid, text, text, text, text, text),
  public.admin_qtype_req_done(uuid, text, text) from public;
grant execute on function public.admin_qtype_req_set(uuid, text, text, text, text, text),
  public.admin_qtype_req_done(uuid, text, text) to anon, authenticated;
