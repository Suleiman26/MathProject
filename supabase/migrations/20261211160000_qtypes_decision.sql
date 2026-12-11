-- סוגי שאלות, round 2 (Abed 2026-12-11): three decisions per suggestion instead of one tick.
-- "build" (לבנות) / "later" (לא עכשיו) / "no" (לא), so an untouched card clearly means "not decided yet".
-- `picked` stays and always equals (decision = 'build'), so older readers keep working.

alter table public.qtype_marks add column if not exists decision text
  check (decision is null or decision in ('build', 'later', 'no'));
update public.qtype_marks set decision = 'build' where picked and decision is null;

-- set one suggestion's decision and note. No decision and an empty note removes the row.
create or replace function public.admin_qtype_decide(tok uuid, sid text, decision text, note text, author text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare s text := trim(coalesce(admin_qtype_decide.sid, ''));
        n text := trim(coalesce(admin_qtype_decide.note, ''));
        d text := nullif(trim(coalesce(admin_qtype_decide.decision, '')), '');
        r qtype_marks;
begin
  perform admin_guard(tok);
  if s = '' then return json_build_object('error', 'empty'); end if;
  if length(s) > 80 or length(n) > 2000 then return json_build_object('error', 'long'); end if;
  if d is not null and d not in ('build', 'later', 'no') then return json_build_object('error', 'decision'); end if;
  if d is null and n = '' then
    delete from qtype_marks x where x.sid = s;
    return json_build_object('ok', true, 'cleared', true);
  end if;
  insert into qtype_marks as x (sid, picked, decision, note, author, updated_at)
  values (s, coalesce(d = 'build', false), d, n, left(coalesce(nullif(trim(admin_qtype_decide.author), ''), 'צוות'), 40), now())
  on conflict (sid) do update set picked = excluded.picked, decision = excluded.decision, note = excluded.note,
    author = excluded.author, updated_at = now()
  returning * into r;
  return json_build_object('sid', r.sid, 'picked', r.picked, 'decision', r.decision, 'note', r.note,
    'author', r.author, 'updated_at', r.updated_at);
end $$;

-- the loader now also returns the decision
create or replace function public.admin_qtypes(tok uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  perform admin_guard(tok);
  return json_build_object(
    'marks', coalesce((select json_agg(json_build_object('sid', m.sid, 'picked', m.picked, 'decision', m.decision,
      'note', m.note, 'author', m.author, 'updated_at', m.updated_at) order by m.updated_at) from qtype_marks m), '[]'::json),
    'ideas', coalesce((select json_agg(json_build_object('id', i.id, 'topic', i.topic, 'chapter', i.chapter, 'sub', i.sub,
      'body', i.body, 'picked', i.picked, 'author', i.author, 'created_at', i.created_at, 'updated_at', i.updated_at)
      order by i.created_at) from qtype_ideas i), '[]'::json));
end $$;

revoke execute on function public.admin_qtype_decide(uuid, text, text, text, text) from public;
grant execute on function public.admin_qtype_decide(uuid, text, text, text, text) to anon, authenticated;
