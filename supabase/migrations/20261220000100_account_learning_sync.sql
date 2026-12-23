create table public.account_practice_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  finished_at bigint not null check (finished_at between 0 and 8640000000000000),
  activity_day integer not null check (activity_day between 0 and 100000),
  mode text check (mode in ('mixed', 'listening', 'typing', 'matching', 'cards')),
  answers jsonb not null check (
    case when jsonb_typeof(answers) = 'array'
      then jsonb_array_length(answers) between 1 and 10 and octet_length(answers::text) <= 16384
      else false end
  ),
  primary key (user_id, id)
);

create table public.account_activity_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check (source in ('lesson', 'noticeboard', 'trail')),
  activity_day integer not null check (activity_day between -1 and 100000 and (activity_day <> -1 or source <> 'lesson')),
  primary key (user_id, source, activity_day)
);

create table public.account_avatars (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) <= 30),
  hairstyle text not null check (hairstyle in ('Crop', 'Bob', 'Bun')),
  outfit text not null check (outfit in ('Sakura', 'Jade', 'Iris', 'Sky', 'Amber', 'Plum'))
);

alter table public.account_practice_sessions enable row level security;
alter table public.account_activity_days enable row level security;
alter table public.account_avatars enable row level security;
revoke all on public.account_practice_sessions, public.account_activity_days, public.account_avatars from public, anon, authenticated;
grant select, insert on public.account_practice_sessions, public.account_activity_days to authenticated;
grant select, insert, update on public.account_avatars to authenticated;

create policy "Read own practice sessions" on public.account_practice_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own practice sessions" on public.account_practice_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Read own activity days" on public.account_activity_days
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own activity days" on public.account_activity_days
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Manage own avatar" on public.account_avatars
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Record the local study date in the same transaction as the assessed lesson.
create function public.save_account_assessment(owner uuid, payload jsonb, study_day integer)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if study_day is null or study_day < 0 or study_day > 100000 or payload ? 'import_scores' then
    raise exception 'Invalid assessment activity';
  end if;
  perform public.save_hiragana_progress(owner, payload);
  insert into public.account_activity_days (user_id, source, activity_day)
    values (owner, 'lesson', study_day) on conflict do nothing;
end;
$$;
revoke all on function public.save_account_assessment(uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.save_account_assessment(uuid, jsonb, integer) to authenticated;
