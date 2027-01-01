create table public.full_mock_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  saved_at timestamptz not null default now(),
  level text not null check (level in ('N5','N4')),
  vocabulary smallint not null,
  grammar smallint not null,
  reading smallint not null,
  listening smallint not null,
  check (vocabulary between 0 and (case level when 'N5' then 24 else 30 end)
    and grammar between 0 and (case level when 'N5' then 20 else 24 end)
    and reading between 0 and (case level when 'N5' then 10 else 12 end)
    and listening between 0 and (case level when 'N5' then 24 else 28 end)),
  primary key (user_id,attempt_id)
);
create index full_mock_recent on public.full_mock_results(user_id, level, saved_at desc);
alter table public.full_mock_results enable row level security;
revoke all on public.full_mock_results from public, anon, authenticated;
grant select, insert(user_id,attempt_id,level,vocabulary,grammar,reading,listening)
  on public.full_mock_results to authenticated;
create policy own_full_scores on public.full_mock_results for select to authenticated
  using (user_id = (select auth.uid()));
create policy save_full_scores on public.full_mock_results for insert to authenticated
  with check (user_id = (select auth.uid()));
