-- Admin → סוגי שאלות (Abed, 2026-12-11): a map of every question type per grade / topic / chapter / sub-chapter,
-- with 3 suggested new types per sub-chapter (static data in the site: src/admin/qtypes/data.json).
-- Here only what the team does with it:
--   qtype_marks  one row per suggestion (its stable id from data.json): picked ✓ and/or a note (an edit or a comment)
--   qtype_ideas  the team's own ideas for a sub-chapter (free text), each can be picked ✓ too
-- Admin only (PIN session), nothing public: RLS on, no table rights for the public roles,
-- every function starts with admin_guard(tok).

create table if not exists public.qtype_marks (
  sid        text primary key check (length(sid) between 1 and 80),
  picked     boolean not null default false,
  note       text not null default '' check (length(note) <= 2000),
  author     text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.qtype_marks enable row level security;
revoke all on public.qtype_marks from anon, authenticated;

create table if not exists public.qtype_ideas (
  id         bigint generated always as identity primary key,
  topic      text not null check (length(topic) between 1 and 80),
  chapter    text not null default '' check (length(chapter) <= 120),
  sub        text not null default '' check (length(sub) <= 120),
  body       text not null check (length(body) between 1 and 2000),
  picked     boolean not null default false,
  author     text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.qtype_ideas enable row level security;
revoke all on public.qtype_ideas from anon, authenticated;

-- everything: { marks: [{sid, picked, note, author, updated_at}], ideas: [{id, topic, chapter, sub, body, picked, author, created_at, updated_at}] }
create or replace function public.admin_qtypes(tok uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  perform admin_guard(tok);
  return json_build_object(
    'marks', coalesce((select json_agg(json_build_object('sid', m.sid, 'picked', m.picked, 'note', m.note,
                         'author', m.author, 'updated_at', m.updated_at)) from qtype_marks m), '[]'),
    'ideas', coalesce((select json_agg(json_build_object('id', i.id, 'topic', i.topic, 'chapter', i.chapter, 'sub', i.sub,
                         'body', i.body, 'picked', i.picked, 'author', i.author, 'created_at', i.created_at,
                         'updated_at', i.updated_at) order by i.id) from qtype_ideas i), '[]'));
end $$;

-- set one suggestion's ✓ and note. A row with no ✓ and an empty note is removed. Answers with the row or {ok, cleared}.
create or replace function public.admin_qtype_mark(tok uuid, sid text, picked boolean, note text, author text)
returns json language plpgsql security definer set search_path = public as $$
declare s text := trim(coalesce(admin_qtype_mark.sid, ''));
        n text := trim(coalesce(admin_qtype_mark.note, ''));
        p boolean := coalesce(admin_qtype_mark.picked, false);
        r qtype_marks;
begin
  perform admin_guard(tok);
  if s = '' then return json_build_object('error', 'empty'); end if;
  if length(s) > 80 or length(n) > 2000 then return json_build_object('error', 'long'); end if;
  if not p and n = '' then
    delete from qtype_marks x where x.sid = s;
    return json_build_object('ok', true, 'cleared', true);
  end if;
  insert into qtype_marks as x (sid, picked, note, author, updated_at)
  values (s, p, n, left(coalesce(nullif(trim(admin_qtype_mark.author), ''), 'צוות'), 40), now())
  on conflict (sid) do update set picked = excluded.picked, note = excluded.note, author = excluded.author, updated_at = now()
  returning * into r;
  return json_build_object('sid', r.sid, 'picked', r.picked, 'note', r.note, 'author', r.author, 'updated_at', r.updated_at);
end $$;

-- a new idea for a sub-chapter → the row
create or replace function public.admin_qtype_idea_add(tok uuid, topic text, chapter text, sub text, body text, author text)
returns json language plpgsql security definer set search_path = public as $$
declare t text := trim(coalesce(admin_qtype_idea_add.topic, ''));
        b text := trim(coalesce(admin_qtype_idea_add.body, ''));
        r qtype_ideas;
begin
  perform admin_guard(tok);
  if t = '' or b = '' then return json_build_object('error', 'empty'); end if;
  if length(t) > 80 or length(b) > 2000 or length(coalesce(chapter, '')) > 120 or length(coalesce(sub, '')) > 120 then
    return json_build_object('error', 'long');
  end if;
  insert into qtype_ideas (topic, chapter, sub, body, author)
  values (t, coalesce(admin_qtype_idea_add.chapter, ''), coalesce(admin_qtype_idea_add.sub, ''), b,
          left(coalesce(nullif(trim(admin_qtype_idea_add.author), ''), 'צוות'), 40))
  returning * into r;
  return row_to_json(r);
end $$;

-- change an idea: picked and/or body (null = keep) → the row
create or replace function public.admin_qtype_idea_set(tok uuid, idea_id bigint, picked boolean, body text)
returns json language plpgsql security definer set search_path = public as $$
declare b text := nullif(trim(coalesce(admin_qtype_idea_set.body, '')), '');
        r qtype_ideas;
begin
  perform admin_guard(tok);
  if b is not null and length(b) > 2000 then return json_build_object('error', 'long'); end if;
  update qtype_ideas x set picked = coalesce(admin_qtype_idea_set.picked, x.picked), body = coalesce(b, x.body), updated_at = now()
  where x.id = idea_id returning * into r;
  if r.id is null then return json_build_object('error', 'missing'); end if;
  return row_to_json(r);
end $$;

-- delete an idea → {ok}
create or replace function public.admin_qtype_idea_delete(tok uuid, idea_id bigint)
returns json language plpgsql security definer set search_path = public as $$
begin
  perform admin_guard(tok);
  delete from qtype_ideas x where x.id = idea_id;
  return json_build_object('ok', true);
end $$;

revoke execute on function public.admin_qtypes(uuid), public.admin_qtype_mark(uuid, text, boolean, text, text),
  public.admin_qtype_idea_add(uuid, text, text, text, text, text), public.admin_qtype_idea_set(uuid, bigint, boolean, text),
  public.admin_qtype_idea_delete(uuid, bigint) from public;
grant execute on function public.admin_qtypes(uuid), public.admin_qtype_mark(uuid, text, boolean, text, text),
  public.admin_qtype_idea_add(uuid, text, text, text, text, text), public.admin_qtype_idea_set(uuid, bigint, boolean, text),
  public.admin_qtype_idea_delete(uuid, bigint) to anon, authenticated;
