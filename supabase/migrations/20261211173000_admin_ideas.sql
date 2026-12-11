-- Admin → רעיונות לעתיד (Abed, 2026-12-11: "a section in the admin where we can add 'future ideas' just as text so
-- we don't lose the ideas"). Free-text ideas of the team (Abed + Sulaiman), each can be marked done.
-- Admin only (PIN session), nothing public: RLS on, no table rights for the public roles,
-- every function starts with admin_guard(tok). Parameters that share a column name (body, done, author) are always
-- written as <function>.<name>, and every function has #variable_conflict use_column.

create table if not exists public.admin_ideas (
  id         bigint generated always as identity primary key,
  body       text not null check (length(body) between 1 and 4000),
  author     text not null default '',
  done       boolean not null default false,
  done_at    timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_ideas enable row level security;
revoke all on public.admin_ideas from anon, authenticated;

-- every idea, newest first: [{id, body, author, done, done_at, created_at, updated_at}]
create or replace function public.admin_ideas(tok uuid)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform admin_guard(tok);
  return coalesce((select json_agg(json_build_object('id', i.id, 'body', i.body, 'author', i.author, 'done', i.done,
                     'done_at', i.done_at, 'created_at', i.created_at, 'updated_at', i.updated_at)
                   order by i.created_at desc, i.id desc) from admin_ideas i), '[]'::json);
end $$;

-- a new idea → the row, or {error: "empty" | "long"}
create or replace function public.admin_idea_add(tok uuid, body text, author text)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare b text := trim(coalesce(admin_idea_add.body, ''));
        r admin_ideas;
begin
  perform admin_guard(tok);
  if b = '' then return json_build_object('error', 'empty'); end if;
  if length(b) > 4000 then return json_build_object('error', 'long'); end if;
  insert into admin_ideas (body, author)
  values (b, left(coalesce(nullif(trim(admin_idea_add.author), ''), 'צוות'), 40))
  returning * into r;
  return row_to_json(r);
end $$;

-- change an idea: body and/or done (null = keep) → the row, or {error: "long" | "missing"}
create or replace function public.admin_idea_set(tok uuid, idea_id bigint, body text, done boolean)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare b text := nullif(trim(coalesce(admin_idea_set.body, '')), '');
        r admin_ideas;
begin
  perform admin_guard(tok);
  if b is not null and length(b) > 4000 then return json_build_object('error', 'long'); end if;
  update admin_ideas x
     set body = coalesce(b, x.body),
         done = coalesce(admin_idea_set.done, x.done),
         done_at = case when admin_idea_set.done is null then x.done_at
                        when admin_idea_set.done then coalesce(x.done_at, now())
                        else null end,
         updated_at = now()
   where x.id = admin_idea_set.idea_id
  returning * into r;
  if r.id is null then return json_build_object('error', 'missing'); end if;
  return row_to_json(r);
end $$;

-- delete an idea → {ok, deleted}
create or replace function public.admin_idea_delete(tok uuid, idea_id bigint)
returns json language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare n int;
begin
  perform admin_guard(tok);
  delete from admin_ideas x where x.id = admin_idea_delete.idea_id;
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'deleted', n);
end $$;

revoke execute on function public.admin_ideas(uuid), public.admin_idea_add(uuid, text, text),
  public.admin_idea_set(uuid, bigint, text, boolean), public.admin_idea_delete(uuid, bigint) from public;
grant execute on function public.admin_ideas(uuid), public.admin_idea_add(uuid, text, text),
  public.admin_idea_set(uuid, bigint, text, boolean), public.admin_idea_delete(uuid, bigint) to anon, authenticated;
