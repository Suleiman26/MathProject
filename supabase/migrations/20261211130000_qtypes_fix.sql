-- Fix for 20261211120000_qtypes.sql (found by testing on the live database, 2026-12-11): inside
-- admin_qtype_mark / _idea_add / _idea_set a parameter has the same name as a column (sid, topic, picked, body…),
-- so Postgres refused with "column reference is ambiguous". Same functions, with #variable_conflict use_column
-- (as in 20261121190000_topic_status.sql); every parameter is already written as <function>.<name>.

-- set one suggestion's ✓ and note. A row with no ✓ and an empty note is removed. Answers with the row or {ok, cleared}.
create or replace function public.admin_qtype_mark(tok uuid, sid text, picked boolean, note text, author text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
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
#variable_conflict use_column
declare t text := trim(coalesce(admin_qtype_idea_add.topic, ''));
        b text := trim(coalesce(admin_qtype_idea_add.body, ''));
        r qtype_ideas;
begin
  perform admin_guard(tok);
  if t = '' or b = '' then return json_build_object('error', 'empty'); end if;
  if length(t) > 80 or length(b) > 2000 or length(coalesce(admin_qtype_idea_add.chapter, '')) > 120 or length(coalesce(admin_qtype_idea_add.sub, '')) > 120 then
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
#variable_conflict use_column
declare b text := nullif(trim(coalesce(admin_qtype_idea_set.body, '')), '');
        r qtype_ideas;
begin
  perform admin_guard(tok);
  if b is not null and length(b) > 2000 then return json_build_object('error', 'long'); end if;
  update qtype_ideas x set picked = coalesce(admin_qtype_idea_set.picked, x.picked), body = coalesce(b, x.body), updated_at = now()
  where x.id = admin_qtype_idea_set.idea_id returning * into r;
  if r.id is null then return json_build_object('error', 'missing'); end if;
  return row_to_json(r);
end $$;

