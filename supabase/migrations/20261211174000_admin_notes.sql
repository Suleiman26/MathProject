-- Admin → הערות לעבודה (Abed, 2026-12-11: "add another section for adding notes from me and Sulaiman. It's different
-- from future plans, it's more notes to work on"). Actionable work notes of the team, each with a status:
-- open (פתוח) → doing (בעבודה) → done (בוצע). Not the fixes board (admin_fixes): no topic, no review thread.
-- Admin only (PIN session), nothing public: RLS on, no table rights for the public roles,
-- every function starts with admin_guard(tok). Parameters that share a column name (body, author, status) are always
-- written as <function>.<name>, and every function has #variable_conflict use_column.

create table if not exists public.admin_notes (
  id         bigint generated always as identity primary key,
  body       text not null check (length(body) between 1 and 4000),
  author     text not null default '',
  status     text not null default 'open' check (status in ('open', 'doing', 'done')),
  done_at    timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_notes enable row level security;
revoke all on public.admin_notes from anon, authenticated;

-- every note, newest first: [{id, body, author, status, done_at, created_at, updated_at}]
create or replace function public.admin_notes(tok uuid)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform admin_guard(tok);
  return coalesce((select json_agg(json_build_object('id', n.id, 'body', n.body, 'author', n.author, 'status', n.status,
                     'done_at', n.done_at, 'created_at', n.created_at, 'updated_at', n.updated_at)
                   order by n.created_at desc, n.id desc) from admin_notes n), '[]'::json);
end $$;

-- a new note (status open) → the row, or {error: "empty" | "long"}
create or replace function public.admin_note_add(tok uuid, body text, author text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare b text := trim(coalesce(admin_note_add.body, ''));
        r admin_notes;
begin
  perform admin_guard(tok);
  if b = '' then return json_build_object('error', 'empty'); end if;
  if length(b) > 4000 then return json_build_object('error', 'long'); end if;
  insert into admin_notes (body, author)
  values (b, left(coalesce(nullif(trim(admin_note_add.author), ''), 'צוות'), 40))
  returning * into r;
  return row_to_json(r);
end $$;

-- change a note: body and/or status (null = keep) → the row, or {error: "long" | "status" | "missing"}
create or replace function public.admin_note_set(tok uuid, note_id bigint, body text, status text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare b text := nullif(trim(coalesce(admin_note_set.body, '')), '');
        s text := nullif(trim(coalesce(admin_note_set.status, '')), '');
        r admin_notes;
begin
  perform admin_guard(tok);
  if b is not null and length(b) > 4000 then return json_build_object('error', 'long'); end if;
  if s is not null and s not in ('open', 'doing', 'done') then return json_build_object('error', 'status'); end if;
  update admin_notes x
     set body = coalesce(b, x.body),
         status = coalesce(s, x.status),
         done_at = case when s is null then x.done_at
                        when s = 'done' then coalesce(x.done_at, now())
                        else null end,
         updated_at = now()
   where x.id = admin_note_set.note_id
  returning * into r;
  if r.id is null then return json_build_object('error', 'missing'); end if;
  return row_to_json(r);
end $$;

-- delete a note → {ok, deleted}
create or replace function public.admin_note_delete(tok uuid, note_id bigint)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare n int;
begin
  perform admin_guard(tok);
  delete from admin_notes x where x.id = admin_note_delete.note_id;
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'deleted', n);
end $$;

revoke execute on function public.admin_notes(uuid), public.admin_note_add(uuid, text, text),
  public.admin_note_set(uuid, bigint, text, text), public.admin_note_delete(uuid, bigint) from public;
grant execute on function public.admin_notes(uuid), public.admin_note_add(uuid, text, text),
  public.admin_note_set(uuid, bigint, text, text), public.admin_note_delete(uuid, bigint) to anon, authenticated;
