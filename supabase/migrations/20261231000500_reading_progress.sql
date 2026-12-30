create table public.reading_progress (
  user_id uuid references auth.users(id) on delete cascade,
  story text,
  answers text not null check (answers ~ '^[012]{0,4}$'),
  best smallint not null check (best between -1 and 4),
  updated_at timestamptz not null default now(),
  primary key (user_id,story)
);
alter table public.reading_progress enable row level security;
revoke all on public.reading_progress from public, anon, authenticated;
grant select on public.reading_progress to authenticated;
create policy own_reading on public.reading_progress for select to authenticated
  using (user_id = (select auth.uid()));

create function public.save_reading_progress(owner uuid, story_id text, responses text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  solution text := case story_id when 'breakfast' then '1021' when 'umbrella' then '0210' when 'picnic' then '2012' end;
  result integer := -1;
begin
  if owner is null or owner is distinct from auth.uid() then raise exception 'Account mismatch'; end if;
  if solution is null or responses is null or responses !~ '^[012]{0,4}$' then raise exception 'Invalid checkpoint'; end if;
  if length(responses) = 4 then
    select count(*) into result from generate_series(1,4) as t(i)
      where substr(responses,i,1) = substr(solution,i,1);
  end if;
  insert into public.reading_progress as old (user_id,story,answers,best)
    values(owner,story_id,responses,result)
    on conflict (user_id,story) do update set answers = excluded.answers,
      best = greatest(old.best,excluded.best), updated_at = now()
    returning best into result;
  return result;
end;
$$;
revoke all on function public.save_reading_progress(uuid,text,text) from public, anon;
grant execute on function public.save_reading_progress(uuid,text,text) to authenticated;
